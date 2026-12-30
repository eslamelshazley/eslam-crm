-- ============================================================================
-- 0136_live_read_policies_leads_and_audit.sql
-- Status: applied on live, 2026-12-31.
-- What it does: restores the three live read policies a rebuilt database was missing,
-- with live's own predicates and nothing better:
--   1. leads_read      on leads:     can_view_lead(id)
--   2. leads_read_own  on leads:     owner_id = auth.uid()
--   3. audit_read      on audit_log: is_owner()
-- Why it matters more than the other missing policies: without the first two, the
-- rebuilt database has one select policy on leads, leads_select_unassigned_staff, which
-- does not cover an assigned lead. Every role then reads zero rows of a lead that
-- exists - seller, team lead, head of sales and owner alike - while can_view_lead() on
-- the same lead returns true. A deployment of the chain as it stood would have blanked
-- the pipeline for everyone. Without the third, the owner cannot read the audit trail.
-- Source: pg_policies on the live database, 2026-12-30. 0134 did not carry these because
-- leads and audit_log are tables the rewrite writes policies on, so the table-level rule
-- excluded them; sql/60_permission_matrix.sql is what showed the rule had a hole.
-- Not touched here, and left to the design agent to reconcile against the matrix:
-- lists_read, profiles_read (user account), resale_units_read and suppression_read.
-- ============================================================================

begin;

drop policy if exists leads_read on public.leads;
create policy leads_read on public.leads for select to authenticated
  using (public.can_view_lead(id));

drop policy if exists leads_read_own on public.leads;
create policy leads_read_own on public.leads for select to authenticated
  using (owner_id = auth.uid());

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated
  using (public.is_owner());

commit;
