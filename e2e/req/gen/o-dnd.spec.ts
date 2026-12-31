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
  "code": "O-DND-01.R2",
  "kind": "happy",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "table": "suppression",
   "column": "blocked_by"
  },
  "roles": [
   "S",
   "T"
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
  "code": "O-DND-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "table": "suppression",
   "column": "phone_e164"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a blocked phone: the block stands until a manager lifts it"
 },
 {
  "code": "O-DND-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller's forced lift of a block is refused and the suppression row stays"
 },
 {
  "code": "O-DND-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "table": "suppression",
   "column": "blocked_by"
  },
  "roles": [
   "S",
   "T"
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
  "code": "O-DND-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "table": "suppression",
   "column": "blocked_by"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the block stands after a team lead's attempt: only a manager lifts it"
 },
 {
  "code": "O-DND-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "table": "suppression",
   "column": "blocked_by"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the refused lift retried leaves one suppression row and no unblock"
 },
 {
  "code": "O-DND-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A blocked number shows in the list with its reason, its author and its time.",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DND-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-dnd]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one blocked number reads as one row with its reason, author and time"
 },
 {
  "code": "O-DND-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-cilift]",
    "expect": "absent"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller has no control to lift a block"
 },
 {
  "code": "O-DND-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A blocked number shows in the list with its reason, its author and its time.",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DND-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-dnd]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sees the same blocked list"
 },
 {
  "code": "O-DND-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A blocked number shows in the list with its reason, its author and its time.",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DND-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A block set by mistake is found in the list and released, and the lead can be pulled again afterwards.",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DND-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-cilift]",
    "expect": "absent"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "lifting the only block on a number leaves no lift control"
 },
 {
  "code": "O-DND-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-cilift]",
    "expect": "absent"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller's lift is refused; only the head of sales and the owner may lift"
 },
 {
  "code": "O-DND-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A block set by mistake is found in the list and released, and the lead can be pulled again afterwards.",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DND-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": {
   "dom": {
    "selector": "[data-cilift]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner lifts the same block"
 },
 {
  "code": "O-DND-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-dnd]",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A block set by mistake is found in the list and released, and the lead can be pulled again afterwards.",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-DND · Blocked numbers (generated)', () => {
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
