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
  "code": "S-LABEL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `labels` row created, renamed, then gone",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `labels` row created, renamed, then gone",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-lbdel]",
   "#lb-add"
  ],
  "call": "`saveLabel()`, `deleteLabel()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: label_lead_count",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: label_lead_count",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-t=label-count]"
  ],
  "call": "`drawLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "happy",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: on failure the label, its `lead_labels` links and its `routing` rows all survive",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: on failure the label, its `lead_labels` links and its `routing` rows all survive",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-lbdel]"
  ],
  "call": "`deleteLabel()` with `test_fail_next`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for S-LABEL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for S-LABEL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "second-role",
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
  "skip": "the hook names no second role for S-LABEL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-02.R1",
  "kind": "idempotence",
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
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "happy",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: 60/40 splits ten as six and four.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: 60/40 splits ten as six and four.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "happy",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: With nobody eligible the lead stays in the pool, and both the screen and the exception list say why.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "boundary",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "refusal",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "read-back",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: With nobody eligible the lead stays in the pool, and both the screen and the exception list say why.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "second-role",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R5",
  "kind": "idempotence",
  "hook": [
   "#dist-mode"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "happy",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead changes a label's shares and is refused a campaign's routing settings.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "boundary",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "refusal",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "read-back",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead changes a label's shares and is refused a campaign's routing settings.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "second-role",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R6",
  "kind": "idempotence",
  "hook": [
   "#dist-mode",
   "[data-shp]"
  ],
  "call": "`applyLabelDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "happy",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Shares summing to 90% are refused and nothing is saved.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "boundary",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "refusal",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "read-back",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Shares summing to 90% are refused and nothing is saved.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "second-role",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R7",
  "kind": "idempotence",
  "hook": [
   "#share-total",
   "#dist-save"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "happy",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller receives no lead from the split.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "boundary",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LABEL-03.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "refusal",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LABEL-03.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "read-back",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller receives no lead from the split.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "second-role",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LABEL-03.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LABEL-03.R8",
  "kind": "idempotence",
  "hook": [
   "[data-shs]"
  ],
  "call": "`saveLabelShares()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LABEL-03.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
