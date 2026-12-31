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
  "code": "O-PIPE-01.R1",
  "kind": "happy",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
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
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-01.R1",
  "setup": null,
  "steps": [
   {
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-01.R1",
  "setup": null,
  "steps": [
   {
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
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
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-01.R1",
  "setup": null,
  "steps": [
   {
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-ref]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "table": "batches",
   "column": "size"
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
    "sub": "batch"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: follow_late",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-02.R1",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-02.R1",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: follow_late",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-02.R1",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: follow_late",
  "setup": null,
  "steps": [
   {
    "sub": "follow"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: time, seller, held state, saved result and the late flag for an unheld past meeting",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-03.R1",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-03.R1",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: time, seller, held state, saved result and the late flag for an unheld past meeting",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-03.R1",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: time, seller, held state, saved result and the late flag for an unheld past meeting",
  "setup": null,
  "steps": [
   {
    "sub": "meet"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: held meetings in scope, newest first, with seller and details",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-04.R1",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-04.R1",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: held meetings in scope, newest first, with seller and details",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-04.R1",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: held meetings in scope, newest first, with seller and details",
  "setup": null,
  "steps": [
   {
    "sub": "done"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "happy",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "leads",
   "column": "source_campaign_id"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "lists",
   "column": "row_count"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pasted campaign list with one duplicate and one blocked number: both dropped and both counted"
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "refusal",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "suppression",
   "column": "phone_e164"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a blocked number in a campaign list is dropped, not imported"
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "read-back",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "leads",
   "column": "source_campaign_id"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "lists",
   "column": "kind"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead imports into a campaign the same way"
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "idempotence",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "importing the same campaign list twice leaves one lead per phone"
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "happy",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead hands campaign leads to their own team: owner set inside the team and one pull each"
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "refusal",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a hand-over to a seller outside the team is refused"
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "read-back",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales hands the same campaign out across teams"
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "idempotence",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the hand-over leaves the campaign's routing as it was: labels.auto, dist_mode and dist_seller_id unchanged"
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "happy",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "campaign_report"
   ],
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "boundary",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a campaign with every lead handed out: left reads 0, not blank"
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "refusal",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R4",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "read-back",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "campaign_report"
   ],
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "second-role",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "dom": {
    "selector": "#camp-report",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead reads the same campaign figures for their team"
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "idempotence",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the report twice returns the same counts"
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's list equals their team's leads with contact, result, note, attempts and dates"
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead outside the team is refused when asked for by id"
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=lead-row]",
    "expect": "visible"
   }
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same rows across teams"
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the same list twice returns the same ids"
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "every row the team lead sees is inside their scope: `test_scalar('team_leads',{team})` returns exactly that set and no row falls outside it"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R2",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R2",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "every row the team lead sees is inside their scope: `test_scalar('team_leads',{team})` returns exactly that set and no row falls outside it"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R2",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "every row the team lead sees is inside their scope: `test_scalar('team_leads',{team})` returns exactly that set and no row falls outside it"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode the campaign card saved is the label's: `labels.dist_mode`"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "round robin in priority order up to each seller's cap: the seller at their cap is skipped"
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "profiles",
   "column": "load_cap"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead is not routed to a seller at their load cap"
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode the campaign card saved is the label's: `labels.dist_mode`"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sets the mode; the team lead does not"
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "auto"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "turning the same mode on twice leaves one mode on the label"
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode, the priority and the caps stay with the head of sales and the owner: `labels.dist_mode` is unchanged after a team lead tries"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead sees no control that changes the mode, the priority or a cap"
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "dom": {
    "selector": "#toast",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's forced change of the mode is refused"
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode, the priority and the caps stay with the head of sales and the owner: `labels.dist_mode` is unchanged after a team lead tries"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales may change the mode the team lead may not"
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "after a team lead tries twice the label's dist_mode is unchanged"
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "the team lead's list equals `test_scalar('team_leads',{team})`, limited to their scope"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's list equals the head of sales' list limited to their scope"
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-06.R2",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "the team lead's list equals `test_scalar('team_leads',{team})`, limited to their scope"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=mp-future-edit]",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the whole list"
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the list twice returns the same ids"
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=toast][data-code]",
    "expect": "attr",
    "name": "data-code",
    "value": "refused"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales changes status, date and note, and the seller sees it"
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "#toast",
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's change of the status, the date or the note is refused"
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=toast][data-code]",
    "expect": "attr",
    "name": "data-code",
    "value": "refused"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner edits as the head of sales does"
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "table": "lead_state",
   "column": "lead_id"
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
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same status twice leaves one lead_state row and one audit row for the change"
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "each row's contact, result, note, attempts, callback and meetings equal `test_scalar('team_leads',{team})`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R4",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R4",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "each row's contact, result, note, attempts, callback and meetings equal `test_scalar('team_leads',{team})`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R4",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "each row's contact, result, note, attempts, callback and meetings equal `test_scalar('team_leads',{team})`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the reassignment is written to `leads.owner_id`, inside the team"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R5",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R5",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the reassignment is written to `leads.owner_id`, inside the team"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R5",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the reassignment is written to `leads.owner_id`, inside the team"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "a refused change leaves `leads.future_note` as it was, and the refusal carries its code on `[data-testid=toast][data-code]`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R6",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R6",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "a refused change leaves `leads.future_note` as it was, and the refusal carries its code on `[data-testid=toast][data-code]`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R6",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "a refused change leaves `leads.future_note` as it was, and the refusal carries its code on `[data-testid=toast][data-code]`"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-testid=admin-tab-table]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-PIPE · Manager pipeline screens (generated)', () => {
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
