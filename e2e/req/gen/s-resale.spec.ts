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
  "code": "S-RESALE-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "table": "resale_units",
   "column": "code"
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the count in the header matches the rows"
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-row]",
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller sees their own unit and not another seller's"
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-row]",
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sees the company's units"
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-filter]",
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
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "choosing «متاح» shows only available units and the count still reads"
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-RESALE-01.R2",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-filter]",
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
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner filters the same way"
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units"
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
    "rail": "resale"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the first photo added appears first on the card"
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot add photos to another seller's unit"
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales adds photos to the same unit"
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": {
   "table": "resale_units",
   "column": "photos"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: two rows, two different `code` values",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": {
   "table": "resale_units",
   "column": "code"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two units saved at the same moment get two different codes"
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-RESALE-02.R3",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: two rows, two different `code` values",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": {
   "table": "resale_units",
   "column": "code"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's save gets the next code the same way"
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: two rows, two different `code` values",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one `resale_interests` row linking the lead to the unit, created from the lead's «ريسيل» result — `openResaleForLead(lead)`"
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal for a seller: the unit saves from inside the lead with no review step; a missing unit field raises `refused:deal_field_required`"
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales reads the unit card carrying that lead — pm 'Resale unit [read, other record]' = 1 for H, 0 for S1 on another seller's"
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": {
   "table": "resale_interests",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `resale_interests` link for the lead and the unit — the link survives the lead changing hands (D6)"
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
  "rb": {
   "table": "contact_requests",
   "column": "decided_by"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a decided request leaves the pending list with its author and time"
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller who did not list the unit cannot decide its request"
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
  "rb": {
   "table": "contact_requests",
   "column": "decided_by"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner decides a request on any unit"
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-approve]"
  ],
  "call": "`decideRequest(id)`",
  "rb": {
   "table": "contact_requests",
   "column": "decided_by"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a unit set to «متباع» leaves the «متاح» filter"
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot change another seller's unit status"
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner changes the status of any unit"
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": {
   "table": "resale_units",
   "column": "status"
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
    "rail": "resale"
   },
   {
    "click": "[data-rl-open]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a price change moves the remaining amount with no manual edit"
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-RESALE-06.R1",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sees the same derived figure"
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": {
   "table": "resale_units",
   "column": "remaining_amount"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The unit appears at the top of the list with its code.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "table": "resale_units",
   "column": "code"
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
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a unit saved with its required fields appears at the top with its code"
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "table": "resale_units",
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
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an empty title is refused and writes no unit"
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The unit appears at the top of the list with its code.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-save]",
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
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner saves from the same form"
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The unit appears at the top of the list with its code.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller reaches the same form from the lead and a manager from the resale screen, and neither waits for an approval.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "dom": {
    "selector": "[data-rl-add]",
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
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller reaches the form from the lead and the manager from the resale screen"
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "table": "resale_units",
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
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no approval step sits in front of either route"
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller reaches the same form from the lead and a manager from the resale screen, and neither waits for an approval.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": {
   "dom": {
    "selector": "[data-testid=unit-save]",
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
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reaches the same form from the resale screen"
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller reaches the same form from the lead and a manager from the resale screen, and neither waits for an approval.",
  "setup": null,
  "steps": [
   {
    "rail": "resale"
   },
   {
    "click": "#rl-new"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-RESALE · Resale units (generated)', () => {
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
