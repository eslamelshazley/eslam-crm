/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-CAL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_month",
   "raw": "one dot per event; day keys equal `test_scalar('cal_month',{month})` in Cairo time"
  },
  "skip": "hook not in the build: [data-testid=cal-month], [data-testid=cal-dot]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "missingQuery": "cal_range",
   "raw": "the request bounds equal `test_scalar('cal_range')`; no event outside them is fetched"
  },
  "skip": "hook not in the build: [data-testid=cal-month]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-view-week]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-event]"
  ],
  "call": "`openCalLead(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cal-event]",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: one month or one week per press; `data-view` unchanged",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "missingQuery": "cal_people",
   "raw": "options equal `test_scalar('cal_people',{role})`: team plus self for a team lead, everyone for the owner"
  },
  "skip": "named query not in the hook layer: test_scalar(cal_people)",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "skip": "the hook names no boundary value for S-CAL-06.R1",
  "setup": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "skip": "the hook names no refusal path for S-CAL-06.R1",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "skip": "the hook names no second role for S-CAL-06.R1",
  "setup": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "held",
   "raw": "the meeting detail values equal `meetings`; the held chip follows `meetings.held`"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-CAL-06.R1",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-CAL · Calendar (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* every scenario the runner can seed comes back out here, in the same run: a batch left
       open, or a lead left in the private pool, is shared state somebody else is reading */
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a 1,600-case file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
