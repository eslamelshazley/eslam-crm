-- ============================================================================
-- 0175_the_callback_holds_and_the_batch_is_known.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Two rules that depend on something the code was not reading: the sweep now leaves
--   a lead alone while its callback is still ahead, and a no-answer finds the caller's
--   open batch for itself instead of relying on the caller to pass it.
--
-- Closes
--   LLD-1053 a follow-up lead idle past its pool clock is released and flagged; one
--            with a callback three weeks out stays owned until the callback passes
--   LLD-1015 a second «مردش» in the same batch is refused whether or not the caller
--            named the batch
--
-- Design references
--   S-PIPE-22.R1, S-PIPE-06.R2, S-PIPE-18.R1, D1, D2
--
-- Dependencies
--   0160 (crm_pool_sweep), 0170 (crm_mark_no_answer)
--
-- Behaviour changes to check before deploy
--   1. The sweep releases fewer leads: one whose callback is in the future is skipped
--      until that callback passes. That is the design's rule and it is the one a
--      seller would notice if it were wrong — a lead with an appointment would stop
--      disappearing out of their list.
--   2. crm_mark_no_answer called without a batch id now resolves the caller's open
--      batch. A caller that deliberately passed null to record an out-of-batch
--      no-answer gets the per-batch rule instead.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-1053 — the callback holds the lead
-- ----------------------------------------------------------------------------

create or replace function public.crm_pool_sweep(p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_lock boolean;
  v_ids uuid[];
  v_scanned integer := 0;
  v_released integer := 0;
  v_res jsonb;
begin
  v_lock := pg_try_advisory_lock(hashtext('crm_pool_sweep')::bigint);
  if not v_lock then
    return jsonb_build_object('scanned', 0, 'released', 0, 'skipped', true);
  end if;

  begin
    select array_agg(t.id) into v_ids
      from (select l.id
              from public.leads l
             where l.owner_id is not null
               and l.private_pool_until is not null
               and l.private_pool_until < now()
               -- LLD-1053: a lead with a callback still ahead of it stays owned. The
               -- pool clock expiring is idleness, and a callback is an appointment.
               and not exists (select 1 from public.lead_state s
                                where s.lead_id = l.id
                                  and s.callback_at is not null
                                  and s.callback_at > now())
             order by l.private_pool_until
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_scanned := coalesce(array_length(v_ids, 1), 0);

    /* one call, one statement per table, one audit row for the whole pass — not a
       release call per lead */
    if v_scanned > 0 then
      v_res := public.crm_release_leads(v_ids, 'sweep', 'pool clock expired');
      v_released := coalesce((v_res ->> 'released')::int, 0);
    end if;

    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'released', v_released, 'skipped', false);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-1015 — the batch is the caller's open batch
-- ----------------------------------------------------------------------------

create or replace function public.crm_mark_no_answer(
  p_lead_id uuid,
  p_batch_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_attempt bigint;
  v_cool timestamptz;
  v_cap integer;
  v_window integer;
  v_tries integer;
begin
  select l.owner_id into v_owner
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found or v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if v_owner is distinct from v_me and not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- LLD-1015: the per-batch rule holds whoever calls. A caller that does not name the
  -- batch gets the seller's open batch, because "once per batch" means once per batch
  -- and not "once per call that remembered to say which".
  if p_batch_id is null then
    select b.id into p_batch_id
      from public.batches b
     where b.seller_id = v_me
       and b.status = 'open'
     order by b.opened_at desc
     limit 1;
  end if;

  if p_batch_id is not null and exists (
       select 1 from public.attempts a
        where a.lead_id = p_lead_id
          and a.batch_id = p_batch_id
          and a.outcome = 'no_answer'
          and a.voided_at is null) then
    raise exception 'refused:%', 'second_no_answer' using errcode = 'P0001';
  end if;

  -- LLD-1047: the rolling attempt cap. Every attempt counts, voided ones do not, and
  -- the window is settings.attempt_window_days over the company cap settings.attempt_cap
  -- (max_attempts is the live column of the same meaning, kept as the fallback).
  -- scalar subqueries, not a join on the settings row: a database with no settings row
  -- must still get the documented 3, and a join would leave both values null.
  select coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                     from public.settings s where s.id = 1), 3),
         coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                     from public.settings s where s.id = 1), 3)
    into v_cap, v_window;

  select count(*) into v_tries
    from public.attempts a
   where a.lead_id = p_lead_id
     and a.voided_at is null
     and a.attempted_at > now() - make_interval(days => v_window);

  if v_tries >= v_cap then
    -- The refusal raises, and a raise rolls back everything this function wrote in
    -- the same block, so the cooling is not written here: it was already written by
    -- the last recorded no-answer, which released the lead through crm_release_lead
    -- and set its pool clock. Writing it again here would vanish with the rollback.
    raise exception 'refused:%', 'attempt_cap'
      using errcode = 'P0001',
            detail = format('cap=%s window_days=%s tries=%s cooling=%s',
                            v_cap, v_window, v_tries,
                            (select l.pool_clock_at from public.leads l where l.id = p_lead_id));
  end if;

  insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempted_at)
  values (p_lead_id, v_me, p_batch_id, 'call', 'no_answer', now())
  returning id into v_attempt;

  insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
  values (p_lead_id, 'no_answer', now(), v_me)
  on conflict (lead_id) do update
    set status_code = 'no_answer', updated_at = now(), updated_by = v_me;

  perform public.crm_release_lead(p_lead_id, 'no_answer', null);

  v_cool := public.crm_cooling_until(v_owner);
  update public.leads
     set pool_clock_at = v_cool,
         attempt_count = coalesce(attempt_count, 0) + 1,
         last_attempt_at = now(),
         updated_at = now()
   where id = p_lead_id;

  return jsonb_build_object('ok', true, 'attempt_id', v_attempt,
                            'cooling_until', v_cool, 'returned', true);
end $fn$;

-- ============================================================================
-- reverse
--
--   re-apply 0160:160-230 for crm_pool_sweep and 0170 for crm_mark_no_answer.
-- ============================================================================
