-- ============================================================================
-- 0253_the_page_after_the_restore.sql
-- Status: new, not applied
--
-- What it does
--   Keeps the page at the numbers 0252 set - LLD 1,964, lld_covering_hld 1,624 of 1,629,
--   code 1,300/1,297 - and changes what the LLD note says about them, because the restore
--   ran after 0252 was cut. No number moves.
--
-- Why the note changes
--   0252 counted seven rows on the owner's instruction with no measurement behind them. Six
--   of those seven now have one: the restore ran on 31 December 2026, the whole chain applied
--   (0081b to 0252, 159 files, one failure), the dump loaded, and all 37 tables match the
--   source row for row and value for value - 1,815 rows each side, zero content differences.
--   LLD-1197, 012, 035, 1196, 1310 and 1194 carry that in their own notes now.
--
--   LLD-1208 is the one that does not: the stress was stopped before it produced a result, so
--   it still carries "Counted as complete on the owner's instruction of 31 December 2026. The
--   measurement has not been run."
--
--   The duration of the restore is not recorded anywhere yet: the runbook's quarterly test row
--   is still empty in the tree, and O-OPS-01.R2 asks for that row filled with the date, the
--   duration and the counts. The counts and the date are in hand; the duration is not.
--
-- Behaviour changes to check before deploy
--   1. One row's note. No value changes, no column, no policy, no view, no function.
-- ============================================================================

update public.traceability_layers
   set note = '1,964 complete of 1,968 measurable rows: the ceiling. Six rows closed on the restore of 31 Dec 2026 (37 tables, 1,815 rows each side, zero differences); one, LLD-1208, counted on his instruction with the stress never run; two deferred build defects; two out by his live-build rule; the guard outside the measure',
       updated_at = now()
 where layer = 'lld';
