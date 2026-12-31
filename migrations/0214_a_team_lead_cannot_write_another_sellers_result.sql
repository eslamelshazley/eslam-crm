-- ============================================================================
-- 0214_a_team_lead_cannot_write_another_sellers_result.sql
-- Status: applied on live, 2026-12-31.
-- What it does: a team lead's write to lead_state on a lead that is not theirs now raises
-- refused:not_yours instead of being filtered away by the policy.
-- The rule: on the long-term tab a team lead sees the same rows with no control, and a
-- forced write is refused err.not_yours (O-PIPE-07.R4-R6). The policy already refuses it -
-- lead_state_update is seller_can_work(lead_id) or (is_staff() and can_view_lead(lead_id)
-- and the role is head_of_sales or owner) - but a policy refuses by matching no rows, so a
-- client that writes anyway gets {ok: true} and nothing happened. That is the "reads as
-- saved and is not" shape the app cannot see. The trigger speaks.
-- A team lead's own lead stays writable: the check is skipped when the caller owns the lead,
-- which is the case seller_can_work already covers.
-- Closes: LLD-847's server-side half. The screen half - the long-term tab giving a team lead
-- no control - is the app agent's.
-- Design references: O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6
-- Dependencies: 0196 (the lead_state policies), 0196/0197 (internal())
-- The trigger also lets a write with no auth.uid() through, sanctioned by the owner: that is
-- the service key, which RLS lets past every policy anyway (service_role has bypassrls), and
-- guard_lead_update already allows it the same way. Refusing it would refuse the import, the
-- sweep and log_attempt's own state write, none of which a policy applies to.
-- Behaviour changes to check before deploy: the lead_state update policy is restated (same
-- effect, wider row filter) so the trigger can speak, and the trigger now evaluates the
-- design's predicate whole rather than only the team-lead case. 0218 must be applied with or
-- before this file: the save and the two release functions write lead_state outside the flag
-- until it lands, and this trigger refuses a team lead's write unless it is internal. A team lead's write to another seller's
-- lead_state now fails loudly. Saves that go through crm_save_result are unaffected for the
-- lead's own seller, and for a team lead they already could not write; they will now see the
-- refusal instead of a silent no-op.
-- Reverse:
--   drop trigger if exists trg_lead_state_role_guard on public.lead_state;
--   drop function if exists public.crm_lead_state_role_guard();
-- Selects that would block it: none - no constraint is added.
-- ============================================================================

begin;

create or replace function public.crm_lead_state_role_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if public.internal() then
    return new;
  end if;

  -- A write with no caller is the service key, which RLS lets past every policy anyway
  -- (service_role has bypassrls) and which guard_lead_update already allows the same way.
  -- Without this, a service-role or job write that lands in lead_state - the import, the
  -- sweep, log_attempt's own state write - would be refused by a trigger the policy never
  -- applied to it.
  if auth.uid() is null then
    return new;
  end if;

  -- The design's predicate, whole: seller_can_work(lead_id) or (is_staff() and
  -- can_view_lead(lead_id) and my_role() in ('head_of_sales','owner')) or internal().
  -- Anyone failing it is refused, a team lead included - which is exactly the class the
  -- restated policy below lets through so this trigger can speak.
  if not (public.seller_can_work(new.lead_id)
          or (public.is_staff()
              and public.can_view_lead(new.lead_id)
              and public.my_role() in ('head_of_sales', 'owner'))) then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  return new;
end $fn$;

revoke execute on function public.crm_lead_state_role_guard() from public, anon;

-- The policy has to let the row through before the trigger can refuse it: a policy refuses
-- by matching nothing, and a BEFORE trigger never sees a row the policy filtered out. So the
-- update policy keeps its effect but states it as "staff who can see the lead", and the
-- trigger above is what refuses the role the rule names. Effective permission is unchanged:
-- a team lead still cannot write another seller's result, and now hears about it.
drop policy if exists lead_state_update on public.lead_state;
create policy lead_state_update on public.lead_state for update to authenticated
  using (public.seller_can_work(lead_id)
         or (public.is_staff() and public.can_view_lead(lead_id))
         or public.internal())
  with check (public.seller_can_work(lead_id)
         or (public.is_staff() and public.can_view_lead(lead_id))
         or public.internal());

drop trigger if exists trg_lead_state_role_guard on public.lead_state;
create trigger trg_lead_state_role_guard
  before insert or update on public.lead_state
  for each row execute function public.crm_lead_state_role_guard();

commit;
