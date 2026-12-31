-- ============================================================================
-- 0265_the_page_after_the_hld_patch.sql
-- Status: new, not applied
--
-- What it does
--   Puts the whole page on one footing after the HLD patch: the HLD block, the LLD block and
--   the four coverage lines, in one file.
--
-- The HLD block
--   hld layer            606 items, 606 linked
--   hld_covering_reqs    606 of 606
--   hld_with_a_lld       606 of 606
--   lld layer            1,971 items, 1,942 linked
--   lld_covering_hld     1,910 of 1,971
--   code layer           1,300 items, 1,297 linked (unchanged by this patch)
--
--   The note on the LLD line carries the parentless fact rather than leaving it in a map:
--   61 LLD rows still have no HLD parent, down from 341, and the reason is that the
--   requirement set names no code for seven tables - so a row for any of them would serve an
--   invented requirement, which is the one thing his rule does not allow. That is the rule
--   satisfied honestly, and it belongs where a reader of the figure can see it.
--
-- The coverage lines
--   requirements covered 220 of 351 in the map (352 live), from the regenerated map on main
--   (generated 2026-12-31T11:28:35Z): covered 220, partial 131, not-testable 8, none 0,
--   cases_total 2,388, cases_mapped 2,383, cases_runnable 410.
--   requirements executed 13, cases executed 14 (12 passed, 2 failed on the product), from
--   e2e/verified-cases.json. Executed means it ran, not that it passed.
--   cases linked 2,383 across 2,388 case rows - the link count, not the row count.
--   The 18 on the run card stays its own figure: it is the 30 December run, not this register.
--
-- Behaviour changes to check before deploy
--   1. Rows in traceability_layers, traceability_figures and traceability_links. No column,
--      no policy, no view, no function.
--
-- One row removed before applying, and why
--   As written, this file also set cases_executed = 14. That key is the "executed" card on the
--   page, and 0262 had already been corrected for exactly this: reusing it for the register's
--   entry count made a number go down for a reason that was not true, and the card was restored
--   to 18 - the 30 December run's own record. The register's 14 lives in its own key
--   (cases_in_verified_register, added by 0263) and on the page's own line, so nothing is lost
--   by dropping this row. The card stays 18.
-- ============================================================================

insert into public.traceability_layers (layer, label, items, linked, note, sort_order) values
  ('hld', 'HLD ids', 606, 606,
   'every HLD id is implemented by an LLD id; HLD covering reqs 606 / 606', 2),
  ('lld', 'LLD ids', 1971, 1942,
   '1,942 complete of 1,971 rows. 61 still have no HLD parent, down from 341: the requirement set names no code for seven tables, so a row for one of them would serve an invented requirement', 3)
on conflict (layer) do update
  set label = excluded.label, items = excluded.items, linked = excluded.linked,
      note = excluded.note, sort_order = excluded.sort_order, updated_at = now();

insert into public.traceability_links (key, label, covered, total, note, sort_order) values
  ('hld_covering_reqs', 'HLD covering reqs', 606, 606,
   'every HLD id names a live requirement it serves', 2),
  ('lld_covering_hld',  'LLD covering HLD', 1910, 1971,
   'of 1,971 LLD ids, 1,910 have an HLD parent and carry a counting link; the 61 without one cannot have one honestly', 4)
on conflict (key) do update
  set label = excluded.label, covered = excluded.covered, total = excluded.total,
      note = excluded.note, sort_order = excluded.sort_order, updated_at = now();

insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('reqs_covered_by_case', 'Requirements covered', 220,
   'at least one case is linked to the requirement and can run - not that it has been run. 220 of 351 in the map, 352 live', 3),
  ('reqs_executed',        'Requirements executed', 13,
   'at least one of its cases has actually been run: 12 passed and 2 failed on the product, from e2e/verified-cases.json (14 cases over 13 requirements)', 4),
  ('cases_linked',         'Cases linked', 2383,
   '2,383 links across 2,388 case rows; the rest are harness cases. This is the link count, not the row count', 5),
  ('requirements_covered', 'Requirements with a test', 220,
   'kept for the rows that still read this key; it is the covered figure, not an execution count', 3)
on conflict (key) do update
  set label = excluded.label, value = excluded.value, note = excluded.note,
      sort_order = excluded.sort_order, updated_at = now();
