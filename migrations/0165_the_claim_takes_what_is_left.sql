-- ============================================================================
-- 0165_the_claim_takes_what_is_left.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Rewrites the three functions every ownership write goes through, so that the
--   cap is one rule, a claim takes what is left instead of refusing the batch, and
--   a release leaves a closed batch row that says why it closed.
--
-- Closes
--   LLD-507  a claim takes what is left rather than refusing the whole batch
--   LLD-888  the cap chain reads profiles.load_cap, then settings.load_cap, then 50
--   LLD-936  a seller at or over the cap receives nothing, and the refusal names the cap
--   LLD-916  the previous seller stays in lead_events and source_* is untouched
--   LLD-894  the release writes batch_leads.result and closes an empty batch
--   LLD-937  the release notifies the previous seller
--   LLD-1278 the database half: pull, route, distribute and reassign all reach one claim
--
-- Design references
--   LLD.md 4.3 (claim), 4.2 (assign), 4.4 (release), O-DIST-06.R2-R4, S-PIPE-15.R5-R6,
--   S-PIPE-01.R3, S-PIPE-20.R5, D1, D2, D5
--
-- Dependencies
--   0119 (the three functions as they stand), 0160 (crm_resolve_pool_days with the
--   settings step), 0121 (settings.load_cap)
--
-- Behaviour changes to check before deploy
--   1. crm_claim_leads no longer raises refused:over_cap. A call that asks for more
--      than the target can hold now assigns the remainder and returns
--      {assigned, skipped, cap, at_cap}. crm_distribute and crm_reassign return that
--      body unchanged, so a screen that checked for an exception must read at_cap.
--      crm_assign_lead still refuses, because one lead that does not fit is a refusal.
--   2. crm_release_lead now closes the lead's batch when it was the last open row and
--      writes batch_leads.result = 'new' on the row it closes (the column is a
--      lead_status code, and the release leaves the lead at جديد).
--   3. crm_release_lead now writes a notification to the previous seller. A system
--      release (no auth.uid()) notifies; a seller releasing their own lead does not.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-888, LLD-936 — one cap chain, used by both write paths
--
-- 0119:371 and 0119:463 read profiles.load_cap and fell back to a literal 50,
-- skipping settings.load_cap, which 0121 added and which the design makes the
-- company step. The chain here is seller, then company, then the documented 50.
-- ----------------------------------------------------------------------------

create or replace function public.crm_cap_for(p_seller uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $fn$
  select coalesce(
           (select p.load_cap from public.profiles p where p.id = p_seller),
           (select s.load_cap from public.settings s where s.id = 1),
           50)::integer
$fn$;

grant execute on function public.crm_cap_for(uuid) to authenticated;
revoke execute on function public.crm_cap_for(uuid) from public, anon;

-- ----------------------------------------------------------------------------
-- LLD-507, LLD-888, LLD-916, LLD-936, LLD-1278 — crm_claim_leads
--
-- The set form. A batch that does not fit is now a smaller batch, not an error:
-- the caller gets assigned/skipped and the cap it ran into. The previous owner of
-- every lead that moves gets a lead_events row, which is the history the design
-- keeps; source_* is never named here, so it cannot be touched.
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

revoke execute on function public.crm_claim_leads(uuid[], uuid, text, text) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- LLD-888, LLD-936 — crm_assign_lead
--
-- One lead, one owner, one pull. The cap is now the same chain as the claim, and
-- the refusal carries the cap in its detail so a log names the number rather than
-- only the code. The message string is unchanged: the app's dictionary reads
-- err.over_cap, and a changed message would be a second vocabulary.
-- ----------------------------------------------------------------------------

create or replace function public.crm_assign_lead(
  p_lead_id uuid,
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
  v_owner uuid;
  v_clock timestamptz;
  v_cap integer;
  v_owned integer;
  v_pull integer;
begin
  select l.owner_id, l.pool_clock_at into v_owner, v_clock
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if v_me is not null then
    if not public.is_staff() then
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

  -- cooling, and only on a pull: pool_clock_at is the live cooling clock (0104b)
  if p_kind = 'pull' and v_clock is not null and v_clock > now() then
    raise exception 'refused:%', 'cooling' using errcode = 'P0001';
  end if;

  v_cap := public.crm_cap_for(p_to_seller);
  select count(*) into v_owned from public.leads l where l.owner_id = p_to_seller;
  if v_owned >= v_cap then
    raise exception 'refused:%', 'over_cap'
      using errcode = 'P0001',
            detail = format('cap=%s owned=%s', v_cap, v_owned);
  end if;

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = p_to_seller,
         pull_count = coalesce(pull_count, 0) + 1,
         pool_flag = false,
         pool_entered_at = null,
         pool_clock_at = now(),
         private_pool_until = now() + make_interval(days => public.crm_resolve_pool_days(p_to_seller)),
         updated_at = now()
   where id = p_lead_id
   returning pull_count into v_pull;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (p_lead_id, 'owner_change', v_me, p_reason,
          jsonb_build_object('from', v_owner, 'to', p_to_seller,
                             'path', p_kind, 'kind', 'assign'), now());
  perform set_config('crm.internal', 'off', true);

  perform public.crm_audit_write(
    'distribution', 'leads', p_lead_id, 'owner_id',
    v_owner::text, p_to_seller::text,
    jsonb_build_object('from', v_owner, 'to', p_to_seller, 'count', 1,
                       'reason', p_reason, 'path', p_kind, 'cap', v_cap));

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id,
                            'owner_id', p_to_seller, 'pull_count', v_pull);
end $fn$;

grant execute on function public.crm_assign_lead(uuid, uuid, text, text) to authenticated;
revoke execute on function public.crm_assign_lead(uuid, uuid, text, text) from public, anon;

-- ----------------------------------------------------------------------------
-- LLD-894, LLD-937 — crm_release_lead
--
-- The lead goes back to the pool new and ownerless; the meeting and the unit link
-- stay so the history survives. Added here: the batch row the lead closes says why
-- it closed, a batch with no open row left is closed with it, and the seller who
-- held the lead hears about it.
-- ----------------------------------------------------------------------------

create or replace function public.crm_release_lead(
  p_lead_id uuid,
  p_kind text,
  p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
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
  perform set_config('crm.internal', 'off', true);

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
end $fn$;

grant execute on function public.crm_release_lead(uuid, text, text) to authenticated;
revoke execute on function public.crm_release_lead(uuid, text, text) from public, anon;

-- ============================================================================
-- reverse
--
--   drop function if exists public.crm_cap_for(uuid);
--   and re-apply 0119:40-500 for the three functions (crm_resolve_pool_days,
--   crm_assign_lead, crm_claim_leads) and 0119:62-200 for crm_release_lead.
-- ============================================================================
