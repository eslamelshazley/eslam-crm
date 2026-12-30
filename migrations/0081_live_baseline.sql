-- 0081 - the live schema the repository's migrations sit on top of
--
-- Status: not applied to live, 2026-12-31: the baseline that live already is. Applying it to a populated database stops at the first create table, so it defines the starting point rather than changing it.
-- What this is: the structure of the live project's public schema as the catalogue
-- reports it on 2026-12-30 - tables, columns, defaults, primary keys, uniques, checks,
-- foreign keys, indexes, sequences, row level security and grants. Read from
-- pg_attribute/pg_attrdef, pg_get_constraintdef, pg_get_indexdef, pg_sequence and
-- information_schema. No data and no function bodies.
--
-- Why it exists: the repository's migrations start at 0082 and assume a schema that was
-- built in the Supabase SQL editor before that date. Without this file a database built
-- from the repository alone cannot reach 0082, let alone 0119.
--
-- How it was subtracted: every object a migration in this repository creates is left
-- out, so that the migration stays the one place that object is defined. That is why a
-- column, a constraint or an index the design added later is missing here: 0121 and its
-- neighbours add them. Every table-creating migration in the repository uses
-- create table if not exists, so the tables below and those statements coexist: the
-- table exists, the statement does nothing, and the columns a migration adds are still
-- added by that migration.
--
-- What it deliberately does not contain: functions, policies and triggers, which the
-- repository's migrations own in full, and the three views client_deal_history,
-- lead_pool and suite_status_public, which 0102b, 0125 and 0097 create.
--
-- What it does not cover at all, because it is Supabase platform rather than this
-- project's schema: the auth and storage schemas (auth.users, auth.uid(),
-- storage.objects), the roles anon, authenticated and service_role, the extensions' own
-- objects, realtime publications, cron jobs, vault secrets, edge functions, storage
-- buckets, and data of any kind. A database rebuilt from this repository needs those
-- from the platform.
--
-- One deviation from the live catalogue, and it is the only one: the extension lines are
-- wrapped so a database that does not have pg_cron, pg_net or supabase_vault available
-- skips that extension with a notice instead of stopping. On the live project all six
-- are installed.

begin;

-- ---- extensions ------------------------------------------------------------

do $$ begin
  CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;
exception when others then
  raise notice 'extension % not available on this database, skipped', '"uuid-ossp"';
end $$;

do $$ begin
  CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
exception when others then
  raise notice 'extension % not available on this database, skipped', 'pg_cron';
end $$;

do $$ begin
  CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA public;
exception when others then
  raise notice 'extension % not available on this database, skipped', 'pg_net';
end $$;

do $$ begin
  CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;
exception when others then
  raise notice 'extension % not available on this database, skipped', 'pg_stat_statements';
end $$;

do $$ begin
  CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
exception when others then
  raise notice 'extension % not available on this database, skipped', 'pgcrypto';
end $$;

do $$ begin
  CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;
exception when others then
  raise notice 'extension % not available on this database, skipped', 'supabase_vault';
end $$;

-- ---- sequences -------------------------------------------------------------

CREATE SEQUENCE IF NOT EXISTS public.attempts_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.audit_log_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.lead_events_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.notifications_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.push_subscriptions_id_seq;

CREATE SEQUENCE IF NOT EXISTS public.resale_unit_code_seq;

-- ---- tables ----------------------------------------------------------------

CREATE TABLE public.attempts (
  id bigint DEFAULT nextval('attempts_id_seq'::regclass) NOT NULL,
  lead_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  batch_id uuid,
  channel text DEFAULT 'call'::text NOT NULL,
  outcome text NOT NULL,
  attempt_no integer DEFAULT 1 NOT NULL,
  note text,
  attempted_at timestamp with time zone DEFAULT now() NOT NULL,
  voided_at timestamp with time zone
);

CREATE TABLE public.attendance (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  profile_id uuid NOT NULL,
  work_day date NOT NULL,
  check_in_at timestamp with time zone,
  check_in_lat double precision,
  check_in_lng double precision,
  check_in_m integer,
  check_out_at timestamp with time zone,
  check_out_lat double precision,
  check_out_lng double precision,
  check_out_m integer,
  note text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  check_in_point uuid,
  check_out_point uuid,
  early_minutes integer
);

CREATE TABLE public.audit_log (
  id bigint DEFAULT nextval('audit_log_id_seq'::regclass) NOT NULL,
  at timestamp with time zone DEFAULT now() NOT NULL,
  actor_id uuid,
  action text NOT NULL,
  entity text,
  entity_id text,
  detail jsonb
);

CREATE TABLE public.backup_jobs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  created_by uuid,
  kind text NOT NULL,
  tables jsonb DEFAULT '[]'::jsonb NOT NULL,
  total_rows integer DEFAULT 0 NOT NULL,
  checksum text,
  file_name text,
  file_bytes bigint,
  storage_path text,
  status text DEFAULT 'ok'::text NOT NULL,
  note text
);

CREATE TABLE public.batch_leads (
  batch_id uuid NOT NULL,
  lead_id uuid NOT NULL,
  added_at timestamp with time zone DEFAULT now() NOT NULL,
  closed_at timestamp with time zone
);

CREATE TABLE public.batches (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  seller_id uuid NOT NULL,
  size integer NOT NULL,
  status text DEFAULT 'open'::text NOT NULL,
  opened_at timestamp with time zone DEFAULT now() NOT NULL,
  closed_at timestamp with time zone
);

CREATE TABLE public.broadcast_recipients (
  broadcast_id uuid NOT NULL,
  user_id uuid NOT NULL,
  read_at timestamp with time zone
);

