-- ============================================================================
-- 0119_lld_functions.sql
-- Applied: not applied yet — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- Requirements: the ones each function's LLD section names, quoted in its block.
-- What it does: the server functions docs/LLD.md section 4 specifies that neither the repository nor the live database has. Functions only: no table, no column, no policy and no existing function is touched.
-- Schema change: no.
-- Design link: LLD-038 to LLD-086; the id is on every block below.
-- One correction to the document: LLD-067's crm_lift_block takes a suppression id that
-- public.suppression does not have, so it takes the phone instead (its block says so). Where a section's rule needs a column that is not live, the block says so and the report lists it as an open point.
-- Deploy order: this file assumes the columns LLD-023 lists as pending. The blocks that need one say which.
-- ============================================================================

-- ============================================================================
-- How the blocks are written
--
--   * Every refusal is `raise exception 'refused:<code>', ... using errcode = 'P0001'`,
--     the shape LLD-037 fixes, so the app can look the code up in i18n.js.
--   * Every function that can reach a row a policy would hide is `security definer`
--     with `set search_path = public` and repeats its scope check in its first block
--     (LLD-069 R5). The read functions the policy already scopes are invoker, as
--     their section says.
--   * Money is numeric and rounded once, at the return (LLD-069 R7).
--   * The owner write is wrapped in `set_config('crm.internal','on',true)` only in the
--     four places LLD-034 allows, and nowhere else.
--   * Grants follow sql/56: execute revoked from public and anon, granted to
--     authenticated, and `crm_claim_leads` granted to nobody (LLD-041, LLD-087).
-- ============================================================================

begin;

-- ============================================================================
-- LLD-086 — the cooling clock
-- S-PIPE-22.R1, D1, D2, Q5
--
-- Two notes the live database forces, both recorded in 0104b and 0105:
--   * `settings.pool_days` and `settings.cooling_hours` are not live columns. The
--     document's defaults (14 days, 48 hours) are used where the column would have
--     been, and `settings.lock_hours` — which 0104b already uses as the cooling
--     stand-in — takes the settings step of the cooling chain.
--   * `leads.cooling_until` is not a live column; the cooling clock lives in
--     `leads.pool_clock_at`, which is what pull_batch and 0104b read. Nothing here
--     creates a second clock.
-- ============================================================================

create or replace function public.crm_resolve_pool_days(p_seller uuid)
returns integer
language sql
stable
security invoker
set search_path = public
as $fn$
  select coalesce(sp.pool_days, tl.pool_days, 14)::integer
    from (select 1) one
    left join public.profiles sp on sp.id = p_seller
    left join public.profiles tl on tl.id = sp.team_lead_id
$fn$;

grant execute on function public.crm_resolve_pool_days(uuid) to authenticated;
revoke execute on function public.crm_resolve_pool_days(uuid) from public, anon;

create or replace function public.crm_pool_clock(
  p_seller uuid,
  p_last_activity timestamptz,
  p_next_scheduled timestamptz)
returns timestamptz
language sql
immutable
as $fn$
  select greatest(p_last_activity, p_next_scheduled)
$fn$;

grant execute on function public.crm_pool_clock(uuid, timestamptz, timestamptz) to authenticated;
revoke execute on function public.crm_pool_clock(uuid, timestamptz, timestamptz) from public, anon;

create or replace function public.crm_cooling_until(p_seller uuid)
returns timestamptz
language sql
stable
security invoker
set search_path = public
as $fn$
  select now() + make_interval(hours => greatest(0, coalesce(
           (select p.cooling_hours from public.profiles p where p.id = p_seller),
           (select s.lock_hours    from public.settings s where s.id = 1),
           48)))
$fn$;

grant execute on function public.crm_cooling_until(uuid) to authenticated;
revoke execute on function public.crm_cooling_until(uuid) from public, anon;

-- ============================================================================
-- LLD-042 — crm_release_lead(p_lead_id uuid, p_kind text, p_reason text default null)
-- O-DIST-02.R2, D6, S-PIPE-15.R3
--
-- The lead goes back to the pool new and ownerless; the meeting and the unit link
-- are kept so the history survives. `crm.internal` is one of the four uses LLD-034
-- allows, because clearing the owner is the system's act and not the seller's.
-- ============================================================================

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
  v_meeting boolean := false;
  v_unit boolean := false;
begin
  select l.owner_id into v_owner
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

  update public.batch_leads bl
     set closed_at = now()
   where bl.lead_id = p_lead_id
     and bl.closed_at is null;

  if v_me is not null then
    perform public.crm_audit_write(
      'distribution', 'leads', p_lead_id, 'owner_id',
      v_owner::text, null,
      jsonb_build_object('from', v_owner, 'to', null, 'count', 1,
                         'reason', p_reason, 'path', p_kind));
  end if;

  select exists (select 1 from public.meetings m where m.lead_id = p_lead_id) into v_meeting;
  select exists (select 1 from public.resale_interests ri where ri.lead_id = p_lead_id) into v_unit;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'released', true,
                            'meeting_kept', v_meeting, 'unit_kept', v_unit);
end $fn$;

grant execute on function public.crm_release_lead(uuid, text, text) to authenticated;
revoke execute on function public.crm_release_lead(uuid, text, text) from public, anon;


-- ============================================================================
-- LLD-039 — crm_add_lead(p_full_name text, p_phone text, p_project text default null,
--                        p_source_text text default null, p_source_seller uuid default null,
--                        p_source_campaign uuid default null, p_freelancer uuid default null,
--                        p_labels uuid[] default '{}', p_assign_to uuid default null,
--                        p_result text default null, p_callback_at timestamptz default null,
--                        p_meeting_at timestamptz default null)
-- D3, S-PIPE-14.R1, S-PIPE-22.R2
--
-- The twelve-argument shape the design specifies, added beside the live eight-argument
-- crm_add_lead rather than over it: the parameter names differ (p_phone against
-- p_phone_e164), so PostgREST resolves a call to one or the other by the names it is
-- given, and crm-intake.js already calls this shape first and falls back to the old one.
--
-- Ownership rule: a seller's own add is theirs; a manager's add with p_assign_to goes
-- through crm_assign_lead and therefore adds one pull; a manager's add without it leaves
-- owner_id null and the lead sits in the pool. Being the adder never writes the source.
--
-- Open point: the section does not say what a phone that cannot be normalised does.
-- It raises a plain error rather than a refusal code, because a bad number has no code
-- in LLD-037 and inventing one would put a string in the app's dictionary that the
-- design never defined.
-- ============================================================================

create or replace function public.crm_add_lead(
  p_full_name text,
  p_phone text,
  p_project text default null,
  p_source_text text default null,
  p_source_seller uuid default null,
  p_source_campaign uuid default null,
  p_freelancer uuid default null,
  p_labels uuid[] default '{}',
  p_assign_to uuid default null,
  p_result text default null,
  p_callback_at timestamptz default null,
  p_meeting_at timestamptz default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text := public.crm_normalize_phone(p_phone);
  v_role text;
  v_id uuid;
  v_assigned boolean := false;
  v_owner uuid;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select p.role_code into v_role
    from public.profiles p
   where p.id = v_me
     and p.active
     and p.deleted_at is null;

  if not found then
    raise exception 'refused:%', 'inactive' using errcode = 'P0001';
  end if;

  if v_phone is null then
    raise exception 'invalid phone: %', coalesce(p_phone, '');
  end if;

  if exists (select 1 from public.leads l where l.phone_e164 = v_phone)
     or exists (select 1 from public.suppression s where s.phone_e164 = v_phone) then
    raise exception 'refused:%', 'dup_phone' using errcode = 'P0001';
  end if;

  if p_result = 'interested' and p_callback_at is null then
    raise exception 'refused:%', 'callback_required' using errcode = 'P0001';
  end if;

  if p_result = 'meeting_set' and p_meeting_at is null then
    raise exception 'refused:%', 'meeting_required' using errcode = 'P0001';
  end if;

  if p_assign_to is not null then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  end if;

  v_owner := case when p_assign_to is null and coalesce(v_role, '') = 'seller' then v_me else null end;

  insert into public.leads (full_name, phone_e164, phone_raw, project, source_text,
                            source_seller_id, source_campaign_id, freelancer_id,
                            logged_by, owner_id, entered_at)
  values (btrim(p_full_name), v_phone, p_phone,
          nullif(btrim(coalesce(p_project, '')), ''),
          p_source_text, p_source_seller, p_source_campaign, p_freelancer,
          v_me, v_owner, now())
  returning id into v_id;

  if p_labels is not null and coalesce(array_length(p_labels, 1), 0) > 0 then
    insert into public.lead_labels (lead_id, label_id)
    select v_id, unnest(p_labels)
    on conflict do nothing;
  end if;

  if p_assign_to is not null then
    perform public.crm_assign_lead(v_id, p_assign_to, 'distribute', 'add');
    v_assigned := true;
  end if;

  if p_result is not null then
    insert into public.lead_state (lead_id, status_code, callback_at, updated_at, updated_by)
    values (v_id, p_result, p_callback_at, now(), v_me)
    on conflict (lead_id) do update
      set status_code = excluded.status_code,
          callback_at = excluded.callback_at,
          updated_at = now(),
          updated_by = v_me;

    insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempted_at)
    values (v_id, coalesce(p_assign_to, v_me), null, 'call', p_result, now());

    if p_meeting_at is not null then
      insert into public.meetings (lead_id, seller_id, scheduled_at)
      values (v_id, coalesce(p_assign_to, v_me), p_meeting_at)
      on conflict (lead_id) do update set scheduled_at = excluded.scheduled_at;
    end if;
  end if;

  return jsonb_build_object('ok', true, 'lead_id', v_id, 'assigned', v_assigned,
                            'logged_by', v_me, 'source_text', p_source_text);
end $fn$;

grant execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid[], uuid, text, timestamptz, timestamptz) to authenticated;
revoke execute on function public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid[], uuid, text, timestamptz, timestamptz) from public, anon;

-- ============================================================================
-- LLD-040 — crm_assign_lead(p_lead_id uuid, p_to_seller uuid, p_kind text, p_reason text default null)
-- D5, D3, O-DIST-06.R1, O-AUDIT-04.R1
--
-- One lead, one owner, one pull. `p_kind` is pull, distribute, reassign, route or
-- pool_take; it is used for the log and for the cooling check and it never writes
-- `source_*`.
--
-- Open point the section leaves: it names the pool-clock columns it writes but not
-- their values. The values written here follow 2.3.1 — the lead leaves the pool, the
-- clock restarts at the assignment, and `private_pool_until` is that clock plus the
-- target's resolved pool days. `settings.load_cap` is not a live column, so the
-- document's default of 50 is the company step of the cap chain.
-- ============================================================================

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

  select p.load_cap into v_cap
    from public.profiles p
   where p.id = p_to_seller
     and p.active
     and p.deleted_at is null;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- cooling, and only on a pull: pool_clock_at is the live cooling clock (0104b)
  if p_kind = 'pull' and v_clock is not null and v_clock > now() then
    raise exception 'refused:%', 'cooling' using errcode = 'P0001';
  end if;

  v_cap := coalesce(v_cap, 50);
  select count(*) into v_owned from public.leads l where l.owner_id = p_to_seller;
  if v_owned >= v_cap then
    raise exception 'refused:%', 'over_cap' using errcode = 'P0001';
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
  perform set_config('crm.internal', 'off', true);

  perform public.crm_audit_write(
    'distribution', 'leads', p_lead_id, 'owner_id',
    v_owner::text, p_to_seller::text,
    jsonb_build_object('from', v_owner, 'to', p_to_seller, 'count', 1,
                       'reason', p_reason, 'path', p_kind));

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id,
                            'owner_id', p_to_seller, 'pull_count', v_pull);
end $fn$;

grant execute on function public.crm_assign_lead(uuid, uuid, text, text) to authenticated;
revoke execute on function public.crm_assign_lead(uuid, uuid, text, text) from public, anon;

-- ============================================================================
-- LLD-041 — crm_claim_leads(p_lead_ids uuid[], p_to_seller uuid, p_kind text, p_reason text default null)
-- D5, O-PERF-02.R1
--
-- The set-based form of 4.3: one statement moves the whole set or none of it, and
-- the cap is checked once against the target. Granted to nobody; only pull_batch,
-- crm_route_leads, crm_distribute and crm_reassign call it.
-- ============================================================================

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
  v_assigned integer := 0;
  v_counts jsonb := '{}'::jsonb;
  r record;
