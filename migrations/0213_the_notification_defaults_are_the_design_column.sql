-- ============================================================================
-- 0213_the_notification_defaults_are_the_design_column.sql
-- Status: applied on live, 2026-12-31.
-- What it does: moves the notification defaults onto the column the design names and
-- retires the one it does not.
--   settings.notif_defaults      live's own column, what the app writes today
--   settings.notification_defaults  the design's column (2.3.1: jsonb, keys are event
--                                codes, values are objects of role to boolean), added by
--                                0121 and never written
-- The two are separate columns with separate contents, so a default saved through the app
-- lands where nothing reads it. This file copies notif_defaults into notification_defaults
-- where the design column is still empty, so no value is lost when the app switches, and
-- comments both columns: the design column is the home, the live one is retired and its
-- drop is the stage-3 drop the owner's 0150 ruling keeps for later.
-- What it does not do: it does not derive the defaults from notification_events, because
-- the design makes them owner-set settings (one settings log entry per change), not a
-- projection of the event table. And it does not touch notification_settings, which is the
-- per-user override and already works (S-NOTIF-03.R5).
-- Closes: LLD-281's database half. The screen half - loadNotifDefaults and saveNotifSetting
-- reading and writing this column instead of notif_defaults - is the app agent's.
-- Design references: S-NOTIF-03.R5, S-NOTIF-03.R6, S-NOTIF-03.R7, O-OPS-03.R1
-- Dependencies: 0121 (the column), 0125 (the design's move), 0199 (the settings row exists)
-- Behaviour changes to check before deploy: none on its own. After the app switches, a
-- default saved through the old column is not read; this backfill is what makes the switch
-- lose nothing. The old column keeps its value and stays writable until the stage-3 drop.
-- Reverse:
--   comment on column public.settings.notification_defaults is null;
--   comment on column public.settings.notif_defaults is null;
--   update public.settings set notification_defaults = '{}'::jsonb where id = 1;
-- Selects that would block it: none - no constraint is added.
--   select id, notif_defaults, notification_defaults from public.settings;
--     -- the two columns side by side before the copy
-- ============================================================================

begin;

update public.settings
   set notification_defaults = notif_defaults
 where id = 1
   and coalesce(notification_defaults, '{}'::jsonb) = '{}'::jsonb
   and coalesce(notif_defaults, '{}'::jsonb) <> '{}'::jsonb;

comment on column public.settings.notification_defaults is
  'S-NOTIF-03.R5, O-OPS-03.R1: the notification defaults, keyed by event code, each value an object of role to boolean. The per-user override is notification_settings.push. This is the design''s column; the app must read and write it.';

comment on column public.settings.notif_defaults is
  'Retired: the live column the app still writes. settings.notification_defaults is the design''s home and is backfilled from this one (0213). Dropped in the stage-3 drop pass, not before.';

commit;
