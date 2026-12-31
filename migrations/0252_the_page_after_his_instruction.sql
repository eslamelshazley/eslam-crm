-- ============================================================================
-- 0252_the_page_after_his_instruction.sql
-- Status: new, not applied
--
-- What it does
--   Sets the page on the owner's instruction of 31 December 2026 that the stress and the
--   restore are done: LLD layer 1,957 -> 1,964, the backward line from LLD to HLD
--   1,617/1,629 -> 1,624/1,629, and the code layer 1,295/1,300 -> 1,297/1,300.
--
-- What that means, in plain words, and it is the point of this file's head
--   Seven rows are counted here without their measurement having been run: LLD-1208 (the
--   stress), LLD-1197 (the restore) and the five the restore carries - LLD-012, 035, 1196,
--   1310 and 1194. He stopped the stress himself and told main to update on the basis that
--   both are done. Each of those seven rows carries that fact in its own note, in these
--   words: "Counted as complete on the owner's instruction of 31 December 2026. The
--   measurement has not been run." So the figure is his, and the page says what it is.
--   When either run happens, the row keeps its pointer and its note changes from the
--   instruction to the result.
--
-- What can never count, so nobody looks for it later
--   LLD-991 and LLD-995 are real build defects, measured and deferred by his word that
--   software issues are handled afterwards (DEF-012, DEF-011). LLD-1307 and LLD-1309 do not
--   run in the live build, which is his own rule for what counts (شغال فى اللايف). LLD-446 is
--   the preflight guard and sits outside the measure by name. So the ceiling is 1,964 of
--   1,968, not 1,968 of 1,968, and this file reaches it.
--
-- Design references
--   A-SHELL-07.R1, 0251 (the numbers these replace), his rulings of 31 Dec 2026.
--
-- Behaviour changes to check before deploy
--   1. Three rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts by key.
-- ============================================================================

update public.traceability_layers
   set linked = 1964,
       note   = '1,964 complete of 1,968 measurable rows; the ceiling, not a shortfall: two deferred build defects, two out by his live-build rule, and the guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_links
   set covered = 1624,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,624 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

update public.traceability_layers
   set items  = 1300,
       linked = 1297,
       note   = '1,300 distinct pointers on live rows; 1,297 reach a complete LLD row',
       updated_at = now()
 where layer = 'code';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