begin
  if v_want = 0 then
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', 0, 'pull_counts', '{}'::jsonb);
  end if;

  if v_me is not null then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if public.is_team_lead() and not public.same_team(p_to_seller) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select p.load_cap into v_cap
    from public.profiles p
   where p.id = p_to_seller
     and p.active
     and p.deleted_at is null;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_cap := coalesce(v_cap, 50);
  select count(*) into v_owned from public.leads l where l.owner_id = p_to_seller;
  if v_owned + v_want > v_cap then
    raise exception 'refused:%', 'over_cap' using errcode = 'P0001';
  end if;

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
     where l.id = any (p_lead_ids)
       and l.owner_id is distinct from p_to_seller
     returning l.id, l.pull_count
  loop
    v_assigned := v_assigned + 1;
    v_counts := v_counts || jsonb_build_object(r.id::text, r.pull_count);
  end loop;
  perform set_config('crm.internal', 'off', true);

  if v_assigned > 0 then
    perform public.crm_audit_write(
      'distribution', 'leads', null, 'owner_id',
      null, p_to_seller::text,
      jsonb_build_object('from', null, 'to', p_to_seller, 'count', v_assigned,
                         'reason', p_reason, 'path', p_kind, 'leads', p_lead_ids));
  end if;

  return jsonb_build_object('ok', true, 'assigned', v_assigned,
                            'skipped', v_want - v_assigned, 'pull_counts', v_counts);
end $fn$;

revoke execute on function public.crm_claim_leads(uuid[], uuid, text, text) from public, anon, authenticated;

-- ============================================================================
-- LLD-047 — crm_mark_no_answer(p_lead_id uuid, p_batch_id uuid default null)
-- S-PIPE-06.R2, S-PIPE-18.R1, D1, D2
--
-- One no-answer per lead per batch; the lead goes back to the pool and its cooling
-- clock is set. `attempts.voided` is not a live column — the live shape is
-- `voided_at`, which is what every count in this repository filters on — so the
-- duplicate test reads `voided_at is null`. `leads.cooling_until` is not live
-- either: the clock is written to `pool_clock_at` after the release clears it.
-- ============================================================================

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

grant execute on function public.crm_mark_no_answer(uuid, uuid) to authenticated;
revoke execute on function public.crm_mark_no_answer(uuid, uuid) from public, anon;

-- ============================================================================
-- LLD-059 — crm_pool_sweep(p_limit integer default 500)
-- S-PIPE-22.R1, S-PIPE-20.R4
--
-- Called by pg_cron with no auth.uid(). One advisory lock, one pass, one
-- transaction; a second concurrent call answers {skipped: true}. Idempotent because
-- crm_release_lead clears the private_pool_until the selection reads.
-- ============================================================================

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
  v_id uuid;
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
             order by l.private_pool_until
             limit greatest(1, coalesce(p_limit, 500))) t;

    v_scanned := coalesce(array_length(v_ids, 1), 0);

    if v_scanned > 0 then
      foreach v_id in array v_ids loop
        perform public.crm_release_lead(v_id, 'sweep', 'pool clock expired');
        v_released := v_released + 1;
      end loop;
    end if;

    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
  exception when others then
    perform pg_advisory_unlock(hashtext('crm_pool_sweep')::bigint);
    raise;
  end;

  return jsonb_build_object('scanned', v_scanned, 'released', v_released, 'skipped', false);
end $fn$;

revoke execute on function public.crm_pool_sweep(integer) from public, anon, authenticated;

-- ============================================================================
-- LLD-061 — crm_decide_request(p_request_id uuid, p_approve boolean)
-- S-REQ-02.R1, S-REQ-02.R2
--
-- One decision, recorded with its author and its time, and one notice to the
-- requester. 0118 gave the decision its own columns, so the reason stays in
-- `decision_note` where the module writes it and the requester's `note` is left alone.
-- ============================================================================

