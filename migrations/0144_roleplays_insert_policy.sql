-- ============================================================================
-- 0144_roleplays_insert_policy.sql
-- Status: applied on live, 2026-12-31.
-- What it does: adds the insert policy `roleplays` never had.
--   LLD-350  `roleplays` insert: `author_id = auth.uid()` and `can_view_lead(lead_id)`
--             (S-LEAD-18.R1, S-LEAD-18.R3, S-LEAD-18.R4)
-- Live today the table has `roleplays_read` (0091:114) and `roleplays_delete`
-- (0091:110) and no insert policy at all, so every authenticated insert is denied:
-- the roleplay the seller records from the lead panel is refused by the database,
-- not by the screen.
-- The delete policy stays exactly as live has it. Only the missing insert is added.
-- `can_view_lead(uuid)` is live (0081b:78), and this file assumes it, the same way
-- 0136 does in leads_read.
-- ============================================================================

begin;

drop policy if exists roleplays_insert on public.roleplays;
create policy roleplays_insert on public.roleplays for insert to authenticated
  with check (author_id = auth.uid() and public.can_view_lead(lead_id));

commit;

-- reverse
-- begin;
--   drop policy if exists roleplays_insert on public.roleplays;
-- commit;
