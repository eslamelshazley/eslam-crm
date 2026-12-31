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
  "code": "O-PERF-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=perf-mark]"
  ],
  "call": "the stress suite on the 50-seller, 25,000-lead profile",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=perf-mark]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: every list pages; no fixed ceiling; the last page is reachable",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PERF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PERF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: every list pages; no fixed ceiling; the last page is reachable",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PERF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PERF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the lead has one owner; one of the two batches does not hold it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PERF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PERF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the lead has one owner; one of the two batches does not hold it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PERF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PERF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the save is refused and the newer value stands in `lead_state`",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PERF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PERF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the save is refused and the newer value stands in `lead_state`",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PERF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PERF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: typed work kept in the draft, nothing half written, a plain message; a failed close leaves the batch open",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PERF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PERF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: typed work kept in the draft, nothing half written, a plain message; a failed close leaves the batch open",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PERF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PERF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-PERF · Speed, concurrency and failure (generated)', () => {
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
