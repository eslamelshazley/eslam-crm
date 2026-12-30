-- ============================================================================
-- 0111_backup_jobs.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: the backup_jobs table behind the O-OPS screen, one row per export or restore test with its kind, table list, row count, checksum, file name, size and status, plus RLS and the owner read policy.
-- Reconstructed, not original: this file was read back from the live catalogue after it was applied, because it was never written to disk first. The table, constraints, indexes, RLS and policy match production as pg_catalog reports them. The grants are written as the equivalent narrower form rather than the default anon TRUNCATE/REFERENCES Supabase leaves behind, so a replay of this file is not byte-identical to what the database ran; treat it as an accurate description, not the original script.
-- Source file: 0111_backup_jobs-1b5406c4.sql (md5 052fa8a8cc73df7b43626ab96ca818ff)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0111_backup_jobs.sql
-- Applied 2026-12-30 on project bhwslmccrrywpxkggnlf. Live.
-- One row per export or restore test, written by the O-OPS backup screen.
-- Reconstructed from the live database after the fact; the table, its constraints,
-- indexes, RLS and policy below are read back from pg_catalog and match production.

create table if not exists public.backup_jobs (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  created_by   uuid references public.profiles(id),
  kind         text not null check (kind in ('export', 'restore_test')),
  tables       jsonb not null default '[]'::jsonb,
  total_rows   integer not null default 0,
  checksum     text,
  file_name    text,
  file_bytes   bigint,
  storage_path text,
  status       text not null default 'ok' check (status in ('ok', 'failed', 'tested')),
  note         text
);

create index if not exists backup_jobs_created_at_idx
  on public.backup_jobs using btree (created_at desc);

alter table public.backup_jobs enable row level security;

drop policy if exists backup_jobs_owner_all on public.backup_jobs;
create policy backup_jobs_owner_all on public.backup_jobs
  for all using (public.is_owner()) with check (public.is_owner());

revoke all on public.backup_jobs from anon;
grant select, insert, update, delete on public.backup_jobs to authenticated;
grant select, insert, update, delete on public.backup_jobs to service_role;

comment on table public.backup_jobs is
  'Export and restore-test log. tables is the per-table array [{table, rows, state}]; checksum is SHA-256 over the exported payload.';
