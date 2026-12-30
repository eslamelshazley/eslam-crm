-- ============================================================================
-- 0091_policy_rewrite_rest.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: The rest of the policy rewrite: the policies that still wrote a role code in their own body now call the helpers, and head_of_sales joins is_staff().
-- Source file: 91_policy_rewrite_rest-5bfb6f60.sql (md5 9c0352d34d8da9c923e3391570858559)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 91_policy_rewrite_rest.sql   (LLD 8.1, migration 67, the rest of it)
--
-- The policies that still write a role code into their own body. Every caller-role
-- test becomes a helper call, so the fourth role costs nothing the next time one is
-- added. Semantics are unchanged except where the old list left head_of_sales out:
-- 'owner, team_lead' becomes is_staff(), which is the three managers, which is what
-- the policy always meant. Nothing here touches a row of data; policy_backup already
-- holds every previous definition.
-- ============================================================================

begin;

drop policy if exists attendance_read on public.attendance;
create policy attendance_read on public.attendance for select to authenticated
  using (((profile_id = auth.uid()) OR (public.is_owner()) OR (EXISTS ( SELECT 1 FROM profiles p WHERE ((p.id = attendance.profile_id) AND (p.team_lead_id = auth.uid()))))));

drop policy if exists cil_read on public.cil_requests;
create policy cil_read on public.cil_requests for select to authenticated
  using ((seller_id = auth.uid()) OR public.is_owner() OR public.same_team(cil_requests.seller_id));

drop policy if exists cil_update on public.cil_requests;
create policy cil_update on public.cil_requests for update to authenticated
  using ((public.is_staff()))
  with check (true);

drop policy if exists kf_delete on public.knowledge_files;
create policy kf_delete on public.knowledge_files for delete to authenticated
  using ((public.is_staff()));

drop policy if exists kf_write on public.knowledge_files;
create policy kf_write on public.knowledge_files for insert to authenticated
  with check ((public.is_staff()));

drop policy if exists kp_update on public.knowledge_pages;
create policy kp_update on public.knowledge_pages for update to authenticated
  using ((public.is_staff()))
  with check (true);

drop policy if exists kp_write on public.knowledge_pages;
create policy kp_write on public.knowledge_pages for insert to authenticated
  with check ((public.is_staff()));

drop policy if exists labels_delete_staff on public.labels;
create policy labels_delete_staff on public.labels for delete to authenticated
  using ((public.is_staff()));

drop policy if exists labels_insert_staff on public.labels;
create policy labels_insert_staff on public.labels for insert to authenticated
  with check ((public.is_staff()));

drop policy if exists labels_update_staff on public.labels;
create policy labels_update_staff on public.labels for update to authenticated
  using ((public.is_staff()))
  with check (true);

drop policy if exists labels_write_tl on public.labels;
create policy labels_write_tl on public.labels for update to authenticated
  using ((public.is_staff()))
  with check ((public.is_staff()));

drop policy if exists lead_cil_read on public.lead_cil;
create policy lead_cil_read on public.lead_cil for select to authenticated
  using (((public.is_staff()) OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid()))))));

drop policy if exists lead_cil_update on public.lead_cil;
create policy lead_cil_update on public.lead_cil for update to authenticated
  using (((public.is_staff()) OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid()))))))
  with check (true);

drop policy if exists lead_cil_write on public.lead_cil;
create policy lead_cil_write on public.lead_cil for insert to authenticated
  with check (((public.is_staff()) OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid()))))));

drop policy if exists leads_insert_own_seller on public.leads;
create policy leads_insert_own_seller on public.leads for insert to authenticated
  with check (((owner_id = auth.uid()) AND (case_owner_id = auth.uid()) AND ((auth.uid() is not null))));

drop policy if exists leads_insert_staff on public.leads;
create policy leads_insert_staff on public.leads for insert to authenticated
  with check ((public.is_staff()));

drop policy if exists leads_select_unassigned_staff on public.leads;
create policy leads_select_unassigned_staff on public.leads for select to authenticated
  using (((owner_id IS NULL) AND (public.is_staff())));

drop policy if exists map_points_delete on public.map_points;
create policy map_points_delete on public.map_points for delete to authenticated
  using (((created_by = auth.uid()) OR (public.is_owner())));

drop policy if exists map_points_update on public.map_points;
create policy map_points_update on public.map_points for update to authenticated
  using (((created_by = auth.uid()) OR (public.is_owner())))
  with check (true);

drop policy if exists map_points_write on public.map_points;
create policy map_points_write on public.map_points for insert to authenticated
  with check ((public.is_staff()));

drop policy if exists roleplays_delete on public.roleplays;
create policy roleplays_delete on public.roleplays for delete to authenticated
  using ((author_id = auth.uid()) OR public.is_owner() OR public.same_team(roleplays.author_id));

drop policy if exists roleplays_read on public.roleplays;
create policy roleplays_read on public.roleplays for select to authenticated
  using ((author_id = auth.uid()) OR (with_id = auth.uid()) OR public.is_owner() OR public.same_team(roleplays.author_id));

commit;