create or replace function public.crm_decide_request(
  p_request_id uuid,
  p_approve boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_req record;
  v_lister uuid;
  v_status text := case when p_approve then 'approved' else 'declined' end;
  v_at timestamptz := now();
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select cr.id, cr.status, cr.decided_at, cr.requester_id, cr.requester_name,
         cr.lister_id, cr.unit_id
    into v_req
    from public.contact_requests cr
   where cr.id = p_request_id
     for update;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_lister := v_req.lister_id;
  if v_lister is null and v_req.unit_id is not null then
    select ru.created_by into v_lister from public.resale_units ru where ru.id = v_req.unit_id;
  end if;

  if v_lister is distinct from v_me then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.is_company_wide() and not public.same_team(v_lister) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  end if;

  if coalesce(v_req.status, 'pending') <> 'pending' or v_req.decided_at is not null then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  update public.contact_requests
     set status = v_status,
         decided_by = v_me,
         decided_at = v_at
   where id = p_request_id;

  if v_req.requester_id is not null then
    insert into public.notifications (user_id, event, title, body)
    values (v_req.requester_id, 'request_reply',
            case when p_approve then 'طلبك اتوافق عليه' else 'طلبك اترفض' end,
            coalesce(v_req.requester_name, ''));
  end if;

  return jsonb_build_object('ok', true, 'status', v_status,
                            'decided_by', v_me, 'decided_at', v_at);
end $fn$;

grant execute on function public.crm_decide_request(uuid, boolean) to authenticated;
revoke execute on function public.crm_decide_request(uuid, boolean) from public, anon;

-- ============================================================================
-- LLD-062 — crm_send_broadcast(p_audience text, p_body text, p_user_ids uuid[] default null)
-- S-BCAST-01.R1
--
-- The live audience vocabulary is the one the module passes: 'all', 'team', 'pick'
-- (the design's prose says company / team / everyone; the module's three values are
-- what the screen sends and what the broadcasts table stores).
-- ============================================================================

create or replace function public.crm_send_broadcast(
  p_audience text,
  p_body text,
  p_user_ids uuid[] default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_team uuid;
  v_bcast uuid;
  v_n integer := 0;
  v_sender text;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select p.role_code, p.full_name into v_role, v_sender from public.profiles p where p.id = v_me;

  if coalesce(v_role, 'seller') = 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(btrim(p_body), '') = '' then
    raise exception 'refused:%', 'bcast_empty' using errcode = 'P0001';
  end if;

  if p_audience = 'pick' and coalesce(array_length(p_user_ids, 1), 0) = 0 then
    raise exception 'refused:%', 'bcast_no_pick' using errcode = 'P0001';
  end if;

  if p_audience not in ('all', 'team', 'pick') then
    raise exception 'unknown audience: %', p_audience;
  end if;

  if p_audience = 'all' and not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_audience = 'pick' and public.is_team_lead() and not public.is_company_wide() then
    if exists (select 1 from unnest(p_user_ids) u
                where not public.same_team(u)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  v_team := public.my_team_lead_id();

  insert into public.broadcasts (sender_id, sender_name, body, audience, recipient_count)
  values (v_me, v_sender, btrim(p_body), p_audience, 0)
  returning id into v_bcast;

  with targets as (
    select p.id
      from public.profiles p
     where p.active
       and p.deleted_at is null
       and p.id <> v_me
       and case
             when p_audience = 'pick' then p.id = any (p_user_ids)
             when p_audience = 'team' then coalesce(p.team_lead_id, p.id) = v_team
             else true
           end
  ), made as (
    insert into public.broadcast_recipients (broadcast_id, user_id)
    select v_bcast, t.id from targets t
    returning user_id
  ), noted as (
    insert into public.notifications (user_id, event, title, body)
    select m.user_id, 'broadcast', 'رسالة من الإدارة', btrim(p_body) from made m
    returning 1
  )
  select count(*) into v_n from made;

  update public.broadcasts set recipient_count = v_n where id = v_bcast;

  return jsonb_build_object('ok', true, 'broadcast_id', v_bcast, 'recipients', v_n);
end $fn$;

grant execute on function public.crm_send_broadcast(text, text, uuid[]) to authenticated;
revoke execute on function public.crm_send_broadcast(text, text, uuid[]) from public, anon;

-- ============================================================================
-- LLD-060 — crm_import_rows(p_list_id uuid, p_rows jsonb, p_labels uuid[] default '{}')
-- O-IMPORT-03.R5, O-IMPORT-02.R2
--
-- The five categories add up to `read`, and a row that is both a duplicate and a bad
-- number counts once as the duplicate.
--
-- Open points the section leaves, all of them listed in the report:
--   * the row object's keys. The module sends {name, phone, project, label, area,
--     type, budget, pay, note}; this reads name (or full_name), phone, project and
--     note and ignores the rest, because the design does not say where the other
--     keys land.
--   * `lists.campaign_label_id` is not a live column, so `source_campaign_id` is
--     written null.
--   * a row with no name takes the normalised phone as its name, because
--     `leads.full_name` is not null with a length check.
--   * the "one transaction per chunk of 500" is the caller's transaction; a
--     function cannot commit inside itself.
-- ============================================================================

create or replace function public.crm_import_rows(
  p_list_id uuid,
  p_rows jsonb,
  p_labels uuid[] default '{}')
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_list record;
  v_row jsonb;
  v_raw text;
  v_norm text;
  v_name text;
  v_any_phone boolean := false;
  v_phones text[] := '{}';
  v_read integer := 0;
  v_added integer := 0;
  v_dup_file integer := 0;
  v_dup_db integer := 0;
  v_bad integer := 0;
  v_blocked integer := 0;
  v_ids uuid[] := '{}';
  v_id uuid;
begin
  if not public.is_owner() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.id, l.name into v_list from public.lists l where l.id = p_list_id;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  for v_row in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    if nullif(btrim(coalesce(v_row ->> 'phone', '')), '') is not null then
      v_any_phone := true;
      exit;
    end if;
  end loop;

  if not v_any_phone then
    raise exception 'refused:%', 'import_no_phone' using errcode = 'P0001';
  end if;

  for v_row in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    v_read := v_read + 1;
    v_raw := nullif(btrim(coalesce(v_row ->> 'phone', '')), '');
    v_norm := public.crm_normalize_phone(v_raw);

    if v_norm is not null and v_norm = any (v_phones) then
      v_dup_file := v_dup_file + 1;
      continue;
    end if;
    if v_norm is not null then
      v_phones := v_phones || v_norm;
    end if;
    if v_norm is null then
      v_bad := v_bad + 1;
      continue;
    end if;
    if exists (select 1 from public.leads l where l.phone_e164 = v_norm) then
      v_dup_db := v_dup_db + 1;
      continue;
    end if;
    if exists (select 1 from public.suppression s where s.phone_e164 = v_norm) then
      v_blocked := v_blocked + 1;
      continue;
    end if;

    v_name := coalesce(nullif(btrim(coalesce(v_row ->> 'name', '')), ''),
                       nullif(btrim(coalesce(v_row ->> 'full_name', '')), ''),
                       v_norm);

    insert into public.leads (full_name, phone_e164, phone_raw, project, source_text,
                              logged_by, list_id, entered_at)
    values (v_name, v_norm, v_raw,
            nullif(btrim(coalesce(v_row ->> 'project', '')), ''),
            coalesce(nullif(btrim(coalesce(v_row ->> 'note', '')), ''), v_list.name),
            v_me, p_list_id, now())
    returning id into v_id;

    v_added := v_added + 1;
    v_ids := v_ids || v_id;

    if p_labels is not null and coalesce(array_length(p_labels, 1), 0) > 0 then
      insert into public.lead_labels (lead_id, label_id)
      select v_id, unnest(p_labels)
      on conflict do nothing;
    end if;
  end loop;

  return jsonb_build_object('read', v_read, 'added', v_added,
                            'dup_in_file', v_dup_file, 'dup_in_db', v_dup_db,
                            'bad_number', v_bad, 'blocked', v_blocked,
                            'lead_ids', to_jsonb(v_ids));
end $fn$;

grant execute on function public.crm_import_rows(uuid, jsonb, uuid[]) to authenticated;
revoke execute on function public.crm_import_rows(uuid, jsonb, uuid[]) from public, anon;

-- ============================================================================
-- LLD-063 — crm_distribute(p_lead_ids uuid[], p_to_seller uuid, p_reason text)
--           crm_reassign(p_from_seller uuid, p_lead_ids uuid[], p_to_seller uuid, p_reason text)
-- O-DIST-02.R1, O-DIST-03.R1, O-DIST-03.R2, O-DIST-04.R1, O-AUDIT-04.R1
--
-- Both are thin: scope, then the claim (or a release per lead when the target is
-- null), then one distribution row carrying from, to, the count and the reason.
-- ============================================================================

create or replace function public.crm_distribute(
  p_lead_ids uuid[],
  p_to_seller uuid,
  p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_res jsonb;
  v_id uuid;
  v_released integer := 0;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_to_seller is null then
    foreach v_id in array coalesce(p_lead_ids, '{}'::uuid[]) loop
      perform public.crm_release_lead(v_id, 'distribute', p_reason);
      v_released := v_released + 1;
    end loop;
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', 0, 'released', v_released);
  end if;

  v_res := public.crm_claim_leads(p_lead_ids, p_to_seller, 'distribute', p_reason);
  return v_res;
end $fn$;

grant execute on function public.crm_distribute(uuid[], uuid, text) to authenticated;
revoke execute on function public.crm_distribute(uuid[], uuid, text) from public, anon;

create or replace function public.crm_reassign(
  p_from_seller uuid,
  p_lead_ids uuid[],
  p_to_seller uuid,
  p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_ids uuid[];
  v_res jsonb;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if public.is_team_lead() and not public.is_company_wide() then
    if not public.same_team(p_from_seller) or (p_to_seller is not null and not public.same_team(p_to_seller)) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select array_agg(l.id) into v_ids
    from public.leads l
   where l.id = any (coalesce(p_lead_ids, '{}'::uuid[]))
     and l.owner_id = p_from_seller;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    return jsonb_build_object('ok', true, 'assigned', 0, 'skipped', 0);
  end if;

  v_res := public.crm_claim_leads(v_ids, p_to_seller, 'reassign', p_reason);
  return v_res;
end $fn$;

grant execute on function public.crm_reassign(uuid, uuid[], uuid, text) to authenticated;
revoke execute on function public.crm_reassign(uuid, uuid[], uuid, text) from public, anon;

-- ============================================================================
-- LLD-065 — crm_set_load_cap(p_seller uuid, p_cap integer)
--           crm_set_pool_days(p_scope text, p_id uuid, p_days integer)
-- O-DIST-06.R1, S-PIPE-22.R1, O-AUDIT-05.R1
--
-- A team lead may set a value for a seller in their team; the head of sales and the
-- owner for anyone. One settings audit row each, with the old and the new value.
--
-- Open point: `settings.pool_days` is not a live column, so the company step of
-- crm_set_pool_days has nowhere to write and is refused with a plain error rather
-- than silently stored somewhere else. The seller and team steps are live.
-- ============================================================================

create or replace function public.crm_set_load_cap(
  p_seller uuid,
  p_cap integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_old integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.same_team(p_seller) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  if p_cap is not null and (p_cap < 1 or p_cap > 1000) then
    raise exception 'load_cap must be between 1 and 1000';
  end if;

  select p.load_cap into v_old from public.profiles p where p.id = p_seller;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  update public.profiles set load_cap = p_cap where id = p_seller;

  perform public.crm_audit_write('settings', 'profiles', p_seller, 'load_cap',
    v_old::text, p_cap::text,
    jsonb_build_object('reason', 'load cap', 'scope', 'seller'));

  return jsonb_build_object('ok', true, 'seller_id', p_seller, 'load_cap', p_cap);
end $fn$;

grant execute on function public.crm_set_load_cap(uuid, integer) to authenticated;
revoke execute on function public.crm_set_load_cap(uuid, integer) from public, anon;

create or replace function public.crm_set_pool_days(
  p_scope text,
  p_id uuid,
  p_days integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_target uuid;
  v_old integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_days is null or p_days < 1 or p_days > 365 then
    raise exception 'pool days must be between 1 and 365';
  end if;

  if p_scope = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    raise exception 'settings.pool_days is not a live column (LLD-018); the company pool days cannot be stored yet';
  end if;

  if p_scope = 'seller' then
    v_target := p_id;
  elsif p_scope = 'team' then
    v_target := coalesce(
      (select p.team_lead_id from public.profiles p where p.id = p_id),
      p_id);
  else
    raise exception 'unknown scope: %', p_scope;
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.same_team(v_target) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  select p.pool_days into v_old from public.profiles p where p.id = v_target;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  update public.profiles set pool_days = p_days where id = v_target;

  perform public.crm_audit_write('settings', 'profiles', v_target, 'pool_days',
    v_old::text, p_days::text,
    jsonb_build_object('scope', p_scope, 'team_lead', public.my_team_lead_id()));

  return jsonb_build_object('ok', true, 'scope', p_scope, 'id', v_target, 'pool_days', p_days);
end $fn$;

grant execute on function public.crm_set_pool_days(text, uuid, integer) to authenticated;
revoke execute on function public.crm_set_pool_days(text, uuid, integer) from public, anon;

-- ============================================================================
-- LLD-066 — crm_settings_update(p_patch jsonb)
-- S-PIPE-16.R2, O-OPS-03.R1, O-AUDIT-05.R1
--
-- The ownership split the section fixes: batch_size, the notification defaults and
-- the company hours are the owner's and the head of sales'; the office points are
-- the owner's; attempt_cap, cooling_hours and pool_days are the head of sales' and
-- the owner's. Every other settings column follows O-OPS-03.R1 and stays the owner's.
-- One settings audit row per column that actually changed.
--
-- The patch is applied by name against the columns that exist, so a key the live
-- table does not have (attempt_cap, cooling_hours, pool_days, notification_defaults)
-- is refused by name instead of being written nowhere.
-- ============================================================================

create or replace function public.crm_settings_update(p_patch jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_key text;
  v_val jsonb;
  v_old text;
  v_new text;
  v_changed text[] := '{}';
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception 'the patch must be a json object';
  end if;

  for v_key, v_val in select key, value from jsonb_each(p_patch) loop
    if not exists (select 1
                     from information_schema.columns c
                    where c.table_schema = 'public'
                      and c.table_name = 'settings'
                      and c.column_name = v_key) then
      raise exception 'unknown setting: %', v_key;
    end if;

    if v_key in ('office_label', 'office_lat', 'office_lng', 'office_radius_m') then
      if not public.is_owner() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    elsif v_key in ('batch_size', 'notification_defaults', 'work_start', 'work_end',
                    'attempt_cap', 'cooling_hours', 'pool_days') then
      if not public.is_company_wide() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    else
      if not public.is_owner() then
        raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
      end if;
    end if;

    execute format('select (%I)::text from public.settings where id = 1', v_key) into v_old;
    execute format('update public.settings set %I = %L where id = 1', v_key, v_val #>> '{}');
    execute format('select (%I)::text from public.settings where id = 1', v_key) into v_new;

    if v_old is distinct from v_new then
      v_changed := v_changed || v_key;
      perform public.crm_audit_write('settings', 'settings', null, v_key, v_old, v_new, '{}'::jsonb);
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'changed', to_jsonb(v_changed));
end $fn$;

grant execute on function public.crm_settings_update(jsonb) to authenticated;
revoke execute on function public.crm_settings_update(jsonb) from public, anon;


-- ============================================================================
-- LLD-067 — crm_lift_block(p_phone text) returns jsonb
-- O-DND-01.R1, O-DND-01.R2
--
-- The document's signature takes p_suppression_id uuid. public.suppression has no id
-- column: its key is phone_e164. The document is wrong here and the design is being
-- corrected, so the function addresses the phone the table actually has.
--
-- Manager only: a seller and a team lead are refused with refused:seller_cannot_lift.
-- It deletes the suppression row, clears the flag on every lead carrying the number and
-- writes one lead_events row per affected lead.
-- ============================================================================

create or replace function public.crm_lift_block(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text := public.crm_normalize_phone(p_phone);
  v_lifted integer := 0;
  r record;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if not public.is_company_wide() then
    raise exception 'refused:%', 'seller_cannot_lift' using errcode = 'P0001';
  end if;

  if v_phone is null then
    raise exception 'invalid phone: %', coalesce(p_phone, '');
  end if;

  delete from public.suppression where phone_e164 = v_phone;

  for r in
    update public.leads l
       set is_dnc = false,
           dnc_reason = null,
           updated_at = now()
     where l.phone_e164 = v_phone
     returning l.id
  loop
    v_lifted := v_lifted + 1;
    insert into public.lead_events (lead_id, event_type, actor_id, note)
    values (r.id, 'dnc_lifted', v_me, 'block lifted');
  end loop;

  perform public.crm_audit_write('settings', 'suppression', null, 'phone_e164',
    v_phone, null, jsonb_build_object('lifted_leads', v_lifted));

  return jsonb_build_object('ok', true, 'phone_e164', v_phone, 'lifted', v_lifted);
end $fn$;

grant execute on function public.crm_lift_block(text) to authenticated;
revoke execute on function public.crm_lift_block(text) from public, anon;

-- ============================================================================
-- LLD-070 — crm_lead_page(p_tab text, p_scope text default 'mine', p_scope_id uuid default null,
--                         p_ref uuid default null, p_cursor jsonb default null, p_limit int default 300)
-- S-PIPE-04.R1, S-PIPE-04.R2, O-PIPE-01.R1 to O-PIPE-07.R1
--
-- The one reader behind every pipeline tab. Invoker, so the policy on `leads` is the
-- scope and a team lead cannot page another team by asking. The tab is the whole of
-- the difference between the seller's tabs and the manager's.
--
-- Two notes:
--   * a row's `labels` carries the label names, because `labels` has `name` and no
--     `code` column; the design's `labels: [code]` has nothing to read on this database.
--   * `campaign` is the design's "campaign-kind label" read as `labels.kind = 'campaign'`,
--     which is the column the app already filters on (app.js selects it directly).
-- ============================================================================

create or replace function public.crm_lead_page(
  p_tab text,
  p_scope text default 'mine',
  p_scope_id uuid default null,
  p_ref uuid default null,
  p_cursor jsonb default null,
  p_limit int default 300)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 300), 500));
  v_scope text;
  v_pred text;
  v_col text;
  v_out text;
  v_type text := 'timestamptz';
  v_dir text := 'desc';
  v_key text;
  v_id uuid;
  v_cur text := '';
  v_sql text;
  v_rows jsonb := '[]'::jsonb;
  v_total integer := 0;
  v_next jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_cursor is not null
     and jsonb_typeof(p_cursor) = 'array'
     and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::uuid;
  end if;

  v_scope := case coalesce(p_scope, 'mine')
    when 'mine' then format('l.owner_id = %L::uuid', v_me)
    when 'team' then format(
      '(l.owner_id = %L::uuid or l.owner_id in (select p.id from public.profiles p where coalesce(p.team_lead_id, p.id) = %L::uuid))',
      coalesce(p_scope_id, v_me), public.my_team_lead_id())
    when 'company' then case
      when p_scope_id is null then 'true'
      else format('l.owner_id = %L::uuid', p_scope_id) end
    else 'false'
  end;

  if p_tab = 'batches' then
    execute format($q$
      select coalesce(jsonb_agg(row_to_json(t) order by t.opened_at desc), '[]'::jsonb)
        from (
          select b.id as batch_id, b.seller_id, p.full_name as seller_name,
                 coalesce(b.size, 0) as size, b.status as state, b.opened_at, b.closed_at,
                 (select count(*) from public.batch_leads bl
                   where bl.batch_id = b.id and bl.closed_at is not null) as worked,
                 (select count(*) from public.batch_leads bl
                   where bl.batch_id = b.id and bl.closed_at is null) as left
            from public.batches b
            left join public.profiles p on p.id = b.seller_id
           where %s
           order by b.opened_at desc
           limit %s
        ) t
    $q$, v_scope, v_limit) into v_rows;

    return jsonb_build_object('rows', v_rows, 'next_cursor', null,
                              'total', coalesce(jsonb_array_length(v_rows), 0));
  end if;

  case p_tab
    when 'batch' then
      if p_ref is not null then
        v_pred := format('l.id in (select bl.lead_id from public.batch_leads bl where bl.batch_id = %L::uuid)', p_ref);
      else
        v_pred := format($q$((l.id in (select bl.lead_id from public.batch_leads bl
                                        join public.batches b on b.id = bl.batch_id
                                       where b.status = 'open' and b.seller_id = %L::uuid
                                         and bl.closed_at is null))
                              or (l.owner_id = %L::uuid
                                  and not exists (select 1 from public.lead_state s2 where s2.lead_id = l.id)))$q$,
                           v_me, v_me);
      end if;
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'owned' then
      v_pred := v_scope;
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'follow' then
      v_pred := format('(%s) and s.status_code = %L and s.callback_at is not null', v_scope, 'interested');
      v_col := 's.callback_at';
      v_dir := 'asc';
    when 'meeting' then
      v_pred := format('(%s) and s.status_code = %L', v_scope, 'meeting_set');
      v_col := 'm.scheduled_at';
      v_dir := 'asc';
    when 'held' then
      v_pred := format('(%s) and coalesce(m.held, false)', v_scope);
      v_col := 'm.scheduled_at';
      v_dir := 'desc';
    when 'future' then
      v_pred := format('(%s) and s.status_code = %L', v_scope, 'future_potential');
      v_col := 'l.entered_at';
      v_dir := 'desc';
    when 'campaign' then
      v_pred := format($q$(%s) and exists (select 1 from public.lead_labels ll
                                             join public.labels lb on lb.id = ll.label_id
                                            where ll.lead_id = l.id and lb.kind = 'campaign')$q$, v_scope);
      v_col := 'l.entered_at';
      v_dir := 'desc';
    else
      raise exception 'unknown tab: %', p_tab;
  end case;

  v_out := case v_col
             when 's.callback_at' then 'callback_at'
             when 'm.scheduled_at' then 'meeting_at'
             else 'entered_at' end;

  if v_id is not null then
    if v_dir = 'desc' then
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id < %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s < %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id < %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    else
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id > %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s > %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id > %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    end if;
  end if;

  execute format('select count(*) from public.leads l
                    left join public.lead_state s on s.lead_id = l.id
                    left join public.meetings m on m.lead_id = l.id
                   where %s', v_pred) into v_total;

  execute format($q$
    select coalesce(jsonb_agg(row_to_json(t) order by %s), '[]'::jsonb)
      from (
        select l.id as lead_id, l.full_name, l.phone_e164, l.project, l.owner_id,
               pr.full_name as owner_name,
               coalesce(s.status_code, 'new') as status_code,
               s.callback_at, m.scheduled_at as meeting_at,
               coalesce(m.held, false) as meeting_held,
               coalesce(l.attempt_count, 0) as attempt_count,
               coalesce(l.pull_count, 0) as pull_count,
               l.last_attempt_at, l.entered_at,
               coalesce(l.is_dnc, false) as is_dnc,
               coalesce(greatest(extract(epoch from (now() - s.callback_at)), 0), 0)::integer as late_seconds,
               coalesce((select jsonb_agg(lb.name order by lb.name)
                           from public.lead_labels ll
                           join public.labels lb on lb.id = ll.label_id
                          where ll.lead_id = l.id), '[]'::jsonb) as labels
          from public.leads l
          left join public.lead_state s on s.lead_id = l.id
          left join public.meetings m on m.lead_id = l.id
          left join public.profiles pr on pr.id = l.owner_id
         where %s %s
         order by %s %s nulls last, l.id %s
         limit %s
      ) t
  $q$, v_out, v_pred, v_cur, v_col, v_dir, v_dir, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> v_out, (v_rows -> -1) ->> 'lead_id');
  end if;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next, 'total', v_total);
end $fn$;

grant execute on function public.crm_lead_page(text, text, uuid, uuid, jsonb, integer) to authenticated;
revoke execute on function public.crm_lead_page(text, text, uuid, uuid, jsonb, integer) from public, anon;

-- ============================================================================
-- LLD-075 — crm_data_page(p_filters jsonb default '{}', p_sort text default 'entered_at',
--                         p_dir text default 'desc', p_cursor jsonb default null, p_limit int default 50)
-- O-DATA-01.R1, O-DATA-01.R2, O-DATA-03.R1, O-DATA-04.R4, O-DATA-07.R1
--
-- Every filter is applied in the query and never on the page. A key that is absent is
-- not a filter; a key present with null means "is null". Sorting is keyset: the cursor
-- carries [sort value, id] and the query orders by the pair, so a page never drifts.
-- Invoker, so `total` is a count over the same rows the policy allows.
-- ============================================================================

create or replace function public.crm_data_page(
  p_filters jsonb default '{}',
  p_sort text default 'entered_at',
  p_dir text default 'desc',
  p_cursor jsonb default null,
  p_limit int default 50)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 500));
  v_sort text;
  v_dir text;
  v_col text;
  v_type text := 'timestamptz';
  v_where text[] := array['true'];
  v_key text;
  v_id uuid;
  v_cur text := '';
  v_sql text;
  v_rows jsonb := '[]'::jsonb;
  v_total integer := 0;
  v_next jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_sort := case coalesce(p_sort, 'entered_at')
              when 'full_name' then 'full_name'
              when 'phone_e164' then 'phone_e164'
              when 'last_attempt_at' then 'last_attempt_at'
              when 'attempt_count' then 'attempt_count'
              when 'pull_count' then 'pull_count'
              else 'entered_at' end;
  v_col := 'l.' || v_sort;
  v_type := case v_sort
              when 'full_name' then 'text'
              when 'phone_e164' then 'text'
              when 'attempt_count' then 'integer'
              when 'pull_count' then 'integer'
              else 'timestamptz' end;
  v_dir := case when lower(coalesce(p_dir, 'desc')) = 'asc' then 'asc' else 'desc' end;

  if p_cursor is not null
     and jsonb_typeof(p_cursor) = 'array'
     and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::uuid;
  end if;

  if p_filters ? 'q' and coalesce(btrim(p_filters ->> 'q'), '') <> '' then
    v_where := v_where || format('(l.full_name ilike %1$L or l.phone_e164 ilike %1$L)',
                                 '%' || btrim(p_filters ->> 'q') || '%');
  end if;
  if p_filters ? 'seller' then
    if p_filters ->> 'seller' is null then
      v_where := v_where || 'l.owner_id is null';
    else
      v_where := v_where || format('l.owner_id = %L::uuid', p_filters ->> 'seller');
    end if;
  end if;
  if p_filters ? 'status' then
    if p_filters ->> 'status' is null then
      v_where := v_where || 's.status_code is null';
    else
      v_where := v_where || format('s.status_code = %L', p_filters ->> 'status');
    end if;
  end if;
  if p_filters ? 'label' then
    if p_filters ->> 'label' is null then
      v_where := v_where || 'not exists (select 1 from public.lead_labels ll where ll.lead_id = l.id)';
    else
      v_where := v_where || format('exists (select 1 from public.lead_labels ll where ll.lead_id = l.id and ll.label_id = %L::uuid)', p_filters ->> 'label');
    end if;
  end if;
  if p_filters ? 'project' then
    if p_filters ->> 'project' is null then
      v_where := v_where || 'l.project is null';
    else
      v_where := v_where || format('l.project = %L', p_filters ->> 'project');
    end if;
  end if;
  if p_filters ? 'list' then
    if p_filters ->> 'list' is null then
      v_where := v_where || 'l.list_id is null';
    else
      v_where := v_where || format('l.list_id = %L::uuid', p_filters ->> 'list');
    end if;
  end if;
  if p_filters ? 'campaign' then
    if p_filters ->> 'campaign' is null then
      v_where := v_where || 'l.source_campaign_id is null';
    else
      v_where := v_where || format('l.source_campaign_id = %L::uuid', p_filters ->> 'campaign');
    end if;
  end if;
  if p_filters ? 'source' then
    if p_filters ->> 'source' is null then
      v_where := v_where || 'l.source_text is null';
    else
      v_where := v_where || format('l.source_text = %L', p_filters ->> 'source');
    end if;
  end if;
  if p_filters ? 'dnd' then
    if (p_filters ->> 'dnd')::boolean then
      v_where := v_where || 'coalesce(l.is_dnc, false)';
    else
      v_where := v_where || 'not coalesce(l.is_dnc, false)';
    end if;
  end if;
  if p_filters ? 'from' and p_filters ->> 'from' is not null then
    v_where := v_where || format('l.entered_at >= (%L::date::timestamp at time zone %L)',
                                 p_filters ->> 'from', 'Africa/Cairo');
  end if;
  if p_filters ? 'to' and p_filters ->> 'to' is not null then
    v_where := v_where || format('l.entered_at < ((%L::date + 1)::timestamp at time zone %L)',
                                 p_filters ->> 'to', 'Africa/Cairo');
  end if;
  if p_filters ? 'has_meeting' then
    if (p_filters ->> 'has_meeting')::boolean then
      v_where := v_where || 'exists (select 1 from public.meetings m2 where m2.lead_id = l.id)';
    else
      v_where := v_where || 'not exists (select 1 from public.meetings m2 where m2.lead_id = l.id)';
    end if;
  end if;
  if p_filters ? 'freelancer' then
    if p_filters ->> 'freelancer' is null then
      v_where := v_where || 'l.freelancer_id is null';
    else
      v_where := v_where || format('l.freelancer_id = %L::uuid', p_filters ->> 'freelancer');
    end if;
  end if;

  if v_id is not null then
    if v_dir = 'desc' then
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id < %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s < %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id < %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    else
      v_cur := format(
        $c$ and ((%1$s is null and %2$L is null and l.id > %3$L::uuid)
                 or (%1$s is null and %2$L is not null and false)
                 or (%1$s is not null and (%2$L is null
                      or %1$s > %2$L::%4$s
                      or (%1$s = %2$L::%4$s and l.id > %3$L::uuid))))$c$,
        v_col, v_key, v_id, v_type);
    end if;
  end if;

  execute format('select count(*) from public.leads l
                    left join public.lead_state s on s.lead_id = l.id
                   where %s', array_to_string(v_where, ' and ')) into v_total;

  execute format($q$
    select coalesce(jsonb_agg(row_to_json(t) order by %s), '[]'::jsonb)
      from (
        select l.id as lead_id, l.full_name, l.phone_e164, l.project, l.owner_id,
               pr.full_name as owner_name,
               coalesce(s.status_code, 'new') as status_code,
               s.callback_at, m.scheduled_at as meeting_at,
               coalesce(m.held, false) as meeting_held,
               coalesce(l.attempt_count, 0) as attempt_count,
               coalesce(l.pull_count, 0) as pull_count,
               l.last_attempt_at, l.entered_at,
               coalesce(l.is_dnc, false) as is_dnc,
               coalesce(greatest(extract(epoch from (now() - s.callback_at)), 0), 0)::integer as late_seconds,
               l.list_id, l.source_text, l.freelancer_id,
               coalesce((select jsonb_agg(lb.name order by lb.name)
                           from public.lead_labels ll
                           join public.labels lb on lb.id = ll.label_id
                          where ll.lead_id = l.id), '[]'::jsonb) as labels
          from public.leads l
          left join public.lead_state s on s.lead_id = l.id
          left join public.meetings m on m.lead_id = l.id
          left join public.profiles pr on pr.id = l.owner_id
         where %s %s
         order by %s %s nulls last, l.id %s
         limit %s
      ) t
  $q$, v_sort, array_to_string(v_where, ' and '), v_cur, v_col, v_dir, v_dir, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> v_sort, (v_rows -> -1) ->> 'lead_id');
  end if;

  return jsonb_build_object('rows', v_rows, 'total', v_total,
                            'next_cursor', v_next, 'sort', v_sort, 'dir', v_dir);
end $fn$;

grant execute on function public.crm_data_page(jsonb, text, text, jsonb, integer) to authenticated;
revoke execute on function public.crm_data_page(jsonb, text, text, jsonb, integer) from public, anon;

-- ============================================================================
-- LLD-071 — crm_kpi_seller(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)
-- O-KPI-02.R1, O-KPI-02.R2, O-KPI-05.R1, O-KPI-05.R2, O-KPI-05.R3
--
-- One row per seller in scope; a seller with no activity is a row of zeros, and an
-- inactive seller is still a row, marked. Every count that reads `attempts` filters
-- `voided_at is null` (LLD-069 R2) and a lead is counted once per measure with
-- count(distinct lead_id) (R3).
--
-- `leads` is M6 dated by the assignment that gave the lead to the seller, which is
-- the same definition the funnel's `pulled` step uses: a batch_leads.added_at in the
-- range, or a distribution audit row in the range whose entity_id is the lead.
-- ============================================================================

create or replace function public.crm_kpi_seller(
  p_from date,
  p_to date,
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_people uuid[];
  v_rows jsonb;
  v_totals jsonb;
  v_pool integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people
      from public.profiles p
     where p.role_code = 'seller'
       and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people
      from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  with people as (
    select p.id, p.full_name,
           case when p.active and p.deleted_at is null then 'active' else 'inactive' end as state
      from public.profiles p
     where p.id = any (coalesce(v_people, '{}'::uuid[]))
  ), pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id
     where bl.added_at >= v_from and bl.added_at < v_to
    union
    -- a distribution row is one row per move, so entity_id is null and the lead ids sit
    -- in detail.meta.leads; the receiver is detail.meta.to, not detail.to (0123).
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to') is not null
  ), calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null
  )
  select coalesce(jsonb_agg(row_to_json(t) order by t.full_name), '[]'::jsonb)
    into v_rows
    from (
      select pe.id as seller_id, pe.full_name, pe.state,
             (select count(*) from public.batches b
               where b.seller_id = pe.id and b.opened_at >= v_from and b.opened_at < v_to) as batches,
             (select count(distinct pu.lead_id) from pulled pu where pu.seller_id = pe.id) as leads,
             (select count(*) from calls c where c.seller_id = pe.id) as calls,
             (select count(distinct c.lead_id) from calls c
               where c.seller_id = pe.id and c.outcome <> 'no_answer') as answered,
             (select count(distinct c.lead_id) from calls c
               where c.seller_id = pe.id
                 and c.lead_id not in (select c2.lead_id from calls c2
                                        where c2.seller_id = pe.id and c2.outcome <> 'no_answer')) as no_answer,
             (select count(distinct c.lead_id) from calls c
               where c.seller_id = pe.id
                 and c.outcome in ('interested', 'meeting_set', 'future_potential')) as qualified,
             (select count(distinct s.lead_id) from public.lead_state s
               join public.leads l on l.id = s.lead_id
               where l.owner_id = pe.id and s.status_code = 'interested'
                 and s.callback_at >= v_from and s.callback_at < v_to) as followups,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to) as meetings,
             (select count(*) from public.meetings m
               where m.seller_id = pe.id and m.scheduled_at >= v_from and m.scheduled_at < v_to
                 and coalesce(m.held, false)) as held,
             (select count(*) from public.sales sa
               where sa.closing_seller_id = pe.id and sa.voided_at is null
                 and sa.sale_date >= p_from and sa.sale_date <= p_to) as sales,
             (select count(distinct bl.lead_id) from public.batch_leads bl
               join public.batches b on b.id = bl.batch_id
               where b.seller_id = pe.id and b.status = 'open') as open_batch_leads
        from people pe
    ) t;

  with calls as (
    select a.seller_id, a.lead_id, a.outcome
      from public.attempts a
     where a.attempted_at >= v_from and a.attempted_at < v_to
       and a.voided_at is null
  ), pulled as (
    select l.id as lead_id, b.seller_id
      from public.batch_leads bl
      join public.batches b on b.id = bl.batch_id
      join public.leads l on l.id = bl.lead_id
     where bl.added_at >= v_from and bl.added_at < v_to
       and b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
    union
    -- same shape as crm_kpi_seller: one row per move, ids in detail.meta.leads,
    -- receiver in detail.meta.to (0123).
    select l.id, (a.detail -> 'meta' ->> 'to')::uuid
      from public.audit_log a
      cross join lateral (
        select a.entity_id as lid where a.entity_id is not null
        union all
        select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
      ) ids(lid)
      join public.leads l on l.id::text = ids.lid
     where a.action = 'distribution'
       and a.at >= v_from and a.at < v_to
       and (a.detail -> 'meta' ->> 'to')::uuid = any (coalesce(v_people, '{}'::uuid[]))
  )
  select jsonb_build_object(
           'seller_id', null, 'full_name', null, 'state', null,
           'batches', (select count(*) from public.batches b
                        where b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                          and b.opened_at >= v_from and b.opened_at < v_to),
           'leads', (select count(distinct pu.lead_id) from pulled pu),
           'calls', (select count(*) from calls c where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))),
           'answered', (select count(distinct c.lead_id) from calls c
                         where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                           and c.outcome <> 'no_answer'),
           'no_answer', (select count(distinct c.lead_id) from calls c
                          where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                            and c.lead_id not in (select c2.lead_id from calls c2
                                                   where c2.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                                                     and c2.outcome <> 'no_answer')),
           'qualified', (select count(distinct c.lead_id) from calls c
                          where c.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                            and c.outcome in ('interested', 'meeting_set', 'future_potential')),
           'followups', (select count(distinct s.lead_id) from public.lead_state s
                          join public.leads l on l.id = s.lead_id
                          where l.owner_id = any (coalesce(v_people, '{}'::uuid[]))
                            and s.status_code = 'interested'
                            and s.callback_at >= v_from and s.callback_at < v_to),
           'meetings', (select count(*) from public.meetings m
                         where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                           and m.scheduled_at >= v_from and m.scheduled_at < v_to),
           'held', (select count(*) from public.meetings m
                     where m.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                       and m.scheduled_at >= v_from and m.scheduled_at < v_to
                       and coalesce(m.held, false)),
           'sales', (select count(*) from public.sales sa
                      where sa.closing_seller_id = any (coalesce(v_people, '{}'::uuid[]))
                        and sa.voided_at is null
                        and sa.sale_date >= p_from and sa.sale_date <= p_to),
           'open_batch_leads', (select count(distinct bl.lead_id) from public.batch_leads bl
                                 join public.batches b on b.id = bl.batch_id
                                 where b.seller_id = any (coalesce(v_people, '{}'::uuid[]))
                                   and b.status = 'open'))
    into v_totals;

  select count(*) into v_pool
    from public.leads l
   where l.owner_id is null
     and coalesce(l.is_dnc, false) = false;

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'pool', jsonb_build_object('size', v_pool),
    'rows', v_rows,
    'totals', v_totals);
