-- ============================================================================
-- 0240_the_two_figures_that_were_two_short.sql
-- Status: new, not applied
--
-- What it does
--   Sets the two page rows that 0232 left short: the LLD layer's linked count
--   1,940 -> 1,944, and the backward line from LLD to HLD 1,600/1,629 -> 1,604/1,629.
--   lld_with_hld stays 1,629. Nothing else on the page changes.
--
-- Why they moved
--   LLD-112 and LLD-947 closed when 0225 and 0226 went live in build 20261231-0007:
--   0225:59 seeds name_en for the eight result labels, and 0226:109 writes the
--   meeting_soon notice (with reminder_due at 0226:164), the last two of the HLD's nine
--   notification codes to get a writer. Both verified by line at main 9b7c6f3, not from
--   the deploy log. A third row closed in the same read: LLD-1127, whose behaviour is the
--   resale_interests insert at app.js:6390 - the row had named a linkInterest the tree
--   never carried. And LLD-1223 closed with nothing written: the team filter is app.js:4714
--   with teamIds set at 4567-4570, and the all-filtered-rows half is fetchAllDataRows at 4744.
--
-- Design references
--   A-SHELL-07.R1, 0232 (the numbers these two replace), 0225, 0226.
--
-- Behaviour changes to check before deploy
--   1. Two rows' values and notes. No column, no policy, no view, no function.
--   2. Upserts by key, so applying it twice sets the same numbers.
-- ============================================================================

update public.traceability_layers
   set linked = 1944,
       note   = '1,944 complete of 1,968 measurable rows; 1,969 live, one guard outside the measure',
       updated_at = now()
 where layer = 'lld';

update public.traceability_links
   set covered = 1604,
       total   = 1629,
       note    = 'of the 1,629 LLD ids that have an HLD parent, 1,604 carry a counting link',
       updated_at = now()
 where key = 'lld_covering_hld';

-- ============================================================================
-- After applying:
--   select layer, items, linked, note from public.traceability_layers_public order by sort_order;
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
-- ============================================================================
