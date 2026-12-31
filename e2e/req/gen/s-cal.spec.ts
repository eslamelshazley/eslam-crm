/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it.

   Every skip reason below was computed against the app in the repository root at the moment
   this file was generated (app.js, index.html, the crm-*.js modules). A build change that
   adds, renames or removes an id or a data-testid flips a row from gap to runnable or back,
   which is expected: regeneration is part of the push, so these files always describe the
   build they ship with. If a row reads "hook not in the build", the selector it names was
   not in the app when this was generated, and a newer build may already carry it. */
import { test } from '../../fixtures';
import { runHookCase, resetFixtures, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-CAL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: cal_month",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: cal_month",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
   ],
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
   ],
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "happy",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the selected day is the same before and after; `data-view` is week",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the selected day is the same before and after; `data-view` is week",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` is the tab that owns the lead; `data-lead-id` matches",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no boundary value for S-CAL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no refusal path for S-CAL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` is the tab that owns the lead; `data-lead-id` matches",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no second role for S-CAL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ],
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ],
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-CAL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-CAL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-CAL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-CAL · Calendar (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
    /* and the fixtures the row named, whether the case passed or died on an assertion */
    await resetFixtures(page);
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a big file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
