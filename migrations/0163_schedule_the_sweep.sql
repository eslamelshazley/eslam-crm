-- ============================================================================
-- 0163_schedule_the_sweep.sql
-- Status: applied on live, 2026-12-31.
-- What it does: puts crm_pool_sweep on the database's own clock.
--   LLD-004  nothing in the tree schedules it (0081:48 only creates the pg_cron
--            extension), so a lead whose private pool window has passed is returned to
--            the pool by nobody.
-- Design: LLD.md 4.20 and 2.3.14 — pg_cron every fifteen minutes calling
-- crm_pool_sweep(p_limit int default 500), one set-based pass.
-- Guarded, because cron.schedule lives in the cron schema and only exists where pg_cron
-- is installed and running. A database without it gets a notice and nothing else; the
-- function is still callable by hand, which is how it has been run so far.
-- Scheduling is an act on the live project, so applying this file is the owner's
-- decision, not the deploy's: it is written here so the step exists in the tree at all.
-- ============================================================================

begin;

do $$
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not installed on this database: crm_pool_sweep is not scheduled';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'crm_pool_sweep') then
    perform cron.unschedule('crm_pool_sweep');
  end if;

  perform cron.schedule('crm_pool_sweep', '*/15 * * * *', $cron$select public.crm_pool_sweep(500)$cron$);
end $$;

commit;

-- reverse
-- begin;
--   do $$ begin
--     if to_regnamespace('cron') is not null
--        and exists (select 1 from cron.job where jobname = 'crm_pool_sweep') then
--       perform cron.unschedule('crm_pool_sweep');
--     end if;
--   end $$;
-- commit;
