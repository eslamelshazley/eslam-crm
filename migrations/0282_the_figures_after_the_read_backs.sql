-- ============================================================================
-- 0282_the_figures_after_the_read_backs.sql
--
-- The figures after unskip-cases 43ad117: fifteen rows whose read-back is now a value the product
-- already holds, two new oracle keys, contact_requests on the hook layer's allowlist, and a probe
-- that recognises a testid passed through tableHtml's third argument.
--
--     requirements_covered / reqs_covered_by_case   339        (was 324)
--     cases_written                                2,488       (was 2,480)
--     cases_runnable                                 602        (was 564)
--     cases_linked                                 2,488       (was 2,480)
--     requirements_covered_and_run                    14        (unchanged)
--     cases_in_verified_register                      15        (unchanged)
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 339 · blocked 7 · not-testable 8" and
--   "2495 case rows · 2495 name a surviving requirement (603 runnable)".
--   Against the stress rule in 0270: 7 of the 2,495 rows are stress rows, 1 of those can run, so
--   the test-case count is 2,488 with 602 runnable.
--
-- What the fifteen that closed actually closed on
--   Six of them closed on a hook read-back and a generated case, not on a case that drives the
--   screen a person would use. The row is honestly covered by a machine-checkable assertion and it
--   is not the same evidence as a hand-written case that walks the flow. That is recorded here
--   because it belongs on the record rather than only in a message: "covered" on this page means a
--   case that can run asserts the thing, and for those six the assertion reads a value through the
--   hook layer rather than through the screen.
--
-- What is left, 7
--   4 whose read-back is still prose rather than a value a test can assert on, and 3 whose control
--   is not in the product (O-OPS-04.R3 among them, the erase-a-customer control, deliberately
--   unbuilt).
--
-- Dependencies: 0229 (the table), 0280 (the previous values), 0270 (the stress keys).
-- Reverse: re-apply 0280 for the values.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 339,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed, and six of the fifteen that closed last closed on a hook read-back rather than a case that drives the screen',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2488,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 602,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count, and not a claim that they would pass',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2488,
       note  = 'every one of the 2,488 test-case rows names a surviving requirement',
       updated_at = now()
 where key = 'cases_linked';

commit;
