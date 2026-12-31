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
  "skip": "the read back is prose, not a machine-checkable read: first screen under 3s, list page under 2s, search under 1s, panel under 1s, in its own suite",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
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
  "skip": "the hook names no boundary value for O-PERF-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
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
  "skip": "the hook names no refusal path for O-PERF-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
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
  "skip": "the read back is prose, not a machine-checkable read: first screen under 3s, list page under 2s, search under 1s, panel under 1s, in its own suite",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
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
  "skip": "the hook names no second role for O-PERF-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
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
  "skip": "the read back is prose, not a machine-checkable read: first screen under 3s, list page under 2s, search under 1s, panel under 1s, in its own suite",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": "the requirement is measured by e2e/req/stress.spec.ts, which carries its four budgets (3000/2000/1000/1000 ms) on the stated profile and skips unless E2E_STRESS=1; nothing in app.js, index.html or the crm-*.js files carries a timing mark, so this row names a control neither the requirement nor the build has. | same: a mark the product does not paint has no boundary value, refusal path, second role or second action to write."
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=load-more]",
    "expect": "visible"
   }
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": {
   "table": "leads",
   "column": "id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "25,000 leads and 50 sellers: every list pages and the last page is reachable"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=load-more]",
    "expect": "visible"
   }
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=load-more]",
    "expect": "visible"
   }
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's lists page the same way"
 },
 {
  "code": "O-PERF-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]",
   "[data-testid=load-more]"
  ],
  "call": "`test_seed('volume_25k_50sellers')`",
  "rb": {
   "table": "leads",
   "column": "id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "loading the same last page twice shows the same rows"
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pool of one lead and two simultaneous pulls: one seller holds it and the other is refused"
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the losing pull is refused"
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "table": "batch_leads",
   "column": "lead_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one batch holds the lead, never two, whichever seller loses the pull"
 },
 {
  "code": "O-PERF-02.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`test_seed('concurrent_pull')`",
  "rb": {
   "table": "batch_leads",
   "column": "lead_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the lead keeps one owner and one batch holds it, not two"
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead changed by someone else one second earlier: the save is refused and the newer value stands"
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the stale save is refused with a message and the other user's value is kept"
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "updated_by"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller holding the stale panel is the one refused"
 },
 {
  "code": "O-PERF-03.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "lead_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the retry with the newer value lands once and leaves one lead_state row"
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "batches",
   "column": "closed_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "lead_state",
   "column": "note"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a save on a dead connection keeps the panel and the typed note and writes nothing half-way"
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "batches",
   "column": "closed_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a failed batch close leaves the batch open"
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "batches",
   "column": "closed_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "batches",
   "column": "status"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's failed close leaves the batch open too"
 },
 {
  "code": "O-PERF-04.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`, then offline",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a retry after the failure lands the save once, not twice"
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
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a big file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      /* a read with no screen side proves the read path answered, not that the product is
         right. The report has to be able to tell those greens from compared ones. */
      const cmp = row.rb && row.rb.cmp;
      test.info().annotations.push(cmp
        ? { type: 'compared', description: cmp.sel + ' equals ' + cmp.field }
        : { type: 'smoke', description: 'the read path answered; the screen was not compared' });
      /* a red we predicted and a red we did not are different things: the row's own note says
         the control exists in the build but is never painted on the screen it opens, or that the
         requirement is measured elsewhere, and the report keeps those out of the failure count */
      const expected = row.expected_fail_why || row.finding;
      if (expected) test.info().annotations.push({ type: 'expected-failure', description: String(expected).slice(0, 300) });
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
