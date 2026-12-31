-- ============================================================================
-- 0235_the_restore_test_records_its_whole_line.sql
-- Status: new, not applied
-- What it does: gives backup_jobs the three facts the quarter's restore test has to record and
-- has nowhere to put. LLD-1195 (O-OPS-01.R2): "a written record with date, duration, what was
-- checked, rows and photos counted, passwords reset". The table carries date (created_at), what
-- was checked (tables, status, note) and rows (total_rows). It carries no duration, no photos
-- counted and no count of passwords reset.
--   duration_ms       how long the restore took, in milliseconds - an integer, so it is exact
--                     and free of the time zone questions a timestamp carries
--   photos_count      the photos the restore counted back
--   passwords_reset   the accounts whose password the restore reset
-- All three are nullable: rows written before this file have no value and are not backfilled,
-- because nothing recorded them.
-- The other half is the app's: the insert that writes a backup_jobs row is app.js:7507-7516,
-- which is the app agent's file and not touched here. Until that insert sends the three, the
-- columns stay null and the record is still short of what LLD-1195 asks for.
-- Closes: the database half of LLD-1195.
-- Design references: O-OPS-01.R2, LLD-1195
-- Dependencies: the backup_jobs table as it stands
-- Behaviour changes to check before deploy: none - three nullable columns.
-- Reverse:
--   alter table public.backup_jobs drop column if exists duration_ms;
--   alter table public.backup_jobs drop column if exists photos_count;
--   alter table public.backup_jobs drop column if exists passwords_reset;
-- Selects that would block it: none.
-- ============================================================================

begin;

alter table public.backup_jobs add column if not exists duration_ms     integer;
alter table public.backup_jobs add column if not exists photos_count    integer;
alter table public.backup_jobs add column if not exists passwords_reset integer;

comment on column public.backup_jobs.duration_ms is
  'LLD-1195 / O-OPS-01.R2: how long the restore took, in milliseconds. Null on rows written before the app sent it.';
comment on column public.backup_jobs.photos_count is
  'LLD-1195 / O-OPS-01.R2: the photos the restore counted back. Null on rows written before the app sent it.';
comment on column public.backup_jobs.passwords_reset is
  'LLD-1195 / O-OPS-01.R2: the accounts whose password the restore reset. Null on rows written before the app sent it.';

commit;
