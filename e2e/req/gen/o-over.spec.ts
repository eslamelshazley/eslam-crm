/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it.

   Every skip reason below was computed against the app in the repository root at the moment
   this file was generated (app.js, index.html, the crm-*.js modules). A build change that
   adds, renames or removes an id or a data-testid flips a row from gap to runnable or back,
   which is expected: regeneration is part of the push, so these files always describe the
   build they ship with. If a row reads "hook not in the build", the selector it names was
   not in the app when this was generated, and a newer build may already carry it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "O-OVER-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "overview"
   ],
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OVER-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OVER-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "overview"
   ],
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OVER-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OVER-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OVER-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OVER-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OVER-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OVER-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: company figure is distinct leads (M6), team and seller rows are their own column, never a sum",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OVER-01.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OVER-01.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: company figure is distinct leads (M6), team and seller rows are their own column, never a sum",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OVER-01.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OVER-01.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "pool_age"
   ],
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OVER-01.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OVER-01.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "pool_age"
   ],
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OVER-01.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OVER-01.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "exceptions"
   ],
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OVER-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OVER-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "exceptions"
   ],
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OVER-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OVER-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-OVER · Overview (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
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
