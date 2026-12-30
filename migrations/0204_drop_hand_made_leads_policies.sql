-- ============================================================================
-- 0204_drop_hand_made_leads_policies.sql
--
-- Status: applied to the live project on 2026-12-31.
--
-- What it does: drops the four policies on public.leads that were made by hand on the live
-- project and that no file in this repository writes: leads_delete, leads_update,
-- leads_insert_hos and leads_pool_read_hos. 0134 records live's policies and deliberately
-- leaves these four out as superseded, so a rebuilt database never has them; nothing in the
-- chain dropped them, so a live database kept them and its lead permissions stayed looser
-- than the rebuilt database's. 0196 puts the design's single insert predicate in place.
-- After this file, leads carries the five policies the rebuilt database carries:
-- leads_insert, leads_read, leads_read_own, leads_select_unassigned_staff, leads_update_staff.
--
-- Owner's decision, 2026-12-31: narrow live to the tested predicates.
--
-- The definitions dropped here are kept below so they can be restored exactly. They are the
-- live catalogue's text on 2026-12-31, and they are also in the dump taken that morning
-- (public schema, 48 tables, full data).
--
-- Reverse block:
--   create policy leads_delete on public.leads as permissive for delete to authenticated
--     using (is_owner());
--   create policy leads_update on public.leads as permissive for update to authenticated
--     using ((is_owner() OR in_my_team(id) OR seller_can_work(id)))
--     with check ((is_owner() OR in_my_team(id) OR seller_can_work(id)));
--   create policy leads_insert_hos on public.leads as permissive for insert to authenticated
--     with check (is_head_of_sales());
--   create policy leads_pool_read_hos on public.leads as permissive for select to authenticated
--     using (((owner_id IS NULL) AND is_head_of_sales()));
-- ============================================================================

begin;

drop policy if exists leads_delete       on public.leads;
drop policy if exists leads_update       on public.leads;
drop policy if exists leads_insert_hos   on public.leads;
drop policy if exists leads_pool_read_hos on public.leads;

commit;
