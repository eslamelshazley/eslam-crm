-- ============================================================================
-- 0195_schedule_the_days_summary.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Puts crm_ops_summary on the database's clock, once a day before the working day,
--   and writes each day's summary where a person can read it: a notification to the
--   owner and the head of sales, carrying the counts and the repeated faults. A
--   summary nobody runs is a function that exists to satisfy a row.
--
-- Closes
--   LLD-680  the day's summary is produced and delivered, not only computable
--
-- Design references
--   O-OPS-02.R1, O-OPS-02.R2, 2.3.14
--
-- Dependencies
--   0194 (crm_ops_summary), 0163 and 0182 (the guarded schedule this copies)
--
-- Behaviour changes to check before deploy
--   1. Every morning each owner and head of sales gets one notification carrying the
--      previous day's counts. If the day had no faults the summary is still written,
--      because "nothing went wrong yesterday" is a thing a manager wants to know.
--   2. Guarded like 0163 and 0182: no cron schema means a notice and nothing else.
--   3. This is an act on the live project, not on a deploy.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- the summary has to be callable by the job
--
-- 0194's guard refuses when auth.uid() is null, which is every cron run. The system
-- call is allowed now; a signed-in caller still has to be company-wide.
-- ----------------------------------------------------------------------------

create or replace function public.crm_ops_summary(p_day date default current_date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_out jsonb;
begin
  if v_me is not null and not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  select jsonb_build_object(
    'day', p_day,
    'by_severity', coalesce((
      select jsonb_object_agg(f.severity, f.n)
        from (select coalesce(severity, 'info') as severity, count(*) as n
                from public.ops_faults
               where at >= p_day::timestamptz
                 and at < (p_day + 1)::timestamptz
               group by 1) f), '{}'::jsonb),
    'by_kind', coalesce((
      select jsonb_object_agg(f.kind, f.n)
        from (select kind, count(*) as n
                from public.ops_faults
               where at >= p_day::timestamptz
                 and at < (p_day + 1)::timestamptz
               group by 1) f), '{}'::jsonb),
    -- the repeated ones: same kind and same message more than once in the day
    'repeated', coalesce((
      select jsonb_agg(jsonb_build_object('kind', f.kind, 'message', f.message,
                                          'severity', f.severity, 'count', f.n)
                       order by f.n desc, f.kind)
        from (select kind, message, max(coalesce(severity, 'info')) as severity, count(*) as n
                from public.ops_faults
               where at >= p_day::timestamptz
                 and at < (p_day + 1)::timestamptz
               group by kind, message
              having count(*) > 1) f), '[]'::jsonb),
    -- the ones that stopped work: named on their own, whatever their count
    'faults', coalesce((
      select jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'message', f.message,
                                          'at', f.at, 'actor_id', f.actor_id)
                       order by f.at)
        from (select id, kind, message, at, actor_id
                from public.ops_faults
               where at >= p_day::timestamptz
                 and at < (p_day + 1)::timestamptz
                 and severity = 'fault') f), '[]'::jsonb)
  ) into v_out;

  return v_out;
end $fn$;

grant execute on function public.crm_ops_summary(date) to authenticated;
revoke execute on function public.crm_ops_summary(date) from public, anon;

create or replace function public.crm_ops_summary_daily()
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_day date := (current_date - 1);
  v_sum jsonb;
  v_recipients integer := 0;
begin
  v_sum := public.crm_ops_summary(v_day);

  insert into public.notifications (user_id, event, title, body)
  select p.id, 'ops_summary', 'ملخص أخطاء امبارح',
         format('أخطاء: %s · تحذيرات: %s · متكرر: %s',
                coalesce(v_sum -> 'by_severity' ->> 'fault', '0'),
                coalesce(v_sum -> 'by_severity' ->> 'warn', '0'),
                coalesce(jsonb_array_length(v_sum -> 'repeated'), 0))
    from public.profiles p
   where p.active
     and p.deleted_at is null
     and p.role_code in ('owner', 'head_of_sales');
  get diagnostics v_recipients = row_count;

  return jsonb_build_object('ok', true, 'day', v_day, 'recipients', v_recipients,
                            'summary', v_sum);
end $fn$;

revoke execute on function public.crm_ops_summary_daily() from public, anon, authenticated;

begin;

do $$
begin
  if to_regnamespace('cron') is null then
    raise notice 'pg_cron is not installed on this database: crm_ops_summary_daily is not scheduled';
    return;
  end if;

  if exists (select 1 from cron.job where jobname = 'crm_ops_summary_daily') then
    perform cron.unschedule('crm_ops_summary_daily');
  end if;

  -- 07:10 every morning, before the working day
  perform cron.schedule('crm_ops_summary_daily', '10 7 * * *',
                        $cron$select public.crm_ops_summary_daily()$cron$);
end $$;

commit;

-- ============================================================================
-- reverse
--
--   do $$ begin
--     if to_regnamespace('cron') is not null
--        and exists (select 1 from cron.job where jobname = 'crm_ops_summary_daily') then
--       perform cron.unschedule('crm_ops_summary_daily');
--     end if;
--   end $$;
--   drop function if exists public.crm_ops_summary_daily();
-- ============================================================================
