-- ============================================================================
-- 0156_the_checks_the_design_names.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the closed sets, the non-negatives and the lengths the design's
-- column tables state and no migration carries. One block per id.
--
--   LLD-084  leads.attempt_count >= 0
--   LLD-088  leads: is_dnc or dnc_reason is null
--   LLD-103  lead_state: status_code <> 'interested' or callback_at is not null
--   LLD-106  lead_state: down_payment_code is null or payment_type = 'installment'
--   LLD-124  attempts.channel in ('call','whatsapp')  [live also allows 'sms']
--   LLD-130  batches.size between 1 and 50             [0120:134 has it, but 0081
--            creates the table first so that create-if-not-exists never runs]
--   LLD-140  meetings.lead_id unique
--   LLD-148  the same unique, which is what makes a second meeting impossible
--   LLD-142  meetings.kind in ('visit','call')         [live allows 'online']
--   LLD-157  sales.split_pct_tl numeric(5,2), 0..100
--   LLD-161  sales.freelancer_term_kind in ('pct','fixed') when set
--   LLD-162  sales.freelancer_term_value >= 0
--   LLD-163  sales.freelancer_commission >= 0
--   LLD-186  freelancers.name length(btrim(name)) between 1 and 120
--   LLD-211  profiles.username ~ '^[a-z0-9._-]{3,32}$' when set
--   LLD-222  settings.batch_size default 10            [live default is 3]
--   LLD-229  settings.pool_days between 1 and 365
--   LLD-230  settings.load_cap between 1 and 1000
--   LLD-231  settings.pool_alert_days between 0 and 90 [0117:33 has 1..365, inside a
--            combined constraint with batch_age_alert_hours; the two are split]
--
-- Every constraint is added NOT VALID except the two that cannot be (the unique on
-- meetings.lead_id and the settings default). NOT VALID still binds every insert and
-- update from the moment it is created and leaves existing rows unscanned, which is
-- what a chain that has never been applied wants: the constraint is real for the
-- behaviour and the file cannot fail on a row written before it. Each one carries the
-- line that validates it once the data is clean, and none of them runs that line.
--
-- Two writers to check before this deploys, both named in the report:
--   LLD-103  a save to «interested» with no callback now fails at the table as well as
--            being refused by the design's refused:callback_required. The refusal is
--            not in the save yet, so today the seller would see the constraint error.
--   LLD-222  the default batch size moves from 3 to 10. A settings row that already
--            exists keeps its own value; only a new row takes 10.
--
-- Not here, and reported instead: LLD-105 (payment_type to two values) and LLD-105's
-- twin on resale_units. The app offers «مش عارف» and writes 'unknown' (app.js:885,
-- 4263), so tightening the column would fail a screen the design does not mention.
-- That is a decision, not a check.
-- ============================================================================

begin;

-- ---- LLD-084 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'leads_attempt_count_check'
                   and conrelid = 'public.leads'::regclass) then
    alter table public.leads add constraint leads_attempt_count_check
      check (attempt_count >= 0) not valid;
  end if;
end $$;

-- ---- LLD-088 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'leads_dnc_reason_check'
                   and conrelid = 'public.leads'::regclass) then
    alter table public.leads add constraint leads_dnc_reason_check
      check (is_dnc or dnc_reason is null) not valid;
  end if;
end $$;

-- ---- LLD-103 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'lead_state_callback_required'
                   and conrelid = 'public.lead_state'::regclass) then
    alter table public.lead_state add constraint lead_state_callback_required
      check (status_code <> 'interested' or callback_at is not null) not valid;
  end if;
end $$;

-- ---- LLD-106 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'lead_state_down_payment_check'
                   and conrelid = 'public.lead_state'::regclass) then
    alter table public.lead_state add constraint lead_state_down_payment_check
      check (down_payment_code is null or payment_type = 'installment') not valid;
  end if;
end $$;

-- ---- LLD-124 ---------------------------------------------------------------
-- The live check admits 'sms' as well. Nothing in the app or the SQL writes it (grep
-- for 'sms' over app.js and crm-*.js returns nothing), so the set closes to the two
-- the design names.
do $$
declare v_n int;
begin
  select count(*) into v_n from public.attempts where channel not in ('call','whatsapp');
  if v_n > 0 then
    raise notice 'LLD-124: % attempt(s) carry a channel outside call/whatsapp; the constraint is added NOT VALID and those rows are left alone', v_n;
  end if;
  if exists (select 1 from pg_constraint where conname = 'attempts_channel_check'
              and conrelid = 'public.attempts'::regclass) then
    alter table public.attempts drop constraint attempts_channel_check;
  end if;
  alter table public.attempts add constraint attempts_channel_check
    check (channel in ('call','whatsapp')) not valid;
end $$;

-- ---- LLD-130 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'batches_size_check'
                   and conrelid = 'public.batches'::regclass) then
    alter table public.batches add constraint batches_size_check
      check (size between 1 and 50) not valid;
  end if;
end $$;

-- ---- LLD-140 and LLD-148 ---------------------------------------------------
-- The unique that makes a second meeting on one lead impossible. Created only when no
-- duplicate exists, so the file stops with a count rather than a bare index error.
do $$
declare v_n int;
begin
  if not exists (select 1 from pg_constraint where conname = 'meetings_lead_id_key'
                   and conrelid = 'public.meetings'::regclass) then
    select count(*) into v_n from (
      select lead_id from public.meetings group by lead_id having count(*) > 1
    ) d;
    if v_n > 0 then
      raise exception 'LLD-140: % lead(s) carry more than one meeting; the unique cannot be created until they are resolved', v_n;
    end if;
    alter table public.meetings add constraint meetings_lead_id_key unique (lead_id);
  end if;
