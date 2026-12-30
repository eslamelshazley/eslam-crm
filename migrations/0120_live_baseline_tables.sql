-- ============================================================================
-- 0120_live_baseline_tables.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: writes down the tables and columns that are running in the project and appear in no file in this repository, so a migration can cite them and a reader can see the shape the functions are written against.
-- Schema change: create-if-not-exists only. On the live project every statement here is a no-op; nothing is dropped, altered or backfilled.
-- Design link: LLD-007 to LLD-021 (2.3, tables column by column), LLD-023 (2.5, migrations).
-- ============================================================================
--
-- Why this file exists. These tables were created before 0082, the first migration
-- this repository carries, so the live database has them and the repository has only
-- the code that uses them. That is why eleven functions in 0119 read a live column
-- instead of the one the design names, and why a reader cannot answer "what is
-- attempts.voided" from the repository at all.
--
-- What it is not: it is not a rebuild script and not a schema authority. The column
-- lists below are the columns this repository's code and the design's 2.3 use, each
-- one confirmed present in the live database on 2026-12-30 by asking PostgREST for it
-- (a missing column answers 42703). Types are the design's, and where the design does
-- not give one they are read from the name. Because every statement is
-- `if not exists`, a wrong type here cannot change the live project — it can only
-- mislead someone rebuilding from zero, which is why the header says so.
-- ============================================================================

begin;

create table if not exists public.profiles (
  id            uuid primary key references auth.users(id),
  username      text not null,
  full_name     text,
  email         text,
  phone_e164    text,
  phone_raw     text,
  role_code     text not null default 'seller'
                check (role_code in ('seller', 'team_lead', 'head_of_sales', 'owner')),
  team_lead_id  uuid references public.profiles(id) on delete set null,
  active        boolean not null default true,
  deleted_at    timestamptz,
  load_cap      integer,
  pool_days     integer,
  cooling_hours integer,
  created_at    timestamptz not null default now()
);

create table if not exists public.settings (
  id                     integer primary key default 1 check (id = 1),
  office_label           text,
  office_lat             numeric,
  office_lng             numeric,
  office_radius_m        integer,
  work_start             time,
  work_end               time,
  lock_hours             integer,
  batch_size             integer not null default 10,
  sale_rate_closing      numeric not null default 0.5,
  sale_rate_tl           numeric not null default 0.2,
  sale_rate_freelancer   numeric not null default 1,
  batch_age_alert_hours  integer not null default 48,
  pool_alert_days        integer not null default 3
);

create table if not exists public.lead_status (
  code    text primary key,
  name_ar text not null,
  sort    integer not null default 100
);

