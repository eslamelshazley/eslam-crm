/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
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
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-figure]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "overview",
   "raw": "pool, week calls, qualified and week meetings equal `test_scalar('overview',{week})` on M1, M4 and M5; batch and owned counts shown as two figures"
  },
  "skip": "hook not in the build: [data-testid=ov-figure]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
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
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-recent]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "table": "leads",
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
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
   "column": "entered_at",
   "raw": "five newest leads by `leads.entered_at`; each row opens the data screen"
  },
  "skip": "hook not in the build: [data-testid=ov-recent]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-rollup]"
  ],
  "call": "`drawOverview()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ov-rollup]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ov-pool-age]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "pool_age",
   "raw": "waiting time and the never-pulled and never-called counts equal `test_scalar('pool_age')`, computed on the leads' own dates"
  },
  "skip": "hook not in the build: [data-testid=ov-pool-age]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 },
 {
  "code": "O-OVER-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=exc-row]"
  ],
  "call": "`drawOverview()`",
  "rb": {
   "missingQuery": "exceptions",
   "raw": "rows equal `test_scalar('exceptions')` for the five cases: late follow-ups, no calls today, long-open batches, unheld past meetings, never pulled"
  },
  "skip": "hook not in the build: [data-testid=exc-row]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-OVER · Overview (generated)', () => {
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
