-- ============================================================================
-- 0232_the_label_permission_takes_the_lead.sql
-- Status: new, not applied
-- What it does: gives can_edit_lead_labels the lead it is deciding about. It was a pure role
-- test with no argument (0133:34-45) - owner, head of sales or team lead, anywhere - so a team
-- lead could edit the labels on any lead in the company. The design's rule is
-- is_staff() and can_view_lead(lead_id): the same three roles, but only inside the scope they
-- can already see.
--
-- THE CALLERS, all of them: the three lead_labels policies carry the whole of it.
--   lead_labels_insert_boss   with check (can_edit_lead_labels())     -> (lead_id)
--   lead_labels_update_boss   using and with check (can_edit_lead_labels()) -> (lead_id)
--   lead_labels_delete_boss   using (can_edit_lead_labels())          -> (lead_id)
-- No function calls it (checked over every function in the database), and the app never calls
-- it by RPC (checked over app.js and crm-*.js). The grants in 0133 and the revoke list in
-- sql/56 are restated for the new signature.
-- The old no-argument function is dropped rather than left beside the new one: it would keep
-- answering "yes" to a caller that forgot the argument, which is the hole this closes.
-- Closes: LLD-850.
-- Design references: S-LEAD-19.R1, S-LEAD-19.R2, A-AUTH-08.R1
-- Dependencies: 0133 (the function), 0134 (the three policies), 0139 (nothing)
-- Behaviour changes to check before deploy: a team lead can no longer add, change or remove a
-- label on a lead outside their team; a seller still cannot label at all.
-- Reverse: re-apply 0133's can_edit_lead_labels and 0134's three policies.
-- Selects that would block it: none.
-- ============================================================================

begin;

/* the order matters: the three policies depend on the old function, so they go first, then the
   function, then the new function and the policies that call it with the lead. */
drop policy if exists lead_labels_insert_boss on public.lead_labels;
drop policy if exists lead_labels_update_boss on public.lead_labels;
drop policy if exists lead_labels_delete_boss on public.lead_labels;

create or replace function public.can_edit_lead_labels(p_lead uuid)
returns boolean
language sql
stable
security definer
set search_path TO 'public'
as $function$
  select public.is_staff() and public.can_view_lead(p_lead);
$function$;

drop function if exists public.can_edit_lead_labels();

create policy lead_labels_insert_boss on public.lead_labels as permissive for insert to authenticated
  with check (public.can_edit_lead_labels(lead_id));

create policy lead_labels_update_boss on public.lead_labels as permissive for update to authenticated
  using (public.can_edit_lead_labels(lead_id))
  with check (public.can_edit_lead_labels(lead_id));

create policy lead_labels_delete_boss on public.lead_labels as permissive for delete to authenticated
  using (public.can_edit_lead_labels(lead_id));

revoke execute on function public.can_edit_lead_labels(uuid) from public, anon;
grant execute on function public.can_edit_lead_labels(uuid) to authenticated;
grant execute on function public.can_edit_lead_labels(uuid) to service_role;

commit;
