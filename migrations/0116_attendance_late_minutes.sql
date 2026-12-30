-- ============================================================================
-- 0116_attendance_late_minutes.sql
-- Applied: 2026-12-30
-- Status: live
-- Requirements: O-ATT-01.R1
-- What it does: adds attendance.late_minutes and early_minutes plus a trigger that stamps them from the punch itself using the work hours in force at that moment, and backfills the existing rows, so lateness is stored on the punch instead of being recomputed from today's hours every time a screen opens.
-- Schema change: yes, two columns on attendance, one trigger function, one trigger, and a backfill of the existing rows.
-- Design link: traceability.json v2 maps O-ATT-01.R1 to HLD 5.6 and 10.2 and to LLD 1.2, 2.3.14, 3.2.5, 5.8 and 7.18; the design agent's section 2.5 names this migration.
-- Source file: 0116_attendance_late_minutes-417bf326.sql (md5 64748692431c7fd7ac9f71e089f6ebef)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0116_attendance_late_minutes.sql
-- Applied 2026-12-30. Live.
-- O-ATT-01.R1 says lateness is STORED on the punch. The columns the LLD names never
-- existed, so every screen computed lateness from the current work hours — which
-- means changing the office hours silently rewrote history. This adds the two
-- columns and a trigger that stamps them from the punch itself, so a past day keeps
-- the lateness it had. Screens that already compute fall back to these when present.
-- No function is replaced: the trigger runs before insert or update of either punch
-- column, so crm_attendance_punch keeps working untouched.

begin;

alter table public.attendance
  add column if not exists late_minutes  integer,
  add column if not exists early_minutes integer;

create or replace function public.crm_attendance_stamp()
returns trigger
language plpgsql
set search_path to 'public'
as $fn$
declare
  v_start time;
  v_end   time;
  v_in    time;
  v_out   time;
begin
  select coalesce(work_start, time '09:00'), coalesce(work_end, time '18:00')
    into v_start, v_end
    from public.settings where id = 1;

  if new.check_in_at is not null then
    v_in := (new.check_in_at at time zone 'Africa/Cairo')::time;
    new.late_minutes := greatest(0, floor(extract(epoch from (v_in - v_start)) / 60))::int;
  end if;

  if new.check_out_at is not null then
    v_out := (new.check_out_at at time zone 'Africa/Cairo')::time;
    new.early_minutes := greatest(0, floor(extract(epoch from (v_end - v_out)) / 60))::int;
  end if;

  return new;
end $fn$;

drop trigger if exists attendance_stamp on public.attendance;
create trigger attendance_stamp
  before insert or update of check_in_at, check_out_at on public.attendance
  for each row execute function public.crm_attendance_stamp();

-- backfill the rows that already exist, using the hours in force now
update public.attendance a
   set late_minutes = case when a.check_in_at is null then null
        else greatest(0, floor(extract(epoch from (
               (a.check_in_at at time zone 'Africa/Cairo')::time
               - coalesce((select work_start from public.settings where id = 1), time '09:00'))) / 60))::int end,
       early_minutes = case when a.check_out_at is null then null
        else greatest(0, floor(extract(epoch from (
               coalesce((select work_end from public.settings where id = 1), time '18:00')
               - (a.check_out_at at time zone 'Africa/Cairo')::time)) / 60))::int end
 where a.late_minutes is null and a.early_minutes is null;

commit;
