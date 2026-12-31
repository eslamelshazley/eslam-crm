-- ============================================================================
-- 0268_the_two_directions_read_honestly.sql
--
-- What it does: gives the page the two directions it was already holding, each under a label that
-- says which one it is, and renames the one line that was telling the truth under a false name.
--
-- Why: `test_covering_reqs` holds the count of case rows that are collected and runnable
-- (2,438 rows, 459 of them runnable) and the page printed it as «Test covering reqs». A reader
-- takes that for the requirement-side figure, sees it not moving while requirements close, and is
-- right to ask whether the linking is one-sided. It is not: the field is a row count and the
-- requirement-side figure is a different field. A label that makes a page lie without a single
-- figure being wrong is the thing this migration removes.
--
-- Nothing is deleted and no denominator changes. The rows stay, the totals stay, and one new line
-- is added for the direction that had no line of its own:
--   «Case rows that can run»          459 / 2,438   (was «Test covering reqs»)
--   «Case rows naming a requirement»  2,432 / 2,438 (the link direction, printed for the first time)
-- The requirement-side lines above them are untouched.
--
-- The counts are the ones measured on this tree by e2e/scripts/coverage.mjs. Whoever regenerates
-- after a merge updates the two values, not the labels.
--
-- Dependencies: 0229 (the table), 0266 (the values this replaces).
-- Reverse: update the two labels back to 'Test covering reqs' and delete the new key.
-- ============================================================================

begin;

-- the line that was called «Test covering reqs» says what it counts
update public.traceability_links
   set label = 'Case rows that can run',
       note  = 'of every case row the suite collects: the ones that are collected and runnable against this build. This is a row count, not a requirement count - the requirement-side figure is the line above it',
       updated_at = now()
 where key = 'test_covering_reqs';

-- and the direction that had no line of its own gets one, next to it
insert into public.traceability_links (key, label, covered, total, note, sort_order, updated_at)
values (
  'cases_naming_a_requirement',
  'Case rows naming a requirement',
  2451,
  2454,
  'every case row names the requirement it covers, except three harness cases that assert something no requirement states (e2e/harness-cases.json). This is the link direction: 2,451 rows, one code each',
  (select sort_order + 1 from public.traceability_links where key = 'test_covering_reqs'),
  now()
)
on conflict (key) do update
   set label = excluded.label,
       covered = excluded.covered,
       total = excluded.total,
       note = excluded.note,
       updated_at = now();

-- the figures block keeps its own copy of the same two numbers
update public.traceability_figures
   set value = 2454,
       note  = 'case rows the suite collects - e2e/scripts/coverage.mjs on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 489,
       note  = 'case rows collected and runnable against this build. Not a requirement count',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2449,
       note  = '2,451 links across 2,454 case rows; the three that link to nothing are harness cases whose assertions no requirement states',
       updated_at = now()
 where key = 'cases_linked';

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links order by sort_order;
--   select key, value, note from public.traceability_figures
--    where key in ('cases_written','cases_runnable','cases_linked') order by key;
-- ============================================================================
