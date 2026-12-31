-- ============================================================================
-- 0232_the_page_shows_the_numbers_as_they_stand_now.sql
-- Status: new, not applied
--
-- What it does
--   Corrects three rows that 0226 (now 0231) set at 11:20 on 31 December 2026 and that the
--   morning's work has moved since: the LLD layer's linked count, the LLD ids with an HLD
--   parent, and the backward line from LLD to HLD. Everything else on the page stands as
--   0226 wrote it, and is not touched here.
--
-- Why the numbers moved
--   1. Four rows closed when 0227 and 0228 went live: LLD-563, LLD-564, LLD-761 and LLD-095,
--      each verified by line at main 02581a7 rather than by the commit message.
--   2. Seven rows stopped counting at the same read: their only pointer is a migration that
--      exists in the lld-db-open bundle at 72f22d8 and not on main (LLD-289, 398, 428, 850,
--      856, 1042, 1268). A pointer into a file the tree does not hold is not a link, and the
--      earlier figure had counted them. Net movement: 1,943 to 1,940.
--   3. LLD-2187 gained HLD-182 when it closed, so both HLD denominators are 1,629, not 1,628,
--      and the backward line reads 1,600 of 1,629.
--
-- What this file does not claim
--   It does not restate the requirement or test figures: nothing in the deploy changed a
--   requirement, a case, or the 31 December run. It does not touch the code layer either:
--   1,263 pointers and 1,246 reaching a complete row stand as 0226 wrote them.
--
-- Design references
--   A-SHELL-07.R1 (the page carries the numbers as they stand), 0198 (the tables), 0225 (the
--   eight-line view), 0231 (the numbers these three replace).
--
-- Behaviour changes to check before deploy
--   1. Three rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts on the primary key, so applying it twice sets the same numbers.
-- ============================================================================

update public.traceability_layers
   set linked = 1940,
       note   = '1,940 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_figures
   set value = 1629,
       note  = '1,629 of 1,969 LLD ids have an HLD parent',
       updated_at = now()
 where key = 'lld_with_hld';

update public.traceability_links
   set covered = 1600,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,600 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select key, value, note from public.traceability_figures_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