create table if not exists public.leads (
  id                 uuid primary key default gen_random_uuid(),
  full_name          text not null,
  phone_e164         text not null,
  phone_raw          text,
  project            text,
  owner_id           uuid references public.profiles(id) on delete set null,
  case_owner_id      uuid references public.profiles(id) on delete set null,
  source_text        text,
  source_seller_id   uuid references public.profiles(id) on delete set null,
  source_campaign_id uuid,
  logged_by          uuid references public.profiles(id),
  freelancer_id      uuid,
  list_id            uuid,
  attempt_count      integer not null default 0,
  last_attempt_at    timestamptz,
  entered_at         timestamptz not null default now(),
  is_dnc             boolean not null default false,
  dnc_reason         text,
  future_note        text,
  pool_flag          boolean not null default false,
  pool_entered_at    timestamptz,
  pool_clock_at      timestamptz,
  private_pool_until timestamptz,
  locked_until       timestamptz,
  pull_count         integer not null default 0,
  closed_at          timestamptz,
  closed_by          uuid,
  closed_sale_id     uuid,
  is_test            boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.lead_state (
  lead_id             uuid primary key references public.leads(id) on delete cascade,
  status_code         text not null default 'new' references public.lead_status(code) on update cascade,
  callback_at         timestamptz,
  budget_band         text,
  budget_other        text,
  payment_type        text,
  down_payment_code   text,
  down_payment_other  text,
  interest_type       text,
  interest_area       text,
  note                text,
  updated_at          timestamptz not null default now(),
  updated_by          uuid references public.profiles(id)
);

create table if not exists public.attempts (
  id           bigint generated by default as identity primary key,
  lead_id      uuid not null references public.leads(id) on delete cascade,
  seller_id    uuid not null references public.profiles(id),
  batch_id     uuid,
  channel      text not null default 'call' check (channel in ('call', 'whatsapp')),
  outcome      text not null references public.lead_status(code),
  note         text,
  attempted_at timestamptz not null default now(),
  voided_at    timestamptz,
  voided_by    uuid references public.profiles(id)
);

create table if not exists public.batches (
  id        uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id),
  size      integer not null default 10 check (size between 1 and 50),
  status    text not null default 'open' check (status in ('open', 'closed')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);

create unique index if not exists batches_one_open
  on public.batches (seller_id) where status = 'open';

create table if not exists public.batch_leads (
  batch_id  uuid not null references public.batches(id) on delete cascade,
  lead_id   uuid not null references public.leads(id) on delete cascade,
  added_at  timestamptz not null default now(),
  closed_at timestamptz,
  primary key (batch_id, lead_id)
);

create unique index if not exists one_open_batch_per_lead
  on public.batch_leads (lead_id) where closed_at is null;

create table if not exists public.meetings (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null unique references public.leads(id) on delete cascade,
  seller_id   uuid not null references public.profiles(id),
  scheduled_at timestamptz not null,
  kind        text not null default 'visit' check (kind in ('visit', 'call')),
  held        boolean not null default false,
  note        text,
  result      text
);

create table if not exists public.labels (
  id              uuid primary key default gen_random_uuid(),
  name            text,
  kind            text,
  auto            boolean not null default false,
  dist_mode       text,
  dist_seller_id  uuid references public.profiles(id) on delete set null
);

create table if not exists public.lead_labels (
  lead_id  uuid not null references public.leads(id) on delete cascade,
  label_id uuid not null references public.labels(id) on delete cascade,
  primary key (lead_id, label_id)
);

create table if not exists public.lists (
  id           uuid primary key default gen_random_uuid(),
  name         text,
  vendor       text,
  price        numeric,
  row_count    integer,
  purchased_at date,
  created_at   timestamptz not null default now()
);

create table if not exists public.routing (
  id         uuid primary key default gen_random_uuid(),
  label_id   uuid references public.labels(id) on delete cascade,
  seller_id  uuid references public.profiles(id) on delete cascade,
  priority   integer not null default 100,
  share_pct  numeric,
  daily_cap  integer,
  active     boolean not null default true
);

create table if not exists public.suppression (
  phone_e164 text primary key,
  reason     text,
  created_at timestamptz not null default now()
);

create table if not exists public.lead_events (
  id         bigint generated by default as identity primary key,
  lead_id    uuid not null references public.leads(id) on delete cascade,
  event_type text not null,
  actor_id   uuid references public.profiles(id),
  batch_id   uuid,
  from_value text,
  to_value   text,
  at         timestamptz not null default now(),
  note       text,
  meta       jsonb not null default '{}'::jsonb
);

create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete cascade,
  title      text,
  body       text,
  event      text not null default 'lead_new',
  read_at    timestamptz,
  created_at timestamptz not null default now(),
  pushed_at  timestamptz
);

create table if not exists public.contact_requests (
  id             uuid primary key default gen_random_uuid(),
  unit_id        uuid,
  requester_id   uuid references public.profiles(id) on delete cascade,
  requester_name text,
  lister_id      uuid references public.profiles(id) on delete set null,
  status         text not null default 'pending'
                 check (status in ('pending', 'approved', 'declined')),
  note           text,
  decision_note  text,
  decided_by     uuid references public.profiles(id),
  decided_at     timestamptz,
  created_at     timestamptz not null default now(),
  reminded_at    timestamptz,
  remind_count   integer not null default 0
);

create table if not exists public.resale_units (
  id         uuid primary key default gen_random_uuid(),
  code       text,
  title      text,
  developer  text,
  project    text,
  price      numeric,
  status     text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.resale_unit_owner (
  unit_id    uuid references public.resale_units(id) on delete cascade,
  owner_id   uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.resale_interests (
  id         uuid primary key default gen_random_uuid(),
  lead_id    uuid references public.leads(id) on delete cascade,
  unit_id    uuid references public.resale_units(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.broadcasts (
  id              uuid primary key default gen_random_uuid(),
  sender_id       uuid references public.profiles(id) on delete set null,
  sender_name     text,
  body            text,
  audience        text check (audience in ('all', 'team', 'pick')),
  recipient_count integer not null default 0,
  created_at      timestamptz not null default now()
);

create table if not exists public.broadcast_recipients (
  broadcast_id uuid not null references public.broadcasts(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  read_at      timestamptz,
  primary key (broadcast_id, user_id)
);

commit;

-- ============================================================================
-- Reverse: nothing. Every statement is `create ... if not exists` against tables
-- that already exist in the live project, so the file changes nothing there, and a
-- fresh database that ran it is a database that needed the tables.
-- ============================================================================
