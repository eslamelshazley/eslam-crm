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
  "code": "S-REQ-01.R1",
  "kind": "happy",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "boundary",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "dom": {
    "selector": "[data-list]",
    "expect": "count",
    "value": "3"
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the screen holds three lists, one per bucket"
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "refusal",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: an empty list says so; the pending count is `contact_requests.status = 'pending'` (app.js:988)"
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "read-back",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "second-role",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "requests_by_bucket"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller reads their own three lists and their own counts"
 },
 {
  "code": "S-REQ-01.R1",
  "kind": "idempotence",
  "hook": [
   "#screen-requests"
  ],
  "call": "`drawRequests()`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves each request in one list — the buckets are computed, not appended"
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one decision per request — `crm_decide_request` refuses a second (`refused:second_decision`, 0172:72) and keeps the first author"
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_decide_request` → `refused:second_decision` «That request has already been answered»"
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead may decide as a manager, and the second attempt is refused for them too"
 },
 {
  "code": "S-REQ-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,...)`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second decision leaves `contact_requests.status` and `decided_by` as the first decider left them"
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the decision records its author and time — `contact_requests.decided_by`/`decided_at` (0172), and the buttons are gone after it"
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the decision writes; a second one is `refused:second_decision`"
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same decided request with its author and time"
 },
 {
  "code": "S-REQ-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second decision is refused — `decided_by` still the first decider"
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the lister decides whatever their role, plus a team lead, the head of sales or the owner — `canDecide` on the request row (app.js:8346)"
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller who is neither the lister nor a manager gets no `[data-rq-ok]` button — the control is not painted (app.js:8346)"
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "S: a seller who is not the lister sees no approve button and the decision is refused"
 },
 {
  "code": "S-REQ-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second decision by another manager is refused `refused:second_decision`"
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the number is drawn only once `contact_requests.status` reads approved — the unit card reads the request's own state"
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: before the decision the number is simply absent; a repeat is `refused:second_decision`"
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the number after the yes and not before — the same `status` gate"
 },
 {
  "code": "S-REQ-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id,'approved')`",
  "rb": {
   "table": "contact_requests",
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
  "steps": [
   {
    "rail": "requests"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second approve is refused — `status` stays approved and the number is drawn once"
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
  "finding": null
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "boundary",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "the badge equals the pending count — `contact_requests.status = 'pending'` (app.js:988, `markReqBadge`)"
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "refusal",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "no refusal: the badge is a read; zero pending paints no number"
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
  "finding": null
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "second-role",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "T: the team lead's badge counts the requests they may decide — the same query for their scope"
 },
 {
  "code": "S-REQ-03.R2",
  "kind": "idempotence",
  "hook": [
   ".rail button[data-stab=\"requests\"] .rail-badge"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "a second render leaves one badge with the same number"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "boundary",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "the popup shows once per session — `maybeShowReqPopup()` and its stored dismissal"
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "refusal",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "no refusal: the dismissal is stored, so the popup does not repeat"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "second-role",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "T: the team lead's own session shows it once — the flag is per session"
 },
 {
  "code": "S-REQ-03.R3",
  "kind": "idempotence",
  "hook": [
   "#rq-pop"
  ],
  "call": "`maybeShowReqPopup()`",
  "rb": {
   "table": "contact_requests",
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
  "value": "a second dismissal leaves it gone — the stored flag stays set"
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
