-- ============================================================================
-- 0277_the_figures_after_the_last_bundle.sql
--
-- The figures after unskip-cases 1dac37b: sixteen more rows written against the handles build
-- 0021 carries, the delete fixture (0276), three repoints, and the two dead aliases dropped.
--
--     requirements_covered / reqs_covered_by_case   318        (was 302)
--     cases_written                                2,480       (was 2,464)
--     cases_runnable                                 552        (was 534)
--     cases_linked                                 2,480       (was 2,464)
--     requirements_covered_and_run                    14        (unchanged)
--     cases_in_verified_register                      15        (unchanged)
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 318 · blocked 28 · not-testable 8" and
--   "2487 case rows · 2487 name a surviving requirement (553 runnable)".
--   Against the stress rule in 0270: 7 of the 2,487 rows are stress rows and 1 of those can run,
--   so the test-case count is 2,480 with 552 runnable.
--
-- Dependencies: 0229 (the table), 0273 (the previous values), 0270 (the stress keys).
-- Reverse: re-apply 0273 for the values.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 318,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2480,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 552,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2480,
       note  = 'every one of the 2,480 test-case rows names a surviving requirement',
       updated_at = now()
 where key = 'cases_linked';

commit;
