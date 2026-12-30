-- ============================================================================
-- 0117_settings_alert_thresholds.sql
-- Applied: 2026-12-30
-- Status: live
-- Requirements: O-OVER-03.R1, O-KPI-05.R1
-- What it does: adds the two settings the exception screens read and the database never had, settings.batch_age_alert_hours and settings.pool_alert_days, so crm-report.js stops falling back to 48 hours and 3 days and logging a 400 on every load, and the owner's own threshold can take effect.
-- Schema change: yes, two settings columns.
-- Design link: the LLD section this serves is not yet confirmed against traceability.json, which has not been published. The requirement ids above are the ones the migration itself names.
-- Source file: 0117_settings_alert_thresholds-0ef2fafd.sql (md5 8ae8e4fe498d87c3186d87f9f90b2b63)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0117_settings_alert_thresholds.sql
-- Applied 2026-12-30. Live.
-- LLD 337-338 names two settings the exception screens read and the database never
-- had: batch_age_alert_hours and pool_alert_days. Without them crm-report.js falls
-- back to 48 hours and 3 days and logs a 400 on every load, so his own threshold
-- could never take effect. Serves O-OVER-03.R1 and O-KPI-05.R1 (the exception list
-- and the team figures), and O-OPS-01 (settings).
-- No function changes; the module reads the columns the moment they exist.

begin;

alter table public.settings
  add column if not exists batch_age_alert_hours integer not null default 48,
  add column if not exists pool_alert_days      integer not null default 3;

alter table public.settings
  drop constraint if exists settings_alert_thresholds_check;
alter table public.settings
  add constraint settings_alert_thresholds_check check (
    batch_age_alert_hours between 1 and 720 and
    pool_alert_days      between 1 and 365);

commit;
