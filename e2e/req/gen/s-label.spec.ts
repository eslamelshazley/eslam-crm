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
  "code": "S-LABEL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "create, rename and delete with the label's kind — one `labels` row created, renamed, then gone (`saveLabel()`, `deleteLabel()`)"
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "deleting is a manager's: the labels tab sits on the team-lead and owner rails (TL_TABS/OWNER_TABS, app.js:826-827) and a seller has no such tab"
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: a team lead creates and deletes on the same screen — the labels tab is in TL_TABS (app.js:826)"
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second delete finds nothing left to delete — the label row is gone and the leads keep their other labels"
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "each label's lead count equals `test_scalar('label_lead_count',{label})`"
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the count is a read of `lead_labels`"
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead reads the same count on each label row"
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "label_lead_count"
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the same count — recomputed from `lead_labels`, never incremented"
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "happy",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one transaction: the label, its `lead_labels` links and its `routing` rows go together or not at all"
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the delete writes; the build carries no failure-injection hook (`test_fail_next` is not in it)"
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the label and its leads untouched after a failed delete"
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": {
   "table": "labels",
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
    "rail": "labels"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second delete after a failure is the same call — the label and its links are still there"
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "happy",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "lead_labels",
   "column": "lead_id"
  },
  "roles": [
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
  "code": "S-LABEL-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "adding and removing a label on chosen leads moves the label's count by the number changed — `lead_labels` rows, chips repainted"
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "a seller is refused the label edit: «تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس» (`err.label_edit`, app.js:3684)"
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "lead_labels",
   "column": "lead_id"
  },
  "roles": [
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
  "code": "S-LABEL-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "S: the seller has no add control on the lead, and the forced `test_force('lead_labels','add','seller',<lead>)` is refused with the same sentence"
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-lbladd]"
  ],
  "call": "`assignByLabel(label,leads)`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "a second add of the same label on the same lead leaves one `lead_labels` row — the pair is unique"
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "happy",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "code": "S-LABEL-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "60/40 splits ten as six and four — `crm_route_by_label` sends each lead to the seller furthest below `share_pct/100 × (total+1)` (0227:254-263)"
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "no refusal: the split writes; a lead nobody is eligible for stays in the pool (R5)"
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "code": "S-LABEL-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "H: the head of sales reads the same split on the routing screen — pm 'Campaign routing settings [read, other record]' = 1 for H, 0 for S1"
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "a second import re-runs the same split — the counts stay six and four, not doubled"
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "happy",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "boundary",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "nobody eligible → the lead stays in the pool, and both the screen and the exception list say why"
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "refusal",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal on the lead: it simply stays unowned (`lead_pool`), and the exception list carries the reason"
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "read-back",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "second-role",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales reads the same exception list — pm 'Campaign routing settings [read, other record]' = 1 for H"
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "idempotence",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second run with nobody eligible leaves the lead in the pool once — no duplicate and no second owner"
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "happy",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "boundary",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "label shares and campaign routing are different settings — shares on `routing.share_pct`, campaign routing on the label's mode, priority and cap (O-PIPE-05.R2)"
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "refusal",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "routing refuses `refused:not_my_team` outside the team and `refused:owner_or_tl_only` for a seller; campaign routing belongs to the head of sales and the owner"
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "read-back",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "second-role",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: a team lead changes a label's shares and is refused a campaign's routing settings — pm 'Campaign routing settings [read, own record]' = 1 for T1 (read only)"
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "idempotence",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same shares leaves one `routing` row per label and seller"
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "happy",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "boundary",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "shares must total 100 — the screen refuses a total of 90 before saving (app.js:9307) and `#share-total` marks it bad (app.js:9279)"
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "refusal",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "client guard → «المجموع لازم 100% — دلوقتي 90%» (app.js:9307); nothing is saved"
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "read-back",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "second-role",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales saves the shares; a team lead is refused a campaign's routing settings"
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "idempotence",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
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
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same 90% total is refused the same way — `routing.share_pct` unchanged"
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "happy",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "code": "S-LABEL-03.R8",
  "kind": "boundary",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "an inactive seller is out of the split — `crm_route_by_label` skips a seller who is not active (0227:161-199)"
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "refusal",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "no refusal: the inactive seller is skipped, never written to"
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "read-back",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "code": "S-LABEL-03.R8",
  "kind": "second-role",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "T: the team lead reads the same split without the inactive seller — the same routing rows"
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "idempotence",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": {
   "table": "routing",
   "column": "share_pct"
  },
  "roles": [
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
  "value": "a second import leaves the inactive seller with no lead — `leads.owner_id` never becomes theirs"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-LABEL · Labels and routing (generated)', () => {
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
