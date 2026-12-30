-- ============================================================================
-- 0176_a_cap_is_a_number_between.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   profiles.load_cap has no bounds, so a cap of 0 or 5000 saves and then either
--   refuses every lead for that seller or never refuses one. The design names the
--   bounds; the constraint enforces them for every writer, including the settings
--   screen and a direct update.
--
-- Closes
--   LLD-216  load_cap is checked between 1 and 1000
--
-- Design references
--   O-DIST-06.R1, 2.3.2 (the cap chain)
--
-- Dependencies
--   0089 (profiles.load_cap)
--
-- Behaviour changes to check before deploy
--   1. An existing row with load_cap outside 1..1000 makes the constraint fail to
--      apply. Run the select in the reverse block first; there is no row like that on
--      the scratch chain.
--   2. A save with a cap of 0 or above 1000 now fails instead of storing.
-- ============================================================================

alter table public.profiles
  add constraint profiles_load_cap_check check (load_cap is null or (load_cap between 1 and 1000));

-- ============================================================================
-- reverse
--
--   alter table public.profiles drop constraint if exists profiles_load_cap_check;
--   -- before applying, check the data:
--   -- select id, load_cap from public.profiles
--   --  where load_cap is not null and (load_cap < 1 or load_cap > 1000);
-- ============================================================================
