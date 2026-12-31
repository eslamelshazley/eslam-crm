-- ============================================================================
-- 0225_the_gate_is_a_flag_not_a_name.sql
-- Status: applied on live, 2026-12-31.
-- What it does: moves the test-hook gate off a mutable display name and onto a flag
-- only the owner can set, and narrows what a user may change on their own profile row.
--
--   Why: test._guard() decided who may call the seven test functions by reading
--   profiles.username and comparing it to 'qa'. That name sits on a column any signed-in
--   user may write: profiles_update_self (0134) admits an update of the caller's own row,
--   and guard_profile_update (0189) refuses role_code, active and team_lead_id but not
--   username. What actually kept the name unclaimable was the unique index on
--   lower(username) (0081), not the gate. Rename the qa account, drop that index, or
--   write a second row holding the name, and every signed-in user reaches test_rows,
--   test_seed and test_force, which run as definer and bypass row level security over
--   seventeen tables.
--
--   What changes:
--     1. profiles.is_qa boolean not null default false, no uniqueness rule, seeded true for
--        the three accounts named below. The flag has to admit more than one row: the suite
--        drives the hooks from two sessions, and 'qa' keeps the access it has today.
--     2. test._guard() reads is_qa. All seven test functions call it, so one definition
--        covers all seven; a block at the end of this file proves each of them still
--        calls it, and stops the chain if one does not.
--     3. crm_suite_status_write(integer, integer, integer) and
--        crm_suite_status_write(jsonb) read is_qa. They carried the same name gate, and
--        leaving them on it would leave the public status row writable by whoever held
--        the name. Their bodies are copied verbatim from 0097 and 0188; only the guard
--        lines change.
--     4. guard_profile_update() refuses a non-owner's change to username and is_qa, and
--        to load_cap, pool_days and cooling_hours unless the caller is company-wide or a
--        team lead. Same refusal token as before, so no client message changes.
--     5. The table-wide UPDATE grant on profiles goes, and a named column list comes back
--        for authenticated: full_name, email, phone_e164, phone_raw, role_code, active,
--        team_lead_id, load_cap, pool_days, cooling_hours. username, is_qa, id,
--        created_at, updated_at and deleted_at are no longer writable by a signed-in
--        client at all.
-- Closes: the security half of the suite blocker: a normal login could reach the whole
-- test hook layer by holding a name it was only prevented from taking by one index.
-- Design references: LLD-741 area (profiles), the hook layer of 0082/0083; A-AUTH-08
-- (a signed-in user reads and writes only their own rows).
-- Dependencies: 0081 (profiles, the UPDATE grant, the unique username index), 0082
-- (_guard and the seven functions), 0097 and 0188 (the two status writers), 0133 and
-- 0189 (guard_profile_update), 0134 (profiles_update_self).
-- Behaviour changes to check before deploy:
--   * Three accounts hold the flag, named explicitly in section 1: 'qa', 'qaseed' and
--     'qaowner'. qa passes the gate today and keeps that access; qaseed is the account the
--     runner signs in as for every case whose code does not start with O-; qaowner is the
--     second owner it signs in as for the O- cases, and both make hook calls for their
--     read-backs. qatl and qatlseller do not pass the gate today and must not gain it: the
--     seed names the three usernames instead of matching a prefix, and the block after it
--     stops the chain if any other profile ends up holding the flag.
--   * The 'qa' row is two characters and profiles_username_format asks for three to
--     thirty-two. A NOT VALID check still enforces every row it is asked to update, so on a
--     database where that row predates the check - live is one - the seed cannot touch it
--     while the check stands. The seed lifts that check for its updates and puts it back
--     NOT VALID, exactly as it was found; if the check is VALID it is left alone, because a
--     valid check and a two-character row cannot both be there.
--   * The seed is three named usernames and not a rule, because e2e/.env is gitignored: nothing
--     in the code ties the harness account to the flag, so the day that account changes, the flag
--     has to change with it - by a new migration, or by the owner setting is_qa on the new row.
--   * A seller's own row: full_name, email and phone still save. The app's own account
--     form goes through crm_update_my_contact, which is definer and unaffected.
--   * An owner's user screens (app.js invokeAdmin, crm-people.js) write full_name, email,
--     phone_e164, phone_raw, role_code, active and team_lead_id directly on the table;
--     all six stay in the grant list, so nothing there breaks.
--   * crm_set_load_cap and crm_set_pool_days are definer and write load_cap and pool_days
--     for a company-wide or team-lead caller; both columns stay granted and the trigger
--     admits that caller, so both keep working.
--   * Nobody in the build writes username, is_qa, deleted_at, created_at or updated_at on
--     profiles, so excluding them from the grant removes no working path.
-- Reverse: see the block at the end of this file.
-- Selects that would block it: none - one column is added, and functions are replaced.
--
-- Verified on the scratch chain 2026-12-31 with five accounts mirrored from live (qa, qaseed,
-- qaowner, qatl, qatlseller): 0225 applied clean, the guard block passed, and the verification
-- script ran 18 PASS with 0 FAIL and exit 0 - the three seeded accounts reach the hooks, qatl,
-- qatlseller and an ordinary seller are refused, and the ten-column grant holds. Two notes from
-- that run:
--   * The verification script that shipped with this file prints thirteen PASS notices, not the
--     eleven its own header comment claims; the eighteen above are the same checks plus the
--     three refusals added for the second seed. Nothing failed or was skipped either time, and
--     the script's own header is the thing that was wrong.
--   * The seed lifts profiles_username_format to update the 'qa' row, as the header says. On a
--     database with no such constraint the lift does nothing and the seed runs unchanged.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. the flag, and one account that holds it
-- ----------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_qa boolean not null default false;

