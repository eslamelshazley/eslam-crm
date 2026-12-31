-- ============================================================================
-- 0242_the_page_after_the_test_pointers.sql
-- Status: new, not applied
--
-- What it does
--   Sets the two page rows again: LLD layer 1,951 -> 1,954, and the backward line
--   from LLD to HLD 1,611/1,629 -> 1,614/1,629. lld_with_hld stays 1,629.
--
-- Why they moved
--   Three rows whose subject is a case now carry the case that verifies them, which is
--   the right pointer for that kind of row: LLD-1007 (e2e/req/gen/s-pipe.spec.ts:387,
--   S-PIPE-03.R3 happy - close_batch with test_fail_next, then batches.status still
--   open), LLD-1333 (the same case's read-back at :409, batch_leads unchanged) and
--   LLD-991 (e2e/req/p1-lead-panel.spec.ts:59, A-UI-01.R1-a, every visible field of a
--   follow-up panel inside exactly one titled box). All three cases are runnable.
--
-- Design references
--   A-SHELL-07.R1, 0241 (the numbers these replace).
--
-- Behaviour changes to check before deploy
--   1. Two rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts by key.
-- ============================================================================

update public.traceability_layers
   set linked = 1954,
       note   = '1,954 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_links
   set covered = 1614,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,614 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

update public.traceability_layers
   set linked = 1293,
       items  = 1297,
       note   = '1,297 distinct pointers on live rows; 1,293 reach a complete LLD row. Recomputed from the rows at a726e7b',
       updated_at = now()
 where layer = 'code';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