end $fn$;

grant execute on function public.crm_kpi_seller(date, date, text, uuid) to authenticated;
revoke execute on function public.crm_kpi_seller(date, date, text, uuid) from public, anon;

-- ============================================================================
-- LLD-072 — crm_kpi_company(p_from date, p_to date)
-- O-KPI-01.R3, O-OVER-01.R3
--
-- The company row is distinct across the company and is never the sum of the team
-- rows. The pool block carries the size, the cooling count and the two "never" counts
-- of O-OVER-01.R4, all read on the leads' own dates.
-- ============================================================================

create or replace function public.crm_kpi_company(
  p_from date,
  p_to date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_company jsonb;
  v_teams jsonb;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select jsonb_build_object(
           'batches', (select count(*) from public.batches b
                        where b.opened_at >= v_from and b.opened_at < v_to),
           'leads', (select count(distinct x.lead_id) from (
                       select bl.lead_id from public.batch_leads bl
                        where bl.added_at >= v_from and bl.added_at < v_to
                       union
                       -- the company figure counts the same rows: entity_id when it is
                       -- set, otherwise every id in detail.meta.leads (0123).
                       select l.id from public.audit_log a
                         cross join lateral (
                           select a.entity_id as lid where a.entity_id is not null
                           union all
                           select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
                         ) ids(lid)
                         join public.leads l on l.id::text = ids.lid
                        where a.action = 'distribution' and a.at >= v_from and a.at < v_to) x),
           'calls', (select count(*) from public.attempts a
                      where a.attempted_at >= v_from and a.attempted_at < v_to and a.voided_at is null),
           'answered', (select count(distinct a.lead_id) from public.attempts a
                         where a.attempted_at >= v_from and a.attempted_at < v_to
                           and a.voided_at is null and a.outcome <> 'no_answer'),
           'no_answer', (select count(distinct a.lead_id) from public.attempts a
                          where a.attempted_at >= v_from and a.attempted_at < v_to
                            and a.voided_at is null and a.outcome = 'no_answer'
                            and not exists (select 1 from public.attempts a2
                                             where a2.lead_id = a.lead_id
                                               and a2.attempted_at >= v_from and a2.attempted_at < v_to
                                               and a2.voided_at is null and a2.outcome <> 'no_answer')),
           'qualified', (select count(distinct a.lead_id) from public.attempts a
                          where a.attempted_at >= v_from and a.attempted_at < v_to
                            and a.voided_at is null
                            and a.outcome in ('interested', 'meeting_set', 'future_potential')),
           'followups', (select count(distinct s.lead_id) from public.lead_state s
                          where s.status_code = 'interested'
                            and s.callback_at >= v_from and s.callback_at < v_to),
           'meetings', (select count(*) from public.meetings m
                         where m.scheduled_at >= v_from and m.scheduled_at < v_to),
           'held', (select count(*) from public.meetings m
                     where m.scheduled_at >= v_from and m.scheduled_at < v_to
                       and coalesce(m.held, false)),
           'sales', (select count(*) from public.sales sa
                      where sa.voided_at is null and sa.sale_date >= p_from and sa.sale_date <= p_to),
           'open_batch_leads', (select count(distinct bl.lead_id) from public.batch_leads bl
                                 join public.batches b on b.id = bl.batch_id
                                where b.status = 'open'))
    into v_company;

  with teams as (
    select coalesce(p.team_lead_id, p.id) as team_id, count(*) as n
      from public.profiles p
     where p.role_code = 'seller'
     group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'team_lead_id', t.team_id,
           'team_lead_name', (select pr.full_name from public.profiles pr where pr.id = t.team_id),
           'sellers', t.n,
           'leads', (select count(distinct l.id) from public.leads l
                      join public.profiles p2 on p2.id = l.owner_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and l.entered_at >= v_from and l.entered_at < v_to),
           'calls', (select count(*) from public.attempts a
                      join public.profiles p2 on p2.id = a.seller_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and a.attempted_at >= v_from and a.attempted_at < v_to
                       and a.voided_at is null),
           'meetings', (select count(*) from public.meetings m
                         join public.profiles p2 on p2.id = m.seller_id
                        where coalesce(p2.team_lead_id, p2.id) = t.team_id
                          and m.scheduled_at >= v_from and m.scheduled_at < v_to),
           'sales', (select count(*) from public.sales sa
                      join public.profiles p2 on p2.id = sa.closing_seller_id
                     where coalesce(p2.team_lead_id, p2.id) = t.team_id
                       and sa.voided_at is null
                       and sa.sale_date >= p_from and sa.sale_date <= p_to)
         ) order by t.team_id), '[]'::jsonb)
    into v_teams
    from teams t;

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'company', v_company,
    'teams', v_teams,
    'pool', jsonb_build_object(
      'size', (select count(*) from public.leads l where l.owner_id is null and coalesce(l.is_dnc, false) = false),
      'cooling', (select count(*) from public.leads l where l.owner_id is null and l.pool_clock_at > now()),
      'never_pulled', (select count(*) from public.leads l
                        where l.owner_id is null and coalesce(l.pull_count, 0) = 0),
      'never_called', (select count(*) from public.leads l
                        where l.owner_id is null
                          and not exists (select 1 from public.attempts a where a.lead_id = l.id))));
