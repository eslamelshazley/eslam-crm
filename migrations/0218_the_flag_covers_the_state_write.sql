-- ============================================================================
-- 0218_the_flag_covers_the_state_write.sql
-- Status: applied on live, 2026-12-31.
-- What it does: puts crm.internal around the lead_state writes that were outside it.
-- The design says a team lead's save through crm_save_result is allowed because the
-- function sets the flag around its state write. It did not:
--   crm_save_result   lead_state update and insert came before `set_config('crm.internal','on')`
--   crm_release_lead  the flag was turned off before the lead_state update and insert
--   crm_release_leads the same, the flag off before the state writes
--   crm_void_attempt  no flag at all around its lead_state write
-- With 0214's trigger on lead_state, every one of those paths refused a team lead:
-- a save, a release (a return result, the sweep, a distribute with no target) and a void.
-- This file moves the flag to cover the writes and changes nothing else in the four bodies.
-- Closes: nothing on its own; it is what makes 0214 safe to apply, and what makes the
-- design's own sentence true.
-- Design references: LLD-335, LLD-847, O-PIPE-07.R4-R6
-- Dependencies: 0188 (crm_save_result), 0165 (crm_release_lead, crm_release_leads),
-- 0196/0197 (internal()), and 0214 for the trigger this protects
-- Behaviour changes to check before deploy: none in effect until 0214 is applied. The flag
-- is now on for a slightly wider window inside these four functions, which only means their
-- own leads writes pass guard_lead_update as they already did.
-- Reverse: 0188's crm_save_result, 0165's crm_release_lead and crm_release_leads, and
-- 0119's crm_void_attempt, applied again.
-- Selects that would block it: none - functions are replaced.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_save_result(p_lead_id uuid, p_status text, p_callback_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_budget text DEFAULT NULL::text, p_budget_other text DEFAULT NULL::text, p_pay text DEFAULT NULL::text, p_dp text DEFAULT NULL::text, p_dp_other text DEFAULT NULL::text, p_type text DEFAULT NULL::text, p_area text DEFAULT NULL::text, p_note text DEFAULT NULL::text, p_future_note text DEFAULT NULL::text, p_mtg_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_dnc boolean DEFAULT false, p_dnc_reason text DEFAULT NULL::text, p_batch_id uuid DEFAULT NULL::uuid, p_channel text DEFAULT 'call'::text, p_expected_updated_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_attempt bigint;   -- attempts.id is bigint
  v_meeting uuid;
  v_returned boolean := false;
  v_phone text;
  -- the stored state, read before anything is written (LLD-434)
  v_st_updated timestamptz;
  v_lead_future_note text;
  v_lead_is_dnc boolean;
  v_lead_dnc_reason text;
  v_unchanged boolean := false;
  v_mtg_at timestamptz;
  -- the cap (LLD-466)
  v_cap int;
  v_window int;
  v_count int;
  v_cool timestamptz;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select l.owner_id, l.phone_e164, l.future_note, l.is_dnc, l.dnc_reason
    into v_owner, v_phone, v_lead_future_note, v_lead_is_dnc, v_lead_dnc_reason
    from public.leads l
   where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead') then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- the stored result and the meeting, for the stale check and the no-op check
  select s.updated_at into v_st_updated
    from public.lead_state s
   where s.lead_id = p_lead_id;

  select m.scheduled_at into v_mtg_at
    from public.meetings m
   where m.lead_id = p_lead_id
   order by m.created_at desc
   limit 1;

  -- ---- LLD-025 / LLD-434 / LLD-471: a save over a newer change is refused ------
  -- p_expected_updated_at is the stamp the caller read. A caller that sends nothing
  -- keeps today's behaviour: no stamp, no check.
  if p_expected_updated_at is not null
     and v_st_updated is not null
     and v_st_updated > p_expected_updated_at then
    raise exception 'refused:%', 'stale_save' using errcode = 'P0001';
  end if;

  -- ---- LLD-513: a save that changes nothing writes nothing ---------------------
  -- Compared against the stored lead_state, the lead fields this save writes, and
  -- the meeting. p_future_note is only written when it is not null, so a null one is
  -- not a change. The comparison is one statement so that a lead with no lead_state
  -- row yet is a change, not a null that reads as "equal".
  select coalesce(bool_and(
           s.status_code is not distinct from p_status
           and s.callback_at is not distinct from p_callback_at
           and s.budget_band is not distinct from p_budget
           and s.budget_other is not distinct from p_budget_other
           and s.payment_type is not distinct from p_pay
           and s.down_payment_code is not distinct from p_dp
           and s.down_payment_other is not distinct from p_dp_other
           and s.interest_type is not distinct from p_type
           and s.interest_area is not distinct from p_area
           and s.note is not distinct from p_note
           and (p_future_note is null or v_lead_future_note is not distinct from p_future_note)
           and coalesce(v_lead_is_dnc, false) = coalesce(p_dnc, false)
           and (
             not coalesce(p_dnc, false)
             or p_dnc_reason is null
             or v_lead_dnc_reason is not distinct from coalesce(p_dnc_reason, p_status)
           )
           and (
             p_status <> 'meeting_set'
             or p_mtg_at is null
             or v_mtg_at is not distinct from p_mtg_at
           )), false)
    into v_unchanged
    from public.lead_state s
   where s.lead_id = p_lead_id;

  if v_unchanged then
    return jsonb_build_object(
      'ok', true,
      'unchanged', true,
      'attempt_id', null,
      'meeting_id', v_meeting,
      'returned_to_pool', false,
      'status', p_status,
      'stale_check', true
    );
  end if;

  -- ---- LLD-466: the rolling attempt cap ---------------------------------------
  -- The count is the lead's non-voided attempts inside the window, across sellers,
  -- which is what the design's "rolling count" is (D2, S-PIPE-18.R1). attempts carries
  -- voided_at and not voided (0121's closing note), so the filter is voided_at is null.
  select coalesce(s.attempt_cap, 3), coalesce(s.attempt_window_days, 3)
    into v_cap, v_window
    from public.settings s
   where s.id = 1;

  select count(*) into v_count
    from public.attempts a
   where a.lead_id = p_lead_id
     and a.voided_at is null
     and a.attempted_at >= now() - make_interval(days => greatest(0, coalesce(v_window, 3)));

  if v_count >= coalesce(v_cap, 3) then
    raise exception 'refused:%', 'attempt_cap' using errcode = 'P0001';
  end if;

  -- the attempt this save is about to write is the one that reaches the cap: the lead
  -- takes the cooling clock now, so the next save on it is the refused one
  if v_count + 1 >= coalesce(v_cap, 3) then
    v_cool := public.crm_cooling_until(v_owner);
  end if;

  -- نفس قاعدة 53 بالظبط، بننده عليها بدل ما نكررها هنا
  v_returned := public.crm_lead_result_routing(p_lead_id, p_status);

  /* 0637: نفس علامة 64 — من غيرها guard_lead_update بيرفض أي كتابة على leads
     من السيلز، فالحفظ كله كان بيرجع للطريق القديم و«DND» عمره ما اتسجل.
     0218: العلامة بقت فوق كتابة lead_state كمان، مش تحتها: 0214's trigger on lead_state
     refuses a team lead's write unless the write is internal, and the save's own state
     write came before the flag, so a team lead's save would have been refused. */
  perform set_config('crm.internal', 'on', true);

  update lead_state set
    status_code = p_status,
    callback_at = p_callback_at,
    budget_band = p_budget,
    budget_other = p_budget_other,
    payment_type = p_pay,
    down_payment_code = p_dp,
    down_payment_other = p_dp_other,
    interest_type = p_type,
    interest_area = p_area,
    note = p_note,
    updated_by = v_uid,
    updated_at = now()
  where lead_id = p_lead_id;

  if not found then
    insert into lead_state (lead_id, status_code, callback_at, budget_band, budget_other,
                            payment_type, down_payment_code, down_payment_other,
                            interest_type, interest_area, note, updated_by, updated_at)
    values (p_lead_id, p_status, p_callback_at, p_budget, p_budget_other,
            p_pay, p_dp, p_dp_other, p_type, p_area, p_note, v_uid, now());
  end if;

  if p_future_note is not null then
    update leads set future_note = p_future_note where id = p_lead_id;
  end if;

  if p_dnc then
    update leads set is_dnc = true, dnc_reason = coalesce(p_dnc_reason, p_status) where id = p_lead_id;
    -- LLD-1094: the flag takes this lead out of the pool, not the number out of the
    -- company's reach. The suppression row is the half that keeps the number out of a
    -- later import or hand add, and the untick below already deletes exactly this row
    -- (source = 'lead'), so the two halves pair. on conflict do nothing, so a block row
    -- written by the routing is not overwritten and not duplicated.
    if v_phone is not null then
      insert into public.suppression (phone_e164, reason, source, created_by)
      values (v_phone, coalesce(p_dnc_reason, p_status), 'lead', v_uid)
      on conflict (phone_e164) do nothing;
    end if;
  else
    -- An untick lifts a manual DND. It must not lift a block this same save just made:
    -- the routing above sets is_dnc for a block result, and without this guard the
    -- routing's flag was cleared one statement later by the save that caused it.
    if exists (select 1 from public.lead_status ls
                where ls.code = p_status and ls.behaviour = 'block') then
      null;
    else
      update leads set is_dnc = false, dnc_reason = null where id = p_lead_id and is_dnc;
      if v_phone is not null then
        delete from suppression where phone_e164 = v_phone and source = 'lead';
      end if;
    end if;
  end if;

  if p_status = 'meeting_set' and p_mtg_at is not null then
    select m.id into v_meeting from meetings m where m.lead_id = p_lead_id order by m.created_at desc limit 1;
    if v_meeting is null then
      insert into meetings (lead_id, seller_id, scheduled_at, kind)
      values (p_lead_id, v_uid, p_mtg_at, 'visit')
      returning id into v_meeting;
    else
      update meetings set scheduled_at = p_mtg_at, seller_id = v_uid where id = v_meeting;
    end if;
  end if;

  -- LLD-466: the clock the cap sets, on the attempt that reaches it
  if v_cool is not null then
    update leads set pool_clock_at = v_cool where id = p_lead_id;
  end if;

  perform set_config('crm.internal', 'off', true);

  insert into attempts (lead_id, seller_id, batch_id, channel, outcome, note)
  values (p_lead_id, v_uid, p_batch_id, coalesce(p_channel, 'call'), p_status, p_note)
  returning id into v_attempt;

  return jsonb_build_object(
    'ok', true,
    'attempt_id', v_attempt,
    'meeting_id', v_meeting,
    'returned_to_pool', v_returned,
    'status', p_status,
    'cooling_until', v_cool,
    'stale_check', true
  );
end $function$;

CREATE OR REPLACE FUNCTION public.crm_release_lead(p_lead_id uuid, p_kind text, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_name text;
  v_meeting boolean := false;
  v_unit boolean := false;
  v_closed_batches integer := 0;
begin
  select l.owner_id, l.full_name into v_owner, v_name
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found then
    return jsonb_build_object('ok', false, 'lead_id', p_lead_id, 'released', false,
                              'meeting_kept', false, 'unit_kept', false);
  end if;

  -- a seller may release only what they hold; staff and the system always may
  if v_me is not null and not public.is_staff() and v_owner is distinct from v_me then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = null,
         pool_flag = true,
         pool_entered_at = now(),
         pool_clock_at = null,
         private_pool_until = null,
         updated_at = now()
   where id = p_lead_id;

  update public.lead_state
     set status_code = 'new',
         callback_at = null,
         updated_at = now(),
         updated_by = v_me
   where lead_id = p_lead_id;

  if not found then
    insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
    values (p_lead_id, 'new', now(), v_me);
  end if;
  perform set_config('crm.internal', 'off', true);

  -- LLD-894: the row says why it closed, and an empty batch closes with it.
  -- batch_leads.result is a lead_status code (its foreign key says so), and the
  -- release above put the lead back at جديد, so that is what the row records.
  update public.batch_leads bl
     set closed_at = now(),
         result = coalesce(bl.result, 'new')
   where bl.lead_id = p_lead_id
     and bl.closed_at is null;

  update public.batches b
     set status = 'closed',
         closed_at = coalesce(b.closed_at, now())
   where b.id in (select bl.batch_id from public.batch_leads bl where bl.lead_id = p_lead_id)
     and b.status is distinct from 'closed'
     and not exists (select 1 from public.batch_leads o
                      where o.batch_id = b.id and o.closed_at is null);
  get diagnostics v_closed_batches = row_count;

  if v_me is not null then
    perform public.crm_audit_write(
      'distribution', 'leads', p_lead_id, 'owner_id',
      v_owner::text, null,
      jsonb_build_object('from', v_owner, 'to', null, 'count', 1,
                         'reason', p_reason, 'path', p_kind));
  end if;

  -- LLD-937: the seller who held it hears about the release, unless they did it
  if v_owner is not null and v_owner is distinct from v_me then
    insert into public.notifications (user_id, event, title, body)
    values (v_owner, 'lead_released', 'ليد رجع للبول', coalesce(v_name, ''));
  end if;

  select exists (select 1 from public.meetings m where m.lead_id = p_lead_id) into v_meeting;
  select exists (select 1 from public.resale_interests ri where ri.lead_id = p_lead_id) into v_unit;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'released', true,
                            'meeting_kept', v_meeting, 'unit_kept', v_unit,
                            'batches_closed', v_closed_batches);
end $function$;

CREATE OR REPLACE FUNCTION public.crm_release_leads(p_lead_ids uuid[], p_kind text, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_ok uuid[];
  v_n integer := 0;
begin
  if p_lead_ids is null or coalesce(array_length(p_lead_ids, 1), 0) = 0 then
    return jsonb_build_object('ok', true, 'released', 0, 'leads', '[]'::jsonb);
  end if;

  if v_me is not null and not public.is_staff() then
    select array_agg(l.id) into v_ok
      from public.leads l
     where l.id = any (p_lead_ids) and l.owner_id = v_me;
  else
    select array_agg(l.id) into v_ok
      from public.leads l
     where l.id = any (p_lead_ids);
  end if;

  if v_ok is null then
    return jsonb_build_object('ok', true, 'released', 0, 'leads', '[]'::jsonb);
  end if;

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = null,
         pool_flag = true,
         pool_entered_at = now(),
         pool_clock_at = null,
         private_pool_until = null,
         updated_at = now()
   where id = any (v_ok);
  get diagnostics v_n = row_count;

  update public.lead_state
     set status_code = 'new',
         callback_at = null,
         updated_at = now(),
         updated_by = v_me
   where lead_id = any (v_ok);

  insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
  select x, 'new', now(), v_me
    from unnest(v_ok) x
   where not exists (select 1 from public.lead_state s where s.lead_id = x);
  perform set_config('crm.internal', 'off', true);

  update public.batch_leads bl
     set closed_at = now()
   where bl.lead_id = any (v_ok)
     and bl.closed_at is null;

  if v_me is not null then
    perform public.crm_audit_write(
      'distribution', 'leads', null, 'owner_id',
      null, null,
      jsonb_build_object('from', null, 'to', null, 'count', v_n,
                         'reason', p_reason, 'path', p_kind, 'leads', v_ok));
  end if;

  return jsonb_build_object('ok', true, 'released', v_n, 'leads', to_jsonb(v_ok));
end $function$;

CREATE OR REPLACE FUNCTION public.crm_void_attempt(p_attempt_id bigint, p_prev_status text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row record;
  v_owner uuid;
  v_status text;
  v_restored boolean := false;
  v_conflict boolean := false;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select a.id, a.seller_id, a.attempted_at, a.voided_at, a.lead_id
    into v_row
    from public.attempts a
   where a.id = p_attempt_id;

  if v_row.id is null then
    raise exception 'refused:%', 'attempt_not_found' using errcode = 'P0001';
  end if;
  if v_row.seller_id <> v_uid then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  if v_row.voided_at is null
     and v_row.attempted_at < now() - interval '2 minutes' then
    raise exception 'refused:%', 'undo_window' using errcode = 'P0001';
  end if;

  if v_row.voided_at is null then
    update public.attempts set voided_at = now() where id = p_attempt_id;
    update public.leads
       set attempt_count = greatest(0, coalesce(attempt_count, 0) - 1)
     where id = v_row.lead_id;
  end if;

  v_status := nullif(btrim(coalesce(p_prev_status, '')), '');

  if v_status is not null then
    select l.owner_id into v_owner from public.leads l where l.id = v_row.lead_id;

    /* لو الليد رجع للبول بسبب الطلب اللي بنلغيه، أو لسه مع اللي بيتراجع،
       بنرجّع حالته زي ما كانت. لو بقى مع سيلز تاني، بنلغي المحاولة بس
       ومانلمسش ليد حد تاني. */
    if v_owner is null or v_owner = v_uid then
      perform set_config('crm.internal', 'on', true);
      update public.lead_state
         set status_code = v_status, updated_by = v_uid, updated_at = now()
       where lead_id = v_row.lead_id;
      if not found then
        insert into public.lead_state (lead_id, status_code, updated_by, updated_at)
        values (v_row.lead_id, v_status, v_uid, now());
      end if;
      perform set_config('crm.internal', 'off', true);
      v_restored := true;
    else
      v_conflict := true;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'voided', true,
    'restored', v_restored,
    'owner_conflict', v_conflict,
    'status', v_status
  );
end $function$;

grant execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text, timestamptz) to authenticated;
revoke execute on function public.crm_save_result(uuid, text, timestamptz, text, text, text, text, text, text, text, text, text, timestamptz, boolean, text, uuid, text, timestamptz) from public, anon;

grant execute on function public.crm_release_lead(uuid, text, text) to authenticated;
revoke execute on function public.crm_release_lead(uuid, text, text) from public, anon;

grant execute on function public.crm_release_leads(uuid[], text, text) to authenticated;
revoke execute on function public.crm_release_leads(uuid[], text, text) from public, anon;

grant execute on function public.crm_void_attempt(bigint, text) to authenticated;
revoke execute on function public.crm_void_attempt(bigint, text) from public, anon;

commit;