/* No unique index on the flag on purpose. The suite drives the hooks from two
   sessions, not one: e2e/hook-runner.ts signs in as the seeding account
   (E2E_SEED_USERNAME) for every case whose code does not start with O-, and as the
   second owner (E2E_QAOWNER_USERNAME) for the O- cases, and both make hook calls
   for their read-backs. Both have to pass the guard, so the flag has to admit more
   than one row. What must not happen is a real seller holding it, and that is a
   question of which rows get it, not how many. */

/* The three accounts the suite works through, named one by one. Not a prefix match: a
   prefix would hand the flag to qatl and qatlseller, which do not pass the gate today.
   'qa' is two characters and profiles_username_format asks for three to thirty-two; a NOT
   VALID check still enforces every row it is asked to update, so on a database where that
   row predates the check (live is one) the check is lifted for the update and put back
   NOT VALID, exactly as it was found. */
do $$
declare
  v_lifted boolean := false;
begin
  if exists (select 1 from pg_constraint
              where conname = 'profiles_username_format'
                and conrelid = 'public.profiles'::regclass
                and not convalidated) then
    alter table public.profiles drop constraint profiles_username_format;
    v_lifted := true;
  end if;

  update public.profiles set is_qa = true
   where lower(coalesce(username, '')) in ('qa', 'qaseed', 'qaowner')
     and not is_qa;

  if v_lifted then
    alter table public.profiles add constraint profiles_username_format
      check (username is null or username ~ '^[a-z0-9._-]{3,32}$') not valid;
  end if;
end $$;

do $$
declare
  n_stray int;
  n_named int;
  n_flag  int;
  r record;
begin
  /* the chain stops here if the flag reaches an account that is not one of the three */
  select count(*) into n_stray
    from public.profiles
   where is_qa and lower(coalesce(username, '')) not in ('qa', 'qaseed', 'qaowner');
  if n_stray > 0 then
    raise exception '% profile(s) hold is_qa without being one of the three test accounts', n_stray;
  end if;

  for r in select n as nm from unnest(array['qa','qaseed','qaowner']) n loop
    select count(*) into n_named from public.profiles where lower(coalesce(username, '')) = r.nm;
    select count(*) into n_flag  from public.profiles
     where lower(coalesce(username, '')) = r.nm and is_qa;
    if n_named > 1 then
      raise exception '% profiles carry the username %; the gate cannot pick one', n_named, r.nm;
    end if;
    if n_named = 1 and n_flag = 0 then
      raise exception 'the % profile exists but does not hold is_qa', r.nm;
    end if;
    /* n_named = 0 is a database built before that account exists: allowed, because the
       account is made by a signup, not by a migration. When it is made:
         update public.profiles set is_qa = true where lower(username) = '<name>'; */
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 2. the one guard the seven test functions call
-- ----------------------------------------------------------------------------

create or replace function test._guard()
returns uuid
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid := auth.uid();
  v_qa  boolean;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  select p.is_qa into v_qa from public.profiles p where p.id = v_uid;
  if not coalesce(v_qa, false) then
    raise exception 'test hooks are for the test account only';
  end if;
  return v_uid;
end $fn$;

-- ----------------------------------------------------------------------------
-- 3. the two status writers, which carried the same name gate
--    bodies copied from 0097 (three arguments) and 0188 (jsonb); guard lines only
-- ----------------------------------------------------------------------------

