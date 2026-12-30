-- ============================================================================
-- 0170_the_attempt_cap_and_the_single_pull.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Two guards on the paths a seller drives: a pull takes only a lead that is in the
--   pool, so two sellers pulling at once cannot both win, and a no-answer is refused
--   once the lead has used its rolling attempt allowance, with the lead put to rest.
--
-- Closes
--   LLD-1210  two pulls at the same moment over one lead: one holder, the other takes
--             nothing, no lead in two hands
--   LLD-1047  the rolling attempt cap: the attempt past the allowance is refused
--             refused:attempt_cap and the cooling clock is set
--   LLD-1284  the clock and the cap, to the extent the database carries them
--
-- Design references
--   D1, D2, S-PIPE-20.R1, O-PERF-02.R1, O-KPI-02.R2, S-PIPE-06.R3
--
-- Dependencies
--   0165 (crm_claim_leads as it stands), 0119 (crm_mark_no_answer), 0121
--   (settings.attempt_cap and settings.attempt_window_days), 0104b (pool_clock_at)
--
-- Behaviour changes to check before deploy
--   1. A pull for a lead that already has an owner now takes nothing. Before, the
--      second of two concurrent pulls overwrote the first, and a pull could also take
--      a lead another seller held. A caller that pulls by id and expected the lead
--      regardless of its owner will now get assigned 0 for it.
--   2. A no-answer past the attempt cap is refused instead of recorded, with the code
--      refused:attempt_cap (i18n.js already carries err.attempt_cap) and the lead's
--      current cooling time in the detail. The lead's rest comes from the last
--      recorded no-answer, which released it through crm_release_lead; a raise cannot
--      write a cooling of its own because it rolls back what it wrote.
--   3. Everything else in both bodies is unchanged.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-1210 — the pull takes from the pool
-- ----------------------------------------------------------------------------

create or replace function public.crm_claim_leads(
  p_lead_ids uuid[],
  p_to_seller uuid,
  p_kind text,
  p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_cap integer;
  v_owned integer;
  v_want integer := coalesce(array_length(p_lead_ids, 1), 0);
  v_take integer;
  v_assigned integer := 0;
  v_counts jsonb := '{}'::jsonb;
  v_prev jsonb := '{}'::jsonb;
  v_ids uuid[];
  r record;
begin
  if v_want = 0 then
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', 0,
                              'cap', null, 'at_cap', false, 'pull_counts', '{}'::jsonb);
  end if;

  if v_me is not null then
    /* 0153's guard, kept: a pull is a seller claiming for themselves (LLD-890), so a
       self-claim is allowed and claiming for anybody else is not. 0119 refused every
       non-staff caller, which would refuse every seller's pull. */
    if not (public.is_staff() or p_to_seller = v_me) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if public.is_team_lead() and not public.same_team(p_to_seller) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  if not exists (select 1 from public.profiles p
                  where p.id = p_to_seller and p.active and p.deleted_at is null) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_cap := public.crm_cap_for(p_to_seller);
  select count(*) into v_owned from public.leads l where l.owner_id = p_to_seller;

  -- LLD-507: take what is left rather than refusing the batch
  v_take := least(v_want, greatest(0, v_cap - v_owned));

  if v_take = 0 then
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', v_want,
                              'cap', v_cap, 'at_cap', true, 'pull_counts', '{}'::jsonb);
  end if;

  v_ids := p_lead_ids[1:v_take];

  -- the owners as they stand, before the write, so the history names them
  select coalesce(jsonb_object_agg(l.id::text, l.owner_id::text), '{}'::jsonb)
    into v_prev
    from public.leads l
   where l.id = any (v_ids)
     and l.owner_id is not null;

  perform set_config('crm.internal', 'on', true);
  for r in
    update public.leads l
       set owner_id = p_to_seller,
           pull_count = coalesce(l.pull_count, 0) + 1,
           pool_flag = false,
           pool_entered_at = null,
           pool_clock_at = now(),
           private_pool_until = now() + make_interval(days => public.crm_resolve_pool_days(p_to_seller)),
           updated_at = now()
     where l.id = any (v_ids)
       and l.owner_id is distinct from p_to_seller
       -- LLD-1210: a pull takes a lead that is in the pool. Two sellers pulling the
       -- same lead at the same moment now serialise on the row and the second finds
       -- an owner, so it takes nothing instead of overwriting the first.
       and (p_kind <> 'pull' or l.owner_id is null)
     returning l.id, l.pull_count
  loop
    v_assigned := v_assigned + 1;
    v_counts := v_counts || jsonb_build_object(r.id::text, r.pull_count);

    -- LLD-916: the previous seller stays in the lead's history
    insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
    values (r.id, 'owner_change', v_me, p_reason,
            jsonb_build_object('from', (v_prev ->> r.id::text)::uuid, 'to', p_to_seller,
                               'path', p_kind, 'kind', 'claim'), now());
  end loop;
  perform set_config('crm.internal', 'off', true);

  if v_assigned > 0 then
    perform public.crm_audit_write(
      'distribution', 'leads', null, 'owner_id',
      null, p_to_seller::text,
      jsonb_build_object('from', null, 'to', p_to_seller, 'count', v_assigned,
                         'reason', p_reason, 'path', p_kind, 'leads', v_ids,
                         'cap', v_cap));
  end if;

  return jsonb_build_object('ok', true, 'assigned', v_assigned,
                            'skipped', v_want - v_assigned,
                            'cap', v_cap, 'at_cap', (v_owned + v_assigned) >= v_cap,
                            'pull_counts', v_counts);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-1047, LLD-1284 — the rolling attempt cap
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
--   re-apply 0165 for crm_claim_leads and 0119:512-580 for crm_mark_no_answer.
-- ============================================================================
