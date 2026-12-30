-- ============================================================================
-- 0149_crm_save_result_stale_noop_cap.sql
-- Status: applied on live, 2026-12-31.
-- What it does: gives the save the three guards the design's 4.8 specifies and the
-- live function does not have, in one replacement of one function.
--   LLD-025  `crm_save_result` takes `p_expected_updated_at timestamptz` and refuses
--            when `lead_state.updated_at` is newer (O-PERF-03.R1, decision X6)
--   LLD-434  a save that would overwrite a newer change is refused; it depends on
--            `updated_at` at the moment of the write (O-PERF-03.R1)
--   LLD-471  the refusal code `stale_save` — «حد تاني عدّل الليد، حدّث وشوف»
--            (O-PERF-03.R1)
--   LLD-513  a save that changes nothing writes nothing and returns
--            `{ok: true, unchanged: true}`: no attempt, no lead_events row, no meeting
--            update, and the check sits before the attempt insert so the no-op path
--            cannot bump the cap (S-PIPE-15.R4)
--   LLD-466  the refusal code `attempt_cap` — «الليد وصل الحد الأقصى للمحاولات»
--            (S-PIPE-20.R1)
--
-- One function, one file: the five rows are four blocks inside one body, and three
-- successive `create or replace` files would be the same 200 lines three times over.
-- Each block below is marked with the id it closes.
--
-- The body is 0106:103-222 verbatim apart from the marked blocks. 0106 is the newest
-- definition of this function in the tree and the one the live database carries
-- ("Applied: 2026-12-30"). The role check is left exactly as 0106 has it, including
-- its omission of head_of_sales, because that is a different row's item; 0107's
-- crm_set_dnc carries the wider list, and the two disagree today.
--
-- Order inside the body, which is the design's 4.8 order with the no-op check placed
-- where it can do its job: resolve the caller, read the lead and the stored state,
-- refuse a stale save, return early on a save that changes nothing, refuse at the
-- attempt cap, route the result, write the state, write the attempt, upsert the
-- meeting, write the DND, write the pool clock.
--
-- Behaviour changes to check before this deploys, all four named in the report:
--   1. A save that repeats the stored result now writes no attempt. Today every save
--      writes one. This is S-PIPE-15.R4 and it is what LLD-513 asks for, but it
--      changes the call count the KPIs read (M1) for a seller who presses «سجّل» twice.
--   2. A save at the cap is refused with `refused:attempt_cap`. Today nothing counts
--      attempts against a cap in the save path, so a fourth call in three days saves.
--   3. The attempt that reaches the cap sets the lead's cooling clock. The design
--      writes `leads.cooling_until`, which is not a live column (0119:41-43); the live
--      clock is `leads.pool_clock_at`, and that is what is written here, with the
--      duration `crm_cooling_until(owner)` returns. No second clock is created.
--   4. A caller that sends no `p_expected_updated_at` is never refused for staleness,
--      because the parameter defaults to null. That keeps every current caller
--      working; the app has to start sending the value for the guard to bite, which
--      is the app's half of LLD-025 and is not in this file.
--
-- Depends on: 0119's crm_cooling_until(uuid) and 0121:25-26's settings.attempt_cap
-- and settings.attempt_window_days. Both are numbered before this file.
-- Deploy note: read the live definition of the function beside this file before
-- applying it. 0125 exists because the repository has drifted from live before.
-- ============================================================================

begin;

create or replace function public.crm_save_result(
  p_lead_id uuid,
  p_status text,
  p_callback_at timestamptz default null,
  p_budget text default null,
  p_budget_other text default null,
  p_pay text default null,
  p_dp text default null,
  p_dp_other text default null,
  p_type text default null,
  p_area text default null,
  p_note text default null,
  p_future_note text default null,
  p_mtg_at timestamptz default null,
  p_dnc boolean default false,
  p_dnc_reason text default null,
  p_batch_id uuid default null,
  p_channel text default 'call',
  p_expected_updated_at timestamptz default null          -- LLD-025
) returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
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
    raise exception 'not_authenticated';
  end if;

  select l.owner_id, l.phone_e164, l.future_note, l.is_dnc, l.dnc_reason
    into v_owner, v_phone, v_lead_future_note, v_lead_is_dnc, v_lead_dnc_reason
    from public.leads l
   where l.id = p_lead_id;
  if v_owner is null then
    raise exception 'lead_not_found';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = v_uid;
  if v_owner <> v_uid and coalesce(v_role, '') not in ('owner', 'team_lead') then
    raise exception 'not_allowed';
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

  /* 0637: نفس علامة 64 — من غيرها guard_lead_update بيرفض أي كتابة على leads
     من السيلز، فالحفظ كله كان بيرجع للطريق القديم و«DND» عمره ما اتسجل */
  perform set_config('crm.internal', 'on', true);

  if p_future_note is not null then
    update leads set future_note = p_future_note where id = p_lead_id;
  end if;

  if p_dnc then
    update leads set is_dnc = true, dnc_reason = coalesce(p_dnc_reason, p_status) where id = p_lead_id;
  else
    update leads set is_dnc = false, dnc_reason = null where id = p_lead_id and is_dnc;
    if v_phone is not null then
      delete from suppression where phone_e164 = v_phone and source = 'lead';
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
end $fn$;

-- The 17-argument version has to go, not just be shadowed: two overloads that differ
-- only by a trailing parameter with a default are ambiguous to the RPC layer, and a
-- caller that sends seventeen named arguments would be refused as ambiguous rather
-- than reaching the guarded one.
drop function if exists public.crm_save_result(
  uuid, text, timestamptz, text, text, text, text, text, text, text, text, text,
  timestamptz, boolean, text, uuid, text);

grant execute on function public.crm_save_result(
  uuid, text, timestamptz, text, text, text, text, text, text, text, text, text,
  timestamptz, boolean, text, uuid, text, timestamptz) to authenticated;
revoke execute on function public.crm_save_result(
  uuid, text, timestamptz, text, text, text, text, text, text, text, text, text,
  timestamptz, boolean, text, uuid, text, timestamptz) from public, anon;

commit;

-- reverse
-- begin;
--   drop function if exists public.crm_save_result(
--     uuid, text, timestamptz, text, text, text, text, text, text, text, text, text,
--     timestamptz, boolean, text, uuid, text, timestamptz);
--   -- then re-apply 0106:103-222 for the 17-argument body, which is the live one
-- commit;
