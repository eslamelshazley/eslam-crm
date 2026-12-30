-- ============================================================================
-- 0141_retention_seed.sql
-- Status: applied on live, 2026-12-31.
-- What it does: seeds the `retention_policy` rows the design's retention table names
-- and 0115 left out. 0115:89-90 seeds four tables — audit_log 36, lead_events 36,
-- ops_faults 12, backup_jobs 24 — and nothing else, so the purge reads a policy for
-- four tables out of twelve and the rest are kept forever by default.
--   LLD-275  leads 36, enabled — the lead and its contact data, 36 months after the
--            last activity (D7, O-OPS-04.R1)
--   LLD-276  attempts, meetings, lead_cil, roleplays, sales, sale_split_history,
--            freelancer_adjustments — 36, disabled: purged with the lead they hang
--            off, in the same pass (D7, decision X12)
--   LLD-277  notifications 12, enabled — the notification log's period, decision 12
-- `enabled = false` is not a missing period. Decision X12 makes it the marker for a
-- table that is purged only with its parent, so the row carries a period and the
-- purge skips the table itself.
-- on conflict do nothing: a database that already carries one of these rows keeps
-- its own value, and a second run of this file changes nothing.
-- Not seeded here, and not this file's items: resale_units and profiles, 36 and
-- disabled, which the same design table names and a separate row carries.
-- ============================================================================

begin;

insert into public.retention_policy (table_name, keep_months, enabled) values
  ('leads',                 36, true),   -- LLD-275
  ('attempts',              36, false),  -- LLD-276
  ('meetings',              36, false),  -- LLD-276
  ('lead_cil',              36, false),  -- LLD-276
  ('roleplays',             36, false),  -- LLD-276
  ('sales',                 36, false),  -- LLD-276
  ('sale_split_history',    36, false),  -- LLD-276
  ('freelancer_adjustments',36, false),  -- LLD-276
  ('notifications',         12, true)    -- LLD-277
on conflict (table_name) do nothing;

commit;

-- reverse
-- begin;
--   delete from public.retention_policy
--    where table_name in ('leads','attempts','meetings','lead_cil','roleplays','sales',
--                         'sale_split_history','freelancer_adjustments','notifications');
-- commit;
