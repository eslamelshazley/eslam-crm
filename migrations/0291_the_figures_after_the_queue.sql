-- ============================================================================
-- 0291_the_figures_after_the_queue.sql
--
-- The figures after the whole merge queue: harness ceea60b, the 13 build attributes, the hooks
-- and alias repoints, G2 S-*, G1 A-* and O-*, and the oracle keys in 0290.
--
--     requirements_covered / reqs_covered_by_case   345        (was 346)
--     cases_written                                2,498       (was 2,495)
--     cases_runnable                                 744        (was 623)
--     cases_linked                                 2,498       (was 2,495)
--     requirements blocked                             0        (unchanged)
--     requirements not testable                        3        (was 8; 6 of them are now out-of-scope: stress and the restore drill, by his decision)
--     requirements out of scope                        6
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 345 · blocked 0 · not-testable 3 · out-of-scope 6" and
--   "2505 case rows · 2505 name a surviving requirement (751 runnable)".
--   Against the stress rule in 0270: 7 of the 2,505 rows are stress rows, 1 of those can run, so
--   the test-case count is 2,498 with 744 runnable.
--
-- Coverage fell by one (346 to 345) while the runnable count rose by 121. That is the strict
-- generator gate in the G1 S-* patch: a row counts as covered only when it carries a
-- machine-checkable read-back, so a row with facts and no proof stays open. The map now says what
-- runs rather than what is written.
--
-- Dependencies: 0229 (the table), 0285 (the previous values), 0270 (the stress keys).
-- Reverse: re-apply 0285 for the values.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 345,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed: the register has not moved off 15',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2498,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 744,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count, not a claim that they would pass, and every one of them is unrun',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2498,
       note  = 'every one of the 2,498 test-case rows names a surviving requirement',
       updated_at = now()
 where key = 'cases_linked';

commit;
