-- ============================================================================
-- 0268_the_two_case_lines_say_what_they_count.sql
-- Status: new, not applied
--
-- What it does
--   Fixes two labels on the page that were not saying what their numbers count. The line
--   labelled «Test covering reqs» was reading test_covering_reqs, which holds the number of case
--   rows that are collected and runnable - so a coverage label sat on a runnability number, and
--   it never moved when coverage moved. The owner noticed and asked why.
--
--     line 10  «case rows that can run»              459 of 2,438   (was labelled Test covering reqs)
--     line 11  «case rows naming a requirement»      2,432 of 2,438  (new, was only in the map)
--     line 7   «Req covered by test»                 unchanged
--     line 8   «Req covered by test and actually run» unchanged
--     line 9   «Cases run, recorded in the verified register» unchanged
--
--   No number is dropped and no denominator changes. Every case row still appears in one of the
--   two case lines, and the requirement-side lines are untouched.
--
-- Where the numbers come from
--   Both new lines read traceability_figures at render time, so they follow the rows rather than
--   being typed here: cases_runnable over cases_written, and cases_linked over cases_written.
--   At the time of writing those are 459 / 2,438 and 2,432 / 2,438; the 6 that name no surviving
--   requirement are 5 harness cases and 1 that names a retired id.
--
-- Behaviour changes to check before deploy
--   1. traceability_links_public is replaced: ten lines become eleven, two labels change.
--   2. No table, no column, no policy, no function, and no number stored anywhere.
-- ============================================================================

begin;

create or replace view public.traceability_links_public as
  select 1::smallint                as sort_order,
         'req_covered_by_hld'::text as key,
         'Req covered by HLD'::text as label,
         l.linked::integer          as covered,
         l.items::integer           as total,
         null::text                 as note,
         l.updated_at               as updated_at
    from public.traceability_layers l
   where l.layer = 'reqs'
  union all
  select 2::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'hld_covering_reqs'
  union all
  select 3::smallint, 'hld_covered_by_lld'::text, 'HLD covered by LLD'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'hld'
  union all
  select 4::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'lld_covering_hld'
  union all
  select 5::smallint, 'lld_covered_by_code'::text, 'LLD covered by code'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'lld'
  union all
  select 6::smallint, 'code_covering_lld'::text, 'Code covering LLD'::text,
         l.linked::integer, l.items::integer, null::text, l.updated_at
    from public.traceability_layers l
   where l.layer = 'code'
  union all
  select 7::smallint, 'req_covered_by_test'::text, 'Req covered by test'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'requirements_live')::integer,
         null::text, f.updated_at
    from public.traceability_figures f
   where f.key = 'requirements_covered'
  union all
  select 8::smallint, 'req_covered_by_test_and_run'::text,
         'Req covered by test and actually run'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'requirements_live')::integer,
         'run, not passed: 2 of the register''s 14 entries failed on the product', f.updated_at
    from public.traceability_figures f
   where f.key = 'requirements_covered_and_run'
  union all
  select 9::smallint, 'cases_run_in_register'::text,
         'Cases run, recorded in the verified register'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'cases_written')::integer,
         'not the "executed" card above: that is the 31 Dec run, this is the register''s entries', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_in_verified_register'
  union all
  select 10::smallint, 'cases_that_can_run'::text, 'case rows that can run'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'cases_written')::integer,
         'collected and runnable against this build - a case that can run, not a requirement that is covered', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_runnable'
  union all
  select 11::smallint, 'cases_naming_a_requirement'::text, 'case rows naming a requirement'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'cases_written')::integer,
         'every case row that names a surviving requirement; the rest are harness cases or name a retired id', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_linked';

comment on view public.traceability_links_public is
  'The eleven traceability lines the status page prints, in page order: covered by and covering for every hop in the chain, then what the test layer covers, what has actually run, and the two case lines that say what they count. Readable without a session.';

grant select on public.traceability_links_public to anon, authenticated;
revoke all on public.traceability_links_public from public;

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
--
-- Reverse: re-apply 0263_the_test_figures_after_the_three_writers.sql for the ten-line view.
-- ============================================================================
