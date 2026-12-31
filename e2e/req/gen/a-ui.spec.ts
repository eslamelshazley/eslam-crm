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
  "code": "A-UI-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: panel_field_dupes",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: panel_field_dupes",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the eight `data-box` values in DOM order equal the fixed order",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the eight `data-box` values in DOM order equal the fixed order",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#f-callback-<i>` or `#f-mtg-<i>` and `#save-<i>` both inside the viewport",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#f-callback-<i>` or `#f-mtg-<i>` and `#save-<i>` both inside the viewport",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: three labelled rows in that order under the meeting time",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: three labelled rows in that order under the meeting time",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the three title arrays are identical",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the three title arrays are identical",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box][data-empty=1]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=box][data-empty=1]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-08.R1",
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-08.R1",
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-08.R1",
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-08.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-08.R1",
  "setup": {
   "row": "with-chips"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: «جديد» shows بيانات الليد, النتيجة and الملاحظة; switching to «مهتم ومتابعة» adds الاهتمام, CIL and المتابعة in their fixed places.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: «جديد» shows بيانات الليد, النتيجة and الملاحظة; switching to «مهتم ومتابعة» adds الاهتمام, CIL and المتابعة in their fixed places.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A self-added lead outside a batch still offers the picker.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-UI-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A self-added lead outside a batch still offers the picker.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-UI-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-UI-03.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-UI-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('A-UI · The lead panel (generated)', () => {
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
