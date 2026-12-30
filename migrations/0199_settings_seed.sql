-- ============================================================================
-- 0199_settings_seed.sql
-- Status: applied on live, 2026-12-31.
-- What it does: inserts the one row the settings table is built around, id 1, so a
-- rebuilt chain comes up with the row live has. Without it every read of settings
-- returns nothing: 0167's settings_read is LLD-408, app.js:998 reads the office
-- coordinates from the row for the attendance punch, and the functions read batch_size,
-- lock_hours, pool_days, load_cap and the three sale rates from it. The table's check
-- (id = 1) means there is never more than one row, so this is the whole seed.
-- The values: the schema's own defaults, taken from live's DDL (0120 for the first
-- thirteen columns, 0121 for the ones added after it). Live's hand-set values -
-- office_label, office_lat, office_lng - are not recorded in this repository, so the
-- seed leaves those null; the guard below means live keeps whatever it already has. If
-- the deploy wants live's exact row in the file, dump it once (select * from settings)
-- and put those values here.
-- Idempotent: on conflict (id) do nothing, so it is a no-op on live and on any chain that
-- already has the row.
-- Closes: no LLD row of its own. It is the row LLD-408's policy reads and the row
-- app.js:998 needs; sql/60_permission_matrix.sql showed the table empty.
-- Design references: LLD-408, S-PIPE-16.R3, S-PIPE-16.R4
-- Dependencies: 0120 (the table), 0121 (the columns added after it)
-- Reverse:
--   delete from public.settings where id = 1;
-- Selects that would block it: none - the insert is guarded on the row's absence, so it
-- cannot conflict with a row that already exists.
-- ============================================================================

begin;

insert into public.settings (
  id, batch_size, lock_hours, max_attempts, attempts_window_days, first_attempt_hours,
  final_status_hours, unlock_percent, retention_months, office_radius_m, work_start, work_end,
  sale_rate_closing, sale_rate_tl, sale_rate_freelancer, pool_alert_days, batch_age_alert_hours,
  attempt_cap, attempt_window_days, cooling_hours, pool_days, load_cap, notification_log_months
) values (
  1, 10, 48, 3, 3, 24,
  72, 90, 36, 300, '09:00', '18:00',
  0.5, 0.2, 1, 3, 48,
  3, 3, 48, 14, 50, 12
)
on conflict (id) do nothing;

commit;
