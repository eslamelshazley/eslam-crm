-- ============================================================================
-- 0182_schedule_the_retention_pass.sql
--
-- Status: not applied, retired on 2026-12-31: the owner's rule is that nothing may delete a lead, and this file put the retention pass on the clock.
--
-- What it does
--   Puts crm_purge_retention on the database's clock, monthly. The retention policy
--   table carries a 12-month row for notifications and a 36-month row for the lead and
--   its children, and nothing in the tree ever calls the pass that reads them, so
--   nothing is ever purged.
--
-- Closes
--   LLD-011  the notification log is kept 12 months and purged monthly by the job
--
-- Design references
--   O-OPS-04.R1, D7, 2.3.14
--
-- Dependencies
--   0161 (crm_purge_retention), 0163 (the guarded schedule this copies)
--
-- Behaviour changes to check before deploy
--   1. Scheduling is an act on the live project, not on a deploy: applying this file to
--      a database with pg_cron starts deleting rows on the first day of each month. The
--      first run is the one to watch — run crm_purge_retention(true) by hand first and
--      read the counts before letting the schedule fire.
--   2. Guarded like 0163: a database without the cron schema gets a notice and nothing
--      else, and the function stays callable by hand.
-- ============================================================================

begin;

do $$
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not installed on this database: crm_purge_retention is not scheduled';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'crm_purge_retention') then
    perform cron.unschedule('crm_purge_retention');
  end if;

  -- the first of the month, 03:10: after the night's close, before the working day
  perform cron.schedule('crm_purge_retention', '10 3 1 * *',
                        $cron$select public.crm_purge_retention(false)$cron$);
end $$;

commit;

-- ============================================================================
-- reverse
--
--   do $$ begin
--     if to_regnamespace('cron') is not null
--        and exists (select 1 from cron.job where jobname = 'crm_purge_retention') then
--       perform cron.unschedule('crm_purge_retention');
--     end if;
--   end $$;
-- ============================================================================