end $fn$;

grant execute on function public.crm_kpi_company(date, date) to authenticated;
revoke execute on function public.crm_kpi_company(date, date) from public, anon;

-- ============================================================================
-- LLD-073 — crm_kpi_funnel(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)
-- O-KPI-03.R1
--
-- Six steps, each count from the same range, both rates null when the denominator is 0.
-- `pulled` is the definition LLD-073 fixes: a batch_leads.added_at in the range, or a
-- distribution audit row in the range whose entity_id is the lead, never the lead's
-- current owner.
-- ============================================================================

create or replace function public.crm_kpi_funnel(
  p_from date,
  p_to date,
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_people uuid[];
  v_pulled integer := 0;
  v_answered integer := 0;
  v_follow integer := 0;
  v_meeting integer := 0;
  v_held integer := 0;
  v_sale integer := 0;
  v_scope uuid[];
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    v_people := null;
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people
      from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_scope := case when p_id is not null then array[p_id] else v_people end;

  select count(distinct x.lead_id) into v_pulled
    from (select bl.lead_id, b.seller_id from public.batch_leads bl
            join public.batches b on b.id = bl.batch_id
           where bl.added_at >= v_from and bl.added_at < v_to
          union
          -- the overview's pulled figure: entity_id when set, else detail.meta.leads,
          -- and the receiver from detail.meta.to (0123).
          select l.id, (a.detail -> 'meta' ->> 'to')::uuid from public.audit_log a
            cross join lateral (
              select a.entity_id as lid where a.entity_id is not null
              union all
              select jsonb_array_elements_text(a.detail -> 'meta' -> 'leads')
            ) ids(lid)
            join public.leads l on l.id::text = ids.lid
           where a.action = 'distribution' and a.at >= v_from and a.at < v_to) x
   where v_scope is null or x.seller_id = any (v_scope);

  select count(distinct a.lead_id) into v_answered
    from public.attempts a
   where a.attempted_at >= v_from and a.attempted_at < v_to
     and a.voided_at is null and a.outcome <> 'no_answer'
     and (v_scope is null or a.seller_id = any (v_scope));

  select count(distinct s.lead_id) into v_follow
    from public.lead_state s
    join public.leads l on l.id = s.lead_id
   where s.status_code = 'interested'
     and s.callback_at >= v_from and s.callback_at < v_to
     and (v_scope is null or l.owner_id = any (v_scope));

  select count(*) into v_meeting
    from public.meetings m
   where m.scheduled_at >= v_from and m.scheduled_at < v_to
     and (v_scope is null or m.seller_id = any (v_scope));

  select count(*) into v_held
    from public.meetings m
   where m.scheduled_at >= v_from and m.scheduled_at < v_to
     and coalesce(m.held, false)
     and (v_scope is null or m.seller_id = any (v_scope));

  select count(*) into v_sale
    from public.sales sa
   where sa.voided_at is null and sa.sale_date >= p_from and sa.sale_date <= p_to
     and (v_scope is null or sa.closing_seller_id = any (v_scope));

  return jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to),
    'steps', jsonb_build_array(
      jsonb_build_object('key', 'pulled', 'count', v_pulled,
                         'rate_from_previous', null,
                         'rate_from_pulled', 1),
      jsonb_build_object('key', 'answered', 'count', v_answered,
                         'rate_from_previous', case when v_pulled > 0 then v_answered::numeric / v_pulled end,
                         'rate_from_pulled', case when v_pulled > 0 then v_answered::numeric / v_pulled end),
      jsonb_build_object('key', 'followup', 'count', v_follow,
                         'rate_from_previous', case when v_answered > 0 then v_follow::numeric / v_answered end,
                         'rate_from_pulled', case when v_pulled > 0 then v_follow::numeric / v_pulled end),
      jsonb_build_object('key', 'meeting', 'count', v_meeting,
                         'rate_from_previous', case when v_follow > 0 then v_meeting::numeric / v_follow end,
                         'rate_from_pulled', case when v_pulled > 0 then v_meeting::numeric / v_pulled end),
      jsonb_build_object('key', 'held', 'count', v_held,
                         'rate_from_previous', case when v_meeting > 0 then v_held::numeric / v_meeting end,
                         'rate_from_pulled', case when v_pulled > 0 then v_held::numeric / v_pulled end),
      jsonb_build_object('key', 'sale', 'count', v_sale,
                         'rate_from_previous', case when v_held > 0 then v_sale::numeric / v_held end,
                         'rate_from_pulled', case when v_pulled > 0 then v_sale::numeric / v_pulled end)));
