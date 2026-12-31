-- ============================================================================
-- 0270_the_stress_cases_leave_the_count.sql
-- Status: new, not applied
--
-- What it does
--   Takes the stress cases out of the test-case count, on the owner's instruction of
--   31 December 2026: «جمع الـ stress test cases برا عدد الـ test cases». They keep their own
--   line with their own pair, so a reader sees both how many there are and that one can run.
--
--     TC card                          2,447   (was 2,454)
--     case rows that can run           492 of 2,447
--     case rows naming a requirement   2,446 of 2,447
--     Cases run, in the register       14 of 2,447
--     stress cases that can run        1 of 7  (new line)
--     requirement side                 272 of 355  (unchanged - no requirement was stress-only)
--
-- The rule, and it is the runner's, not this file's
--   A case row is a stress case if it can only run on the stress profile: a row in
--   e2e/req/stress.spec.ts, or a generated row whose requirement states the profile
--   (O-PERF-01.R1). Nothing else qualifies. That catches 7 rows and not the O-PERF family:
--   O-PERF-02, 03 and 04 are ordinary cases that run on the normal stack, and pulling 35 rows
--   out would hide 28 real cases behind a label saying they are not test cases.
--
--   Counted on e2e/test_map.json after the merge: 2,454 rows, of which 7 match the rule
--   (6 generated O-PERF-01.R1 rows plus the one in stress.spec.ts) and 2,447 do not. Of the 7,
--   one can run (the stress.spec.ts row, which is the one that needs E2E_STRESS=1 at run time
--   rather than a hook this build lacks). Of the 2,447, 492 can run and 2,446 name a surviving
--   requirement - the one that does not is the row still naming a retired id.
--
-- Behaviour changes to check before deploy
--   1. Five rows in traceability_figures; traceability_links_public gains one line (twelve).
--   2. No table, no column, no policy, no function.
-- ============================================================================

begin;

update public.traceability_figures
   set value = 2447,
       note  = 'case rows the suite collects, with the stress cases taken out (7 of them have their own line) - e2e/test_map.json on this tree',
       updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 492,
       note  = 'case rows collected and runnable against this build, stress excluded. Not a requirement count',
       updated_at = now()
 where key = 'cases_runnable';

update public.traceability_figures
   set value = 2446,
       note  = '2,446 of 2,447 case rows name a surviving requirement; the one that does not names a retired id',
       updated_at = now()
 where key = 'cases_linked';

insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('cases_stress', 'Stress cases', 7,
   'rows that can only run on the stress profile: e2e/req/stress.spec.ts and the generated O-PERF-01.R1 rows. Out of the TC card and out of every denominator above', 15),
  ('cases_stress_runnable', 'Stress cases that can run', 1,
   'one of the 7 can run without the stress profile; the other six name a hook this build does not carry', 16)
on conflict (key) do update
  set label = excluded.label, value = excluded.value, note = excluded.note,
      sort_order = excluded.sort_order, updated_at = now();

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
         'collected and runnable against this build - a case that can run, not a requirement that is covered. Stress cases are not in this count', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_runnable'
  union all
  select 11::smallint, 'cases_naming_a_requirement'::text, 'case rows naming a requirement'::text,
         f.value::integer,
         (select v.value from public.traceability_figures v where v.key = 'cases_written')::integer,
         'every case row that names a surviving requirement; the one that does not names a retired id', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_linked'
  union all
  select 12::smallint, 'stress_cases'::text, 'stress cases that can run'::text,
         (select v.value from public.traceability_figures v where v.key = 'cases_stress_runnable')::integer,
         (select v.value from public.traceability_figures v where v.key = 'cases_stress')::integer,
         '7 stress rows in all - a row in e2e/req/stress.spec.ts or a generated O-PERF-01.R1 row - and one of them can run. They are out of the TC card and out of every denominator above', f.updated_at
    from public.traceability_figures f
   where f.key = 'cases_stress';

comment on view public.traceability_links_public is
  'The twelve traceability lines the status page prints, in page order: covered by and covering for every hop in the chain, then what the test layer covers, what has actually run, the two case lines that say what they count, and the stress cases on their own line. Readable without a session.';

grant select on public.traceability_links_public to anon, authenticated;
revoke all on public.traceability_links_public from public;

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
--   select key, label, value from public.traceability_figures_public order by sort_order;
--
-- Reverse: re-apply 0268_the_two_case_lines_say_what_they_count.sql for the eleven-line view.
-- ============================================================================
