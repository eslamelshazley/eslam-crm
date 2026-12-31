-- ============================================================================
-- 0269_the_figures_follow_the_three_new_requirements.sql
-- Status: new, not applied. Written by the runner as 0268; renumbered here because 0268 is
--   already applied to live (the relabel file of that number).
--
-- What it does: moves the coverage figures to the numbers the tree prints once the three
-- requirements this branch adds are in it - A-AUTH-08.R6, S-LEAD-11.R3 and A-SHELL-05.R2, each
-- one a case that was already asserting something no requirement stated.
--
--     requirements_covered / reqs_covered_by_case   272        (was 256)
--     requirements_live                             355        (was 352)
--     cases_written                                2,454       (was 2,438)
--     cases_runnable                                 492        (was 459)
--     cases_linked                                 2,453       (was 2,432)
--
--   `node e2e/scripts/coverage.mjs` on the merged tree printed
--   "354 requirements · covered 272 · blocked 64 · not-testable 18 · none 0 · no-hook 0" and
--   "2454 case rows · 2453 name a surviving requirement (492 runnable) · 1 names a retired id".
--
-- Why cases_linked is 2,453 and not 2,454
--   One case row names a retired requirement id. It is counted in the 2,454 rows the suite
--   collects and it is not counted as naming a surviving requirement, so the link line reads
--   2,453 of 2,454. Setting it to 2,454 would make the page agree with a sentence instead of with
--   the tree.
--
-- Why the requirement denominator is 355 while the generator says 354
--   The generator counts the requirements it can test; requirements_live counts every live row,
--   including the one it excludes. The same one-row difference is explained in 0263's header. The
--   page shows 272 / 355 and both numbers come from rows, not from a typed total.
--
-- What this file deliberately does NOT do
--   It does not relabel anything or add a line. The applied 0268 replaced
--   traceability_links_public with eleven lines whose two case lines read traceability_figures at
--   render time, so the labels live in the view and the numbers live here. A label written into
--   traceability_links would be read by nothing.
--
-- Dependencies: 0229 (the table), 0266 and 0268 (the values and the lines this replaces).
-- Reverse: re-apply 0266_the_page_after_the_last_writer.sql for the values.
-- ============================================================================

begin;

-- The relabelling and the new line are NOT repeated here. The applied 0268 replaced
-- traceability_links_public with eleven lines whose two case lines read traceability_figures at
-- render time, so a label written into traceability_links would not be read by anything. What
-- this file carries is the numbers those lines read.

-- the figures block keeps its own copy of the same two numbers
update public.traceability_figures
   set value = 272,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2454,
       note  = 'case rows the suite collects - e2e/scripts/coverage.mjs on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 492,
       note  = 'case rows collected and runnable against this build. Not a requirement count',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2453,
       note  = '2,453 of 2,454 case rows name a surviving requirement; the one that does not names a retired id',
       updated_at = now()
 where key = 'cases_linked';


-- the live set grew by the three requirements this patch adds, so the denominator follows the set
update public.traceability_figures
   set value = 355,
       note  = 'live requirements; superseded not counted - three added 2026-12-31 (A-AUTH-08.R6, S-LEAD-11.R3, A-SHELL-05.R2), each one a case that already asserted it',
       updated_at = now()
 where key = 'requirements_live';

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links order by sort_order;
--   select key, value, note from public.traceability_figures
--    where key in ('cases_written','cases_runnable','cases_linked') order by key;
-- ============================================================================