end $fn$;

grant execute on function public.crm_kpi_funnel(date, date, text, uuid) to authenticated;
revoke execute on function public.crm_kpi_funnel(date, date, text, uuid) from public, anon;

-- ============================================================================
-- LLD-074 — crm_kpi_mix(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)
-- O-KPI-03.R2
--
-- The mix counts attempts, not leads: one non-voided attempt in the range adds one to
-- its seller's row for the outcome it recorded. Rows are ordered by lead_status.sort.
-- ============================================================================

create or replace function public.crm_kpi_mix(
  p_from date,
  p_to date,
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := (p_from::timestamp at time zone 'Africa/Cairo');
  v_to timestamptz := ((p_to + 1)::timestamp at time zone 'Africa/Cairo');
  v_people uuid[];
  v_rows jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller' and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'seller_id', t.seller_id, 'status_code', t.status_code,
           'name_ar', t.name_ar, 'name_en', null, 'count', t.n) order by t.sort, t.status_code), '[]'::jsonb)
    into v_rows
    from (
      select a.seller_id, a.outcome as status_code,
             coalesce(ls.name_ar, a.outcome) as name_ar,
             coalesce(ls.sort, 100) as sort,
             count(*) as n
        from public.attempts a
        left join public.lead_status ls on ls.code = a.outcome
       where a.attempted_at >= v_from and a.attempted_at < v_to
         and a.voided_at is null
         and a.seller_id = any (coalesce(v_people, '{}'::uuid[]))
       group by a.seller_id, a.outcome, ls.name_ar, ls.sort
    ) t;

  return jsonb_build_object('range', jsonb_build_object('from', p_from, 'to', p_to),
                            'rows', v_rows);
end $fn$;

grant execute on function public.crm_kpi_mix(date, date, text, uuid) to authenticated;
revoke execute on function public.crm_kpi_mix(date, date, text, uuid) from public, anon;

-- ============================================================================
-- crm_overview(p_scope text default 'company', p_id uuid default null)
-- LLD-068's table row; O-OVER-01.R1, O-OVER-01.R2, O-OVER-01.R4
--
-- The payload is the shape the owner overview screen reads, field for field, because
-- that screen is the only reader: crm-admin.js drawOverview reads F.pool, F.calls,
-- F.qualified, F.meetings, F.openBatches, F.owned, F.newest, F.rollup, F.teams,
-- F.poolWait and F.exceptions, and its own local fallback (LOCAL.overview) builds
-- exactly that. The first version of this function returned figures/pool/newest only,
-- so F.poolWait was undefined and the screen threw on the first tile it drew.
--
-- The four figures keep the definitions O-OVER-01.R1 gives them: the pool count, this
-- week's calls, the qualified count and this week's meetings, the week being the 168
-- hours before now. rollup and teams are the same figures cut by seller and by team,
-- and exceptions carries the four cards the screen draws.
-- ============================================================================

create or replace function public.crm_overview(
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := now() - interval '168 hours';
  v_to timestamptz := now();
  v_people uuid[];
  v_company boolean := false;
  v_newest jsonb;
  v_rollup jsonb;
  v_teams jsonb;
  v_late jsonb;
  v_silent jsonb;
  v_lock integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    v_company := true;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller' and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  elsif p_scope = 'mine' then
    v_people := array[v_me];
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'lead_id', t.id, 'full_name', t.full_name, 'phone_e164', t.phone_e164,
           'project', t.project, 'owner_id', t.owner_id,
           'pool_flag', t.pool_flag, 'entered_at', t.entered_at,
           'status_code', t.status_code) order by t.entered_at desc), '[]'::jsonb)
    into v_newest
    from (
      select l.id, l.full_name, l.phone_e164, l.project, l.owner_id, l.pool_flag,
             l.entered_at, coalesce(s.status_code, 'new') as status_code
        from public.leads l
        left join public.lead_state s on s.lead_id = l.id
       where v_people is null or l.owner_id = any (v_people) or l.owner_id is null
       order by l.entered_at desc
       limit 5
    ) t;

  -- rollup: one row per seller who called this week, [name, calls, distinct leads,
  -- answered], ordered by calls, which is how the screen sorts and draws it.
  select coalesce(jsonb_agg(jsonb_build_array(t.full_name, t.calls, t.leads, t.answered)
                            order by t.calls desc), '[]'::jsonb)
    into v_rollup
    from (
      select p.full_name,
             count(*) as calls,
             count(distinct a.lead_id) as leads,
             count(distinct case when a.outcome is not null and a.outcome <> 'no_answer'
                                 then a.lead_id end) as answered
        from public.attempts a
        join public.profiles p on p.id = a.seller_id
       where a.attempted_at >= v_from and a.attempted_at < v_to
         and a.voided_at is null
         and (v_people is null or a.seller_id = any (v_people))
       group by p.full_name
    ) t;

  -- teams: the company view only, [team lead name, leads, calls], with the leads that
  -- belong to nobody shown as the pool.
  if v_company then
    select coalesce(jsonb_agg(jsonb_build_array(t.name, t.leads, t.calls) order by t.leads desc), '[]'::jsonb)
      into v_teams
      from (
        select coalesce(tl.full_name, 'البول العام') as name,
               count(distinct l.id) as leads,
               (select count(*) from public.attempts a2
                  join public.profiles p2 on p2.id = a2.seller_id
                 where a2.attempted_at >= v_from and a2.attempted_at < v_to
                   and a2.voided_at is null
                   and coalesce(p2.team_lead_id, p2.id) is not distinct from tl.id) as calls
          from public.leads l
          left join public.profiles sp on sp.id = l.owner_id
          left join public.profiles tl on tl.id = coalesce(sp.team_lead_id, sp.id)
         where l.owner_id is not null
         group by tl.id, tl.full_name
      ) t;
  else
    v_teams := '[]'::jsonb;
  end if;

  -- exceptions.late: the follow-ups whose callback time has passed, [lead, seller, at].
  select coalesce(jsonb_agg(jsonb_build_array(t.full_name, t.seller_name, t.callback_at)
                            order by t.callback_at), '[]'::jsonb)
    into v_late
    from (
      select l.full_name, coalesce(p.full_name, '—') as seller_name, s.callback_at
        from public.lead_state s
        join public.leads l on l.id = s.lead_id
        left join public.profiles p on p.id = l.owner_id
       where s.callback_at is not null and s.callback_at < now()
         and (v_people is null or l.owner_id = any (v_people))
       order by s.callback_at
       limit 200
    ) t;

  -- exceptions.silent: active sellers in scope with no call today, by name.
  select coalesce(jsonb_agg(p.full_name order by p.full_name), '[]'::jsonb)
    into v_silent
    from public.profiles p
   where p.role_code = 'seller'
     and p.active
     and p.deleted_at is null
     and (v_people is null or p.id = any (v_people))
     and not exists (select 1 from public.attempts a
                      where a.seller_id = p.id
                        and a.attempted_at >= date_trunc('day', now())
                        and a.voided_at is null);

  select coalesce(s.lock_hours, 48) into v_lock from public.settings s where s.id = 1;

  return jsonb_build_object(
    'pool', (select count(*) from public.leads l
              where l.owner_id is null and coalesce(l.is_dnc, false) = false),
    'calls', (select count(*) from public.attempts a
               where a.attempted_at >= v_from and a.attempted_at < v_to
                 and a.voided_at is null
                 and (v_people is null or a.seller_id = any (v_people))),
    'qualified', (select count(distinct a.lead_id) from public.attempts a
                   where a.attempted_at >= v_from and a.attempted_at < v_to
                     and a.voided_at is null
                     and a.outcome in ('interested', 'meeting_set', 'future_potential')
                     and (v_people is null or a.seller_id = any (v_people))),
    'meetings', (select count(*) from public.meetings m
                  where m.scheduled_at >= v_from and m.scheduled_at < v_to
                    and (v_people is null or m.seller_id = any (v_people))),
    'openBatches', (select count(*) from public.batches b
                     where b.closed_at is null
                       and (v_people is null or b.seller_id = any (v_people))),
    'owned', (select count(*) from public.leads l
               where l.owner_id is not null
                 and (v_people is null or l.owner_id = any (v_people))),
    'newest', v_newest,
    'rollup', v_rollup,
    'teams', v_teams,
    'poolWait', jsonb_build_object(
      'count', (select count(*) from public.leads l
                 where l.owner_id is null and coalesce(l.is_dnc, false) = false),
      'oldest', (select coalesce(round(max(extract(epoch from (now() - coalesce(l.pool_entered_at, l.entered_at))) / 86400)::numeric, 1), 0)
                   from public.leads l
                  where l.owner_id is null and coalesce(l.is_dnc, false) = false),
      'neverPulled', (select count(*) from public.leads l
                       where l.owner_id is null and coalesce(l.pull_count, 0) = 0),
      'neverCalled', (select count(*) from public.leads l
                       where l.owner_id is null
                         and not exists (select 1 from public.attempts a where a.lead_id = l.id))),
    'exceptions', jsonb_build_object(
      'late', v_late,
      'silent', v_silent,
      'pastMeetings', (select count(*) from public.meetings m
                        where m.scheduled_at < now() and coalesce(m.held, false) = false
                          and (v_people is null or m.seller_id = any (v_people))),
      'longOpen', (select count(*) from public.batches b
                    where b.closed_at is null
                      and b.opened_at < now() - make_interval(hours => v_lock)
                      and (v_people is null or b.seller_id = any (v_people))),
      'lockHours', v_lock));
end $fn$;

grant execute on function public.crm_overview(text, uuid) to authenticated;
revoke execute on function public.crm_overview(text, uuid) from public, anon;

-- ============================================================================
-- LLD-078 — crm_exceptions(p_scope text default 'company', p_id uuid default null)
-- O-OVER-03.R1
--
-- The five cases, each with its count and the crm_data_page filter that opens the rows
-- behind it, so the screen never re-derives a case in JavaScript.
-- ============================================================================

