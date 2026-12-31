-- ============================================================================
-- 0272_the_team_lead_reads_their_own_leads.sql
-- Status: new, not applied
-- What it does: can_view_lead gives a team lead their own leads as well as their team's.
--   The team_lead branch was public.in_my_team(p_lead), true only for a lead whose owner
--   reports to the caller. A team lead who owns leads themselves was therefore refused every
--   one of them: their manager screens listed the team and silently dropped their own rows,
--   and the database answered an empty list rather than an error. The branch becomes
--   in_my_team(p_lead) or seller_can_work(p_lead). The other four branches are unchanged:
--   owner true, head of sales true, seller seller_can_work(p_lead), anything else false.
--
-- WHY THIS IS A REPAIR AND NOT A NEW RULE. Three pieces of the same schema already count the
-- team lead as a member of their own team:
--   * public.same_team(p_user) has `p_user = auth.uid()` as its first branch (0089:85).
--   * public.my_team_lead_id() is coalesce(team_lead_id, id), so a team lead with nobody above
--     them resolves to themselves (0089:79).
--   * crm_lead_page's team scope is coalesce(p.team_lead_id, p.id) = my_team_lead_id()
--     (0188:879), which already asks for the caller's own rows. That function is
--     invoker-rights, so RLS sits on top of it and the only thing that dropped those rows was
--     this predicate. The app's leadScopePeople() includes the caller's own id for the same
--     reason.
--
-- WHAT WIDENS, exactly: a team lead reading a lead they own, and nothing else. A lead owned by
-- another team's seller is still refused, because in_my_team is false and seller_can_work is
-- false for it. A seller's reach is untouched. The owner's and the head of sales' reach is
-- untouched. Everything keyed on can_view_lead now treats a team lead, on a lead they own, as
-- that lead's own seller: the read policies on leads, lead_state, attempts, meetings,
-- lead_labels, lead_events, sales and sale_split_history; the roleplays select; client_deals;
-- the cil photo policies; crm_audit_page; and the writers that ask "may you act on this lead"
-- rather than "which role are you" - crm_create_sale, crm_lead_set_freelancer,
-- can_edit_lead_labels, leads_update_staff. On a lead they own that is the seller path, which
-- is the shape the design's own refusal names: a caller who neither owns the lead nor is
-- company-wide is refused (LLD 5.7.7).
--
-- WHAT DOES NOT WIDEN, and a reader can check it in one line: the other four branches of the
-- case are byte-identical, and every refusal keyed to a role rather than to visibility is
-- untouched - 0214's lead_state trigger, 0234 (DND), 0212 and guard_lead_update (phone, name,
-- owner), 0216 (crm_reassign team scope), 0237 (label permission takes the lead). A team lead
-- still cannot change a result, a note, a callback, a meeting, DND, the contact data or the
-- owner of any lead that is not theirs, and the manager screens still paint no such control for
-- them (O-PIPE-07.R6).
--
-- Closes: the read half of O-PIPE-07.R1 for a team lead who owns leads. O-PIPE-07.R2 is
-- unchanged: a seller outside the team is still refused.
-- Design references: O-PIPE-07.R1, O-PIPE-07.R2, D5, LLD 5.7.7. No LLD row states this case;
-- the decision is the owner's, through main, 31 December 2026: a team lead sees their own leads
-- as well as their team's.
-- Dependencies: 0133 (the function as it stands), 0089 (same_team, my_team_lead_id), 0188
-- (crm_lead_page).
-- Behaviour changes to check before deploy: a team lead's pipeline lists, follow-ups, meetings,
-- held meetings and future-interest lists gain the rows they own. No screen changes and no
-- control appears.
-- Reverse: re-apply 0133:110-124, the body without `or public.seller_can_work(p_lead)`.
-- Selects that would block it: none - a function is replaced, no constraint is added.
--   select count(*) from public.leads l join public.profiles p on p.id = l.owner_id
--    where p.role_code = 'team_lead';   -- the rows this makes visible to their owner
-- ============================================================================

begin;

create or replace function public.can_view_lead(p_lead uuid)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select case
    when public.is_owner() then true
    when public.is_head_of_sales() then true
    when public.is_team_lead() then public.in_my_team(p_lead) or public.seller_can_work(p_lead)
    when public.my_role() = 'seller' then public.seller_can_work(p_lead)
    else false
  end;
$function$;

revoke execute on function public.can_view_lead(p_lead uuid) from public;
grant execute on function public.can_view_lead(p_lead uuid) to service_role;
grant execute on function public.can_view_lead(p_lead uuid) to authenticated;

commit;
