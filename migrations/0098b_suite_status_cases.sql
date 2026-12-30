-- ============================================================================
-- 0098b_suite_status_cases.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: The same migration with the view dropped and recreated in one transaction: requirement figures first, the three original columns kept last so an older reader keeps working.
-- Source file: 98b_suite_status_cases-d61b4a1f.sql (md5 6597825802e30af4c17c2efefe7d71f0)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 98b_suite_status_cases.sql  (replaces the failed 98: the view is dropped and
-- recreated instead of replaced, so the column names and order can change)
--
-- The status page grows from three requirement counts to two blocks: the
-- requirements (total, implemented, tested, passed) and the test cases
-- (total, executed, passed, failed). This migration adds the case columns and
-- replaces the writer with one that takes a single JSON object, so the page
-- never shows a half-written row.
--
-- Honesty rules held in the database, not in the page:
--   * every count is nullable: a figure the run did not measure stays null and
--     the page says "not tracked yet" instead of showing a zero;
--   * executed can never exceed total, and passed + failed can never exceed
--     executed, so a run cannot publish a row that contradicts itself;
--   * the row still carries the build it measured and the time it measured it.
--
-- Still nothing private: no lead, no name, no account, one row.
-- ============================================================================

begin;

alter table public.suite_status
  add column if not exists reqs_total       integer,
  add column if not exists reqs_implemented integer,
  add column if not exists reqs_tested      integer,
  add column if not exists reqs_passed      integer,
  add column if not exists cases_total      integer,
  add column if not exists cases_executed   integer,
  add column if not exists cases_passed     integer,
  add column if not exists cases_failed     integer,
  add column if not exists build            text,
  add column if not exists run_at           timestamptz;

alter table public.suite_status drop constraint if exists suite_status_counts_ok;
alter table public.suite_status add constraint suite_status_counts_ok check (
  (reqs_total       is null or reqs_total       >= 0) and
  (reqs_implemented is null or reqs_implemented >= 0) and
  (reqs_tested      is null or reqs_tested      >= 0) and
  (reqs_passed      is null or reqs_passed      >= 0) and
  (cases_total      is null or cases_total      >= 0) and
  (cases_executed   is null or cases_executed   >= 0) and
  (cases_passed     is null or cases_passed     >= 0) and
  (cases_failed     is null or cases_failed     >= 0)
);

/* the writer: the test account only, one JSON object, every value checked before it lands */
create or replace function public.crm_suite_status_write(p jsonb)
returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me   uuid := auth.uid();
  v_user text;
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
  if v_me is null then raise exception 'not_authenticated'; end if;
  select pr.username into v_user from public.profiles pr where pr.id = v_me;
  if coalesce(v_user, '') <> 'qa' then
    raise exception 'the status row is written by the test account only';
  end if;

  if least(coalesce(n_reqs_total,0), coalesce(n_reqs_impl,0), coalesce(n_reqs_tested,0),
           coalesce(n_reqs_passed,0), coalesce(n_cases_total,0), coalesce(n_cases_exec,0),
           coalesce(n_cases_pass,0), coalesce(n_cases_fail,0)) < 0 then
    raise exception 'negative counts are not a measurement';
  end if;
  if n_reqs_tested is not null and n_reqs_total is not null and n_reqs_tested > n_reqs_total then
    raise exception 'tested requirements cannot exceed the total';
  end if;
  if n_reqs_impl is not null and n_reqs_total is not null and n_reqs_impl > n_reqs_total then
    raise exception 'implemented requirements cannot exceed the total';
  end if;
  if n_cases_exec is not null and n_cases_total is not null and n_cases_exec > n_cases_total then
    raise exception 'executed cases cannot exceed the total';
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
end $fn$;

revoke execute on function public.crm_suite_status_write(jsonb) from public, anon;
grant  execute on function public.crm_suite_status_write(jsonb) to authenticated;

/* the old three-argument writer is retired: one writer, one row */
drop function if exists public.crm_suite_status_write(integer, integer, integer);

/* the public view: the two blocks, readable without a session.

   Dropped and recreated rather than replaced: CREATE OR REPLACE VIEW cannot
   rename or reorder the existing columns, and the two blocks read better with
   the requirement figures first. The drop and the create sit in this one
   transaction, so a reader sees either the old view or the new one, never a gap.
   The three original columns are appended at the end, so an older reader that
   still asks for them keeps working. */
drop view if exists public.suite_status_public;

create view public.suite_status_public as
  select
    reqs_total, reqs_implemented, reqs_tested, reqs_passed,
    cases_total, cases_executed, cases_passed, cases_failed,
    build, run_at, updated_at,
    /* kept last, in their original names, for an older reader */
    implemented, can_run, passed
  from public.suite_status where id = 1;

grant select on public.suite_status_public to anon, authenticated;
revoke all on public.suite_status_public from public;

commit;

-- ============================================================================
-- After applying:
--   select * from public.suite_status_public;   -- as anon: one row, the two blocks
--   as qa: select public.crm_suite_status_write(
--            '{"reqs_total":272,"reqs_implemented":72,"reqs_tested":35,"reqs_passed":13,
--              "cases_total":1702,"cases_executed":114,"cases_passed":112,"cases_failed":2,
--              "build":"20261230-0620"}'::jsonb);
--   as qa: select public.crm_suite_status_write('{"cases_total":10,"cases_executed":11}'::jsonb);
--          -> refused: executed cannot exceed the total
--   as any other account: refused
-- ============================================================================

-- reverse
-- begin;
--   drop view if exists public.suite_status_public;
--   create view public.suite_status_public as
--     select implemented, can_run, passed, updated_at from public.suite_status where id = 1;
--   grant select on public.suite_status_public to anon, authenticated;
--   drop function if exists public.crm_suite_status_write(jsonb);
--   alter table public.suite_status
--     drop column if exists reqs_total, drop column if exists reqs_implemented,
--     drop column if exists reqs_tested, drop column if exists reqs_passed,
--     drop column if exists cases_total, drop column if exists cases_executed,
--     drop column if exists cases_passed, drop column if exists cases_failed,
--     drop column if exists build, drop column if exists run_at;
-- commit;