CREATE TABLE public.broadcasts (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  sender_id uuid NOT NULL,
  sender_name text,
  body text NOT NULL,
  audience text DEFAULT 'team'::text NOT NULL,
  recipient_count integer DEFAULT 0 NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.cil_requests (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  lead_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  seller_name text,
  note text,
  status text DEFAULT 'pending'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  decided_by uuid,
  decided_by_name text,
  decided_at timestamp with time zone
);

CREATE TABLE public.client_deals (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  client_phone text NOT NULL,
  unit_no text,
  project text,
  developer text,
  price numeric(14,2),
  closed_by uuid,
  closed_on date,
  note text,
  lead_id uuid,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  deleted_at timestamp with time zone,
  deleted_by uuid
);

CREATE TABLE public.contact_requests (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  unit_id uuid NOT NULL,
  requester_id uuid,
  requester_name text,
  lister_id uuid,
  status text DEFAULT 'pending'::text NOT NULL,
  note text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  decided_by uuid,
  decided_by_name text,
  decided_at timestamp with time zone,
  reminded_at timestamp with time zone,
  remind_count integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.freelancer_adjustments (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  freelancer_id uuid NOT NULL,
  sale_id uuid,
  payout_id uuid,
  period_month date NOT NULL,
  amount numeric NOT NULL,
  reason text,
  applied_payout_id uuid,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.freelancer_payouts (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  freelancer_id uuid NOT NULL,
  period_month date NOT NULL,
  seq integer DEFAULT 1 NOT NULL,
  amount numeric(14,2) NOT NULL,
  paid_at timestamp with time zone,
  paid_by uuid,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  void_reason text
);

CREATE TABLE public.freelancers (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  phone_e164 text NOT NULL,
  term_kind text NOT NULL,
  term_value numeric(12,2) NOT NULL,
  active boolean DEFAULT true NOT NULL,
  created_by uuid NOT NULL,
  updated_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.knowledge_files (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  node_key text NOT NULL,
  name text NOT NULL,
  mime text,
  byte_size integer,
  data_b64 text NOT NULL,
  uploaded_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.knowledge_pages (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  node_key text NOT NULL,
  title text,
  body text,
  updated_by uuid,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.labels (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  kind text NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  auto boolean DEFAULT false NOT NULL,
  dist_mode text DEFAULT 'none'::text NOT NULL,
  dist_seller_id uuid
);

CREATE TABLE public.lead_cil (
  lead_id uuid NOT NULL,
  needs_cil boolean DEFAULT false NOT NULL,
  seller_id uuid,
  seller_name text,
  sent_at timestamp with time zone,
  photo_path text,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.lead_events (
  id bigint DEFAULT nextval('lead_events_id_seq'::regclass) NOT NULL,
  lead_id uuid NOT NULL,
  event_type text NOT NULL,
  at timestamp with time zone DEFAULT now() NOT NULL,
  actor_id uuid,
  batch_id uuid,
  from_value text,
  to_value text,
  note text,
  meta jsonb
);

CREATE TABLE public.lead_labels (
  lead_id uuid NOT NULL,
  label_id uuid NOT NULL,
  added_at timestamp with time zone DEFAULT now() NOT NULL,
  added_by uuid
);

CREATE TABLE public.lead_state (
  lead_id uuid NOT NULL,
  status_code text DEFAULT 'new'::text NOT NULL,
  budget_band text,
  interest_type text,
  interest_area text,
  payment_type text,
  callback_at timestamp with time zone,
  next_step text,
  note text,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by uuid,
  budget_other text,
  down_payment_code text,
  down_payment_other text
);

CREATE TABLE public.lead_status (
  code text NOT NULL,
  name_ar text NOT NULL,
  kind text NOT NULL,
  sort integer NOT NULL
);

CREATE TABLE public.leads (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  full_name text,
  phone_e164 text NOT NULL,
  phone_raw text,
  project text,
  list_id uuid,
  source_text text,
  entered_at timestamp with time zone DEFAULT now() NOT NULL,
  owner_id uuid,
  locked_until timestamp with time zone,
  attempt_count integer DEFAULT 0 NOT NULL,
  last_attempt_at timestamp with time zone,
  next_action_at timestamp with time zone,
  is_dnc boolean DEFAULT false NOT NULL,
  dnc_reason text,
  dnc_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  future_note text,
  case_owner_id uuid,
  pull_count integer DEFAULT 0 NOT NULL,
  is_test boolean GENERATED ALWAYS AS ((COALESCE(full_name, ''::text) ~~* 'QA %'::text)) STORED,
  source_campaign_id uuid,
  logged_by uuid NOT NULL,
  pool_flag boolean DEFAULT false NOT NULL,
  pool_entered_at timestamp with time zone,
  pool_clock_at timestamp with time zone,
  private_pool_until timestamp with time zone,
  closed_by uuid,
  closed_sale_id uuid
);

CREATE TABLE public.lists (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  vendor text,
  purchased_at date,
  row_count integer,
  price numeric(12,2),
  currency text DEFAULT 'EGP'::text,
  consent_note text,
  imported_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.map_points (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name_ar text NOT NULL,
  name_en text,
  developer text,
  area text,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  kind text DEFAULT 'checkpoint'::text NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.meetings (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  lead_id uuid NOT NULL,
  seller_id uuid,
  scheduled_at timestamp with time zone NOT NULL,
  kind text DEFAULT 'visit'::text NOT NULL,
  held boolean,
  result text,
  note text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.notification_settings (
  user_id uuid NOT NULL,
  push jsonb DEFAULT '{}'::jsonb NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.notifications (
  id bigint DEFAULT nextval('notifications_id_seq'::regclass) NOT NULL,
  user_id uuid NOT NULL,
  event text NOT NULL,
  title text NOT NULL,
  body text,
  target_type text,
  target_id text,
  read_at timestamp with time zone,
  pushed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.office_points (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  label text DEFAULT 'فرع'::text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  radius_m integer DEFAULT 300 NOT NULL,
  active boolean DEFAULT true NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.ops_faults (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  at timestamp with time zone DEFAULT now() NOT NULL,
  kind text NOT NULL,
  message text,
  context jsonb DEFAULT '{}'::jsonb NOT NULL,
  build text,
  actor_id uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.policy_backup (
  captured_at timestamp with time zone DEFAULT now() NOT NULL,
  schemaname text NOT NULL,
  tablename text NOT NULL,
  policyname text NOT NULL,
  permissive text,
  roles text[],
  cmd text,
  qual text,
  with_check text
);

CREATE TABLE public.profile_phone_history (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  profile_id uuid NOT NULL,
  phone_e164 text NOT NULL,
  phone_raw text,
  replaced_at timestamp with time zone DEFAULT now() NOT NULL,
  replaced_by uuid
);

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  full_name text DEFAULT ''::text NOT NULL,
  role_code text DEFAULT 'seller'::text NOT NULL,
  team_lead_id uuid,
  active boolean DEFAULT true NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  username text,
  email text,
  phone_e164 text,
  phone_raw text,
  load_cap integer,
  pool_days integer,
  cooling_hours integer
);

CREATE TABLE public.push_subscriptions (
  id bigint DEFAULT nextval('push_subscriptions_id_seq'::regclass) NOT NULL,
  user_id uuid NOT NULL,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  ua text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  last_ok_at timestamp with time zone
);

CREATE TABLE public.resale_interests (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  unit_id uuid NOT NULL,
  lead_id uuid,
  client_name text,
  client_phone text,
  note text,
  added_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  added_by_name text
);

CREATE TABLE public.resale_unit_owner (
  unit_id uuid NOT NULL,
  owner_name text,
  owner_phone text,
  owner_note text,
  added_by uuid,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.resale_units (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  created_by uuid,
  title text NOT NULL,
  project text,
  area text,
  unit_type text,
  size_sqm numeric(8,1),
  bedrooms integer,
  price numeric(14,2),
  payment_type text,
  notes text,
  status text DEFAULT 'available'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  created_by_name text,
  finish text,
  rent_estimate numeric(12,2),
  delivery_date date,
  photos text[] DEFAULT '{}'::text[] NOT NULL,
  down_payment_code text,
  down_payment_other text,
  down_payment_min numeric(14,2),
  remaining_amount numeric(14,2),
  code text NOT NULL
);

CREATE TABLE public.retention_policy (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  table_name text NOT NULL,
  keep_months integer NOT NULL,
  enabled boolean DEFAULT true NOT NULL,
  updated_by uuid,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.roleplays (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  lead_id uuid NOT NULL,
  author_id uuid NOT NULL,
  kind text NOT NULL,
  with_id uuid,
  result text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.roles (
  code text NOT NULL,
  name_ar text NOT NULL,
  rank integer NOT NULL
);

CREATE TABLE public.routing (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  label_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  priority integer DEFAULT 100 NOT NULL,
  daily_cap integer,
  active boolean DEFAULT true NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  share_pct integer DEFAULT 0 NOT NULL
);

CREATE TABLE public.sale_split_history (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  sale_id uuid NOT NULL,
  changed_by uuid NOT NULL,
  changed_at timestamp with time zone DEFAULT now() NOT NULL,
  old_pct_closing numeric(5,2) NOT NULL,
  new_pct_closing numeric(5,2) NOT NULL,
  old_commission_closing numeric(14,2) NOT NULL,
  new_commission_closing numeric(14,2) NOT NULL,
  old_commission_source numeric(14,2) NOT NULL,
  new_commission_source numeric(14,2) NOT NULL
);

CREATE TABLE public.sales (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  lead_id uuid NOT NULL,
  unit_id uuid,
  amount numeric(14,2) NOT NULL,
  sale_date date DEFAULT ((now() AT TIME ZONE 'Africa/Cairo'::text))::date NOT NULL,
  closing_seller_id uuid NOT NULL,
  source_seller_id uuid,
  split_pct_closing numeric(5,2) DEFAULT 100 NOT NULL,
  split_pct_source numeric(5,2) DEFAULT 0 NOT NULL,
  commission_closing numeric(14,2) NOT NULL,
  commission_source numeric(14,2) NOT NULL,
  freelancer_id uuid,
  freelancer_term_kind text,
  freelancer_term_value numeric(12,2),
  freelancer_commission numeric(14,2) DEFAULT 0 NOT NULL,
  freelancer_payout_id uuid,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by uuid,
  voided_by uuid,
  void_reason text,
  commission_tl numeric DEFAULT 0 NOT NULL
);

CREATE TABLE public.saved_filters (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid DEFAULT auth.uid() NOT NULL,
  name text NOT NULL,
  payload jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.settings (
  id integer DEFAULT 1 NOT NULL,
  batch_size integer DEFAULT 3 NOT NULL,
  lock_hours integer DEFAULT 48 NOT NULL,
  max_attempts integer DEFAULT 3 NOT NULL,
  attempts_window_days integer DEFAULT 3 NOT NULL,
  first_attempt_hours integer DEFAULT 24 NOT NULL,
  final_status_hours integer DEFAULT 72 NOT NULL,
  unlock_percent integer DEFAULT 90 NOT NULL,
  retention_months integer DEFAULT 36 NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by uuid,
  office_label text,
  office_lat double precision,
  office_lng double precision,
  office_radius_m integer DEFAULT 300,
  work_start time without time zone DEFAULT '09:00:00'::time without time zone,
  work_end time without time zone DEFAULT '18:00:00'::time without time zone,
  notif_defaults jsonb DEFAULT '{}'::jsonb NOT NULL,
  sale_rate_tl numeric DEFAULT 0.2 NOT NULL,
  sale_rate_freelancer numeric DEFAULT 1 NOT NULL,
  pool_alert_days integer DEFAULT 3 NOT NULL
);

CREATE TABLE public.suite_status (
  id smallint DEFAULT 1 NOT NULL,
  implemented integer DEFAULT 0 NOT NULL,
  can_run integer DEFAULT 0 NOT NULL,
  passed integer DEFAULT 0 NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by uuid,
  reqs_implemented integer,
  reqs_tested integer,
  reqs_passed integer,
  cases_total integer,
  cases_executed integer,
  cases_passed integer,
  cases_failed integer,
  build text,
  run_at timestamp with time zone
);

CREATE TABLE public.suppression (
  phone_e164 text NOT NULL,
  reason text,
  source text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  created_by uuid
);

CREATE TABLE public.targets (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  scope text NOT NULL,
  seller_id uuid,
  period_month date NOT NULL,
  metric text NOT NULL,
  target_value numeric NOT NULL,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- ---- primary keys, uniques and checks ---------------------------------------

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_channel_check CHECK ((channel = ANY (ARRAY['call'::text, 'whatsapp'::text, 'sms'::text])));

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.attendance ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.attendance ADD CONSTRAINT attendance_profile_id_work_day_key UNIQUE (profile_id, work_day);

ALTER TABLE ONLY public.audit_log ADD CONSTRAINT audit_log_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.backup_jobs ADD CONSTRAINT backup_jobs_kind_check CHECK ((kind = ANY (ARRAY['export'::text, 'restore_test'::text])));

ALTER TABLE ONLY public.backup_jobs ADD CONSTRAINT backup_jobs_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.backup_jobs ADD CONSTRAINT backup_jobs_status_check CHECK ((status = ANY (ARRAY['ok'::text, 'failed'::text, 'tested'::text])));

ALTER TABLE ONLY public.batch_leads ADD CONSTRAINT batch_leads_pkey PRIMARY KEY (batch_id, lead_id);

ALTER TABLE ONLY public.batches ADD CONSTRAINT batches_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.batches ADD CONSTRAINT batches_status_check CHECK ((status = ANY (ARRAY['open'::text, 'closed'::text])));

ALTER TABLE ONLY public.broadcast_recipients ADD CONSTRAINT broadcast_recipients_pkey PRIMARY KEY (broadcast_id, user_id);

ALTER TABLE ONLY public.broadcasts ADD CONSTRAINT broadcasts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.cil_requests ADD CONSTRAINT cil_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.client_deals ADD CONSTRAINT client_deals_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'declined'::text])));

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.freelancer_payouts ADD CONSTRAINT freelancer_payouts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.freelancers ADD CONSTRAINT freelancers_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.knowledge_files ADD CONSTRAINT knowledge_files_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.knowledge_pages ADD CONSTRAINT knowledge_pages_node_key_key UNIQUE (node_key);

ALTER TABLE ONLY public.knowledge_pages ADD CONSTRAINT knowledge_pages_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.labels ADD CONSTRAINT labels_dist_mode_chk CHECK ((dist_mode = ANY (ARRAY['none'::text, 'seller'::text, 'route'::text, 'share'::text])));

ALTER TABLE ONLY public.labels ADD CONSTRAINT labels_kind_check CHECK ((kind = ANY (ARRAY['campaign'::text, 'list'::text, 'project'::text, 'segment'::text])));

ALTER TABLE ONLY public.labels ADD CONSTRAINT labels_name_kind_key UNIQUE (name, kind);

ALTER TABLE ONLY public.labels ADD CONSTRAINT labels_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.lead_cil ADD CONSTRAINT lead_cil_pkey PRIMARY KEY (lead_id);

ALTER TABLE ONLY public.lead_events ADD CONSTRAINT lead_events_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.lead_labels ADD CONSTRAINT lead_labels_pkey PRIMARY KEY (lead_id, label_id);

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_budget_band_check CHECK ((budget_band = ANY (ARRAY['under_5'::text, '5_8'::text, '8_11'::text, '11_13'::text, 'over_13'::text, 'unknown'::text, 'other'::text])));

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_payment_type_check CHECK ((payment_type = ANY (ARRAY['cash'::text, 'installment'::text, 'unknown'::text])));

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_pkey PRIMARY KEY (lead_id);

ALTER TABLE ONLY public.lead_status ADD CONSTRAINT lead_status_kind_check CHECK ((kind = ANY (ARRAY['open'::text, 'negative'::text, 'callback'::text, 'qualified'::text, 'meeting'::text, 'won'::text, 'lost'::text])));

ALTER TABLE ONLY public.lead_status ADD CONSTRAINT lead_status_pkey PRIMARY KEY (code);

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.leads ADD CONSTRAINT phone_e164_format CHECK ((phone_e164 ~ '^\+[1-9][0-9]{7,14}$'::text));

ALTER TABLE ONLY public.lists ADD CONSTRAINT lists_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.map_points ADD CONSTRAINT map_points_egypt CHECK ((((lat >= (22.0)::double precision) AND (lat <= (31.8)::double precision)) AND ((lng >= (24.6)::double precision) AND (lng <= (36.9)::double precision))));

ALTER TABLE ONLY public.map_points ADD CONSTRAINT map_points_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.meetings ADD CONSTRAINT meetings_kind_check CHECK ((kind = ANY (ARRAY['online'::text, 'visit'::text])));

ALTER TABLE ONLY public.meetings ADD CONSTRAINT meetings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.notification_settings ADD CONSTRAINT notification_settings_pkey PRIMARY KEY (user_id);

ALTER TABLE ONLY public.notifications ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.office_points ADD CONSTRAINT office_points_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.ops_faults ADD CONSTRAINT ops_faults_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.policy_backup ADD CONSTRAINT policy_backup_pkey PRIMARY KEY (tablename, policyname);

ALTER TABLE ONLY public.profile_phone_history ADD CONSTRAINT profile_phone_history_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.profiles ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.push_subscriptions ADD CONSTRAINT push_subscriptions_endpoint_key UNIQUE (endpoint);

ALTER TABLE ONLY public.push_subscriptions ADD CONSTRAINT push_subscriptions_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.resale_interests ADD CONSTRAINT resale_interests_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.resale_unit_owner ADD CONSTRAINT resale_unit_owner_pkey PRIMARY KEY (unit_id);

ALTER TABLE ONLY public.resale_units ADD CONSTRAINT resale_units_code_fmt CHECK ((code ~ '^RS-[0-9]{4,}$'::text));

ALTER TABLE ONLY public.resale_units ADD CONSTRAINT resale_units_payment_type_check CHECK ((payment_type = ANY (ARRAY['cash'::text, 'installment'::text, 'unknown'::text])));

ALTER TABLE ONLY public.resale_units ADD CONSTRAINT resale_units_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.resale_units ADD CONSTRAINT resale_units_status_check CHECK ((status = ANY (ARRAY['available'::text, 'reserved'::text, 'sold'::text, 'withdrawn'::text])));

ALTER TABLE ONLY public.retention_policy ADD CONSTRAINT retention_policy_keep_months_check CHECK ((keep_months > 0));

ALTER TABLE ONLY public.retention_policy ADD CONSTRAINT retention_policy_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.retention_policy ADD CONSTRAINT retention_policy_table_name_key UNIQUE (table_name);

ALTER TABLE ONLY public.roleplays ADD CONSTRAINT roleplays_kind_check CHECK ((kind = ANY (ARRAY['developer'::text, 'agent'::text])));

ALTER TABLE ONLY public.roleplays ADD CONSTRAINT roleplays_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.roles ADD CONSTRAINT roles_pkey PRIMARY KEY (code);

ALTER TABLE ONLY public.routing ADD CONSTRAINT routing_label_id_seller_id_key UNIQUE (label_id, seller_id);

ALTER TABLE ONLY public.routing ADD CONSTRAINT routing_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.routing ADD CONSTRAINT routing_share_pct_chk CHECK (((share_pct >= 0) AND (share_pct <= 100)));

ALTER TABLE ONLY public.sale_split_history ADD CONSTRAINT sale_split_history_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.saved_filters ADD CONSTRAINT saved_filters_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.saved_filters ADD CONSTRAINT saved_filters_user_id_name_key UNIQUE (user_id, name);

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_attempts_window_days_check CHECK (((attempts_window_days >= 1) AND (attempts_window_days <= 30)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_batch_size_check CHECK (((batch_size >= 1) AND (batch_size <= 50)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_final_status_hours_check CHECK (((final_status_hours >= 1) AND (final_status_hours <= 720)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_first_attempt_hours_check CHECK (((first_attempt_hours >= 1) AND (first_attempt_hours <= 168)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_id_check CHECK ((id = 1));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_lock_hours_check CHECK (((lock_hours >= 1) AND (lock_hours <= 720)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_max_attempts_check CHECK (((max_attempts >= 1) AND (max_attempts <= 20)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_retention_months_check CHECK (((retention_months >= 1) AND (retention_months <= 120)));

ALTER TABLE ONLY public.settings ADD CONSTRAINT settings_unlock_percent_check CHECK (((unlock_percent >= 50) AND (unlock_percent <= 100)));

ALTER TABLE ONLY public.suite_status ADD CONSTRAINT suite_status_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.suppression ADD CONSTRAINT suppression_pkey PRIMARY KEY (phone_e164);

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_metric_check CHECK ((metric = ANY (ARRAY['calls'::text, 'qualified'::text, 'meetings'::text, 'held'::text, 'sales'::text, 'units'::text, 'revenue'::text])));

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_scope_check CHECK ((scope = ANY (ARRAY['company'::text, 'seller'::text])));

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_target_value_check CHECK ((target_value >= (0)::numeric));

-- ---- foreign keys -----------------------------------------------------------

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_outcome_fkey FOREIGN KEY (outcome) REFERENCES lead_status(code);

ALTER TABLE ONLY public.attempts ADD CONSTRAINT attempts_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.attendance ADD CONSTRAINT attendance_check_in_point_fkey FOREIGN KEY (check_in_point) REFERENCES office_points(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.attendance ADD CONSTRAINT attendance_check_out_point_fkey FOREIGN KEY (check_out_point) REFERENCES office_points(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.attendance ADD CONSTRAINT attendance_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.audit_log ADD CONSTRAINT audit_log_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.backup_jobs ADD CONSTRAINT backup_jobs_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.batch_leads ADD CONSTRAINT batch_leads_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.batch_leads ADD CONSTRAINT batch_leads_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.batches ADD CONSTRAINT batches_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.broadcast_recipients ADD CONSTRAINT broadcast_recipients_broadcast_id_fkey FOREIGN KEY (broadcast_id) REFERENCES broadcasts(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.broadcast_recipients ADD CONSTRAINT broadcast_recipients_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.broadcasts ADD CONSTRAINT broadcasts_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.cil_requests ADD CONSTRAINT cil_requests_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.client_deals ADD CONSTRAINT client_deals_closed_by_fkey FOREIGN KEY (closed_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.client_deals ADD CONSTRAINT client_deals_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.client_deals ADD CONSTRAINT client_deals_deleted_by_fkey FOREIGN KEY (deleted_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.client_deals ADD CONSTRAINT client_deals_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_lister_id_fkey FOREIGN KEY (lister_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.contact_requests ADD CONSTRAINT contact_requests_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES resale_units(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_applied_payout_id_fkey FOREIGN KEY (applied_payout_id) REFERENCES freelancer_payouts(id);

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_freelancer_id_fkey FOREIGN KEY (freelancer_id) REFERENCES freelancers(id);

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_payout_id_fkey FOREIGN KEY (payout_id) REFERENCES freelancer_payouts(id);

ALTER TABLE ONLY public.freelancer_adjustments ADD CONSTRAINT freelancer_adjustments_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES sales(id);

ALTER TABLE ONLY public.freelancer_payouts ADD CONSTRAINT freelancer_payouts_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.freelancer_payouts ADD CONSTRAINT freelancer_payouts_freelancer_id_fkey FOREIGN KEY (freelancer_id) REFERENCES freelancers(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.freelancer_payouts ADD CONSTRAINT freelancer_payouts_paid_by_fkey FOREIGN KEY (paid_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.freelancers ADD CONSTRAINT freelancers_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.freelancers ADD CONSTRAINT freelancers_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.knowledge_files ADD CONSTRAINT knowledge_files_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.knowledge_pages ADD CONSTRAINT knowledge_pages_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.labels ADD CONSTRAINT labels_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.lead_cil ADD CONSTRAINT lead_cil_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.lead_events ADD CONSTRAINT lead_events_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.lead_events ADD CONSTRAINT lead_events_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.lead_events ADD CONSTRAINT lead_events_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.lead_labels ADD CONSTRAINT lead_labels_added_by_fkey FOREIGN KEY (added_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.lead_labels ADD CONSTRAINT lead_labels_label_id_fkey FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.lead_labels ADD CONSTRAINT lead_labels_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_status_code_fkey FOREIGN KEY (status_code) REFERENCES lead_status(code);

ALTER TABLE ONLY public.lead_state ADD CONSTRAINT lead_state_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_case_owner_id_fkey FOREIGN KEY (case_owner_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_closed_by_fkey FOREIGN KEY (closed_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_list_id_fkey FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_logged_by_fkey FOREIGN KEY (logged_by) REFERENCES profiles(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_source_campaign_id_fkey FOREIGN KEY (source_campaign_id) REFERENCES labels(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.lists ADD CONSTRAINT lists_imported_by_fkey FOREIGN KEY (imported_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.map_points ADD CONSTRAINT map_points_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.meetings ADD CONSTRAINT meetings_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.meetings ADD CONSTRAINT meetings_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.notification_settings ADD CONSTRAINT notification_settings_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.notifications ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.office_points ADD CONSTRAINT office_points_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.ops_faults ADD CONSTRAINT ops_faults_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.profile_phone_history ADD CONSTRAINT profile_phone_history_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.profile_phone_history ADD CONSTRAINT profile_phone_history_replaced_by_fkey FOREIGN KEY (replaced_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.profiles ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.profiles ADD CONSTRAINT profiles_role_code_fkey FOREIGN KEY (role_code) REFERENCES roles(code);

ALTER TABLE ONLY public.profiles ADD CONSTRAINT profiles_team_lead_id_fkey FOREIGN KEY (team_lead_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.push_subscriptions ADD CONSTRAINT push_subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.resale_interests ADD CONSTRAINT resale_interests_added_by_fkey FOREIGN KEY (added_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.resale_interests ADD CONSTRAINT resale_interests_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.resale_interests ADD CONSTRAINT resale_interests_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES resale_units(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.resale_unit_owner ADD CONSTRAINT resale_unit_owner_added_by_fkey FOREIGN KEY (added_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.resale_unit_owner ADD CONSTRAINT resale_unit_owner_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES resale_units(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.resale_units ADD CONSTRAINT resale_units_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.retention_policy ADD CONSTRAINT retention_policy_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.roleplays ADD CONSTRAINT roleplays_author_id_fkey FOREIGN KEY (author_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.roleplays ADD CONSTRAINT roleplays_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.roleplays ADD CONSTRAINT roleplays_with_id_fkey FOREIGN KEY (with_id) REFERENCES profiles(id);

ALTER TABLE ONLY public.routing ADD CONSTRAINT routing_label_id_fkey FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.routing ADD CONSTRAINT routing_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.sale_split_history ADD CONSTRAINT sale_split_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.sale_split_history ADD CONSTRAINT sale_split_history_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_closing_seller_id_fkey FOREIGN KEY (closing_seller_id) REFERENCES profiles(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_freelancer_id_fkey FOREIGN KEY (freelancer_id) REFERENCES freelancers(id) ON DELETE RESTRICT;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_freelancer_payout_id_fkey FOREIGN KEY (freelancer_payout_id) REFERENCES freelancer_payouts(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_source_seller_id_fkey FOREIGN KEY (source_seller_id) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES resale_units(id) ON DELETE SET NULL;

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.sales ADD CONSTRAINT sales_voided_by_fkey FOREIGN KEY (voided_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.suite_status ADD CONSTRAINT suite_status_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.suppression ADD CONSTRAINT suppression_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id);

ALTER TABLE ONLY public.targets ADD CONSTRAINT targets_seller_id_fkey FOREIGN KEY (seller_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- ---- indexes ----------------------------------------------------------------

CREATE INDEX attempts_lead_idx ON public.attempts USING btree (lead_id, attempted_at DESC);

CREATE INDEX attempts_seller_idx ON public.attempts USING btree (seller_id, attempted_at DESC);

CREATE INDEX attendance_day_idx ON public.attendance USING btree (work_day DESC);

CREATE INDEX audit_log_at_idx ON public.audit_log USING btree (at DESC);

CREATE INDEX batch_leads_lead_idx ON public.batch_leads USING btree (lead_id);

CREATE INDEX batches_seller_idx ON public.batches USING btree (seller_id, status);

CREATE INDEX broadcast_recipients_user_idx ON public.broadcast_recipients USING btree (user_id);

CREATE INDEX broadcasts_created_idx ON public.broadcasts USING btree (created_at DESC);

CREATE INDEX cil_requests_lead_idx ON public.cil_requests USING btree (lead_id);

CREATE INDEX cil_requests_status_idx ON public.cil_requests USING btree (status, created_at DESC);

CREATE INDEX contact_requests_created_idx ON public.contact_requests USING btree (created_at DESC);

CREATE INDEX contact_requests_unit_idx ON public.contact_requests USING btree (unit_id, created_at DESC);

CREATE INDEX knowledge_files_node_idx ON public.knowledge_files USING btree (node_key);

CREATE INDEX lead_events_lead_idx ON public.lead_events USING btree (lead_id, at DESC);

CREATE INDEX lead_labels_label_idx ON public.lead_labels USING btree (label_id);

CREATE INDEX leads_dnc_idx ON public.leads USING btree (is_dnc) WHERE (is_dnc = true);

CREATE INDEX leads_list_idx ON public.leads USING btree (list_id);

CREATE INDEX leads_next_action_idx ON public.leads USING btree (next_action_at) WHERE (owner_id IS NOT NULL);

CREATE INDEX leads_owner_idx ON public.leads USING btree (owner_id);

CREATE INDEX leads_pool_idx ON public.leads USING btree (entered_at) WHERE ((owner_id IS NULL) AND (is_dnc = false));

CREATE INDEX map_points_name_idx ON public.map_points USING btree (name_ar, name_en);

CREATE INDEX meetings_lead_idx ON public.meetings USING btree (lead_id, scheduled_at DESC);

CREATE INDEX notifications_user_idx ON public.notifications USING btree (user_id, created_at DESC);

CREATE INDEX profile_phone_history_idx ON public.profile_phone_history USING btree (profile_id, replaced_at DESC);

CREATE INDEX resale_interests_unit_idx ON public.resale_interests USING btree (unit_id, created_at DESC);

CREATE INDEX resale_units_created_idx ON public.resale_units USING btree (created_at DESC);

CREATE INDEX roleplays_lead_idx ON public.roleplays USING btree (lead_id);

CREATE INDEX roleplays_with_idx ON public.roleplays USING btree (with_id);

CREATE INDEX routing_label_idx ON public.routing USING btree (label_id, priority);

CREATE INDEX saved_filters_user_idx ON public.saved_filters USING btree (user_id, name);

CREATE UNIQUE INDEX contact_requests_one_pending ON public.contact_requests USING btree (unit_id, requester_id) WHERE (status = 'pending'::text);

CREATE UNIQUE INDEX leads_phone_key ON public.leads USING btree (phone_e164);

CREATE UNIQUE INDEX one_open_batch_per_seller ON public.batches USING btree (seller_id) WHERE (status = 'open'::text);

CREATE UNIQUE INDEX profiles_username_key ON public.profiles USING btree (lower(username));

CREATE UNIQUE INDEX resale_units_code_uniq ON public.resale_units USING btree (code);

-- ---- row level security -----------------------------------------------------

ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.backup_jobs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.batch_leads ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.broadcast_recipients ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.broadcasts ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.cil_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.client_deals ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.freelancer_adjustments ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.freelancer_payouts ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.freelancers ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.knowledge_files ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.knowledge_pages ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.labels ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_cil ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_labels ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_state ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lead_status ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.map_points ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.office_points ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ops_faults ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profile_phone_history ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.resale_interests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.resale_unit_owner ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.resale_units ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.retention_policy ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.roleplays ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.routing ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sale_split_history ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.saved_filters ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.suite_status ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.suppression ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.targets ENABLE ROW LEVEL SECURITY;

-- ---- grants -----------------------------------------------------------------

GRANT DELETE ON public.attempts TO service_role;

GRANT DELETE ON public.attendance TO service_role;

GRANT DELETE ON public.audit_log TO service_role;

GRANT DELETE ON public.backup_jobs TO authenticated;

GRANT DELETE ON public.backup_jobs TO service_role;

GRANT DELETE ON public.batch_leads TO service_role;

GRANT DELETE ON public.batches TO service_role;

GRANT DELETE ON public.broadcast_recipients TO authenticated;

GRANT DELETE ON public.broadcast_recipients TO service_role;

GRANT DELETE ON public.broadcasts TO authenticated;

GRANT DELETE ON public.broadcasts TO service_role;

GRANT DELETE ON public.cil_requests TO service_role;

GRANT DELETE ON public.client_deals TO service_role;

GRANT DELETE ON public.contact_requests TO service_role;

GRANT DELETE ON public.freelancer_adjustments TO authenticated;

GRANT DELETE ON public.freelancer_adjustments TO service_role;

GRANT DELETE ON public.freelancer_payouts TO authenticated;

GRANT DELETE ON public.freelancer_payouts TO service_role;

GRANT DELETE ON public.freelancers TO authenticated;

GRANT DELETE ON public.freelancers TO service_role;

GRANT DELETE ON public.knowledge_files TO authenticated;

GRANT DELETE ON public.knowledge_files TO service_role;

GRANT DELETE ON public.knowledge_pages TO authenticated;

GRANT DELETE ON public.knowledge_pages TO service_role;

GRANT DELETE ON public.labels TO authenticated;

GRANT DELETE ON public.labels TO service_role;

GRANT DELETE ON public.lead_cil TO service_role;

GRANT DELETE ON public.lead_events TO service_role;

GRANT DELETE ON public.lead_labels TO authenticated;

GRANT DELETE ON public.lead_labels TO service_role;

GRANT DELETE ON public.lead_state TO authenticated;

GRANT DELETE ON public.lead_state TO service_role;

GRANT DELETE ON public.lead_status TO authenticated;

GRANT DELETE ON public.lead_status TO service_role;

GRANT DELETE ON public.leads TO authenticated;

GRANT DELETE ON public.leads TO service_role;

GRANT DELETE ON public.lists TO authenticated;

GRANT DELETE ON public.lists TO service_role;

GRANT DELETE ON public.map_points TO authenticated;

GRANT DELETE ON public.map_points TO service_role;

GRANT DELETE ON public.meetings TO authenticated;

GRANT DELETE ON public.meetings TO service_role;

GRANT DELETE ON public.notification_settings TO authenticated;

GRANT DELETE ON public.notification_settings TO service_role;

GRANT DELETE ON public.notifications TO authenticated;

GRANT DELETE ON public.notifications TO service_role;

GRANT DELETE ON public.office_points TO authenticated;

GRANT DELETE ON public.office_points TO service_role;

GRANT DELETE ON public.ops_faults TO service_role;

GRANT DELETE ON public.policy_backup TO service_role;

GRANT DELETE ON public.profile_phone_history TO service_role;

GRANT DELETE ON public.profiles TO authenticated;

GRANT DELETE ON public.profiles TO service_role;

GRANT DELETE ON public.push_subscriptions TO authenticated;

GRANT DELETE ON public.push_subscriptions TO service_role;

GRANT DELETE ON public.resale_interests TO authenticated;

GRANT DELETE ON public.resale_interests TO service_role;

GRANT DELETE ON public.resale_unit_owner TO service_role;

GRANT DELETE ON public.resale_units TO authenticated;

GRANT DELETE ON public.resale_units TO service_role;

GRANT DELETE ON public.retention_policy TO authenticated;

GRANT DELETE ON public.retention_policy TO service_role;

GRANT DELETE ON public.roleplays TO authenticated;

GRANT DELETE ON public.roleplays TO service_role;

GRANT DELETE ON public.roles TO authenticated;

GRANT DELETE ON public.roles TO service_role;

GRANT DELETE ON public.routing TO authenticated;

GRANT DELETE ON public.routing TO service_role;

GRANT DELETE ON public.sale_split_history TO service_role;

GRANT DELETE ON public.sales TO service_role;

GRANT DELETE ON public.saved_filters TO authenticated;

GRANT DELETE ON public.saved_filters TO service_role;

GRANT DELETE ON public.settings TO service_role;

GRANT DELETE ON public.suite_status TO service_role;

GRANT DELETE ON public.suppression TO authenticated;

GRANT DELETE ON public.suppression TO service_role;

GRANT DELETE ON public.targets TO authenticated;

GRANT DELETE ON public.targets TO service_role;

GRANT INSERT ON public.attempts TO authenticated;

GRANT INSERT ON public.attempts TO service_role;

GRANT INSERT ON public.attendance TO service_role;

GRANT INSERT ON public.audit_log TO service_role;

GRANT INSERT ON public.backup_jobs TO authenticated;

GRANT INSERT ON public.backup_jobs TO service_role;

GRANT INSERT ON public.batch_leads TO service_role;

GRANT INSERT ON public.batches TO service_role;

GRANT INSERT ON public.broadcast_recipients TO authenticated;

GRANT INSERT ON public.broadcast_recipients TO service_role;

GRANT INSERT ON public.broadcasts TO authenticated;

GRANT INSERT ON public.broadcasts TO service_role;

GRANT INSERT ON public.cil_requests TO authenticated;

GRANT INSERT ON public.cil_requests TO service_role;

GRANT INSERT ON public.client_deals TO service_role;

GRANT INSERT ON public.contact_requests TO authenticated;

GRANT INSERT ON public.contact_requests TO service_role;

GRANT INSERT ON public.freelancer_adjustments TO authenticated;

GRANT INSERT ON public.freelancer_adjustments TO service_role;

GRANT INSERT ON public.freelancer_payouts TO authenticated;

GRANT INSERT ON public.freelancer_payouts TO service_role;

GRANT INSERT ON public.freelancers TO authenticated;

GRANT INSERT ON public.freelancers TO service_role;

GRANT INSERT ON public.knowledge_files TO authenticated;

GRANT INSERT ON public.knowledge_files TO service_role;

GRANT INSERT ON public.knowledge_pages TO authenticated;

GRANT INSERT ON public.knowledge_pages TO service_role;

GRANT INSERT ON public.labels TO authenticated;

GRANT INSERT ON public.labels TO service_role;

GRANT INSERT ON public.lead_cil TO authenticated;

GRANT INSERT ON public.lead_cil TO service_role;

GRANT INSERT ON public.lead_events TO service_role;

GRANT INSERT ON public.lead_labels TO authenticated;

GRANT INSERT ON public.lead_labels TO service_role;

GRANT INSERT ON public.lead_state TO authenticated;

GRANT INSERT ON public.lead_state TO service_role;

GRANT INSERT ON public.lead_status TO authenticated;

GRANT INSERT ON public.lead_status TO service_role;

GRANT INSERT ON public.leads TO authenticated;

GRANT INSERT ON public.leads TO service_role;

GRANT INSERT ON public.lists TO authenticated;

GRANT INSERT ON public.lists TO service_role;

GRANT INSERT ON public.map_points TO authenticated;

GRANT INSERT ON public.map_points TO service_role;

GRANT INSERT ON public.meetings TO authenticated;

GRANT INSERT ON public.meetings TO service_role;

GRANT INSERT ON public.notification_settings TO authenticated;

GRANT INSERT ON public.notification_settings TO service_role;

GRANT INSERT ON public.notifications TO authenticated;

GRANT INSERT ON public.notifications TO service_role;

GRANT INSERT ON public.office_points TO authenticated;

GRANT INSERT ON public.office_points TO service_role;

GRANT INSERT ON public.ops_faults TO authenticated;

GRANT INSERT ON public.ops_faults TO service_role;

GRANT INSERT ON public.policy_backup TO service_role;

GRANT INSERT ON public.profile_phone_history TO authenticated;

GRANT INSERT ON public.profile_phone_history TO service_role;

GRANT INSERT ON public.profiles TO authenticated;

GRANT INSERT ON public.profiles TO service_role;

GRANT INSERT ON public.push_subscriptions TO authenticated;

GRANT INSERT ON public.push_subscriptions TO service_role;

GRANT INSERT ON public.resale_interests TO authenticated;

GRANT INSERT ON public.resale_interests TO service_role;

GRANT INSERT ON public.resale_unit_owner TO authenticated;

GRANT INSERT ON public.resale_unit_owner TO service_role;

GRANT INSERT ON public.resale_units TO authenticated;

GRANT INSERT ON public.resale_units TO service_role;

GRANT INSERT ON public.retention_policy TO authenticated;

GRANT INSERT ON public.retention_policy TO service_role;

GRANT INSERT ON public.roleplays TO authenticated;

GRANT INSERT ON public.roleplays TO service_role;

GRANT INSERT ON public.roles TO authenticated;

GRANT INSERT ON public.roles TO service_role;

GRANT INSERT ON public.routing TO authenticated;

GRANT INSERT ON public.routing TO service_role;

GRANT INSERT ON public.sale_split_history TO service_role;

GRANT INSERT ON public.sales TO service_role;

GRANT INSERT ON public.saved_filters TO authenticated;

GRANT INSERT ON public.saved_filters TO service_role;

GRANT INSERT ON public.settings TO service_role;

GRANT INSERT ON public.suite_status TO service_role;

GRANT INSERT ON public.suppression TO authenticated;

GRANT INSERT ON public.suppression TO service_role;

GRANT INSERT ON public.targets TO authenticated;

GRANT INSERT ON public.targets TO service_role;

GRANT REFERENCES ON public.attempts TO anon;

GRANT REFERENCES ON public.attempts TO authenticated;

GRANT REFERENCES ON public.attempts TO service_role;

GRANT REFERENCES ON public.attendance TO anon;

GRANT REFERENCES ON public.attendance TO authenticated;

GRANT REFERENCES ON public.attendance TO service_role;

GRANT REFERENCES ON public.audit_log TO anon;

GRANT REFERENCES ON public.audit_log TO authenticated;

GRANT REFERENCES ON public.audit_log TO service_role;

GRANT REFERENCES ON public.backup_jobs TO anon;

GRANT REFERENCES ON public.backup_jobs TO authenticated;

GRANT REFERENCES ON public.backup_jobs TO service_role;

GRANT REFERENCES ON public.batch_leads TO anon;

GRANT REFERENCES ON public.batch_leads TO authenticated;

GRANT REFERENCES ON public.batch_leads TO service_role;

GRANT REFERENCES ON public.batches TO anon;

GRANT REFERENCES ON public.batches TO authenticated;

GRANT REFERENCES ON public.batches TO service_role;

GRANT REFERENCES ON public.broadcast_recipients TO anon;

GRANT REFERENCES ON public.broadcast_recipients TO authenticated;

GRANT REFERENCES ON public.broadcast_recipients TO service_role;

GRANT REFERENCES ON public.broadcasts TO anon;

GRANT REFERENCES ON public.broadcasts TO authenticated;

GRANT REFERENCES ON public.broadcasts TO service_role;

GRANT REFERENCES ON public.cil_requests TO anon;

GRANT REFERENCES ON public.cil_requests TO authenticated;

GRANT REFERENCES ON public.cil_requests TO service_role;

GRANT REFERENCES ON public.client_deals TO anon;

GRANT REFERENCES ON public.client_deals TO authenticated;

GRANT REFERENCES ON public.client_deals TO service_role;

GRANT REFERENCES ON public.contact_requests TO anon;

GRANT REFERENCES ON public.contact_requests TO authenticated;

GRANT REFERENCES ON public.contact_requests TO service_role;

GRANT REFERENCES ON public.freelancer_adjustments TO authenticated;

GRANT REFERENCES ON public.freelancer_adjustments TO service_role;

GRANT REFERENCES ON public.freelancer_payouts TO authenticated;

GRANT REFERENCES ON public.freelancer_payouts TO service_role;

GRANT REFERENCES ON public.freelancers TO authenticated;

GRANT REFERENCES ON public.freelancers TO service_role;

GRANT REFERENCES ON public.knowledge_files TO anon;

GRANT REFERENCES ON public.knowledge_files TO authenticated;

GRANT REFERENCES ON public.knowledge_files TO service_role;

GRANT REFERENCES ON public.knowledge_pages TO anon;

GRANT REFERENCES ON public.knowledge_pages TO authenticated;

GRANT REFERENCES ON public.knowledge_pages TO service_role;

GRANT REFERENCES ON public.labels TO anon;

GRANT REFERENCES ON public.labels TO authenticated;

GRANT REFERENCES ON public.labels TO service_role;

GRANT REFERENCES ON public.lead_cil TO anon;

GRANT REFERENCES ON public.lead_cil TO authenticated;

GRANT REFERENCES ON public.lead_cil TO service_role;

GRANT REFERENCES ON public.lead_events TO anon;

GRANT REFERENCES ON public.lead_events TO authenticated;

GRANT REFERENCES ON public.lead_events TO service_role;

GRANT REFERENCES ON public.lead_labels TO anon;

GRANT REFERENCES ON public.lead_labels TO authenticated;

GRANT REFERENCES ON public.lead_labels TO service_role;

GRANT REFERENCES ON public.lead_state TO anon;

GRANT REFERENCES ON public.lead_state TO authenticated;

GRANT REFERENCES ON public.lead_state TO service_role;

GRANT REFERENCES ON public.lead_status TO anon;

GRANT REFERENCES ON public.lead_status TO authenticated;

GRANT REFERENCES ON public.lead_status TO service_role;

GRANT REFERENCES ON public.leads TO anon;

GRANT REFERENCES ON public.leads TO authenticated;

GRANT REFERENCES ON public.leads TO service_role;

GRANT REFERENCES ON public.lists TO anon;

GRANT REFERENCES ON public.lists TO authenticated;

GRANT REFERENCES ON public.lists TO service_role;

GRANT REFERENCES ON public.map_points TO anon;

GRANT REFERENCES ON public.map_points TO authenticated;

GRANT REFERENCES ON public.map_points TO service_role;

GRANT REFERENCES ON public.meetings TO anon;

GRANT REFERENCES ON public.meetings TO authenticated;

GRANT REFERENCES ON public.meetings TO service_role;

GRANT REFERENCES ON public.notification_settings TO anon;

GRANT REFERENCES ON public.notification_settings TO authenticated;

GRANT REFERENCES ON public.notification_settings TO service_role;

GRANT REFERENCES ON public.notifications TO anon;

GRANT REFERENCES ON public.notifications TO authenticated;

GRANT REFERENCES ON public.notifications TO service_role;

GRANT REFERENCES ON public.office_points TO anon;

GRANT REFERENCES ON public.office_points TO authenticated;

GRANT REFERENCES ON public.office_points TO service_role;

GRANT REFERENCES ON public.ops_faults TO authenticated;

GRANT REFERENCES ON public.ops_faults TO service_role;

GRANT REFERENCES ON public.policy_backup TO service_role;

GRANT REFERENCES ON public.profile_phone_history TO anon;

GRANT REFERENCES ON public.profile_phone_history TO authenticated;

GRANT REFERENCES ON public.profile_phone_history TO service_role;

GRANT REFERENCES ON public.profiles TO anon;

GRANT REFERENCES ON public.profiles TO authenticated;

GRANT REFERENCES ON public.profiles TO service_role;

GRANT REFERENCES ON public.push_subscriptions TO anon;

GRANT REFERENCES ON public.push_subscriptions TO authenticated;

GRANT REFERENCES ON public.push_subscriptions TO service_role;

GRANT REFERENCES ON public.resale_interests TO anon;

GRANT REFERENCES ON public.resale_interests TO authenticated;

GRANT REFERENCES ON public.resale_interests TO service_role;

GRANT REFERENCES ON public.resale_unit_owner TO anon;

GRANT REFERENCES ON public.resale_unit_owner TO authenticated;

GRANT REFERENCES ON public.resale_unit_owner TO service_role;

GRANT REFERENCES ON public.resale_units TO anon;

GRANT REFERENCES ON public.resale_units TO authenticated;

GRANT REFERENCES ON public.resale_units TO service_role;

GRANT REFERENCES ON public.retention_policy TO authenticated;

GRANT REFERENCES ON public.retention_policy TO service_role;

GRANT REFERENCES ON public.roleplays TO anon;

GRANT REFERENCES ON public.roleplays TO authenticated;

GRANT REFERENCES ON public.roleplays TO service_role;

GRANT REFERENCES ON public.roles TO anon;

GRANT REFERENCES ON public.roles TO authenticated;

GRANT REFERENCES ON public.roles TO service_role;

GRANT REFERENCES ON public.routing TO anon;

GRANT REFERENCES ON public.routing TO authenticated;

GRANT REFERENCES ON public.routing TO service_role;

GRANT REFERENCES ON public.sale_split_history TO authenticated;

GRANT REFERENCES ON public.sale_split_history TO service_role;

GRANT REFERENCES ON public.sales TO authenticated;

GRANT REFERENCES ON public.sales TO service_role;

GRANT REFERENCES ON public.saved_filters TO anon;

GRANT REFERENCES ON public.saved_filters TO authenticated;

GRANT REFERENCES ON public.saved_filters TO service_role;

GRANT REFERENCES ON public.settings TO anon;

GRANT REFERENCES ON public.settings TO authenticated;

GRANT REFERENCES ON public.settings TO service_role;

GRANT REFERENCES ON public.suite_status TO anon;

GRANT REFERENCES ON public.suite_status TO authenticated;

GRANT REFERENCES ON public.suite_status TO service_role;

GRANT REFERENCES ON public.suppression TO anon;

GRANT REFERENCES ON public.suppression TO authenticated;

GRANT REFERENCES ON public.suppression TO service_role;

GRANT REFERENCES ON public.targets TO authenticated;

GRANT REFERENCES ON public.targets TO service_role;

GRANT SELECT ON public.attempts TO authenticated;

GRANT SELECT ON public.attempts TO service_role;

GRANT SELECT ON public.attendance TO authenticated;

GRANT SELECT ON public.attendance TO service_role;

GRANT SELECT ON public.audit_log TO authenticated;

GRANT SELECT ON public.audit_log TO service_role;

GRANT SELECT ON public.backup_jobs TO authenticated;

GRANT SELECT ON public.backup_jobs TO service_role;

GRANT SELECT ON public.batch_leads TO authenticated;

GRANT SELECT ON public.batch_leads TO service_role;

GRANT SELECT ON public.batches TO authenticated;

GRANT SELECT ON public.batches TO service_role;

GRANT SELECT ON public.broadcast_recipients TO authenticated;

GRANT SELECT ON public.broadcast_recipients TO service_role;

GRANT SELECT ON public.broadcasts TO authenticated;

GRANT SELECT ON public.broadcasts TO service_role;

GRANT SELECT ON public.cil_requests TO authenticated;

GRANT SELECT ON public.cil_requests TO service_role;

GRANT SELECT ON public.client_deals TO authenticated;

GRANT SELECT ON public.client_deals TO service_role;

GRANT SELECT ON public.contact_requests TO authenticated;

GRANT SELECT ON public.contact_requests TO service_role;

GRANT SELECT ON public.freelancer_adjustments TO authenticated;

GRANT SELECT ON public.freelancer_adjustments TO service_role;

GRANT SELECT ON public.freelancer_payouts TO authenticated;

GRANT SELECT ON public.freelancer_payouts TO service_role;

GRANT SELECT ON public.freelancers TO authenticated;

GRANT SELECT ON public.freelancers TO service_role;

GRANT SELECT ON public.knowledge_files TO authenticated;

GRANT SELECT ON public.knowledge_files TO service_role;

GRANT SELECT ON public.knowledge_pages TO authenticated;

GRANT SELECT ON public.knowledge_pages TO service_role;

GRANT SELECT ON public.labels TO authenticated;

GRANT SELECT ON public.labels TO service_role;

GRANT SELECT ON public.lead_cil TO authenticated;

GRANT SELECT ON public.lead_cil TO service_role;

GRANT SELECT ON public.lead_events TO authenticated;

GRANT SELECT ON public.lead_events TO service_role;

GRANT SELECT ON public.lead_labels TO authenticated;

GRANT SELECT ON public.lead_labels TO service_role;

GRANT SELECT ON public.lead_state TO authenticated;

GRANT SELECT ON public.lead_state TO service_role;

GRANT SELECT ON public.lead_status TO authenticated;

GRANT SELECT ON public.lead_status TO service_role;

GRANT SELECT ON public.leads TO authenticated;

GRANT SELECT ON public.leads TO service_role;

GRANT SELECT ON public.lists TO authenticated;

GRANT SELECT ON public.lists TO service_role;

GRANT SELECT ON public.map_points TO authenticated;

GRANT SELECT ON public.map_points TO service_role;

GRANT SELECT ON public.meetings TO authenticated;

GRANT SELECT ON public.meetings TO service_role;

GRANT SELECT ON public.notification_settings TO authenticated;

GRANT SELECT ON public.notification_settings TO service_role;

GRANT SELECT ON public.notifications TO authenticated;

GRANT SELECT ON public.notifications TO service_role;

GRANT SELECT ON public.office_points TO authenticated;

GRANT SELECT ON public.office_points TO service_role;

GRANT SELECT ON public.ops_faults TO authenticated;

GRANT SELECT ON public.ops_faults TO service_role;

GRANT SELECT ON public.policy_backup TO service_role;

GRANT SELECT ON public.profile_phone_history TO authenticated;

GRANT SELECT ON public.profile_phone_history TO service_role;

GRANT SELECT ON public.profiles TO authenticated;

GRANT SELECT ON public.profiles TO service_role;

GRANT SELECT ON public.push_subscriptions TO authenticated;

GRANT SELECT ON public.push_subscriptions TO service_role;

GRANT SELECT ON public.resale_interests TO authenticated;

GRANT SELECT ON public.resale_interests TO service_role;

GRANT SELECT ON public.resale_unit_owner TO authenticated;

GRANT SELECT ON public.resale_unit_owner TO service_role;

GRANT SELECT ON public.resale_units TO authenticated;

GRANT SELECT ON public.resale_units TO service_role;

GRANT SELECT ON public.retention_policy TO authenticated;

GRANT SELECT ON public.retention_policy TO service_role;

GRANT SELECT ON public.roleplays TO authenticated;

GRANT SELECT ON public.roleplays TO service_role;

GRANT SELECT ON public.roles TO authenticated;

GRANT SELECT ON public.roles TO service_role;

GRANT SELECT ON public.routing TO authenticated;

GRANT SELECT ON public.routing TO service_role;

GRANT SELECT ON public.sale_split_history TO authenticated;

GRANT SELECT ON public.sale_split_history TO service_role;

GRANT SELECT ON public.sales TO authenticated;

GRANT SELECT ON public.sales TO service_role;

GRANT SELECT ON public.saved_filters TO authenticated;

GRANT SELECT ON public.saved_filters TO service_role;

GRANT SELECT ON public.settings TO authenticated;

GRANT SELECT ON public.settings TO service_role;

GRANT SELECT ON public.suite_status TO service_role;

GRANT SELECT ON public.suppression TO authenticated;

GRANT SELECT ON public.suppression TO service_role;

GRANT SELECT ON public.targets TO authenticated;

GRANT SELECT ON public.targets TO service_role;

GRANT TRIGGER ON public.attempts TO anon;

GRANT TRIGGER ON public.attempts TO authenticated;

GRANT TRIGGER ON public.attempts TO service_role;

GRANT TRIGGER ON public.attendance TO anon;

GRANT TRIGGER ON public.attendance TO authenticated;

GRANT TRIGGER ON public.attendance TO service_role;

GRANT TRIGGER ON public.audit_log TO anon;

GRANT TRIGGER ON public.audit_log TO authenticated;

GRANT TRIGGER ON public.audit_log TO service_role;

GRANT TRIGGER ON public.backup_jobs TO anon;

GRANT TRIGGER ON public.backup_jobs TO authenticated;

GRANT TRIGGER ON public.backup_jobs TO service_role;

GRANT TRIGGER ON public.batch_leads TO anon;

GRANT TRIGGER ON public.batch_leads TO authenticated;

GRANT TRIGGER ON public.batch_leads TO service_role;

GRANT TRIGGER ON public.batches TO anon;

GRANT TRIGGER ON public.batches TO authenticated;

GRANT TRIGGER ON public.batches TO service_role;

GRANT TRIGGER ON public.broadcast_recipients TO anon;

GRANT TRIGGER ON public.broadcast_recipients TO authenticated;

GRANT TRIGGER ON public.broadcast_recipients TO service_role;

GRANT TRIGGER ON public.broadcasts TO anon;

GRANT TRIGGER ON public.broadcasts TO authenticated;

GRANT TRIGGER ON public.broadcasts TO service_role;

GRANT TRIGGER ON public.cil_requests TO anon;

GRANT TRIGGER ON public.cil_requests TO authenticated;

GRANT TRIGGER ON public.cil_requests TO service_role;

GRANT TRIGGER ON public.client_deals TO anon;

GRANT TRIGGER ON public.client_deals TO authenticated;

GRANT TRIGGER ON public.client_deals TO service_role;

GRANT TRIGGER ON public.contact_requests TO anon;

GRANT TRIGGER ON public.contact_requests TO authenticated;

GRANT TRIGGER ON public.contact_requests TO service_role;

GRANT TRIGGER ON public.freelancer_adjustments TO authenticated;

GRANT TRIGGER ON public.freelancer_adjustments TO service_role;

GRANT TRIGGER ON public.freelancer_payouts TO authenticated;

GRANT TRIGGER ON public.freelancer_payouts TO service_role;

GRANT TRIGGER ON public.freelancers TO authenticated;

GRANT TRIGGER ON public.freelancers TO service_role;

GRANT TRIGGER ON public.knowledge_files TO anon;

GRANT TRIGGER ON public.knowledge_files TO authenticated;

GRANT TRIGGER ON public.knowledge_files TO service_role;

GRANT TRIGGER ON public.knowledge_pages TO anon;

GRANT TRIGGER ON public.knowledge_pages TO authenticated;

GRANT TRIGGER ON public.knowledge_pages TO service_role;

GRANT TRIGGER ON public.labels TO anon;

GRANT TRIGGER ON public.labels TO authenticated;

GRANT TRIGGER ON public.labels TO service_role;

GRANT TRIGGER ON public.lead_cil TO anon;

GRANT TRIGGER ON public.lead_cil TO authenticated;

GRANT TRIGGER ON public.lead_cil TO service_role;

GRANT TRIGGER ON public.lead_events TO anon;

GRANT TRIGGER ON public.lead_events TO authenticated;

GRANT TRIGGER ON public.lead_events TO service_role;

GRANT TRIGGER ON public.lead_labels TO anon;

GRANT TRIGGER ON public.lead_labels TO authenticated;

GRANT TRIGGER ON public.lead_labels TO service_role;

GRANT TRIGGER ON public.lead_state TO anon;

GRANT TRIGGER ON public.lead_state TO authenticated;

GRANT TRIGGER ON public.lead_state TO service_role;

GRANT TRIGGER ON public.lead_status TO anon;

GRANT TRIGGER ON public.lead_status TO authenticated;

GRANT TRIGGER ON public.lead_status TO service_role;

GRANT TRIGGER ON public.leads TO anon;

GRANT TRIGGER ON public.leads TO authenticated;

GRANT TRIGGER ON public.leads TO service_role;

GRANT TRIGGER ON public.lists TO anon;

GRANT TRIGGER ON public.lists TO authenticated;

GRANT TRIGGER ON public.lists TO service_role;

GRANT TRIGGER ON public.map_points TO anon;

GRANT TRIGGER ON public.map_points TO authenticated;

GRANT TRIGGER ON public.map_points TO service_role;

GRANT TRIGGER ON public.meetings TO anon;

GRANT TRIGGER ON public.meetings TO authenticated;

GRANT TRIGGER ON public.meetings TO service_role;

GRANT TRIGGER ON public.notification_settings TO anon;

GRANT TRIGGER ON public.notification_settings TO authenticated;

GRANT TRIGGER ON public.notification_settings TO service_role;

GRANT TRIGGER ON public.notifications TO anon;

GRANT TRIGGER ON public.notifications TO authenticated;

GRANT TRIGGER ON public.notifications TO service_role;

GRANT TRIGGER ON public.office_points TO anon;

GRANT TRIGGER ON public.office_points TO authenticated;

GRANT TRIGGER ON public.office_points TO service_role;

GRANT TRIGGER ON public.ops_faults TO authenticated;

GRANT TRIGGER ON public.ops_faults TO service_role;

GRANT TRIGGER ON public.policy_backup TO service_role;

GRANT TRIGGER ON public.profile_phone_history TO anon;

GRANT TRIGGER ON public.profile_phone_history TO authenticated;

GRANT TRIGGER ON public.profile_phone_history TO service_role;

GRANT TRIGGER ON public.profiles TO anon;

GRANT TRIGGER ON public.profiles TO authenticated;

GRANT TRIGGER ON public.profiles TO service_role;

GRANT TRIGGER ON public.push_subscriptions TO anon;

GRANT TRIGGER ON public.push_subscriptions TO authenticated;

GRANT TRIGGER ON public.push_subscriptions TO service_role;

GRANT TRIGGER ON public.resale_interests TO anon;

GRANT TRIGGER ON public.resale_interests TO authenticated;

GRANT TRIGGER ON public.resale_interests TO service_role;

GRANT TRIGGER ON public.resale_unit_owner TO anon;

GRANT TRIGGER ON public.resale_unit_owner TO authenticated;

GRANT TRIGGER ON public.resale_unit_owner TO service_role;

GRANT TRIGGER ON public.resale_units TO anon;

GRANT TRIGGER ON public.resale_units TO authenticated;

GRANT TRIGGER ON public.resale_units TO service_role;

GRANT TRIGGER ON public.retention_policy TO authenticated;

GRANT TRIGGER ON public.retention_policy TO service_role;

GRANT TRIGGER ON public.roleplays TO anon;

GRANT TRIGGER ON public.roleplays TO authenticated;

GRANT TRIGGER ON public.roleplays TO service_role;

GRANT TRIGGER ON public.roles TO anon;

GRANT TRIGGER ON public.roles TO authenticated;

GRANT TRIGGER ON public.roles TO service_role;

GRANT TRIGGER ON public.routing TO anon;

GRANT TRIGGER ON public.routing TO authenticated;

GRANT TRIGGER ON public.routing TO service_role;

GRANT TRIGGER ON public.sale_split_history TO authenticated;

GRANT TRIGGER ON public.sale_split_history TO service_role;

GRANT TRIGGER ON public.sales TO authenticated;

GRANT TRIGGER ON public.sales TO service_role;

GRANT TRIGGER ON public.saved_filters TO anon;

GRANT TRIGGER ON public.saved_filters TO authenticated;

GRANT TRIGGER ON public.saved_filters TO service_role;

GRANT TRIGGER ON public.settings TO anon;

GRANT TRIGGER ON public.settings TO authenticated;

GRANT TRIGGER ON public.settings TO service_role;

GRANT TRIGGER ON public.suite_status TO anon;

GRANT TRIGGER ON public.suite_status TO authenticated;

GRANT TRIGGER ON public.suite_status TO service_role;

GRANT TRIGGER ON public.suppression TO anon;

GRANT TRIGGER ON public.suppression TO authenticated;

GRANT TRIGGER ON public.suppression TO service_role;

GRANT TRIGGER ON public.targets TO authenticated;

GRANT TRIGGER ON public.targets TO service_role;

GRANT TRUNCATE ON public.attempts TO anon;

GRANT TRUNCATE ON public.attempts TO authenticated;

GRANT TRUNCATE ON public.attempts TO service_role;

GRANT TRUNCATE ON public.attendance TO anon;

GRANT TRUNCATE ON public.attendance TO authenticated;

GRANT TRUNCATE ON public.attendance TO service_role;

GRANT TRUNCATE ON public.audit_log TO anon;

GRANT TRUNCATE ON public.audit_log TO authenticated;

GRANT TRUNCATE ON public.audit_log TO service_role;

GRANT TRUNCATE ON public.backup_jobs TO anon;

GRANT TRUNCATE ON public.backup_jobs TO authenticated;

GRANT TRUNCATE ON public.backup_jobs TO service_role;

GRANT TRUNCATE ON public.batch_leads TO anon;

GRANT TRUNCATE ON public.batch_leads TO authenticated;

GRANT TRUNCATE ON public.batch_leads TO service_role;

GRANT TRUNCATE ON public.batches TO anon;

GRANT TRUNCATE ON public.batches TO authenticated;

GRANT TRUNCATE ON public.batches TO service_role;

GRANT TRUNCATE ON public.broadcast_recipients TO anon;

GRANT TRUNCATE ON public.broadcast_recipients TO authenticated;

GRANT TRUNCATE ON public.broadcast_recipients TO service_role;

GRANT TRUNCATE ON public.broadcasts TO anon;

GRANT TRUNCATE ON public.broadcasts TO authenticated;

GRANT TRUNCATE ON public.broadcasts TO service_role;

GRANT TRUNCATE ON public.cil_requests TO anon;

GRANT TRUNCATE ON public.cil_requests TO authenticated;

GRANT TRUNCATE ON public.cil_requests TO service_role;

GRANT TRUNCATE ON public.client_deals TO anon;

GRANT TRUNCATE ON public.client_deals TO authenticated;

GRANT TRUNCATE ON public.client_deals TO service_role;

GRANT TRUNCATE ON public.contact_requests TO anon;

GRANT TRUNCATE ON public.contact_requests TO authenticated;

GRANT TRUNCATE ON public.contact_requests TO service_role;

GRANT TRUNCATE ON public.freelancer_adjustments TO authenticated;

GRANT TRUNCATE ON public.freelancer_adjustments TO service_role;

GRANT TRUNCATE ON public.freelancer_payouts TO authenticated;

GRANT TRUNCATE ON public.freelancer_payouts TO service_role;

GRANT TRUNCATE ON public.freelancers TO authenticated;

GRANT TRUNCATE ON public.freelancers TO service_role;

GRANT TRUNCATE ON public.knowledge_files TO anon;

GRANT TRUNCATE ON public.knowledge_files TO authenticated;

GRANT TRUNCATE ON public.knowledge_files TO service_role;

GRANT TRUNCATE ON public.knowledge_pages TO anon;

GRANT TRUNCATE ON public.knowledge_pages TO authenticated;

GRANT TRUNCATE ON public.knowledge_pages TO service_role;

GRANT TRUNCATE ON public.labels TO anon;

GRANT TRUNCATE ON public.labels TO authenticated;

GRANT TRUNCATE ON public.labels TO service_role;

GRANT TRUNCATE ON public.lead_cil TO anon;

GRANT TRUNCATE ON public.lead_cil TO authenticated;

GRANT TRUNCATE ON public.lead_cil TO service_role;

GRANT TRUNCATE ON public.lead_events TO anon;

GRANT TRUNCATE ON public.lead_events TO authenticated;

GRANT TRUNCATE ON public.lead_events TO service_role;

GRANT TRUNCATE ON public.lead_labels TO anon;

GRANT TRUNCATE ON public.lead_labels TO authenticated;

GRANT TRUNCATE ON public.lead_labels TO service_role;

GRANT TRUNCATE ON public.lead_state TO anon;

GRANT TRUNCATE ON public.lead_state TO authenticated;

GRANT TRUNCATE ON public.lead_state TO service_role;

GRANT TRUNCATE ON public.lead_status TO anon;

GRANT TRUNCATE ON public.lead_status TO authenticated;

GRANT TRUNCATE ON public.lead_status TO service_role;

GRANT TRUNCATE ON public.leads TO anon;

GRANT TRUNCATE ON public.leads TO authenticated;

GRANT TRUNCATE ON public.leads TO service_role;

GRANT TRUNCATE ON public.lists TO anon;

GRANT TRUNCATE ON public.lists TO authenticated;

GRANT TRUNCATE ON public.lists TO service_role;

GRANT TRUNCATE ON public.map_points TO anon;

GRANT TRUNCATE ON public.map_points TO authenticated;

GRANT TRUNCATE ON public.map_points TO service_role;

GRANT TRUNCATE ON public.meetings TO anon;

GRANT TRUNCATE ON public.meetings TO authenticated;

GRANT TRUNCATE ON public.meetings TO service_role;

GRANT TRUNCATE ON public.notification_settings TO anon;

GRANT TRUNCATE ON public.notification_settings TO authenticated;

GRANT TRUNCATE ON public.notification_settings TO service_role;

GRANT TRUNCATE ON public.notifications TO anon;

GRANT TRUNCATE ON public.notifications TO authenticated;

GRANT TRUNCATE ON public.notifications TO service_role;

GRANT TRUNCATE ON public.office_points TO anon;

GRANT TRUNCATE ON public.office_points TO authenticated;

GRANT TRUNCATE ON public.office_points TO service_role;

GRANT TRUNCATE ON public.ops_faults TO authenticated;

GRANT TRUNCATE ON public.ops_faults TO service_role;

GRANT TRUNCATE ON public.policy_backup TO service_role;

GRANT TRUNCATE ON public.profile_phone_history TO anon;

GRANT TRUNCATE ON public.profile_phone_history TO authenticated;

GRANT TRUNCATE ON public.profile_phone_history TO service_role;

GRANT TRUNCATE ON public.profiles TO anon;

GRANT TRUNCATE ON public.profiles TO authenticated;

GRANT TRUNCATE ON public.profiles TO service_role;

GRANT TRUNCATE ON public.push_subscriptions TO anon;

GRANT TRUNCATE ON public.push_subscriptions TO authenticated;

GRANT TRUNCATE ON public.push_subscriptions TO service_role;

GRANT TRUNCATE ON public.resale_interests TO anon;

GRANT TRUNCATE ON public.resale_interests TO authenticated;

GRANT TRUNCATE ON public.resale_interests TO service_role;

GRANT TRUNCATE ON public.resale_unit_owner TO anon;

GRANT TRUNCATE ON public.resale_unit_owner TO authenticated;

GRANT TRUNCATE ON public.resale_unit_owner TO service_role;

GRANT TRUNCATE ON public.resale_units TO anon;

GRANT TRUNCATE ON public.resale_units TO authenticated;

GRANT TRUNCATE ON public.resale_units TO service_role;

GRANT TRUNCATE ON public.retention_policy TO authenticated;

GRANT TRUNCATE ON public.retention_policy TO service_role;

GRANT TRUNCATE ON public.roleplays TO anon;

GRANT TRUNCATE ON public.roleplays TO authenticated;

GRANT TRUNCATE ON public.roleplays TO service_role;

GRANT TRUNCATE ON public.roles TO anon;

GRANT TRUNCATE ON public.roles TO authenticated;

GRANT TRUNCATE ON public.roles TO service_role;

GRANT TRUNCATE ON public.routing TO anon;

GRANT TRUNCATE ON public.routing TO authenticated;

GRANT TRUNCATE ON public.routing TO service_role;

GRANT TRUNCATE ON public.sale_split_history TO authenticated;

GRANT TRUNCATE ON public.sale_split_history TO service_role;

GRANT TRUNCATE ON public.sales TO authenticated;

GRANT TRUNCATE ON public.sales TO service_role;

GRANT TRUNCATE ON public.saved_filters TO anon;

GRANT TRUNCATE ON public.saved_filters TO authenticated;

GRANT TRUNCATE ON public.saved_filters TO service_role;

GRANT TRUNCATE ON public.settings TO anon;

GRANT TRUNCATE ON public.settings TO authenticated;

GRANT TRUNCATE ON public.settings TO service_role;

GRANT TRUNCATE ON public.suite_status TO anon;

GRANT TRUNCATE ON public.suite_status TO authenticated;

GRANT TRUNCATE ON public.suite_status TO service_role;

GRANT TRUNCATE ON public.suppression TO anon;

GRANT TRUNCATE ON public.suppression TO authenticated;

GRANT TRUNCATE ON public.suppression TO service_role;

GRANT TRUNCATE ON public.targets TO authenticated;

GRANT TRUNCATE ON public.targets TO service_role;

GRANT UPDATE ON public.attempts TO service_role;

GRANT UPDATE ON public.attendance TO service_role;

GRANT UPDATE ON public.audit_log TO service_role;

GRANT UPDATE ON public.backup_jobs TO authenticated;

GRANT UPDATE ON public.backup_jobs TO service_role;

GRANT UPDATE ON public.batch_leads TO service_role;

GRANT UPDATE ON public.batches TO service_role;

GRANT UPDATE ON public.broadcast_recipients TO authenticated;

GRANT UPDATE ON public.broadcast_recipients TO service_role;

GRANT UPDATE ON public.broadcasts TO service_role;

GRANT UPDATE ON public.cil_requests TO authenticated;

GRANT UPDATE ON public.cil_requests TO service_role;

GRANT UPDATE ON public.client_deals TO service_role;

GRANT UPDATE ON public.contact_requests TO authenticated;

GRANT UPDATE ON public.contact_requests TO service_role;

GRANT UPDATE ON public.freelancer_adjustments TO authenticated;

GRANT UPDATE ON public.freelancer_adjustments TO service_role;

GRANT UPDATE ON public.freelancer_payouts TO authenticated;

GRANT UPDATE ON public.freelancer_payouts TO service_role;

GRANT UPDATE ON public.freelancers TO authenticated;

GRANT UPDATE ON public.freelancers TO service_role;

GRANT UPDATE ON public.knowledge_files TO service_role;

GRANT UPDATE ON public.knowledge_pages TO authenticated;

GRANT UPDATE ON public.knowledge_pages TO service_role;

GRANT UPDATE ON public.labels TO authenticated;

GRANT UPDATE ON public.labels TO service_role;

GRANT UPDATE ON public.lead_cil TO authenticated;

GRANT UPDATE ON public.lead_cil TO service_role;

GRANT UPDATE ON public.lead_events TO service_role;

GRANT UPDATE ON public.lead_labels TO authenticated;

GRANT UPDATE ON public.lead_labels TO service_role;

GRANT UPDATE ON public.lead_state TO authenticated;

GRANT UPDATE ON public.lead_state TO service_role;

GRANT UPDATE ON public.lead_status TO authenticated;

GRANT UPDATE ON public.lead_status TO service_role;

GRANT UPDATE ON public.leads TO authenticated;

GRANT UPDATE ON public.leads TO service_role;

GRANT UPDATE ON public.lists TO authenticated;

GRANT UPDATE ON public.lists TO service_role;

GRANT UPDATE ON public.map_points TO authenticated;

GRANT UPDATE ON public.map_points TO service_role;

GRANT UPDATE ON public.meetings TO authenticated;

GRANT UPDATE ON public.meetings TO service_role;

GRANT UPDATE ON public.notification_settings TO authenticated;

GRANT UPDATE ON public.notification_settings TO service_role;

GRANT UPDATE ON public.notifications TO authenticated;

GRANT UPDATE ON public.notifications TO service_role;

GRANT UPDATE ON public.office_points TO authenticated;

GRANT UPDATE ON public.office_points TO service_role;

GRANT UPDATE ON public.ops_faults TO service_role;

GRANT UPDATE ON public.policy_backup TO service_role;

GRANT UPDATE ON public.profile_phone_history TO authenticated;

GRANT UPDATE ON public.profile_phone_history TO service_role;

GRANT UPDATE ON public.profiles TO authenticated;

GRANT UPDATE ON public.profiles TO service_role;

GRANT UPDATE ON public.push_subscriptions TO authenticated;

GRANT UPDATE ON public.push_subscriptions TO service_role;

GRANT UPDATE ON public.resale_interests TO service_role;

GRANT UPDATE ON public.resale_unit_owner TO authenticated;

GRANT UPDATE ON public.resale_unit_owner TO service_role;

GRANT UPDATE ON public.resale_units TO authenticated;

GRANT UPDATE ON public.resale_units TO service_role;

GRANT UPDATE ON public.retention_policy TO authenticated;

GRANT UPDATE ON public.retention_policy TO service_role;

GRANT UPDATE ON public.roleplays TO authenticated;

GRANT UPDATE ON public.roleplays TO service_role;

GRANT UPDATE ON public.roles TO authenticated;

GRANT UPDATE ON public.roles TO service_role;

GRANT UPDATE ON public.routing TO authenticated;

GRANT UPDATE ON public.routing TO service_role;

GRANT UPDATE ON public.sale_split_history TO service_role;

GRANT UPDATE ON public.sales TO service_role;

GRANT UPDATE ON public.saved_filters TO authenticated;

GRANT UPDATE ON public.saved_filters TO service_role;

GRANT UPDATE ON public.settings TO authenticated;

GRANT UPDATE ON public.settings TO service_role;

GRANT UPDATE ON public.suite_status TO service_role;

GRANT UPDATE ON public.suppression TO authenticated;

GRANT UPDATE ON public.suppression TO service_role;

GRANT UPDATE ON public.targets TO authenticated;

GRANT UPDATE ON public.targets TO service_role;

GRANT USAGE ON SEQUENCE public.attempts_id_seq TO authenticated;

GRANT USAGE ON SEQUENCE public.attempts_id_seq TO service_role;

GRANT USAGE ON SEQUENCE public.audit_log_id_seq TO authenticated;

GRANT USAGE ON SEQUENCE public.audit_log_id_seq TO service_role;

GRANT USAGE ON SEQUENCE public.lead_events_id_seq TO authenticated;

GRANT USAGE ON SEQUENCE public.lead_events_id_seq TO service_role;

GRANT USAGE ON SEQUENCE public.notifications_id_seq TO service_role;

GRANT USAGE ON SEQUENCE public.push_subscriptions_id_seq TO service_role;

GRANT USAGE ON SEQUENCE public.resale_unit_code_seq TO authenticated;

GRANT USAGE ON SEQUENCE public.resale_unit_code_seq TO service_role;

GRANT USAGE ON SEQUENCE public.sale_split_history_id_seq TO service_role;

-- deferred to 0134, because a migration adds the column or the table they point at:
--   ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_freelancer_id_fkey FOREIGN KEY (freelancer_id) REFERENCES freelancers(id) ON DELETE RESTRICT;
--   ALTER TABLE ONLY public.leads ADD CONSTRAINT leads_source_seller_id_fkey FOREIGN KEY (source_seller_id) REFERENCES profiles(id) ON DELETE SET NULL;
commit;
