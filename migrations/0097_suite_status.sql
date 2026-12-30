-- ============================================================================
-- 0097_suite_status.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: One row holding the three numbers the owner watches, written by the suite at the end of a full run and read by a public page with no login.
-- Source file: 97_suite_status-c1f233c3.sql (md5 884cc5866ee89cca50db9a0b0c03f42c)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 97_suite_status.sql
--
-- One row holding the three numbers the owner watches, written by the suite at
-- the end of a full run, read by a public page with no login.
--
-- Nothing private is exposed: the view carries four values — the three counts
-- and the time they were measured. No lead, no name, no account.
-- ============================================================================

begin;

create table if not exists public.suite_status (
  id           smallint primary key default 1,
  implemented  integer not null default 0,
  can_run      integer not null default 0,
  passed       integer not null default 0,
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles(id),
  constraint suite_status_one_row check (id = 1),
  constraint suite_status_nonneg  check (implemented >= 0 and can_run >= 0 and passed >= 0)
);

insert into public.suite_status (id) values (1) on conflict (id) do nothing;

alter table public.suite_status enable row level security;
alter table public.suite_status force  row level security;

/* nobody reads the table directly; the view below is the only reader */
drop policy if exists suite_status_none on public.suite_status;
create policy suite_status_none on public.suite_status for all to authenticated
  using (false) with check (false);

/* the writer: the test account only, and only the four values */
create or replace function public.crm_suite_status_write(
  p_implemented integer,
  p_can_run integer,
  p_passed integer
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_user text;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select p.username into v_user from public.profiles p where p.id = v_me;
  if coalesce(v_user, '') <> 'qa' then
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

/* the public view: four values, readable without a session */
create or replace view public.suite_status_public as
  select implemented, can_run, passed, updated_at from public.suite_status where id = 1;

grant select on public.suite_status_public to anon, authenticated;
revoke all on public.suite_status_public from public;

commit;

-- ============================================================================
-- After applying:
--   select * from public.suite_status_public;                 -- as anon: one row, four columns
--   select public.crm_suite_status_write(72,35,13);           -- as qa: accepted
--   select public.crm_suite_status_write(1,1,1);              -- as any other account: refused
-- ============================================================================

-- reverse
-- begin;
--   drop view if exists public.suite_status_public;
--   drop function if exists public.crm_suite_status_write(integer,integer,integer);
--   drop table if exists public.suite_status;
-- commit;
