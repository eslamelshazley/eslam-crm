-- ============================================================================
-- 0262_covered_and_executed_from_the_regenerated_map.sql
-- Status: new, not applied
--
-- What it does
--   Splits the single test line into the two claims it was carrying, with the covered figure
--   read from a map regenerated at main 06ab9b4 by the tree's own generator
--   (e2e/scripts/coverage.mjs), not from anyone's pass:
--     reqs_covered_by_case  112 of 352
--     reqs_executed          11 of 352
--     cases_linked        2,246 links across 2,251 case rows
--     cases_executed         12 of 2,251
--   requirements_covered is kept and set to 112 for the rows that still read it.
--
-- Where each number comes from
--   covered 112: node e2e/scripts/coverage.mjs on the tree at 06ab9b4 printed
--   "351 requirements · covered 112 · blocked 234 · not-testable 5 · none 0" and
--   "2251 case rows · 2246 name a surviving requirement (246 runnable)". The stored
--   e2e/test_map.json on main was still the 30 December one (covered 106), so this figure
--   comes from the generator's own output rather than from the stored file.
--   executed 11 / 12: e2e/verified-cases.json - 12 entries over 11 distinct requirements,
--   10 passed and 2 failed on the product (A-UI-04.R1, A-UI-01.R1). Executed means it ran,
--   not that it passed; the failures stay inside the figure.
--   links 2,246 of 2,251 rows: every case row names a requirement except the 5 harness cases.
--
-- Behaviour changes to check before deploy
--   1. Five rows in traceability_figures. No column, no policy, no view, no function.
-- ============================================================================

insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('reqs_covered_by_case', 'Requirements covered', 112,
   'at least one case is linked to the requirement and can run - not that it has been run. 112 of 352, from e2e/scripts/coverage.mjs at main 06ab9b4', 3),
  ('reqs_executed',        'Requirements executed', 11,
   'at least one of its cases has actually been run: 10 passed and 2 failed on the product (A-UI-04.R1, A-UI-01.R1), from e2e/verified-cases.json', 4),
  ('cases_linked',         'Cases linked', 2246,
   '2,246 links across 2,251 case rows; the 5 that link to nothing are harness cases. This is the link count, not the row count', 5),
  ('cases_executed',       'Cases executed', 12,
   '12 case entries in e2e/verified-cases.json: 10 passed, 2 failed on the product', 6),
  ('requirements_covered', 'Requirements with a test', 112,
   'kept for the rows that still read this key; it is the covered figure, not an execution count', 3)
on conflict (key) do update
  set label = excluded.label, value = excluded.value, note = excluded.note,
      sort_order = excluded.sort_order, updated_at = now();