create or replace function public.crm_suite_status_write(
  p_implemented integer,
  p_can_run integer,
  p_passed integer
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_qa boolean;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select p.is_qa into v_qa from public.profiles p where p.id = v_me;
  if not coalesce(v_qa, false) then
    raise exception 'the status row is written by the test account only';
  end if;
  if p_implemented < 0 or p_can_run < 0 or p_passed < 0 then
    raise exception 'negative counts are not a measurement';
  end if;

  insert into public.suite_status (id, implemented, can_run, passed, updated_at, updated_by)
  values (1, p_implemented, p_can_run, p_passed, now(), v_me)
  on conflict (id) do update
    set implemented = excluded.implemented,
        can_run = excluded.can_run,
        passed = excluded.passed,
        updated_at = excluded.updated_at,
        updated_by = excluded.updated_by;

  return jsonb_build_object('implemented', p_implemented, 'can_run', p_can_run,
                            'passed', p_passed, 'updated_at', now());
end $fn$;

grant execute on function public.crm_suite_status_write(integer, integer, integer) to authenticated;
revoke execute on function public.crm_suite_status_write(integer, integer, integer) from public, anon;

CREATE OR REPLACE FUNCTION public.crm_suite_status_write(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me   uuid := auth.uid();
  v_qa   boolean;
  n_reqs_total  integer := nullif(p->>'reqs_total','')::integer;
  n_reqs_impl   integer := nullif(p->>'reqs_implemented','')::integer;
  n_reqs_tested integer := nullif(p->>'reqs_tested','')::integer;
  n_reqs_passed integer := nullif(p->>'reqs_passed','')::integer;
  n_cases_total integer := nullif(p->>'cases_total','')::integer;
  n_cases_exec  integer := nullif(p->>'cases_executed','')::integer;
  n_cases_pass  integer := nullif(p->>'cases_passed','')::integer;
  n_cases_fail  integer := nullif(p->>'cases_failed','')::integer;
  v_build text := nullif(btrim(coalesce(p->>'build','')), '');
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select pr.is_qa into v_qa from public.profiles pr where pr.id = v_me;
  if not coalesce(v_qa, false) then
    raise exception 'the status row is written by the test account only';
  end if;

  if least(coalesce(n_reqs_total,0), coalesce(n_reqs_impl,0), coalesce(n_reqs_tested,0),
           coalesce(n_reqs_passed,0), coalesce(n_cases_total,0), coalesce(n_cases_exec,0),
           coalesce(n_cases_pass,0), coalesce(n_cases_fail,0)) < 0 then
    raise exception 'refused:%', 'bad_measurement' using errcode = 'P0001';
  end if;
  if n_reqs_tested is not null and n_reqs_total is not null and n_reqs_tested > n_reqs_total then
    raise exception 'tested requirements cannot exceed the total';
  end if;
  if n_reqs_impl is not null and n_reqs_total is not null and n_reqs_impl > n_reqs_total then
    raise exception 'implemented requirements cannot exceed the total';
  end if;
  if n_cases_exec is not null and n_cases_total is not null and n_cases_exec > n_cases_total then
    raise exception 'refused:%', 'bad_measurement' using errcode = 'P0001';
  end if;
  if n_cases_pass is not null and n_cases_exec is not null and n_cases_pass > n_cases_exec then
    raise exception 'passed cases cannot exceed the executed cases';
  end if;
  if n_cases_fail is not null and n_cases_exec is not null
     and coalesce(n_cases_pass,0) + n_cases_fail > n_cases_exec then
    raise exception 'passed plus failed cannot exceed the executed cases';
  end if;

  insert into public.suite_status as s (
    id, implemented, can_run, passed,
    reqs_total, reqs_implemented, reqs_tested, reqs_passed,
    cases_total, cases_executed, cases_passed, cases_failed,
    build, run_at, updated_at, updated_by)
  values (
    1, coalesce(n_reqs_impl,0), coalesce(n_reqs_tested,0), coalesce(n_reqs_passed,0),
    n_reqs_total, n_reqs_impl, n_reqs_tested, n_reqs_passed,
    n_cases_total, n_cases_exec, n_cases_pass, n_cases_fail,
    v_build, now(), now(), v_me)
  on conflict (id) do update set
    implemented      = excluded.implemented,
    can_run          = excluded.can_run,
    passed           = excluded.passed,
    reqs_total       = excluded.reqs_total,
    reqs_implemented = excluded.reqs_implemented,
    reqs_tested      = excluded.reqs_tested,
    reqs_passed      = excluded.reqs_passed,
    cases_total      = excluded.cases_total,
    cases_executed   = excluded.cases_executed,
    cases_passed     = excluded.cases_passed,
    cases_failed     = excluded.cases_failed,
    build            = excluded.build,
    run_at           = excluded.run_at,
    updated_at       = excluded.updated_at,
    updated_by       = excluded.updated_by;

  return jsonb_build_object(
    'reqs_total', n_reqs_total, 'reqs_implemented', n_reqs_impl,
    'reqs_tested', n_reqs_tested, 'reqs_passed', n_reqs_passed,
    'cases_total', n_cases_total, 'cases_executed', n_cases_exec,
    'cases_passed', n_cases_pass, 'cases_failed', n_cases_fail,
    'build', v_build, 'run_at', now());
end $function$;
grant execute on function public.crm_suite_status_write(jsonb) to authenticated;
revoke execute on function public.crm_suite_status_write(jsonb) from public, anon;

-- ----------------------------------------------------------------------------
-- 4. what a non-owner may not change on a profile row
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.guard_profile_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or public.is_owner() then return new; end if;
  if new.role_code is distinct from old.role_code
     or new.active is distinct from old.active
     or new.team_lead_id is distinct from old.team_lead_id
     or new.username is distinct from old.username
     or new.is_qa is distinct from old.is_qa
     or (not (public.is_company_wide() or public.is_team_lead())
         and (new.load_cap is distinct from old.load_cap
              or new.pool_days is distinct from old.pool_days
              or new.cooling_hours is distinct from old.cooling_hours)) then
    raise exception 'refused:%', 'profile_fields_owner_only' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

-- ----------------------------------------------------------------------------
-- 5. the columns a signed-in client may still write
--    the table-wide grant goes first: a column grant beside it would change nothing
-- ----------------------------------------------------------------------------

revoke update on public.profiles from authenticated;

grant update (full_name, email, phone_e164, phone_raw,
              role_code, active, team_lead_id,
              load_cap, pool_days, cooling_hours)
  on public.profiles to authenticated;

-- ----------------------------------------------------------------------------
-- 6. proof, at apply time, that the flag covers every test function
--    and that both status writers read it
-- ----------------------------------------------------------------------------

do $$
declare
  v_sig text;
  v_def text;
  v_bad text[] := '{}';
begin
  foreach v_sig in array array[
    'test.test_row(text,uuid)',
    'test.test_rows(text,jsonb,text,integer)',
    'test.test_scalar(text,jsonb)',
    'test.test_seed(text,jsonb)',
    'test.test_reset(text)',
    'test.test_force(text,text,text,uuid)',
    'test.test_advance_clock(integer)'
  ]::text[] loop
    if to_regprocedure(v_sig) is null then
      v_bad := v_bad || (v_sig || ': not in the database');
      continue;
    end if;
    v_def := pg_get_functiondef(to_regprocedure(v_sig));
    if position('_guard' in v_def) = 0 then
      v_bad := v_bad || (v_sig || ': does not call test._guard');
    end if;
  end loop;

  foreach v_sig in array array[
    'public.crm_suite_status_write(integer,integer,integer)',
    'public.crm_suite_status_write(jsonb)'
  ]::text[] loop
    if to_regprocedure(v_sig) is null then
      v_bad := v_bad || (v_sig || ': not in the database');
      continue;
    end if;
    v_def := pg_get_functiondef(to_regprocedure(v_sig));
    if position('is_qa' in v_def) = 0 then
      v_bad := v_bad || (v_sig || ': still reads a name, not the flag');
    end if;
  end loop;

  if array_length(v_bad, 1) is not null then
    raise exception 'the flag would not cover: %', array_to_string(v_bad, '; ');
  end if;
end $$;

commit;

-- ============================================================================
-- reverse
--
--   1. give the table-wide update back and drop the column grants with it:
--        revoke update (full_name, email, phone_e164, phone_raw, role_code, active,
--                       team_lead_id, load_cap, pool_days, cooling_hours)
--          on public.profiles from authenticated;
--        grant update on public.profiles to authenticated;
--   2. put guard_profile_update back as 0189 has it (role_code, active, team_lead_id).
--   3. re-apply 0097 and 0188 for the two crm_suite_status_write bodies.
--   4. put test._guard back as 0082 has it (username = 'qa').
--   5. drop the flag:
--        alter table public.profiles drop column if exists is_qa;
--      There is no index to drop with it: the flag deliberately admits more than one row.
-- ============================================================================
