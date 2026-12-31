-- ============================================================================
-- 0225_the_gate_is_a_flag_not_a_name.sql
-- Status: new, not applied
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
--     1. profiles.is_qa boolean not null default false, with a partial unique index so
--        one account holds it at most. Seeded true for the existing qa account.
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
--   * The qa account must exist and hold is_qa before the suite runs, or every hook call
--     answers 'test hooks are for the test account only'. This file seeds it from the
--     username, and stops the chain if the seed does not land.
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
-- Verified on the scratch chain 2026-12-31: 0225 applied clean, the guard block at the end of the
-- file passed, and the verification script ran 13 PASS with 0 FAIL and exit 0. Two things that
-- came out of that run and are worth carrying here:
--   * The verification script prints thirteen PASS notices, not the eleven its own header
--     comment claims. Thirteen is the count of its checks; nothing failed and nothing was
--     skipped. Its header is the thing that is wrong, and it is not part of this file.
--   * The seed depends on an account whose username is exactly 'qa', and
--     profiles_username_format requires 3 to 32 characters, so such an account cannot be created
--     on any database that carries the check (it is NOT VALID, so a row that predates it can
--     still hold the name). Where no such row predates the check the seed finds nothing and the
--     flag has to be set on the account the suite signs in as, explicitly:
--       update public.profiles set is_qa = true where id = '<the suite account>';
--     Without that, every hook call answers 'test hooks are for the test account only'.
--     Check before deploying:  select id, username from public.profiles where lower(username) = 'qa';
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. the flag, and one account that holds it
-- ----------------------------------------------------------------------------

alter table public.profiles
  add column if not exists is_qa boolean not null default false;

/* at most one profile is the test account, whatever happens to usernames later */
create unique index if not exists profiles_one_qa
  on public.profiles ((is_qa)) where is_qa;

/* the account the suite already signs in as keeps working without a second step */
update public.profiles set is_qa = true
 where lower(coalesce(username, '')) = 'qa' and not is_qa;

do $$
declare
  n_named int;
  n_flag  int;
begin
  select count(*) into n_named from public.profiles where lower(coalesce(username, '')) = 'qa';
  select count(*) into n_flag  from public.profiles where is_qa;

  if n_flag > 1 then
    raise exception 'more than one profile holds is_qa (%); the hooks answer to one account only', n_flag;
  end if;
  if n_named > 1 then
    raise exception '% profiles carry the username qa; the gate cannot pick one', n_named;
  end if;
  if n_named = 1 and n_flag = 0 then
    raise exception 'the qa profile exists but does not hold is_qa';
  end if;
  /* n_named = 0 and n_flag = 0 is a chain built before the qa account exists: allowed,
     because the account is made by a signup, not by a migration. When it is made:
       update public.profiles set is_qa = true where lower(username) = 'qa'; */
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
--        drop index if exists public.profiles_one_qa;
--        alter table public.profiles drop column if exists is_qa;
--      Do not leave the column without the index or the index without the column: the
--      first lets two accounts hold the flag, the second is a dead object.
-- ============================================================================
