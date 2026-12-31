-- ============================================================================
-- 0280_the_figures_after_the_oracle.sql
--
-- The figures after unskip-cases 1afa126: six oracle keys (0278), the team-scope seed (0279),
-- and a harness that signs each row in as the account that reads it instead of as the owner.
--
--     requirements_covered / reqs_covered_by_case   324        (was 318)
--     cases_written                                2,480       (unchanged)
--     cases_runnable                                 564        (was 552)
--     cases_linked                                 2,480       (unchanged)
--     requirements_covered_and_run                    14        (unchanged)
--     cases_in_verified_register                      15        (unchanged)
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 324 · blocked 22 · not-testable 8" and
--   "2487 case rows · 2487 name a surviving requirement (565 runnable)".
--   Against the stress rule in 0270: 7 of the 2,487 rows are stress rows, 1 of those can run, so
--   the test-case count is 2,480 with 564 runnable.
--
--   The blocked set fell from 28 to 22: the six rows that named a query the hook layer did not
--   expose now have their keys. What is left is 18 whose read-back is prose rather than a value a
--   test can assert on, and 4 whose control is not in the product.
--
-- What this does not claim
--   "Runnable" is not "would pass". The harness fix in this bundle is exactly the case: 32 rows
--   were counted runnable and would have been refused by the oracle before any of tonight's work,
--   because the oracle answers one account by name while the generated rows signed in as the
--   owner. That is fixed in the harness, not by widening the guard, so a real owner still cannot
--   call the test seeds against live. Nothing has been run: the register is unchanged at 15.
--
-- Dependencies: 0229 (the table), 0277 (the previous values), 0270 (the stress keys).
-- Reverse: re-apply 0277 for the values.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 324,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 564,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count, and not a claim that they would pass',
       updated_at = now()
 where key = 'cases_runnable';

commit;
