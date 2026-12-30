-- ============================================================================
-- 0130_batches_read_head_of_sales.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: widens one policy so the head of sales can read batches at all.
-- Schema change: one select policy replaced on public.batches. No table, no column, no
-- data, and no other policy touched.
-- Design link: O-DIST-05.R1, O-OVER-03.R1, A-AUTH-06.R1 (the head of sales' rail carries
-- the batches screen).
-- ============================================================================
--
-- The live policy, read from pg_policies on 2026-12-30:
--
--   batches_read | SELECT | (seller_id = auth.uid())
--                          OR is_owner()
--                          OR (is_team_lead() AND EXISTS (select 1 from profiles p
--                               where p.id = batches.seller_id and p.team_lead_id = auth.uid()))
--
-- A head of sales matches none of the three: they are not the batch's seller, is_owner()
-- is false for that role, and is_team_lead() is false too. So the batches screen paints
-- its card and no rows, while the same role reads every seller in the KPI table, which
-- is exactly the symptom reported.
--
-- The fix is the smallest one that follows the role model already in the database:
-- is_company_wide() is the helper that answers "head of sales or owner", and it replaces
-- is_owner() in the same predicate. The seller clause and the team lead clause stay
-- exactly as they are, so nobody's visibility narrows.
--
-- batch_leads needs no change: its policy is `EXISTS (select 1 from batches b where
-- b.id = batch_leads.batch_id)`, and that subquery is itself filtered by the batches
-- policy, so it widens with this one.
-- ============================================================================

begin;

drop policy if exists batches_read on public.batches;
create policy batches_read on public.batches for select to authenticated
  using (
    seller_id = auth.uid()
    or public.is_company_wide()
    or (public.is_team_lead() and exists (
          select 1 from public.profiles p
           where p.id = batches.seller_id
             and p.team_lead_id = auth.uid()))
  );

commit;

-- reverse
-- begin;
--   drop policy if exists batches_read on public.batches;
--   create policy batches_read on public.batches for select to authenticated
--     using (
--       seller_id = auth.uid()
--       or public.is_owner()
--       or (public.is_team_lead() and exists (
--             select 1 from public.profiles p
--              where p.id = batches.seller_id
--                and p.team_lead_id = auth.uid()))
--     );
-- commit;
