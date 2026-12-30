-- ============================================================================
-- 0194_the_rates_and_the_days_summary.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. The three settings rates become numeric(5,2), the type every other percentage
--      in the schema already has. They were plain numeric with a 0..100 check, so a
--      rate of 12.345678 saved and then rounded differently in each place that used it.
--   2. Adds the day's summary the fault severities feed: one call per day that groups
--      the day's faults by kind and severity, and lifts the repeated ones — the same
--      kind and message more than once — because those are what the design says a
--      manager reads in the summary rather than at once.
--
-- Closes
--   LLD-021  every percentage in the schema is numeric(5,2)
--   LLD-680  a repeated error that does not stop work reaches the day's summary
--
-- Design references
--   S-DEAL-01.R3, S-DEAL-01.R4, O-OPS-02.R1, O-OPS-02.R2
--
-- Dependencies
--   0114 (the rates), 0121 (ops_faults.severity), 0119 (crm_fault)
--
-- Behaviour changes to check before deploy
--   1. A rate with more than two decimals is rounded to two by the column now. An
--      existing value outside 0..100 makes the constraint fail to apply; the reverse
--      block carries the select.
--   2. crm_ops_summary is new and nothing calls it yet. Scheduling it for the morning
--      is a separate act, like 0163 and 0182.
-- ============================================================================

alter table public.settings
  alter column sale_rate_closing    type numeric(5,2),
  alter column sale_rate_tl         type numeric(5,2),
  alter column sale_rate_freelancer type numeric(5,2);

-- ----------------------------------------------------------------------------
-- LLD-680 — the day's summary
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
  if v_me is null or not public.is_company_wide() then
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

-- ============================================================================
-- reverse
--
--   drop function if exists public.crm_ops_summary(date);
--   alter table public.settings
--     alter column sale_rate_closing    type numeric,
--     alter column sale_rate_tl         type numeric,
--     alter column sale_rate_freelancer type numeric;
--   -- before applying, check the data:
--   -- select sale_rate_closing, sale_rate_tl, sale_rate_freelancer from public.settings
--   --  where greatest(sale_rate_closing, sale_rate_tl, sale_rate_freelancer) > 100
--   --     or least(sale_rate_closing, sale_rate_tl, sale_rate_freelancer) < 0;
-- ============================================================================
