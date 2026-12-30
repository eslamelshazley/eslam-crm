# Live policies against the rewrite

Every policy on the live database's public schema on 2026-12-30, one row each.
The fourth column is the test you set: whether a migration in this repository writes a policy
on that table. Where it does, the rewrite owns the table and live's version is not reproduced;
where it does not, 0134 carries live's version verbatim.

Also on this list, the one function whose signature diverges the same way:

| Object | Live | This repository | Verdict |
|---|---|---|---|
| `crm_update_sale` | `(p_sale_id uuid, p_amount numeric, p_unit_id uuid, p_sale_date date, p_closing_seller uuid, p_client_name text)` | `(uuid, numeric, uuid, uuid, date)` in 0094 | live was changed outside the repository after 0094 ran. 0134 carries live's six-argument version and drops the five-argument one. |

| Table | Policy | What it allows | Rewrite covers this table | In 0134 |
|---|---|---|---|---|
| attempts | attempts_insert | permissive insert to authenticated - WITH CHECK (((seller_can_work(lead_id) AND (seller_id = auth.uid())) OR is_owner() OR in_my_team(lead_id))) | yes | no |
| attempts | attempts_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| attendance | attendance_read | permissive select to authenticated - USING (((profile_id = auth.uid()) OR is_owner() OR (EXISTS ( SELECT 1 FROM profiles p WHERE ((p.id = attendance.profile_id) AND (p.team_lead_id = auth.uid())))))) | yes | no |
| audit_log | audit_read | permissive select to authenticated - USING (is_owner()) | yes | no |
| backup_jobs | backup_jobs_owner_all | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| batch_leads | batch_leads_read | permissive select to authenticated - USING ((EXISTS ( SELECT 1 FROM batches b WHERE (b.id = batch_leads.batch_id)))) | yes | no |
| batches | batches_read | permissive select to authenticated - USING (((seller_id = auth.uid()) OR is_owner() OR (is_team_lead() AND (EXISTS ( SELECT 1 FROM profiles p WHERE ((p.id = batches.seller_id) AND (p.team_lead_id = a | yes | no |
| batches | batches_update_owner | permissive update to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| broadcast_recipients | brec_delete | permissive delete to authenticated - USING ((crm_is_owner() OR (crm_bcast_sender(broadcast_id) = auth.uid()))) | yes | no |
| broadcast_recipients | brec_insert | permissive insert to authenticated - WITH CHECK ((crm_bcast_sender(broadcast_id) = auth.uid())) | yes | no |
| broadcast_recipients | brec_select | permissive select to authenticated - USING (((user_id = auth.uid()) OR crm_is_owner() OR (crm_bcast_sender(broadcast_id) = auth.uid()))) | yes | no |
| broadcast_recipients | brec_update | permissive update to authenticated - USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid())) | yes | no |
| broadcasts | bcast_delete | permissive delete to authenticated - USING ((crm_is_owner() OR (sender_id = auth.uid()))) | yes | no |
| broadcasts | bcast_insert | permissive insert to authenticated - WITH CHECK (((sender_id = auth.uid()) AND crm_is_boss())) | yes | no |
| broadcasts | bcast_select | permissive select to authenticated - USING (((sender_id = auth.uid()) OR crm_is_owner() OR crm_is_bcast_recipient(id))) | yes | no |
| cil_requests | cil_insert | permissive insert to authenticated - WITH CHECK ((seller_id = auth.uid())) | yes | no |
| cil_requests | cil_read | permissive select to authenticated - USING (((seller_id = auth.uid()) OR is_owner() OR same_team(seller_id))) | yes | no |
| cil_requests | cil_requests_read_hos | permissive select to authenticated - USING (is_head_of_sales()) | yes | no |
| cil_requests | cil_requests_update_hos | permissive update to authenticated - USING (is_head_of_sales()) WITH CHECK (is_head_of_sales()) | yes | no |
| cil_requests | cil_update | permissive update to authenticated - USING (is_staff()) WITH CHECK (true) | yes | no |
| client_deals | client_deals_read | permissive select to authenticated - USING (((deleted_at IS NULL) AND (is_company_wide() OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.phone_e164 = client_deals.client_phone) AND can_view_lead(l.id))) | yes | no |
| contact_requests | contact_requests_decide | permissive update to authenticated - USING ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1 FROM resale_units u WHERE ((u.id = contact_requests.unit_id) AND (u.created_by = auth.uid())))))) WITH  | yes | no |
| contact_requests | contact_requests_insert | permissive insert to authenticated - WITH CHECK ((requester_id = auth.uid())) | yes | no |
| contact_requests | contact_requests_read | permissive select to authenticated - USING (((requester_id = auth.uid()) OR is_staff())) | yes | no |
| freelancer_adjustments | freelancer_adjustments_company_all | permissive all to public - USING (is_company_wide()) WITH CHECK (is_company_wide()) | yes | no |
| freelancer_payouts | fp_read | permissive select to authenticated - USING (is_company_wide()) | yes | no |
| freelancer_payouts | fp_write | permissive all to authenticated - USING (is_company_wide()) WITH CHECK (is_company_wide()) | yes | no |
| freelancers | freelancers_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| freelancers | freelancers_write | permissive all to authenticated - USING (is_company_wide()) WITH CHECK (is_company_wide()) | yes | no |
| knowledge_files | kf_delete | permissive delete to authenticated - USING (is_staff()) | yes | no |
| knowledge_files | kf_read | permissive select to authenticated - USING (true) | yes | no |
| knowledge_files | kf_write | permissive insert to authenticated - WITH CHECK (is_staff()) | yes | no |
| knowledge_pages | kp_read | permissive select to authenticated - USING (true) | yes | no |
| knowledge_pages | kp_update | permissive update to authenticated - USING (is_staff()) WITH CHECK (true) | yes | no |
| knowledge_pages | kp_write | permissive insert to authenticated - WITH CHECK (is_staff()) | yes | no |
| labels | labels_delete_hos | permissive delete to authenticated - USING (is_head_of_sales()) | yes | no |
| labels | labels_delete_staff | permissive delete to authenticated - USING (is_staff()) | yes | no |
| labels | labels_insert_hos | permissive insert to authenticated - WITH CHECK (is_head_of_sales()) | yes | no |
| labels | labels_insert_staff | permissive insert to authenticated - WITH CHECK (is_staff()) | yes | no |
| labels | labels_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| labels | labels_update_hos | permissive update to authenticated - USING (is_head_of_sales()) WITH CHECK (is_head_of_sales()) | yes | no |
| labels | labels_update_staff | permissive update to authenticated - USING (is_staff()) WITH CHECK (true) | yes | no |
| labels | labels_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| labels | labels_write_tl | permissive update to authenticated - USING (is_staff()) WITH CHECK (is_staff()) | yes | no |
| lead_cil | lead_cil_read | permissive select to authenticated - USING ((is_staff() OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid())))))) | yes | no |
| lead_cil | lead_cil_read_hos | permissive select to authenticated - USING (is_head_of_sales()) | yes | no |
| lead_cil | lead_cil_update | permissive update to authenticated - USING ((is_staff() OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid())))))) WITH CHECK (true) | yes | no |
| lead_cil | lead_cil_update_hos | permissive update to authenticated - USING (is_head_of_sales()) WITH CHECK (is_head_of_sales()) | yes | no |
| lead_cil | lead_cil_write | permissive insert to authenticated - WITH CHECK ((is_staff() OR (EXISTS ( SELECT 1 FROM leads l WHERE ((l.id = lead_cil.lead_id) AND (l.owner_id = auth.uid())))))) | yes | no |
| lead_cil | lead_cil_write_hos | permissive insert to authenticated - WITH CHECK (is_head_of_sales()) | yes | no |
| lead_events | lead_events_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| lead_labels | lead_labels_delete_boss | permissive delete to authenticated - USING (can_edit_lead_labels()) | yes | no |
| lead_labels | lead_labels_insert_boss | permissive insert to authenticated - WITH CHECK (can_edit_lead_labels()) | yes | no |
| lead_labels | lead_labels_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| lead_labels | lead_labels_update_boss | permissive update to authenticated - USING (can_edit_lead_labels()) WITH CHECK (can_edit_lead_labels()) | yes | no |
| lead_state | lead_state_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| lead_state | lead_state_update | permissive update to authenticated - USING ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) WITH CHECK ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) | yes | no |
| lead_status | status_read | permissive select to authenticated - USING (true) | yes | no |
| lead_status | status_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| leads | leads_delete | permissive delete to authenticated - USING (is_owner()) | yes | no |
| leads | leads_insert | permissive insert to authenticated - WITH CHECK ((is_owner() OR is_team_lead())) | yes | no |
| leads | leads_insert_hos | permissive insert to authenticated - WITH CHECK (is_head_of_sales()) | yes | no |
| leads | leads_insert_own_seller | permissive insert to authenticated - WITH CHECK (((owner_id = auth.uid()) AND (case_owner_id = auth.uid()) AND (auth.uid() IS NOT NULL))) | yes | no |
| leads | leads_insert_staff | permissive insert to authenticated - WITH CHECK (is_staff()) | yes | no |
| leads | leads_pool_read_hos | permissive select to authenticated - USING (((owner_id IS NULL) AND is_head_of_sales())) | yes | no |
| leads | leads_read | permissive select to authenticated - USING (can_view_lead(id)) | yes | no |
| leads | leads_read_own | permissive select to authenticated - USING ((owner_id = auth.uid())) | yes | no |
| leads | leads_select_unassigned_staff | permissive select to authenticated - USING (((owner_id IS NULL) AND is_staff())) | yes | no |
| leads | leads_update | permissive update to authenticated - USING ((is_owner() OR in_my_team(id) OR seller_can_work(id))) WITH CHECK ((is_owner() OR in_my_team(id) OR seller_can_work(id))) | yes | no |
| lists | lists_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| lists | lists_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| map_points | map_points_delete | permissive delete to authenticated - USING (((created_by = auth.uid()) OR is_owner())) | yes | no |
| map_points | map_points_read | permissive select to authenticated - USING (true) | yes | no |
| map_points | map_points_update | permissive update to authenticated - USING (((created_by = auth.uid()) OR is_owner())) WITH CHECK (true) | yes | no |
| map_points | map_points_write | permissive insert to authenticated - WITH CHECK (is_staff()) | yes | no |
| meetings | meetings_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| meetings | meetings_write | permissive all to authenticated - USING ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) WITH CHECK ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) | yes | no |
| notification_settings | notif_set_own | permissive all to authenticated - USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid())) | yes | no |
| notifications | notif_select_own | permissive select to authenticated - USING ((user_id = auth.uid())) | yes | no |
| notifications | notif_update_own | permissive update to authenticated - USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid())) | yes | no |
| office_points | office_points_read | permissive select to authenticated - USING (true) | yes | no |
| office_points | office_points_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| ops_faults | ops_faults_insert | permissive insert to authenticated - WITH CHECK (true) | yes | no |
| ops_faults | ops_faults_read | permissive select to public - USING (is_company_wide()) | yes | no |
| profile_phone_history | profile_phone_history_insert | permissive insert to authenticated - WITH CHECK ((is_owner() OR (profile_id = auth.uid()))) | yes | no |
| profile_phone_history | profile_phone_history_read | permissive select to authenticated - USING (((profile_id = auth.uid()) OR is_owner() OR (is_team_lead() AND (EXISTS ( SELECT 1 FROM profiles p WHERE ((p.id = profile_phone_history.profile_id) AND (p. | yes | no |
| profiles | profiles_delete_owner | permissive delete to authenticated - USING (is_owner()) | yes | no |
| profiles | profiles_read | permissive select to authenticated - USING (((id = auth.uid()) OR is_owner() OR (is_team_lead() AND (team_lead_id = auth.uid())))) | yes | no |
| profiles | profiles_read_hos | permissive select to authenticated - USING (is_head_of_sales()) | yes | no |
| profiles | profiles_update_self | permissive update to authenticated - USING (((id = auth.uid()) OR is_owner())) WITH CHECK (((id = auth.uid()) OR is_owner())) | yes | no |
| profiles | profiles_write_owner | permissive insert to authenticated - WITH CHECK (is_owner()) | yes | no |
| push_subscriptions | push_sub_own | permissive all to authenticated - USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid())) | yes | no |
| resale_interests | resale_interests_delete | permissive delete to authenticated - USING (((added_by = auth.uid()) OR is_staff())) | yes | no |
| resale_interests | resale_interests_insert | permissive insert to authenticated - WITH CHECK (((added_by = auth.uid()) AND ((lead_id IS NULL) OR can_view_lead(lead_id)))) | yes | no |
| resale_interests | resale_interests_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| resale_unit_owner | resale_unit_owner_insert | permissive insert to authenticated - WITH CHECK ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1 FROM resale_units u WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid())))))) | yes | no |
| resale_unit_owner | resale_unit_owner_read | permissive select to authenticated - USING ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1 FROM resale_units u WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid())))) OR (EX | yes | no |
| resale_unit_owner | resale_unit_owner_update | permissive update to authenticated - USING ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1 FROM resale_units u WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid())))))) WITH | yes | no |
| resale_units | resale_units_delete | permissive delete to authenticated - USING ((is_owner() OR (created_by = auth.uid()))) | yes | no |
| resale_units | resale_units_insert | permissive insert to authenticated - WITH CHECK ((is_staff() AND (created_by = auth.uid()))) | yes | no |
| resale_units | resale_units_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| resale_units | resale_units_update | permissive update to authenticated - USING (is_staff()) WITH CHECK (is_staff()) | yes | no |
| retention_policy | retention_company_all | permissive all to public - USING (is_company_wide()) WITH CHECK (is_company_wide()) | yes | no |
| roleplays | roleplays_delete | permissive delete to authenticated - USING (((author_id = auth.uid()) OR is_owner() OR same_team(author_id))) | yes | no |
| roleplays | roleplays_insert | permissive insert to authenticated - WITH CHECK ((author_id = auth.uid())) | yes | no |
| roleplays | roleplays_read | permissive select to authenticated - USING (((author_id = auth.uid()) OR (with_id = auth.uid()) OR is_owner() OR same_team(author_id))) | yes | no |
| roleplays | roleplays_update | permissive update to authenticated - USING ((author_id = auth.uid())) WITH CHECK ((author_id = auth.uid())) | yes | no |
| roles | roles_read | permissive select to authenticated - USING (true) | yes | no |
| roles | roles_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| routing | routing_read | permissive select to authenticated - USING (is_staff()) | yes | no |
| routing | routing_write | permissive all to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| sale_split_history | ssh_read | permissive select to authenticated - USING ((EXISTS ( SELECT 1 FROM sales s WHERE ((s.id = sale_split_history.sale_id) AND can_view_lead(s.lead_id))))) | yes | no |
| sale_split_history | ssh_write | permissive all to authenticated - USING (false) WITH CHECK (false) | yes | no |
| sales | sales_read | permissive select to authenticated - USING (can_view_lead(lead_id)) | yes | no |
| sales | sales_write | permissive all to authenticated - USING (false) WITH CHECK (false) | yes | no |
| saved_filters | saved_filters_delete | permissive delete to authenticated - USING ((user_id = auth.uid())) | yes | no |
| saved_filters | saved_filters_insert | permissive insert to authenticated - WITH CHECK ((user_id = auth.uid())) | yes | no |
| saved_filters | saved_filters_select | permissive select to authenticated - USING ((user_id = auth.uid())) | yes | no |
| saved_filters | saved_filters_update | permissive update to authenticated - USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid())) | yes | no |
| settings | settings_read | permissive select to authenticated - USING (true) | yes | no |
| settings | settings_write | permissive update to authenticated - USING (is_owner()) WITH CHECK (is_owner()) | yes | no |
| suite_status | suite_status_none | permissive all to authenticated - USING (false) WITH CHECK (false) | yes | no |
| suppression | suppression_delete | permissive delete to authenticated - USING (is_staff()) | yes | no |
| suppression | suppression_insert | permissive insert to authenticated - WITH CHECK (((created_by = auth.uid()) OR is_staff())) | yes | no |
| suppression | suppression_read | permissive select to authenticated - USING ((auth.uid() IS NOT NULL)) | yes | no |
| targets | targets_company_all | permissive all to public - USING (is_company_wide()) WITH CHECK (is_company_wide()) | yes | no |
