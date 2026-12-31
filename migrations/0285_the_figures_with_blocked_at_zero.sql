-- ============================================================================
-- 0285_the_figures_with_blocked_at_zero.sql
--
-- The figures after unskip-cases d56646d: the last seven closed on read-backs against the
-- exposures build 0026 carries, the campaign mode, the erase control and the purge with its
-- refusal asserted beside it, plus the two fixtures in 0284.
--
--     requirements_covered / reqs_covered_by_case   346        (was 339)
--     cases_written                                2,495       (was 2,488)
--     cases_runnable                                 623        (was 602)
--     cases_linked                                 2,495       (was 2,488)
--     requirements_covered_and_run                    14        (unchanged)
--     cases_in_verified_register                      15        (unchanged)
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged)
--     requirements blocked                             0        (was 7)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 346 · blocked 0 · not-testable 8" and
--   "2502 case rows · 2502 name a surviving requirement (624 runnable)".
--   Against the stress rule in 0270: 7 of the 2,502 rows are stress rows, 1 of those can run, so
--   the test-case count is 2,495 with 623 runnable.
--
-- BLOCKED ZERO IS NOT COVERAGE, and the page must not be read as though it were
--   1. Eight requirements are not testable by design and sit outside the covered/blocked split.
--      The map's own line reads "covered + blocked + not-testable + none = 354", and 346 + 0 + 8.
--   2. Every one of the 623 runnable rows is unrun. The register has not moved off 15 all night:
--      15 entries, 13 passed, 2 failed on the product, and the "executed" card is the 31 December
--      run of 18 cases against build 0004, not this build.
--   3. "Runnable" is not "would pass". The harness fix earlier tonight showed the two can be far
--      apart: 32 rows were counted runnable and would have been refused by construction.
--   So what this build says is: every requirement the generator can test now has a case that can
--   run against the controls this build carries, and nothing has been exercised. The register line
--   and the executed card are the ones that speak to whether the product works, and neither moved.
--
-- Dependencies: 0229 (the table), 0282 (the previous values), 0270 (the stress keys).
-- Reverse: re-apply 0282 for the values.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 346,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed: the register has not moved off 15',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2495,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 623,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count, not a claim that they would pass, and every one of them is unrun: the register is 15',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2495,
       note  = 'every one of the 2,495 test-case rows names a surviving requirement',
       updated_at = now()
 where key = 'cases_linked';

commit;