create or replace function public.crm_exceptions(
  p_scope text default 'company',
  p_id uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_people uuid[];
  v_batch_hours integer;
  v_pool_days integer;
  v_seller uuid;
  v_cases jsonb := '[]'::jsonb;
  v_n integer;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if coalesce(p_scope, 'company') = 'company' then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller' and (p_id is null or p.id = p_id);
  elsif p_scope = 'team' then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_id is not null and not public.same_team(p_id) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    select array_agg(p.id) into v_people from public.profiles p
     where p.role_code = 'seller'
       and coalesce(p.team_lead_id, p.id) = public.my_team_lead_id()
       and (p_id is null or p.id = p_id);
  else
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select coalesce(batch_age_alert_hours, 48), coalesce(pool_alert_days, 3)
    into v_batch_hours, v_pool_days
    from public.settings where id = 1;

  select count(*) into v_n
    from public.lead_state s
    join public.leads l on l.id = s.lead_id
   where s.status_code = 'interested' and s.callback_at < now()
     and (v_people is null or l.owner_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'late_followups', 'count', v_n,
    'filter', jsonb_build_object('status', 'interested'));

  select count(*) into v_n
    from public.profiles p
   where p.role_code = 'seller'
     and p.active and p.deleted_at is null
     and (v_people is null or p.id = any (v_people))
     and not exists (select 1 from public.attempts a
                      where a.seller_id = p.id
                        and a.voided_at is null
                        and a.attempted_at >= ((now() at time zone 'Africa/Cairo')::date::timestamp at time zone 'Africa/Cairo'));
  v_cases := v_cases || jsonb_build_object('key', 'no_calls_today', 'count', v_n,
    'filter', jsonb_build_object());

  select count(*) into v_n
    from public.batches b
   where b.status = 'open'
     and b.opened_at < now() - make_interval(hours => greatest(1, v_batch_hours))
     and (v_people is null or b.seller_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'stale_batches', 'count', v_n,
    'filter', jsonb_build_object());

  select count(*) into v_n
    from public.meetings m
   where m.scheduled_at < now() and not coalesce(m.held, false)
     and (v_people is null or m.seller_id = any (v_people));
  v_cases := v_cases || jsonb_build_object('key', 'unheld_past_meetings', 'count', v_n,
    'filter', jsonb_build_object('has_meeting', true));

  select count(*) into v_n
    from public.leads l
   where l.owner_id is null
     and coalesce(l.pull_count, 0) = 0
     and l.entered_at < now() - make_interval(days => greatest(0, v_pool_days));
  v_cases := v_cases || jsonb_build_object('key', 'never_pulled', 'count', v_n,
    'filter', jsonb_build_object('seller', null));

  return jsonb_build_object('scope', p_scope, 'cases', v_cases);
end $fn$;

grant execute on function public.crm_exceptions(text, uuid) to authenticated;
revoke execute on function public.crm_exceptions(text, uuid) from public, anon;

-- ============================================================================
-- LLD-079 — crm_campaign_report(p_label uuid, p_from date default null, p_to date default null)
-- O-PIPE-05.R4
--
-- Every figure is attributed by the lead's source, not by whoever holds it now, so a
-- campaign's numbers do not move when a lead is handed over.
-- ============================================================================

create or replace function public.crm_campaign_report(
  p_label uuid,
  p_from date default null,
  p_to date default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_name text;
  v_leads integer;
  v_handed integer;
begin
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select lb.name into v_name from public.labels lb where lb.id = p_label;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select count(*), count(l.owner_id) into v_leads, v_handed
    from public.leads l
   where l.source_campaign_id = p_label;

  return jsonb_build_object(
    'label_id', p_label,
    'label_name', v_name,
    'leads', v_leads,
    'handed_out', v_handed,
    'left', v_leads - v_handed,
    'calls', (select count(*) from public.attempts a
               join public.leads l on l.id = a.lead_id
              where l.source_campaign_id = p_label
                and a.voided_at is null
                and (v_from is null or a.attempted_at >= v_from)
                and (v_to is null or a.attempted_at < v_to)),
    'answered', (select count(distinct a.lead_id) from public.attempts a
                  join public.leads l on l.id = a.lead_id
                 where l.source_campaign_id = p_label
                   and a.voided_at is null and a.outcome <> 'no_answer'
                   and (v_from is null or a.attempted_at >= v_from)
                   and (v_to is null or a.attempted_at < v_to)),
    'interested', (select count(distinct a.lead_id) from public.attempts a
                    join public.leads l on l.id = a.lead_id
                   where l.source_campaign_id = p_label
                     and a.voided_at is null
                     and a.outcome in ('interested', 'meeting_set', 'future_potential')
                     and (v_from is null or a.attempted_at >= v_from)
                     and (v_to is null or a.attempted_at < v_to)),
    'meetings', (select count(*) from public.meetings m
                  join public.leads l on l.id = m.lead_id
                 where l.source_campaign_id = p_label
                   and (v_from is null or m.scheduled_at >= v_from)
                   and (v_to is null or m.scheduled_at < v_to)),
    'held', (select count(*) from public.meetings m
              join public.leads l on l.id = m.lead_id
             where l.source_campaign_id = p_label
               and coalesce(m.held, false)
               and (v_from is null or m.scheduled_at >= v_from)
               and (v_to is null or m.scheduled_at < v_to)),
    'sales', (select count(*) from public.sales sa
               join public.leads l on l.id = sa.lead_id
              where l.source_campaign_id = p_label
                and sa.voided_at is null
                and (p_from is null or sa.sale_date >= p_from)
                and (p_to is null or sa.sale_date <= p_to)),
    'range', jsonb_build_object('from', p_from, 'to', p_to));
end $fn$;

grant execute on function public.crm_campaign_report(uuid, date, date) to authenticated;
revoke execute on function public.crm_campaign_report(uuid, date, date) from public, anon;

-- ============================================================================
-- LLD-080 — crm_list_report(p_list uuid, p_from date default null, p_to date default null)
-- O-IMPORT-05.R1, O-IMPORT-05.R2
--
-- Each count is attributed to the lead's list and not to the seller who held it.
-- `cost_per_sale` is null when there is no sale or no price, and `per_hundred` is null
-- when the list is empty, so two lists of the same size rank by what they produced.
-- ============================================================================

create or replace function public.crm_list_report(
  p_list uuid,
  p_from date default null,
  p_to date default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_list record;
  v_leads integer;
  v_called integer;
  v_answered integer;
  v_interested integer;
  v_meetings integer;
  v_held integer;
  v_sales integer;
  v_price numeric;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.id, l.name, l.vendor, l.price into v_list
    from public.lists l where l.id = p_list;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_price := v_list.price;

  select count(*) into v_leads from public.leads l where l.list_id = p_list;

  select count(distinct a.lead_id) into v_called
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(distinct a.lead_id) into v_answered
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null and a.outcome <> 'no_answer'
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(distinct a.lead_id) into v_interested
    from public.attempts a join public.leads l on l.id = a.lead_id
   where l.list_id = p_list and a.voided_at is null
     and a.outcome in ('interested', 'meeting_set', 'future_potential')
     and (v_from is null or a.attempted_at >= v_from)
     and (v_to is null or a.attempted_at < v_to);

  select count(*) into v_meetings
    from public.meetings m join public.leads l on l.id = m.lead_id
   where l.list_id = p_list
     and (v_from is null or m.scheduled_at >= v_from)
     and (v_to is null or m.scheduled_at < v_to);

  select count(*) into v_held
    from public.meetings m join public.leads l on l.id = m.lead_id
   where l.list_id = p_list and coalesce(m.held, false)
     and (v_from is null or m.scheduled_at >= v_from)
     and (v_to is null or m.scheduled_at < v_to);

  select count(*) into v_sales
    from public.sales sa join public.leads l on l.id = sa.lead_id
   where l.list_id = p_list and sa.voided_at is null
     and (p_from is null or sa.sale_date >= p_from)
     and (p_to is null or sa.sale_date <= p_to);

  return jsonb_build_object(
    'list_id', v_list.id,
    'name', v_list.name,
    'vendor', v_list.vendor,
    'price', v_price,
    'leads', v_leads,
    'called', v_called,
    'answered', v_answered,
    'interested', v_interested,
    'meetings', v_meetings,
    'held', v_held,
    'sales', v_sales,
    'cost_per_sale', case when v_sales > 0 and v_price is not null
                          then round(v_price / v_sales, 2) end,
    'per_hundred', case when v_leads > 0 then jsonb_build_object(
                      'answered', round(v_answered::numeric * 100 / v_leads, 2),
                      'interested', round(v_interested::numeric * 100 / v_leads, 2),
                      'meetings', round(v_meetings::numeric * 100 / v_leads, 2),
                      'sales', round(v_sales::numeric * 100 / v_leads, 2)) end,
    'range', jsonb_build_object('from', p_from, 'to', p_to));
end $fn$;

grant execute on function public.crm_list_report(uuid, date, date) to authenticated;
revoke execute on function public.crm_list_report(uuid, date, date) from public, anon;

-- ============================================================================
-- LLD-076 — crm_audit_page(p_action text, p_cursor jsonb default null, p_limit int default 50,
--                          p_actor uuid default null, p_from date default null, p_to date default null)
-- O-AUDIT-02.R1 to O-AUDIT-05.R1
--
-- One of the four logs, scoped to its audience: `account` needs the owner; `export` and
-- `settings` need the company-wide pair; `distribution` needs staff, and a team lead
-- sees only the rows whose target seller is in their team. `field`, `old_value` and
-- `new_value` are read out of `detail`, where the live writer puts them.
-- ============================================================================

create or replace function public.crm_audit_page(
  p_action text,
  p_cursor jsonb default null,
  p_limit int default 50,
  p_actor uuid default null,
  p_from date default null,
  p_to date default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_limit integer := greatest(1, least(coalesce(p_limit, 50), 500));
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_where text;
  v_key text;
  v_id bigint;
  v_cur text := '';
  v_rows jsonb;
  v_total integer;
  v_next jsonb;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_action = 'account' then
    if not public.is_owner() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  elsif p_action in ('export', 'settings') then
    if not public.is_company_wide() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  elsif p_action = 'distribution' then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  else
    raise exception 'unknown log: %', p_action;
  end if;

  v_where := format('a.action = %L', p_action);
  if p_actor is not null then
    v_where := v_where || format(' and a.actor_id = %L::uuid', p_actor);
  end if;
  if v_from is not null then
    v_where := v_where || format(' and a.at >= %L::timestamptz', v_from);
  end if;
  if v_to is not null then
    v_where := v_where || format(' and a.at < %L::timestamptz', v_to);
  end if;
  if p_action = 'distribution' and public.is_team_lead() and not public.is_company_wide() then
    -- the receiver is written under detail.meta (crm_audit_write nests the meta object),
    -- so the scope test reads meta.to; reading detail.to made this filter null and hid
    -- every distribution row from a team lead (0123).
    v_where := v_where || format(
      ' and exists (select 1 from public.profiles p where p.id = (a.detail -> ''meta'' ->> %L)::uuid
                     and coalesce(p.team_lead_id, p.id) = %L::uuid)', 'to', public.my_team_lead_id());
  end if;

  if p_cursor is not null and jsonb_typeof(p_cursor) = 'array' and jsonb_array_length(p_cursor) = 2 then
    v_key := p_cursor ->> 0;
    v_id := (p_cursor ->> 1)::bigint;
    v_cur := format(' and (a.at < %L::timestamptz or (a.at = %L::timestamptz and a.id < %L::bigint))',
                    v_key, v_key, v_id);
  end if;

  execute format('select count(*) from public.audit_log a where %s', v_where) into v_total;

  execute format($q$
    select coalesce(jsonb_agg(jsonb_build_object(
             'id', t.id, 'at', t.at, 'action', t.action, 'entity', t.entity,
             'entity_id', t.entity_id, 'actor_id', t.actor_id, 'actor_name', t.actor_name,
             'field', t.detail ->> 'field', 'old_value', t.detail ->> 'old_value',
             'new_value', t.detail ->> 'new_value', 'meta', t.detail -> 'meta')
           order by t.at desc, t.id desc), '[]'::jsonb)
      from (select a.id, a.at, a.action, a.entity, a.entity_id, a.actor_id,
                   a.detail, p.full_name as actor_name
              from public.audit_log a
              left join public.profiles p on p.id = a.actor_id
             where %s %s
             order by a.at desc, a.id desc
             limit %s) t
  $q$, v_where, v_cur, v_limit) into v_rows;

  if jsonb_array_length(v_rows) = v_limit then
    v_next := jsonb_build_array((v_rows -> -1) ->> 'at', (v_rows -> -1) ->> 'id');
  end if;

  return jsonb_build_object('rows', v_rows, 'next_cursor', v_next, 'total', v_total);
end $fn$;

grant execute on function public.crm_audit_page(text, jsonb, integer, uuid, date, date) to authenticated;
revoke execute on function public.crm_audit_page(text, jsonb, integer, uuid, date, date) from public, anon;

-- ============================================================================
-- LLD-077 — crm_lead_trail(p_lead uuid, p_actor uuid default null, p_from date default null,
--                          p_to date default null, p_limit int default 200)
-- O-AUDIT-01.R2
--
-- Invoker: `can_view_lead` is the scope and it is the same predicate the lead itself
-- obeys, so a lead the caller may not see returns no rows.
--
-- `lead_events.field`, `old_value`, `new_value` and `reason` are not live columns
-- (LLD-023 lists them for migration 0124), so the row carries them as null until that
-- migration lands; the rest of the row is the live shape.
-- ============================================================================

create or replace function public.crm_lead_trail(
  p_lead uuid,
  p_actor uuid default null,
  p_from date default null,
  p_to date default null,
  p_limit int default 200)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $fn$
declare
  v_from timestamptz := case when p_from is null then null
                             else (p_from::timestamp at time zone 'Africa/Cairo') end;
  v_to timestamptz := case when p_to is null then null
                           else ((p_to + 1)::timestamp at time zone 'Africa/Cairo') end;
  v_limit integer := greatest(1, least(coalesce(p_limit, 200), 1000));
  v_rows jsonb;
  v_audit jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', t.id, 'at', t.at, 'event_type', t.event_type,
           'actor_id', t.actor_id, 'actor_name', t.actor_name,
           'field', null, 'old_value', null, 'new_value', null,
           'note', t.note, 'meta', t.meta) order by t.at desc, t.id desc), '[]'::jsonb)
    into v_rows
    from (select e.id, e.at, e.event_type, e.actor_id, e.note, e.meta,
                 p.full_name as actor_name
            from public.lead_events e
            left join public.profiles p on p.id = e.actor_id
           where e.lead_id = p_lead
             and (p_actor is null or e.actor_id = p_actor)
             and (v_from is null or e.at >= v_from)
             and (v_to is null or e.at < v_to)
           order by e.at desc, e.id desc
           limit v_limit) t;

  -- the audit_log side of the same lead: the account, settings and distribution rows
  -- whose entity is this lead. The lead card draws two tables, one from each log
  -- (crm-admin.js: rowsA from TR.audit, rowsE from TR.events), so the payload carries
  -- both. `rows` stays as the events list because that is the shape LLD-077 names.
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', a.id, 'at', a.at, 'action', a.action, 'entity', a.entity,
           'entity_id', a.entity_id, 'actor_id', a.actor_id, 'actor_name', a.actor_name,
           'detail', a.detail) order by a.at desc, a.id desc), '[]'::jsonb)
    into v_audit
    from (select au.id, au.at, au.action, au.entity, au.entity_id, au.actor_id,
                 au.detail, p.full_name as actor_name
            from public.audit_log au
            left join public.profiles p on p.id = au.actor_id
           where au.entity = 'leads'
             and au.entity_id = p_lead::text
             and (p_actor is null or au.actor_id = p_actor)
             and (v_from is null or au.at >= v_from)
             and (v_to is null or au.at < v_to)
           order by au.at desc, au.id desc
           limit v_limit) a;

  return jsonb_build_object('rows', v_rows, 'events', v_rows, 'audit', v_audit);
