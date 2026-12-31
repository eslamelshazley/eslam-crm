-- ============================================================================
-- Renumbered 0229 -> 0234 on 31 December 2026: it was written in the lld-db-open bundle
-- (72f22d8), where its number collided with a file on main. The SQL below is byte-identical to
-- the bundle's file (md5 51b25392b775a11f413cde57199fa253); only this note and the closing ledger block are new. The block
-- frees the old number from the ledger, and only if the row it finds is these exact bytes.
-- 0234_the_dnd_flag_follows_the_matrix.sql
-- Status: new, not applied
-- What it does: gives the DND flag the role test the HLD's matrix gives it, in both places that
-- write it. LLD-856: "the DND flag is not restricted to the seller and the owner."
--   crm_set_dnc     admitted owner, team_lead, head_of_sales and the lead's owner for either
--                   direction (0188:1615-1618). It now admits the lead's own seller for the
--                   add, and the head of sales and the owner for the add and the change.
--   crm_save_result the p_dnc branch had no role test at all (sql/58:113-120, carried into
--                   0218), so a team lead saving a result could set or lift the flag. It now
--                   carries the same two rules.
-- The matrix: the seller adds, the head of sales and the owner change. A team lead is out of
-- this rule entirely - they were the role that passed by accident. A seller who tries to lift a
-- block already set is refused; the routing's own block result is not the caller's change and
-- the existing branch still leaves it alone.
-- Both places raise refused:not_yours, the token they already used, so no client message changes.
-- Closes: LLD-856, and the DND row of the permission matrix.
-- Design references: S-LEAD-14.R1, O-DND-01.R1, O-DND-01.R2
-- Dependencies: 0188 (crm_set_dnc), 0218 (the installed crm_save_result), 0189
-- Behaviour changes to check before deploy: a team lead can no longer set or lift a DND from the
-- panel or the function, and a seller can no longer lift their own. Both are the requirement.
-- Reverse: 0188's crm_set_dnc and 0218's crm_save_result, applied again.
-- Selects that would block it: none - functions are replaced.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_set_dnc(p_lead_id uuid, p_dnc boolean, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_role text;
  v_phone text;
begin
  if v_uid is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';
  end if;

  select l.owner_id, l.phone_e164 into v_owner, v_phone from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001';
  end if;

  /* LLD-856: the DND flag follows the matrix, not one rule for both directions. The seller
     adds it on their own lead; the head of sales and the owner add and change it. A team lead
     is not in this rule at all, which is the change: they used to pass it. */
  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if coalesce(p_dnc, false) then
    if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'head_of_sales') then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  else
    if coalesce(v_role, '') not in ('owner', 'head_of_sales') then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  end if;

  perform set_config('crm.internal', 'on', true);

  if coalesce(p_dnc, false) then
    update public.leads
       set is_dnc = true,
           dnc_reason = coalesce(p_reason, 'DND'),
           updated_at = now()
     where id = p_lead_id;
  else
    update public.leads
       set is_dnc = false,
           dnc_reason = null,
           updated_at = now()
     where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from public.suppression where phone_e164 = v_phone and source = 'lead';
    end if;
  end if;

  perform set_config('crm.internal', 'off', true);

  return jsonb_build_object('ok', true, 'is_dnc', coalesce(p_dnc, false));
end $function$;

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

  /* LLD-856: the DND tick on the panel follows the same matrix as crm_set_dnc. The seller adds
     it on their own lead; the head of sales and the owner add and change it; nobody else. A
     team lead saving a result on a lead in their team may not touch the flag either, and a
     seller may not lift a block that is already set. An untick that is the routing's own block
     result is not the caller's change and is left alone - the branch below already knows the
     difference. */
  if p_dnc then
    if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'head_of_sales') then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  elsif coalesce(v_lead_is_dnc, false)
        and not exists (select 1 from public.lead_status ls
                         where ls.code = p_status and ls.behaviour = 'block') then
    if coalesce(v_role, '') not in ('owner', 'head_of_sales') then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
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

grant execute on function public.crm_set_dnc(uuid, boolean, text) to authenticated;
revoke execute on function public.crm_set_dnc(uuid, boolean, text) from public, anon;

commit;

-- ============================================================================
-- Free the old number, and only if this file is what holds it.
-- ============================================================================
do $ledger$
declare v_freed int := 0;
begin
  if to_regclass('public.migration_ledger') is null then
    raise notice 'no migration_ledger table here; nothing to free';
    return;
  end if;
  delete from public.migration_ledger
   where number = '0229' and md5 = '51b25392b775a11f413cde57199fa253' and filename = '0229_the_dnd_flag_follows_the_matrix.sql';
  get diagnostics v_freed = row_count;
  if v_freed = 1 then
    raise notice 'ledger: freed 0229, which held these exact bytes; 0234 will be recorded by the applier';
  else
    raise notice 'ledger: nothing freed at 0229 - it does not hold md5 51b25392b775a11f413cde57199fa253. If it holds a different file, that file owns the number';
  end if;
end
$ledger$;
