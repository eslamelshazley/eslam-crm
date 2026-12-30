-- ============================================================================
-- 0115_reporting_tables.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: adds the three tables the LLD's H6 is built on and that never existed — targets (a number per scope, per month, per metric), ops_faults (one row per client- or server-side failure worth seeing) and retention_policy (how long each table keeps its rows) — plus the retention seed rows, so O-KPI-06 and O-OPS-02 stop being notes and become real.
-- Schema change: yes, three new tables.
-- Source file: 0115_reporting_tables-5c2dd81f.sql (md5 fa2496c67a530fceaa8293de37e9bbaf)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0115_reporting_tables.sql
-- Applied 2026-12-30. Live.
-- The LLD builds H6 on three tables that were never created, so O-KPI-06 (targets)
-- and O-OPS-02 (error monitoring) could only be shown as notes. This adds them, in
-- the shape docs/LLD.md describes, so those two requirements become real.
--   1. targets       — a number per scope (company or one seller) per month per metric
--   2. ops_faults    — one row per client-side or server-side failure worth seeing
--   3. retention_policy — how long each table keeps its rows
-- Owner or head only, same as the rest of the management surface.

begin;

create table if not exists public.targets (
  id            uuid primary key default gen_random_uuid(),
  scope         text not null check (scope in ('company', 'seller')),
  seller_id     uuid references public.profiles(id) on delete cascade,
  period_month  date not null,
  metric        text not null check (metric in ('calls','qualified','meetings','held','sales','units','revenue')),
  target_value  numeric not null check (target_value >= 0),
  created_by    uuid references public.profiles(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint targets_scope_seller check (
    (scope = 'company' and seller_id is null) or
    (scope = 'seller'  and seller_id is not null))
);

create unique index if not exists targets_unique_idx
  on public.targets (scope, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid), period_month, metric);

create table if not exists public.ops_faults (
  id          uuid primary key default gen_random_uuid(),
  at          timestamptz not null default now(),
  kind        text not null,
  message     text,
  context     jsonb not null default '{}'::jsonb,
  build       text,
  actor_id    uuid references public.profiles(id),
  created_at  timestamptz not null default now()
);

create index if not exists ops_faults_at_idx on public.ops_faults (at desc);

create table if not exists public.retention_policy (
  id           uuid primary key default gen_random_uuid(),
  table_name   text not null unique,
  keep_months  integer not null check (keep_months > 0),
  enabled      boolean not null default true,
  updated_by   uuid references public.profiles(id),
  updated_at   timestamptz not null default now()
);

alter table public.targets          enable row level security;
alter table public.ops_faults       enable row level security;
alter table public.retention_policy enable row level security;

drop policy if exists targets_company_all on public.targets;
create policy targets_company_all on public.targets
  for all using (public.is_company_wide()) with check (public.is_company_wide());

drop policy if exists ops_faults_read on public.ops_faults;
create policy ops_faults_read on public.ops_faults
  for select using (public.is_company_wide());

-- any signed-in user may report a fault about their own session; nobody may edit one
drop policy if exists ops_faults_insert on public.ops_faults;
create policy ops_faults_insert on public.ops_faults
  for insert to authenticated with check (true);

drop policy if exists retention_company_all on public.retention_policy;
create policy retention_company_all on public.retention_policy
  for all using (public.is_company_wide()) with check (public.is_company_wide());

revoke all on public.targets, public.ops_faults, public.retention_policy from anon;
grant select, insert, update, delete on public.targets, public.retention_policy to authenticated;
grant select, insert on public.ops_faults to authenticated;
grant select, insert, update, delete on public.targets, public.ops_faults, public.retention_policy to service_role;

insert into public.retention_policy (table_name, keep_months)
values ('audit_log', 36), ('lead_events', 36), ('ops_faults', 12), ('backup_jobs', 24)
on conflict (table_name) do nothing;

commit;
