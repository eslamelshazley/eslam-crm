-- ============================================================================
-- 0185_a_team_target_and_a_narrower_units_list.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. crm_target_upsert accepts a team scope and stores the target against the team
--      lead's own profile row, which is the team's record.
--   2. resale_units stops being readable by every signed-in caller.
--
-- Closes
--   LLD-684  a team's target is the row whose seller is the team lead
--   LLD-377  resale_units select is the creator, their team lead, or a company-wide role
--
-- Design references
--   2.3.13, S-RESALE-01.R1, S-RESALE-05.R1, O-KPI-06.R1
--
-- Dependencies
--   0119 (crm_target_upsert), 0090 (the resale_units policies)
--
-- Behaviour changes to check before deploy
--   1. A target can now be set for a team. A caller that used to pass 'team' got an
--      error; it now writes the team lead's row.
--   2. resale_units is no longer readable by every signed-in caller. A seller sees the
--      units they created; a team lead sees their team's; the head of sales and the
--      owner see all. A screen that listed every unit for a seller will now list fewer.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-684 — a team's target is its lead's row
-- ----------------------------------------------------------------------------

create or replace function public.crm_target_upsert(
  p_period date,
  p_scope text,
  p_seller_id uuid,
  p_metric text,
  p_value numeric)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', p_period)::date;
  v_id uuid;
  v_old numeric;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if p_scope not in ('company', 'seller', 'team') then
    raise exception 'unknown target scope: %', p_scope;
  end if;

  -- LLD-684: a team's target is the row whose seller is the team lead, because a team
  -- is its team lead (the same resolution decision 2 uses for pool_days). A caller that
  -- names a team passes its lead; the row is stored against that profile.
  if p_scope = 'team' then
    if p_seller_id is null or not exists (select 1 from public.profiles p
                                           where p.id = p_seller_id and p.role_code = 'team_lead') then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  if p_metric not in ('calls', 'qualified', 'meetings', 'held', 'sales', 'units', 'revenue') then
    raise exception 'unknown target metric: %', p_metric;
  end if;

  if not public.is_company_wide() then
    if not public.is_team_lead() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if p_seller_id is null or not public.same_team(p_seller_id) then
      raise exception 'refused:%', 'not_my_team' using errcode = 'P0001';
    end if;
  end if;

  -- targets_unique_idx is an expression index (scope, coalesce(seller_id, zero), ...),
  -- so the upsert is a read then an insert or an update rather than ON CONFLICT.
  select t.id, t.target_value into v_id, v_old
    from public.targets t
   where t.period_month = v_month
     and t.scope = p_scope
     and t.metric = p_metric
     and t.seller_id is not distinct from p_seller_id;

  if v_id is null then
    insert into public.targets (scope, seller_id, period_month, metric, target_value, created_by)
    values (p_scope, p_seller_id, v_month, p_metric, p_value, v_me)
    returning id into v_id;
  else
    update public.targets
       set target_value = p_value,
           updated_at = now()
     where id = v_id;
  end if;

  perform public.crm_audit_write('settings', 'targets', v_id, p_metric,
    v_old::text, p_value::text,
    jsonb_build_object('scope', p_scope, 'seller_id', p_seller_id, 'period', v_month));

  return jsonb_build_object('ok', true, 'target_id', v_id, 'scope', p_scope,
                            'seller_id', p_seller_id, 'period_month', v_month,
                            'metric', p_metric, 'target_value', p_value);
end $fn$;

-- ----------------------------------------------------------------------------
-- LLD-377 — the units list is not everyone's
-- ----------------------------------------------------------------------------

-- the check the column already carries has to allow the third value
alter table public.targets drop constraint if exists targets_scope_check;
alter table public.targets add constraint targets_scope_check
  check (scope in ('company', 'seller', 'team'));

drop policy if exists resale_units_read on public.resale_units;
create policy resale_units_read on public.resale_units for select to authenticated
  using (created_by = auth.uid()
         or (public.is_team_lead() and public.same_team(created_by))
         or public.is_company_wide());

-- ============================================================================
-- reverse
--
--   re-apply 0119:2981-3060 for crm_target_upsert, and
--   create policy resale_units_read on public.resale_units for select to authenticated
--     using (auth.uid() is not null);
--   alter table public.targets drop constraint if exists targets_scope_check;
--   alter table public.targets add constraint targets_scope_check
--     check (scope in ('company', 'seller'));
-- ============================================================================
