-- ============================================================================
-- 0273_the_figures_after_the_queue.sql
--
-- Moves the coverage figures to what the tree prints after everything merged into this build:
-- the five hook repoints and six alias drops, the freelancer probe that now asks the build
-- whether the thing it probes for exists, the twelve O-FREE requirements that came back with it,
-- and the stress split 0270 introduced.
--
--     requirements_covered / reqs_covered_by_case   302        (was 272)
--     cases_written                                2,464       (was 2,454; stress now has its own line)
--     cases_runnable                                 534        (was 492)
--     cases_linked                                 2,464       (was 2,453)
--     requirements_covered_and_run                    14        (was 13)
--     cases_in_verified_register                      15        (was 14)
--     requirements_live                              355        (unchanged)
--     cases_stress / cases_stress_runnable           7 / 1      (unchanged, set by 0270)
--
--   `node e2e/scripts/coverage.mjs` on this tree printed
--   "354 requirements · covered 302 · blocked 44 · not-testable 8" and
--   "2471 case rows · 2471 name a surviving requirement (535 runnable)".
--   Re-counted against the stress rule in 0270: 7 of the 2,471 rows are stress rows (6 generated
--   O-PERF-01.R1 plus the one in req/stress.spec.ts) and 1 of those can run, so the test-case
--   count is 2,464 with 534 runnable.
--
-- Why cases_linked is now 2,464 of 2,464
--   The row that named a retired id is gone from the tree, so every surviving test-case row names
--   a surviving requirement. The line reads 100% because it is 100%, not because it was rounded.
--
-- Why the requirement denominator is 355 while the generator says 354
--   Same one-row difference as 0269: requirements_live counts every live row, the generator counts
--   the ones it can test. Covered went from 272 to 302 on the map's own count.
--
-- What this file deliberately does NOT do
--   No line, no label, no card. The lines and labels live in the view 0268/0270 replaced; this
--   carries only the numbers they read at render time.
--
-- Dependencies: 0229 (the table), 0269 (the previous values), 0270 (the stress keys and line).
-- Reverse: re-apply 0269 for the values, then 0270 to re-establish the stress line.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 302,
       note  = 'of 354 in the map; covered by a case that can run - e2e/scripts/coverage.mjs on this tree. Covered is not executed',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2464,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 534,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2464,
       note  = 'every one of the 2,464 test-case rows names a surviving requirement; the row that named a retired id is gone from the tree',
       updated_at = now()
 where key = 'cases_linked';

update public.traceability_figures
   set value = 14,
       note  = '14 distinct requirements in e2e/verified-cases.json have a case that has been run; run, not passed - 2 of the 15 entries failed on the product',
       updated_at = now()
 where key = 'requirements_covered_and_run';

update public.traceability_figures
   set value = 15,
       note  = '15 entries in e2e/verified-cases.json: 13 passed, 2 failed on the product (A-UI-04.R1, A-UI-01.R1). Not the same measure as the executed card',
       updated_at = now()
 where key = 'cases_in_verified_register';

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
--   select key, value, note from public.traceability_figures
--    where key in ('requirements_covered','cases_written','cases_runnable','cases_linked',
--                  'cases_stress','cases_stress_runnable','requirements_covered_and_run',
--                  'cases_in_verified_register') order by key;
-- ============================================================================
