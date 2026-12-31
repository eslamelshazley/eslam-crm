-- ============================================================================
-- 0208_settings_write_for_the_screen.sql
--
-- Status: applied on live, 2026-12-31, and reversed the same night. Net effect: no policy.
--
-- The story, because the file has two halves and they cancel.
-- 0164 dropped settings_write, on the reasoning that crm_settings_update is the only writer
-- and is security definer. No build of app.js called it at the time: both wrote the settings
-- row directly, so with no write policy the settings screen changed nothing and reported
-- success. This file was written as a stopgap for that, and the first half below ran at 02:01
-- on 2026-12-31, giving owner and head of sales an update policy.
-- The owner ruled within the hour that there are no temporary fixes, and that the real fix is
-- the app moving its four settings writes onto crm_settings_update, which it now has. The
-- second half drops the policy again, and that is the state that stands.
--
-- On a rebuilt database both halves run and the result is no policy, which is what live has.
-- ============================================================================

begin;

drop policy if exists settings_write on public.settings;
create policy settings_write on public.settings
  for update to authenticated
  using (public.is_company_wide())
  with check (public.is_company_wide());

commit;

-- the owner's ruling, the same night: no temporary fixes
begin;

drop policy if exists settings_write on public.settings;

commit;
