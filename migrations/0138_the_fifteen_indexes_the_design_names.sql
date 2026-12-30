-- ============================================================================
-- 0138_the_fifteen_indexes_the_design_names.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the indexes the design names in LLD-286 to LLD-311 that no migration
-- creates. Fifteen design items, seventeen index definitions, because LLD-290 names
-- three shapes for the data page.
--   created here (13)
--     LLD-286  leads_owner_entered    (owner_id, entered_at desc, id desc)
--     LLD-288  leads_sweep            (private_pool_until) where owner_id is not null
--                                     and private_pool_until is not null
--     LLD-290  leads_data_page_entered(entered_at desc, id desc)
--              leads_data_page_name   (full_name, id)
--              leads_data_page_phone  (phone_e164, id)
--     LLD-291  leads_name_trgm        gin (full_name gin_trgm_ops)
--     LLD-297  state_followup         (callback_at, lead_id) where status_code = 'interested'
--     LLD-299  attempts_lead_time     (lead_id, attempted_at desc) where voided = false
--     LLD-300  attempts_seller_time   (seller_id, attempted_at) where voided = false
--     LLD-302  meetings_time          (scheduled_at)
--     LLD-303  meetings_seller_time   (seller_id, scheduled_at)
--     LLD-307  audit_action_time      (action, at desc)
--     LLD-311  notifications_unpushed (created_at) where pushed_at is null
--   recorded but not created, because the live database already carries the same index
--   under another name and a second copy would only cost writes:
--     LLD-309  lead_events_lead_time  = live lead_events_lead_idx  (lead_id, at desc)
--     LLD-310  notifications_user_time= live notifications_user_idx (user_id, created_at desc)
--   not created, because the column it needs does not exist anywhere:
--     LLD-289  leads_cooling on leads.cooling_until - there is no cooling_until column
--              on live and never was; 0119 records the same finding and puts the cooling
--              clock in crm_cooling_until(seller) instead.
-- Checked against the live catalogue (pg_get_indexdef, 2026-12-30): none of the thirteen
-- exists live, under the design's name or any other.
-- Depends on: 0122 for attempts.voided, which the two partial attempts indexes read.
-- 0122 runs long before this file in the apply plan.
-- ============================================================================

begin;

-- pg_trgm for LLD-291, guarded the way 0081 guards its extensions: a database that
-- cannot install it skips the index with a notice instead of stopping the whole file.
do $$ begin
  create extension if not exists pg_trgm;
exception when others then
  raise notice 'pg_trgm not available on this database; leads_name_trgm will be skipped';
end $$;

-- LLD-286
create index leads_owner_entered on public.leads (owner_id, entered_at desc, id desc);

-- LLD-288
create index leads_sweep on public.leads (private_pool_until)
  where owner_id is not null and private_pool_until is not null;

-- LLD-290, the three shapes the data page sorts and searches by
create index leads_data_page_entered on public.leads (entered_at desc, id desc);
create index leads_data_page_name    on public.leads (full_name, id);
create index leads_data_page_phone   on public.leads (phone_e164, id);

-- LLD-291
do $$ begin
  create index leads_name_trgm on public.leads using gin (full_name gin_trgm_ops);
exception when undefined_object or feature_not_supported then
  raise notice 'leads_name_trgm skipped: pg_trgm is not installed on this database';
end $$;

-- LLD-297
create index state_followup on public.lead_state (callback_at, lead_id)
  where status_code = 'interested';

-- LLD-299 and LLD-300, both excluding voided attempts
create index attempts_lead_time on public.attempts (lead_id, attempted_at desc)
  where voided = false;
create index attempts_seller_time on public.attempts (seller_id, attempted_at)
  where voided = false;

-- LLD-302 and LLD-303
create index meetings_time on public.meetings (scheduled_at);
create index meetings_seller_time on public.meetings (seller_id, scheduled_at);

-- LLD-307
create index audit_action_time on public.audit_log (action, at desc);

-- LLD-311
create index notifications_unpushed on public.notifications (created_at)
  where pushed_at is null;

commit;
