-- ============================================================================
-- 0241_the_seven_count_and_the_page_says_so.sql
-- Status: new, not applied
--
-- What it does
--   Sets the two page rows again after the seven renumbered migrations (0233-0239)
--   went live and their rows started counting: the LLD layer 1,944 -> 1,951, and the
--   backward line from LLD to HLD 1,604/1,629 -> 1,611/1,629. lld_with_hld stays 1,629.
--
-- Why the seven had not counted
--   They were applied at 11:57 but their LLD rows still pointed at the filenames the
--   bundle used (0228 to 0234). A pointer into a file the tree no longer holds is not a
--   link, so the rows stayed out until each was re-pointed at its renumbered file - the
--   line moved by the four lines the renumber note added at the head. Re-pointed and
--   read at a726e7b: LLD-1268 (0233:58), LLD-856 (0234:32), LLD-428 (0235:102),
--   LLD-1042 (0236:94), LLD-850 (0237:40), LLD-398 (0238:28), LLD-289 (0239:26).
--
-- Design references
--   A-SHELL-07.R1, 0240 (the numbers these replace), 0233-0239.
--
-- Behaviour changes to check before deploy
--   1. Two rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts by key.
-- ============================================================================

update public.traceability_layers
   set linked = 1951,
       note   = '1,951 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_links
   set covered = 1611,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,611 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
