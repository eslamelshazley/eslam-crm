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
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "batches",
   "column": "opened_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the four figures for the same week match the KPI screen, and the batch and owned counts stay two figures"
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-figure]",
    "expect": "visible"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the dashboard is read-only; the only exclusion the requirement implies is by role, and the refusal case runs in the row's own session, so it records the painted figures instead of inventing an input"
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
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-figure]",
    "expect": "visible"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same four figures"
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "batches",
   "column": "id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the dashboard twice returns the same four figures"
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "overview"
   ],
   "raw": "five newest leads by `leads.entered_at`, equal `test_scalar('overview')` newest; each row opens the data screen (existence read: the runner checks the oracle answers, not that the card painted these five)"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the fifth lead: the list holds five and no more"
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-recent]",
    "expect": "visible"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the newest card is read-only and takes no input; its way into the data screen is a link, not a guarded action"
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "overview"
   ],
   "raw": "five newest leads by `leads.entered_at`, equal `test_scalar('overview')` newest; each row opens the data screen (existence read: the runner checks the oracle answers, not that the card painted these five)"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-recent]",
    "expect": "visible"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same five newest"
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a reload shows the same five by entered_at"
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "distinct_leads"
   ],
   "raw": "company figure is distinct leads (M6), team and seller rows are their own column, never a sum: equal `test_scalar('distinct_leads')` company, by_seller and by_team (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead held by sellers in two teams counts once in the company roll-up and once in each team row"
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-rollup]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the rollup is read-only; the requirement's only exclusion is by role, which the second-role case carries"
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "distinct_leads"
   ],
   "raw": "company figure is distinct leads (M6), team and seller rows are their own column, never a sum: equal `test_scalar('distinct_leads')` company, by_seller and by_team (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-rollup]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead reads their own row of the roll-up"
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the roll-up twice returns the same distinct company figure"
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
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates (existence read: the runner checks the read answers, not that the screen agrees)",
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead sitting in the pool for nine days shows nine days, counted on its own dates"
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ov-pool-age]",
    "expect": "visible"
   },
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the pool-wait figures are read-only and counted on the leads' own dates; there is no input to refuse"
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
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates (existence read: the runner checks the read answers, not that the screen agrees)",
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "pool_age"
   ],
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same waiting time and the same never-pulled and never-called counts"
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at",
   "cmp": {
    "sel": "[data-testid=admin-over-pool-count]",
    "take": "number",
    "field": "count"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading twice leaves the counts on the leads' own dates, not on the screen's load time"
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
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "next_action_at"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null,
  "value": "an empty case says it is empty rather than disappearing from the five"
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-exceptions]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null,
  "value": "no refusal: each case paints its count and an empty case says it is empty; the screen takes no input to refuse"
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
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "exceptions"
   ]
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null,
  "value": "the head of sales reads the same five exception cases and their counts"
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_overdue_callback",
  "finding": null,
  "value": "reading twice returns the same counts and writes nothing"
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
