-- ============================================================================
-- 0135_three_live_read_policies.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the three read policies that exist on the live database and in no
-- file in this repository, written with the predicates the owner set rather than the
-- ones live carries.
--   1. kf_read on knowledge_files: is_company_wide(). Live has USING (true), which on a
--      table holding file bytes (data_b64) is a document leak waiting for the first real
--      upload. Company-wide is the narrowest predicate that keeps the screen working for
--      the people who administer it.
--   2. kp_read on knowledge_pages: is_staff(). Live has USING (true). is_staff() is the
--      three managers since 0090 narrowed it, so this is managers-only, not staff-and-
--      sellers.
--   3. map_points_read on map_points: auth.uid() is not null. Live has USING (true),
--      which also lets anon read the pins. Map pins are for the people selling, so this
--      is the live wide read written deliberately, minus anon.
-- Why these three were not in 0134: 0134 carries live's policies only for tables no
-- migration writes a policy on. These three tables do have write policies in the repo,
-- so their read policies were left for a decision, and this is it.
-- No policy that 0090, 0091 or 0128 supersedes is touched here.
-- ============================================================================

begin;

drop policy if exists kf_read on public.knowledge_files;
create policy kf_read on public.knowledge_files for select to authenticated
  using (public.is_company_wide());

drop policy if exists kp_read on public.knowledge_pages;
create policy kp_read on public.knowledge_pages for select to authenticated
  using (public.is_staff());

drop policy if exists map_points_read on public.map_points;
create policy map_points_read on public.map_points for select to authenticated
  using (auth.uid() is not null);

commit;