end $$;

-- ---- LLD-142 ---------------------------------------------------------------
-- The app writes kind 'visit' everywhere it inserts a meeting (app.js:2914, 3213);
-- 'online' is a place code (MEET_PLACE), not a meeting kind, so nothing writes it.
do $$ begin
  if exists (select 1 from pg_constraint where conname = 'meetings_kind_check'
              and conrelid = 'public.meetings'::regclass) then
    alter table public.meetings drop constraint meetings_kind_check;
  end if;
  alter table public.meetings add constraint meetings_kind_check
    check (kind in ('visit','call')) not valid;
end $$;

-- ---- LLD-157 ---------------------------------------------------------------
do $$
declare v_n int;
begin
  if not exists (select 1 from pg_constraint where conname = 'sales_split_pct_tl_check'
                   and conrelid = 'public.sales'::regclass) then
    alter table public.sales add constraint sales_split_pct_tl_check
      check (split_pct_tl between 0 and 100) not valid;
  end if;
  select count(*) into v_n from public.sales where split_pct_tl < 0 or split_pct_tl > 100;
  if v_n = 0 then
    alter table public.sales alter column split_pct_tl type numeric(5,2);
  else
    raise notice 'LLD-157: % sale(s) carry split_pct_tl outside 0..100; the type is left as numeric and the check is NOT VALID', v_n;
  end if;
end $$;

-- ---- LLD-161 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'sales_freelancer_term_kind_check'
                   and conrelid = 'public.sales'::regclass) then
    alter table public.sales add constraint sales_freelancer_term_kind_check
      check (freelancer_term_kind is null or freelancer_term_kind in ('pct','fixed')) not valid;
  end if;
end $$;

-- ---- LLD-162 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'sales_freelancer_term_value_check'
                   and conrelid = 'public.sales'::regclass) then
    alter table public.sales add constraint sales_freelancer_term_value_check
      check (freelancer_term_value is null or freelancer_term_value >= 0) not valid;
  end if;
end $$;

-- ---- LLD-163 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'sales_freelancer_commission_check'
                   and conrelid = 'public.sales'::regclass) then
    alter table public.sales add constraint sales_freelancer_commission_check
      check (freelancer_commission >= 0) not valid;
  end if;
end $$;

-- ---- LLD-186 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'freelancers_name_length'
                   and conrelid = 'public.freelancers'::regclass) then
    alter table public.freelancers add constraint freelancers_name_length
      check (length(btrim(name)) between 1 and 120) not valid;
  end if;
end $$;

-- ---- LLD-211 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_format'
                   and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_username_format
      check (username is null or username ~ '^[a-z0-9._-]{3,32}$') not valid;
  end if;
end $$;

-- ---- LLD-222 ---------------------------------------------------------------
-- A new settings row takes 10. The existing row keeps whatever it holds; this is a
-- default, not a backfill.
alter table public.settings alter column batch_size set default 10;

-- ---- LLD-229 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'settings_pool_days_check'
                   and conrelid = 'public.settings'::regclass) then
    alter table public.settings add constraint settings_pool_days_check
      check (pool_days between 1 and 365) not valid;
  end if;
end $$;

-- ---- LLD-230 ---------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'settings_load_cap_check'
                   and conrelid = 'public.settings'::regclass) then
    alter table public.settings add constraint settings_load_cap_check
      check (load_cap between 1 and 1000) not valid;
  end if;
end $$;

-- ---- LLD-231 ---------------------------------------------------------------
-- 0117:29-33 carries the range inside settings_alert_thresholds_check, together with
-- batch_age_alert_hours, as 1..365. The two are split here so each carries its own rule:
-- pool_alert_days 0..90 as the design states it, batch_age_alert_hours 1..720 unchanged.
do $$
declare v_def text;
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint
   where conrelid = 'public.settings'::regclass and conname = 'settings_alert_thresholds_check';
  if v_def is not null then
    alter table public.settings drop constraint settings_alert_thresholds_check;
    alter table public.settings add constraint settings_batch_age_alert_hours_check
      check (batch_age_alert_hours between 1 and 720) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'settings_pool_alert_days_check'
                   and conrelid = 'public.settings'::regclass) then
    alter table public.settings add constraint settings_pool_alert_days_check
      check (pool_alert_days between 0 and 90) not valid;
  end if;
end $$;

commit;

-- reverse
-- begin;
--   alter table public.leads        drop constraint if exists leads_attempt_count_check,
--                                   drop constraint if exists leads_dnc_reason_check;
--   alter table public.lead_state   drop constraint if exists lead_state_callback_required,
--                                   drop constraint if exists lead_state_down_payment_check;
--   alter table public.attempts     drop constraint if exists attempts_channel_check;
--   alter table public.batches      drop constraint if exists batches_size_check;
--   alter table public.meetings     drop constraint if exists meetings_lead_id_key,
--                                   drop constraint if exists meetings_kind_check;
--   alter table public.sales        drop constraint if exists sales_split_pct_tl_check,
--                                   drop constraint if exists sales_freelancer_term_kind_check,
--                                   drop constraint if exists sales_freelancer_term_value_check,
--                                   drop constraint if exists sales_freelancer_commission_check;
--   alter table public.freelancers  drop constraint if exists freelancers_name_length;
--   alter table public.profiles     drop constraint if exists profiles_username_format;
--   alter table public.settings     drop constraint if exists settings_pool_days_check,
--                                   drop constraint if exists settings_load_cap_check,
--                                   drop constraint if exists settings_pool_alert_days_check,
--                                   alter column batch_size set default 3;
-- commit;
