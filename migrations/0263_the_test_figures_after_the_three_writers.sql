-- ============================================================================
-- 0263_the_test_figures_after_the_three_writers.sql
-- Status: new, not applied
--
-- What it does
--   Puts the requirement-to-test numbers on the page from the tree as it stands after the
--   three case-writing branches landed (writer-a, writer-c, writer-b), restores the card 0262
--   quietly repurposed, and gives the page the two lines it was missing.
--
--     requirements_covered   220  of 352   (was 106, then 112 from 0262)
--     cases_written          2,388         (was 2,244)
--     cases_runnable         410           (was 238)
--     cases_executed         18            restored: 0262 had overwritten this row with 12
--     test_covering_reqs     410 / 2,388   (was 238 / 2,244)
--   And two new lines in traceability_links_public:
--     Req covered by test and actually run        13 / 352
--     Cases run, recorded in the verified register 14 / 2,388
--
-- Where each number comes from, so nobody has to guess later
--   covered 220: `node e2e/scripts/coverage.mjs` on the merged tree printed
--   "351 requirements · covered 220 · blocked 123 · not-testable 8 · none 0 · no-hook 0" and
--   "2388 case rows · 2383 name a surviving requirement (410 runnable)". Nothing here is a
--   writer's own static read; it is the tree's generator, run once on everything merged.
--   That 220 is lower than the 229 an earlier count produced, and the difference is honest: the
--   coverage detector was fixed in the same merge (unskip-cases b9ae43e). Nine requirements had
--   been riding on cases that skip themselves on a moduleHere probe - gated on a screen this
--   build does not have - and the detector now records those as skipped with that reason. It
--   deliberately does not treat every in-body test.skip as a skip, because an environment guard
--   such as test.skip(!hasSeller()) does run where the accounts are set.
--   executed 18: the row 0231_the_figures_as_they_stand.sql wrote on 30 December 2026 - "18
--   valid cases executed against build 20261231-0004 on 31 Dec 2026; 13 hand-written files, of
--   238 runnable". Restoring it makes the page true to its own record again. It is a 30 December
--   record and NOT a fresh measurement: nothing has re-run the suite since.
--   register 14 / 13: e2e/verified-cases.json holds 14 entries over 13 distinct requirements -
--   12 passed, 2 failed on the product (A-UI-04.R1 and A-UI-01.R1). Line 8 counts the 13
--   distinct requirements, line 9 counts the 14 entries. The card's 18 stays what it is: the
--   30 December run's own record, a different fact from the register's accumulated 14, which is
--   exactly why the two carry different labels.
--
-- Why 351 and 352 both appear, and are not made to match
--   The card "Reqs" counts 352 live requirement rows. The generator counts 351, because it
--   excludes the requirement it cannot test. So requirements_covered is a figure out of 352 on
--   the card and a figure out of 351 in the generator's own line. This file keeps 220 as the
--   value and 352 as the denominator the page shows, and says so here rather than adding one
--   requirement to make the two agree.
--
-- One caveat that belongs with the number, not in a footnote
--   Five of the rows this covered figure counts skip inside the body until E2E_TL_USERNAME and
--   E2E_TL_PASSWORD are set: O-DIST-03.R5, O-DIST-04.R1, O-DIST-06.R2, O-DATA-06.R1 and
--   O-DATA-04.R5, all five in e2e/req/p23-team-lead.spec.ts. The team-lead account exists in the
--   vault as «CRM QA team lead (qateamlead)». On a bare machine those five are covered on paper
--   and would not run; the other 215 covered requirements do not depend on an environment key.
--   Corrected after applying: this header first said two rows and named an O-DIST-05.R2 in
--   p17-distribution.spec.ts that does not exist. The correction is a comment only - the applied
--   statements are unchanged, and p17 declares the same NO_TL constant but never uses it.
--
-- A second thing the page now says twice, deliberately
--   The card "tested" reads 12 (0231's 31 December run record) while line 8 reads 13 (the
--   register's distinct requirements today). Neither is adjusted here: the card is that run's
--   record, the line is the register's count, and reconciling them is a decision, not an edit.
--
-- Behaviour changes to check before deploy
--   1. Six rows in traceability_figures, one row in traceability_links.
--   2. traceability_links_public is replaced: eight lines become ten. No column changes.
--   3. No table, no policy, no function, and nothing the app reads.
-- ============================================================================

begin;

-- 1. the figures the cards read -------------------------------------------------

update public.traceability_figures
   set value = 220,
       note  = 'of 352 live; covered by a case that can run - e2e/scripts/coverage.mjs on main after the three writer branches',
       updated_at = now()
 where key = 'requirements_covered';

update public.traceability_figures
   set value = 2388, updated_at = now()
 where key = 'cases_written';

update public.traceability_figures
   set value = 410, updated_at = now()
 where key = 'cases_runnable';

-- 0262 reused this key for "entries in the verified register". That is a different measure and
-- it now has its own key; this row goes back to the card it was.
update public.traceability_figures
   set value = 18,
       label = 'Cases executed',
       note  = '18 valid cases executed against build 20261231-0004 on 31 Dec 2026; 13 hand-written files, of 238 runnable',
       sort_order = 6,
       updated_at = now()
 where key = 'cases_executed';

-- the two numbers behind the two new lines, in their own keys so no card is disturbed
insert into public.traceability_figures (key, label, value, note, sort_order) values
  ('requirements_covered_and_run', 'Requirements covered and actually run', 13,
   '13 distinct requirements in e2e/verified-cases.json have a case that has been run; run, not passed - 2 of the 14 entries failed on the product', 13),
  ('cases_in_verified_register', 'Cases in the verified register', 14,
   '14 entries in e2e/verified-cases.json: 12 passed, 2 failed on the product (A-UI-04.R1, A-UI-01.R1). Not the same measure as the "executed" card', 14)
on conflict (key) do update
  set label = excluded.label, value = excluded.value, note = excluded.note,
      sort_order = excluded.sort_order, updated_at = now();

-- 2. the link line that counts the cases ---------------------------------------

update public.traceability_links
   set covered = 410,
       total   = 2388,
       note    = '410 case rows are collected and runnable against this build, of 2,388',
       sort_order = 10,
       updated_at = now()
 where key = 'test_covering_reqs';

-- 3. the page's lines: eight become ten ----------------------------------------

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
  select 10::smallint, x.key, x.label, x.covered, x.total, x.note, x.updated_at
    from public.traceability_links x
   where x.key = 'test_covering_reqs';

comment on view public.traceability_links_public is
  'The ten traceability lines the status page prints, in page order: covered by, and covering, for every hop in the chain, then the two test lines that say what has actually been run. Readable without a session.';

grant select on public.traceability_links_public to anon, authenticated;
revoke all on public.traceability_links_public from public;

commit;

-- ============================================================================
-- After applying:
--   select sort_order, label, covered, total from public.traceability_links_public order by sort_order;
--   select key, label, value from public.traceability_figures_public order by sort_order;
--
-- Reverse: re-apply 0229_traceability_links.sql for the view, and 0231_the_figures_as_they_stand.sql
--   for the figures rows. The two keys this file adds (requirements_covered_and_run,
--   cases_in_verified_register) are new and are simply no longer read.
-- ============================================================================
