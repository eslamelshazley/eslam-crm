-- ============================================================================
-- 0145_routing_campaign_guard.sql
-- Status: applied on live, 2026-12-31.
-- What it does: splits `routing` into the two things the design says it carries —
-- a label's shares, which a team lead and above may change, and a campaign's mode,
-- priority and caps, which are the head of sales' and the owner's.
--   LLD-371  `routing` insert, update, delete, `is_campaign = true` -> is_company_wide()
--             (O-PIPE-05.R2, O-PIPE-05.R6, O-PIPE-05.R7)
--   LLD-376  `trg_routing_split`, a before insert or update trigger raising
--             `refused:routing_not_yours` when a non-company-wide caller changes one
--             of the campaign columns (S-LABEL-03.R1, S-LABEL-03.R4 to R6)
-- Live today `routing` has one policy pair (0090:99 read for staff, 0090:103 write
-- for the owner only) and no column guard at all, so nothing distinguishes the two
-- kinds of row.
-- Why a trigger and a policy both: policies are permissive and OR-ed, so a policy
-- that names `is_campaign = true` cannot stop a team lead reaching a campaign row
-- through the policy that already admits them. The row predicate cannot see which
-- column a write touches, so the column guard has to be a trigger. LLD-376 says the
-- same thing in one line.
-- The reading this file takes of "changes one of them", stated so it can be checked:
--   insert  a non-company-wide caller may insert a share row (is_campaign = false)
--           with any priority or cap; the same caller may not insert a campaign row.
--   update  on a campaign row (old or new), a non-company-wide caller may not change
--           mode, priority, daily_cap or the flag itself. On a share row the same
--           caller may, because those columns are that row's own settings.
-- Depends on: 0121:105-116, which adds `routing.mode` (default 'shares', check on the
-- three values) and `routing.is_campaign` (default false). This file is numbered after
-- it and both must be applied before it.
-- `is_company_wide()` is live (0089:75) and is head of sales plus owner.
-- ============================================================================

begin;

-- LLD-371: campaign rows are the head of sales' and the owner's. Additive to the
-- owner policy 0090:103, which stays exactly as it is.
drop policy if exists routing_campaign_write on public.routing;
create policy routing_campaign_write on public.routing for all to authenticated
  using (is_campaign = true and public.is_company_wide())
  with check (is_campaign = true and public.is_company_wide());

-- LLD-376: the column guard.
create or replace function public.crm_routing_split_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if public.is_company_wide() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.is_campaign, false) then
      raise exception 'refused:%', 'routing_not_yours' using errcode = 'P0001';
    end if;
    return new;
  end if;

  -- UPDATE: only a campaign row's own settings are guarded. A share row's priority
  -- and cap are the team lead's to set, which is the other half of S-LABEL-03.R1.
  if coalesce(old.is_campaign, false) or coalesce(new.is_campaign, false) then
    if new.mode is distinct from old.mode
       or new.priority is distinct from old.priority
       or new.daily_cap is distinct from old.daily_cap
       or new.is_campaign is distinct from old.is_campaign then
      raise exception 'refused:%', 'routing_not_yours' using errcode = 'P0001';
    end if;
  end if;

  return new;
end $fn$;

drop trigger if exists trg_routing_split on public.routing;
create trigger trg_routing_split
  before insert or update on public.routing
  for each row execute function public.crm_routing_split_guard();

commit;

-- reverse
-- begin;
--   drop trigger if exists trg_routing_split on public.routing;
--   drop function if exists public.crm_routing_split_guard();
--   drop policy if exists routing_campaign_write on public.routing;
-- commit;
