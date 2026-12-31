-- ============================================================================
-- 0266_the_page_after_the_last_writer.sql
-- Status: new, not applied
--
-- What it does
--   Moves the four coverage lines to the numbers the tree prints after the last case patch
--   (the spare writer's 33 hook repoints and 21 hand-written cases), and leaves everything else
--   where 0265 put it. No card changes.
--
--     requirements_covered     255  of 351 in the map (352 live)   was 220
--     cases_written            2,437                                was 2,388
--     cases_linked             2,431                                was 2,383
--     cases_runnable           458                                  was 410
--     test_covering_reqs       458 / 2,437                          was 410 / 2,388
--   Unchanged on purpose: cases_executed stays 18 (the 30 December run's own record on the
--   "executed" card), the verified register stays 14 cases over 13 requirements, and the HLD and
--   LLD blocks stay 606 / 1,971 exactly as 0265 set them.
--
-- Where each number comes from
--   `node e2e/scripts/coverage.mjs` on main after cb0adce3 printed
--   "351 requirements · covered 255 · blocked 88 · not-testable 8 · none 0 · no-hook 0" and
--   "2437 case rows · 2431 name a surviving requirement (458 runnable)".
--
-- What the move is, and is not
--   Every case in this tranche is written and wired, none executed. The repoints mean hook rows
--   now point at controls that exist, so blocked falls and covered rises - a linking move, not a
--   passing one. Nothing in this file says anything was proven: covered means a case can run, and
--   the only executed figures on the page are the 30 December run (18) and the register (14).
--
-- On the HLD count, because it was challenged before this file was cut
--   606 stays. e2e/hld.json holds 524 rules and is stale: it was written at build 20261230-0703,
--   it carries no text for HLD-525 to HLD-527 or for the 79 rows added on 31 December 2026, and
--   nothing in the tree reads it - its own header said it was the file the page keyed on, which
--   stopped being true when the register moved to e2e/traceability.json (606 rows). The page reads
--   the database, and the database's 606 comes from that register, not from hld.json.
--
-- Behaviour changes to check before deploy
--   1. Five rows in traceability_figures and one row in traceability_links. No column, no policy,
--      no view, no function, no card.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 255,
       note  = 'of 351 in the map, 352 live; covered by a case that can run - e2e/scripts/coverage.mjs on main after cb0adce3. Covered is not executed',
       updated_at = now()
 where key in ('requirements_covered', 'reqs_covered_by_case');

update public.traceability_figures
   set value = 2437, updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 458, updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2431,
       note  = '2,431 links across 2,437 case rows; the 6 that link to nothing are harness cases or name a retired id. This is the link count, not the row count',
       updated_at = now()
 where key = 'cases_linked';

update public.traceability_links
   set covered = 458,
       total   = 2437,
       note    = '458 case rows are collected and runnable against this build, of 2,437',
       updated_at = now()
 where key = 'test_covering_reqs';

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
--   select key, label, value from public.traceability_figures_public order by sort_order;
-- ============================================================================
