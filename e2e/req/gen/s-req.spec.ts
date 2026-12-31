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
  "code": "S-REQ-01.R1",
  "kind": "happy",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: requests_by_bucket",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "boundary",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "refusal",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "read-back",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: requests_by_bucket",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "second-role",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "idempotence",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "happy",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: status unchanged; `decided_by` still the first decider",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: status unchanged; `decided_by` still the first decider",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "happy",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A decided request carries who decided it and when, and its buttons are gone.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A decided request carries who decided it and when, and its buttons are gone.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "happy",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lister and any manager see the pending request and can decide it; a seller who is neither cannot.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lister and any manager see the pending request and can decide it; a seller who is neither cannot.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-rq-ok]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
   "column": "status",
   "raw": "the number is governed by the request's own state: `contact_requests.status`, and the number is drawn only once it reads approved"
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
  "code": "S-REQ-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-02.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-02.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
   "column": "status",
   "raw": "the number is governed by the request's own state: `contact_requests.status`, and the number is drawn only once it reads approved"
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
  "code": "S-REQ-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-02.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-02.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "happy",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
   "column": "status",
   "raw": "the badge number equals the pending rows: `contact_requests.status` at 'pending'"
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
  "code": "S-REQ-03.R2",
  "kind": "boundary",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "refusal",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "read-back",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
   "column": "status",
   "raw": "the badge number equals the pending rows: `contact_requests.status` at 'pending'"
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
  "code": "S-REQ-03.R2",
  "kind": "second-role",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "idempotence",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "happy",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "dom": {
    "selector": "#rq-pop",
    "expect": "hidden"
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "boundary",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-REQ-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "refusal",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-REQ-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "read-back",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "dom": {
    "selector": "#rq-pop",
    "expect": "hidden"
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "second-role",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-REQ-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "idempotence",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-REQ-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-REQ · Requests (generated)', () => {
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
