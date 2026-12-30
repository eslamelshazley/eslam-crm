-- ============================================================================
-- 0196_internal_is_a_function.sql
--
-- Status: applied to the live project on 2026-12-31.
--
-- Changed on 2026-12-31, before it was applied anywhere: the live project carries two
-- hand-made insert policies on leads, leads_insert and leads_insert_hos, that no file in
-- this repository writes and that a rebuilt database never has, so the create below
-- collided on live with 42710. This file has no begin/commit, so the two drops that were
-- already here would have committed and left live with no policy letting a seller insert
-- their own lead. Two drop-if-exists lines were added for the two live-only names. The
-- body is otherwise unchanged. The replaced version was md5 0a9964edd48d5cb8ee3793b8d2b29e85;
-- the version applied is the md5 in this file's row in README.md.
--
-- What it does
--   1. Creates public.internal(), the predicate the design names and the schema never
--      had. The convention is already in use: every definer function that writes past a
--      policy sets crm.internal on and off, and two places read the setting inline.
--   2. Turns the inline read in guard_lead_update into a call.
--   3. Writes the policies the design states with `or internal()`: leads update (which
--      had no policy at all), lead_state update, and meetings insert and update. It also
--      puts the design's insert predicate on leads in place of the two live ones.
--
-- Closes
--   LLD-331  leads update is the design's predicate, internal() included
--   LLD-335  lead_state insert and update allow the internal writer
--   LLD-347  meetings insert and update allow the internal writer
--   LLD-329  leads insert is the design's single predicate
--
-- Not here
--   LLD-327  force row level security. Forcing it subjects the security-definer
--            functions to the caller's policies, which is the opposite of what the
--            internal() clause exists for. The earlier ruling on this row stands: it is
--            a statement about the function layer, not a policy, and the row is being
--            rewritten to say so.
--
-- Design references
--   LLD.md 3.2.1, D3, O-PIPE-06.R1, O-PIPE-07.R3, S-LEAD-05.R1
--
-- Dependencies
--   0133 and 0187 (the inline reads), 0090 and 0164 (the policies)
--
-- Behaviour changes to check before deploy
--   1. leads has an update policy for the first time. Until now a staff update went
--      through a definer function or not at all; a direct update by staff now passes
--      where can_view_lead holds. The field guards (guard_lead_update,
--      leads_guard_closed) still refuse the fields they always refused.
--   2. leads insert becomes one policy with the design's three branches instead of two
--      permissive ones. The effective reach is the same for a seller and for staff, and
--      staff can now insert a lead already owned by a seller. The design's third branch
--      narrows that to a seller in the caller's scope through crm_scope_ok, which is live
--      but has no definition in this repository, so the clause is left at is_staff() and
--      the narrowing is the one thing this policy does not carry.
--   3. lead_state and meetings accept a write from the internal writer, which is what
--      lets the definer functions that clear an owner or upsert a meeting keep working
--      if 327 is ever applied.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-331, 335, 347 — the predicate
-- ----------------------------------------------------------------------------

create or replace function public.internal()
returns boolean
language sql
stable
security invoker
set search_path = public
as $fn$
  select coalesce(current_setting('crm.internal', true), '') = 'on'
$fn$;

grant execute on function public.internal() to authenticated;
revoke execute on function public.internal() from public, anon;

-- ----------------------------------------------------------------------------
-- the inline read becomes a call
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.guard_lead_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null or public.is_owner() or public.is_head_of_sales() or public.is_team_lead()
     or public.internal() then
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id
     or new.locked_until is distinct from old.locked_until
     or new.list_id is distinct from old.list_id
     or new.phone_e164 is distinct from old.phone_e164
     or new.entered_at is distinct from old.entered_at then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

-- ----------------------------------------------------------------------------
-- LLD-331 — leads update
-- ----------------------------------------------------------------------------

drop policy if exists leads_update_staff on public.leads;
create policy leads_update_staff on public.leads for update to authenticated
  using ((public.is_staff() and public.can_view_lead(id)) or public.internal())
  with check ((public.is_staff() and public.can_view_lead(id)) or public.internal());

-- ----------------------------------------------------------------------------
-- LLD-329 — leads insert, the design's three branches
-- ----------------------------------------------------------------------------

drop policy if exists leads_insert_own_seller on public.leads;
drop policy if exists leads_insert_staff on public.leads;
drop policy if exists leads_insert on public.leads;
drop policy if exists leads_insert_hos on public.leads;
create policy leads_insert on public.leads for insert to authenticated
  with check (auth.uid() is not null
              and ((owner_id = auth.uid() and logged_by = auth.uid())
                   or (public.is_staff() and owner_id is null)
                   or (public.is_staff() and owner_id is not null)));

-- ----------------------------------------------------------------------------
-- LLD-335 — lead_state update
-- ----------------------------------------------------------------------------

drop policy if exists lead_state_update on public.lead_state;
create policy lead_state_update on public.lead_state for update to authenticated
  using (public.seller_can_work(lead_id)
         or (public.is_staff() and public.can_view_lead(lead_id)
             and public.my_role() in ('head_of_sales', 'owner'))
         or public.internal())
  with check (public.seller_can_work(lead_id)
              or (public.is_staff() and public.can_view_lead(lead_id)
                  and public.my_role() in ('head_of_sales', 'owner'))
              or public.internal());

-- ----------------------------------------------------------------------------
-- LLD-347 — meetings insert and update
-- ----------------------------------------------------------------------------

drop policy if exists meetings_insert on public.meetings;
create policy meetings_insert on public.meetings for insert to authenticated
  with check ((public.seller_can_work(lead_id) and seller_id = auth.uid())
              or public.is_company_wide()
              or public.internal());

drop policy if exists meetings_update on public.meetings;
create policy meetings_update on public.meetings for update to authenticated
  using ((public.seller_can_work(lead_id) and seller_id = auth.uid())
         or public.is_company_wide()
         or public.internal())
  with check ((public.seller_can_work(lead_id) and seller_id = auth.uid())
              or public.is_company_wide()
              or public.internal());

-- ============================================================================
-- reverse
--
--   drop policy if exists leads_update_staff on public.leads;
--   drop policy if exists leads_insert on public.leads;
--   create policy leads_insert_own_seller on public.leads for insert to authenticated
--     with check (owner_id = auth.uid() and case_owner_id = auth.uid() and auth.uid() is not null);
--   create policy leads_insert_staff on public.leads for insert to authenticated
--     with check (public.is_staff());
--   re-apply 0164 for lead_state_update and 0133 for meetings_insert and meetings_update,
--   and 0133:190-200 for guard_lead_update's inline read.
--   drop function if exists public.internal();
-- ============================================================================