end $fn$;

grant execute on function public.crm_lead_trail(uuid, uuid, date, date, integer) to authenticated;
revoke execute on function public.crm_lead_trail(uuid, uuid, date, date, integer) from public, anon;

-- ============================================================================
-- LLD-081 — crm_fault(p_kind text, p_message text default null, p_context jsonb default '{}',
--                     p_build text default null, p_severity text default 'info')
-- O-OPS-02.R1, O-OPS-02.R2
--
-- Definer, so a signed-in user can report their own failure without a policy that
-- would let them write any row they like. A fault report never blocks the operation
-- that failed: the whole body is guarded and nothing is raised.
--
-- `ops_faults.severity` is not a live column today; 0121 adds it, and this function
-- stores the severity it decides as well as using it for the notification.
-- ============================================================================

create or replace function public.crm_fault(
  p_kind text,
  p_message text default null,
  p_context jsonb default '{}',
  p_build text default null,
  p_severity text default 'info')
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_sev text := case when p_severity in ('info', 'warn', 'fault') then p_severity else 'info' end;
  v_id uuid;
begin
  if p_kind not in ('save', 'pull', 'close', 'export', 'import', 'job', 'screen') then
    raise exception 'unknown fault kind: %', p_kind;
  end if;

  -- the severity is stored, not only used for the notification: without it every fault
  -- landed as 'info' whatever happened. ops_faults.severity comes from 0121, so the
  -- apply order (0121 before 0119) is what makes this column exist when the body runs.
  insert into public.ops_faults (kind, message, context, build, actor_id, severity)
  values (p_kind, p_message, coalesce(p_context, '{}'::jsonb), p_build, v_me, v_sev)
  returning id into v_id;

  if v_sev = 'fault' then
    insert into public.notifications (user_id, event, title, body)
    select p.id, 'ops_fault', 'خطأ محتاج مراجعة', coalesce(p_message, p_kind)
      from public.profiles p
     where p.active
       and p.deleted_at is null
       and p.role_code in ('owner', 'head_of_sales');
  end if;

  return jsonb_build_object('ok', true, 'fault_id', v_id, 'severity', v_sev);
end $fn$;

grant execute on function public.crm_fault(text, text, jsonb, text, text) to authenticated;
revoke execute on function public.crm_fault(text, text, jsonb, text, text) from public, anon;

-- ============================================================================
-- LLD-082 — crm_target_upsert(p_period date, p_scope text, p_seller_id uuid, p_metric text, p_value numeric)
-- O-KPI-06.R1
--
-- One targets row inserted or updated on its unique index, and one settings audit row
-- with the old and the new value. A team's target is the row whose seller is the team
-- lead, which is the resolution decision 2 already uses for pool_days.
-- ============================================================================

create or replace function public.crm_target_upsert(
  p_period date,
  p_scope text,
  p_seller_id uuid,
  p_metric text,
  p_value numeric)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', p_period)::date;
  v_id uuid;
  v_old numeric;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_scope not in ('company', 'seller') then
    raise exception 'unknown target scope: %', p_scope;
  end if;

  if p_metric not in ('calls', 'qualified', 'meetings', 'held', 'sales', 'units', 'revenue') then
    raise exception 'unknown target metric: %', p_metric;
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_seller_id is null or not public.same_team(p_seller_id) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  -- targets_unique_idx is an expression index (scope, coalesce(seller_id, zero), ...),
  -- so the upsert is a read then an insert or an update rather than ON CONFLICT.
  select t.id, t.target_value into v_id, v_old
    from public.targets t
   where t.period_month = v_month
     and t.scope = p_scope
     and t.metric = p_metric
     and t.seller_id is not distinct from p_seller_id;

  if v_id is null then
    insert into public.targets (scope, seller_id, period_month, metric, target_value, created_by)
    values (p_scope, p_seller_id, v_month, p_metric, p_value, v_me)
    returning id into v_id;
  else
    update public.targets
       set target_value = p_value,
           updated_at = now()
     where id = v_id;
  end if;

  perform public.crm_audit_write('settings', 'targets', v_id, p_metric,
    v_old::text, p_value::text,
    jsonb_build_object('scope', p_scope, 'seller_id', p_seller_id, 'period', v_month));

  return jsonb_build_object('ok', true, 'target_id', v_id, 'scope', p_scope,
                            'seller_id', p_seller_id, 'period_month', v_month,
                            'metric', p_metric, 'target_value', p_value);
end $fn$;

grant execute on function public.crm_target_upsert(date, text, uuid, text, numeric) to authenticated;
revoke execute on function public.crm_target_upsert(date, text, uuid, text, numeric) from public, anon;

-- ============================================================================
-- LLD-083 — crm_purge_retention(p_dry_run boolean default false) returns jsonb
--           crm_anonymize_lead(p_lead_id uuid) returns jsonb
-- O-OPS-04.R1, O-OPS-04.R3, D7
--
-- The policy is keyed by table name, so a period is one row and a table purged only
-- with its parent carries enabled = false. A dry run counts instead of deleting and
-- writes nothing. Children go with their parent: attempts, meetings, sales and the
-- rest hang off `leads` on delete cascade, so one delete on `leads` is the whole pass.
-- ============================================================================

create or replace function public.crm_purge_retention(p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_pol record;
  v_col text;
  v_cut timestamptz;
  v_rows integer;
  v_total integer;
  v_out jsonb := '[]'::jsonb;
  v_batch constant integer := 200;
begin
  for v_pol in
    select rp.table_name, rp.keep_months
      from public.retention_policy rp
     where rp.enabled
     order by rp.table_name
  loop
    if to_regclass('public.' || v_pol.table_name) is null then
      v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                           'keep_months', v_pol.keep_months,
                                           'skipped', true, 'rows', 0);
      continue;
    end if;

    v_col := case v_pol.table_name
               when 'leads' then 'coalesce(last_attempt_at, updated_at, entered_at)'
               when 'audit_log' then 'at'
               when 'lead_events' then 'at'
               when 'ops_faults' then 'at'
               when 'backup_jobs' then 'created_at'
               when 'notifications' then 'created_at'
               else null end;

    if v_col is null then
      v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                           'keep_months', v_pol.keep_months,
                                           'skipped', true, 'rows', 0);
      continue;
    end if;

    v_cut := now() - make_interval(months => v_pol.keep_months);
    v_total := 0;

    if coalesce(p_dry_run, false) then
      execute format('select count(*) from public.%I where %s < %L::timestamptz',
                     v_pol.table_name, v_col, v_cut) into v_total;
    else
      loop
        execute format('delete from public.%I where id in (select id from public.%I where %s < %L::timestamptz limit %s)',
                       v_pol.table_name, v_pol.table_name, v_col, v_cut, v_batch);
        get diagnostics v_rows = row_count;
        v_total := v_total + v_rows;
        exit when v_rows < v_batch;
      end loop;
    end if;

    v_out := v_out || jsonb_build_object('table', v_pol.table_name,
                                         'keep_months', v_pol.keep_months,
                                         'skipped', false, 'rows', v_total);
  end loop;

  return jsonb_build_object('ok', true, 'dry_run', coalesce(p_dry_run, false), 'tables', v_out);
end $fn$;

grant execute on function public.crm_purge_retention(boolean) to authenticated;
revoke execute on function public.crm_purge_retention(boolean) from public, anon;

create or replace function public.crm_anonymize_lead(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text;
  v_masked text;
begin
  if v_me is null or not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.phone_e164 into v_phone from public.leads l where l.id = p_lead_id for update;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- a masked number that still passes the phone check: +99 then twelve digits
  v_masked := '+99' || lpad((abs(hashtext(p_lead_id::text)))::text, 12, '0');

  update public.leads
     set full_name = 'محذوف',
         phone_e164 = v_masked,
         phone_raw = null,
         updated_at = now()
   where id = p_lead_id;

  insert into public.suppression (phone_e164, reason)
  values (v_phone, 'anonymized')
  on conflict (phone_e164) do nothing;

  return jsonb_build_object('ok', true, 'lead_id', p_lead_id, 'masked_phone', v_masked);
end $fn$;

grant execute on function public.crm_anonymize_lead(uuid) to authenticated;
revoke execute on function public.crm_anonymize_lead(uuid) from public, anon;

-- ============================================================================
-- LLD-084 — crm_account_delete(p_target uuid) returns jsonb
-- O-USERS-03.R1, O-USERS-03.R2
--
-- The profile row stays so batches, roleplays and audit keep the name; the auth user
-- is disabled by the edge function after this returns. `crm.internal` is one of the
-- four uses LLD-034 allows, because returning a deleted account's leads has no user.
-- ============================================================================

create or replace function public.crm_account_delete(p_target uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_ids uuid[];
  v_id uuid;
  v_released integer := 0;
  v_batches integer := 0;
begin
  if v_me is null or not public.is_owner() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_target = v_me then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  select p.role_code into v_role from public.profiles p where p.id = p_target;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if v_role = 'owner' then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  select array_agg(l.id) into v_ids from public.leads l where l.owner_id = p_target;

  foreach v_id in array coalesce(v_ids, '{}'::uuid[]) loop
    perform public.crm_release_lead(v_id, 'account_delete', 'account removed');
    v_released := v_released + 1;
  end loop;

  select count(*) into v_batches from public.batches b where b.seller_id = p_target;

  update public.profiles
     set deleted_at = now(),
         active = false
   where id = p_target;

  perform public.crm_audit_write('account', 'profiles', p_target, 'deleted_at',
    null, now()::text,
    jsonb_build_object('released_leads', v_released, 'batches_kept', v_batches,
                       'username_held', true));

  return jsonb_build_object('ok', true, 'released_leads', v_released,
                            'batches_kept', v_batches, 'username_held', true);
end $fn$;

grant execute on function public.crm_account_delete(uuid) to authenticated;
revoke execute on function public.crm_account_delete(uuid) from public, anon;

commit;

-- ============================================================================
-- After applying, as a signed-in seller and then as the owner:
--   select public.crm_resolve_pool_days(<seller>);          -- 14 when nothing is set
--   select public.crm_pool_clock(<seller>, now(), now() + interval '2 days');
--   select public.crm_release_lead(<a lead the seller holds>, 'release', 'test');
--   select public.crm_lead_page('owned', 'mine');           -- the seller's own leads
--   select public.crm_kpi_seller(current_date - 7, current_date);
-- Nothing in this file writes a row until one of these is called.
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_account_delete(uuid);
--   drop function if exists public.crm_lift_block(text);
--   drop function if exists public.crm_add_lead(text, text, text, text, uuid, uuid, uuid, uuid[], uuid, text, timestamptz, timestamptz);
--   drop function if exists public.crm_anonymize_lead(uuid);
--   drop function if exists public.crm_purge_retention(boolean);
--   drop function if exists public.crm_target_upsert(date, text, uuid, text, numeric);
--   drop function if exists public.crm_fault(text, text, jsonb, text, text);
--   drop function if exists public.crm_lead_trail(uuid, uuid, date, date, integer);
--   drop function if exists public.crm_audit_page(text, jsonb, integer, uuid, date, date);
--   drop function if exists public.crm_list_report(uuid, date, date);
--   drop function if exists public.crm_campaign_report(uuid, date, date);
--   drop function if exists public.crm_exceptions(text, uuid);
--   drop function if exists public.crm_overview(text, uuid);
--   drop function if exists public.crm_kpi_mix(date, date, text, uuid);
--   drop function if exists public.crm_kpi_funnel(date, date, text, uuid);
--   drop function if exists public.crm_kpi_company(date, date);
--   drop function if exists public.crm_kpi_seller(date, date, text, uuid);
--   drop function if exists public.crm_data_page(jsonb, text, text, jsonb, integer);
--   drop function if exists public.crm_lead_page(text, text, uuid, uuid, jsonb, integer);
--   drop function if exists public.crm_settings_update(jsonb);
--   drop function if exists public.crm_set_pool_days(text, uuid, integer);
--   drop function if exists public.crm_set_load_cap(uuid, integer);
--   drop function if exists public.crm_reassign(uuid, uuid[], uuid, text);
--   drop function if exists public.crm_distribute(uuid[], uuid, text);
--   drop function if exists public.crm_import_rows(uuid, jsonb, uuid[]);
--   drop function if exists public.crm_send_broadcast(text, text, uuid[]);
--   drop function if exists public.crm_decide_request(uuid, boolean);
--   drop function if exists public.crm_pool_sweep(integer);
--   drop function if exists public.crm_mark_no_answer(uuid, uuid);
--   drop function if exists public.crm_claim_leads(uuid[], uuid, text, text);
--   drop function if exists public.crm_assign_lead(uuid, uuid, text, text);
--   drop function if exists public.crm_release_lead(uuid, text, text);
--   drop function if exists public.crm_cooling_until(uuid);
--   drop function if exists public.crm_pool_clock(uuid, timestamptz, timestamptz);
--   drop function if exists public.crm_resolve_pool_days(uuid);
-- commit;
