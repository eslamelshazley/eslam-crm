-- ============================================================================
-- 0208_settings_write_for_the_screen.sql
--
-- Status: applied on live, 2026-12-31.
--
-- A stopgap, and it is meant to come out.
--
-- 0164 dropped settings_write, on the reasoning that crm_settings_update is the only writer
-- and is security definer. The function exists and is granted to authenticated, but no build
-- of app.js calls it: main has zero references and the integration branch has zero, and both
-- write the settings row directly, the integration one in four places. With no write policy
-- on the table those writes changed nothing and reported success. The owner's settings screen
-- was dead on the old build and would have stayed dead on the next one.
--
-- This puts back the narrowest thing that makes the screen work: update only, owner and head
-- of sales, the two roles the settings screen serves. It grants no insert, no delete and no
-- read the table does not already have.
--
-- Remove it when the four call sites in app.js move to crm_settings_update. Not before, and
-- not without the owner's word: a table with no way in is worse than a policy the design did
-- not plan.
-- ============================================================================

begin;

drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings
  for update to authenticated
  using (public.is_company_wide())
  with check (public.is_company_wide());

commit;
