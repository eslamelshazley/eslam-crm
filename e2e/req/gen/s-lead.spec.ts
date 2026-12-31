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
  "code": "S-LEAD-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one panel at a time — `openPanel(i)` closes the previous `#det-<i>`; the boxes equal `test_scalar('panel_boxes',{result})`"
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: opening a second lead replaces the first panel instead of refusing"
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead opens the same lead from the team's pipeline — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_boxes"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second open of the same lead leaves one panel — the same `#det-<i>`, not two"
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"history\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-02.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«جديد» shows the note box and the DND tick only — `applyResultVis(i)` against `test_scalar('panel_boxes',{result:'new'})`"
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the other boxes are hidden, not disabled"
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"history\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-02.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same boxes on the same lead — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second apply leaves the same boxes — visibility is recomputed from the result, not toggled twice"
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"interest\"]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "budget, payment, type, area, CIL, note and the next-call time — `test_scalar('panel_boxes',{result:'interested'})`"
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal for the boxes; the save needs a callback: `refused:callback_required` «حدد معاد المكالمة الجاية الأول»"
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"interest\"]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same boxes — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second apply leaves the same boxes — recomputed from the result, not doubled"
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an empty next-call time is the boundary — the guard at app.js:3265 fires before the call"
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "client guard → «حدد معاد المكالمة الجاية الأول» (`err.callback_required`); the server repeats it as `refused:callback_required`"
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the lead still at its old status — `lead_state.status_code` unchanged and no `attempts` row"
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save with no callback is refused the same way — nothing written, `attempts` count unchanged"
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`meetings.held = true` keeps the details box and opens its fields — `[data-testid=meetbox]`"
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the box is a state of `meetings.held`; a save without a meeting raises `refused:meeting_required`"
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same held meeting and its details — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «الميتنج تم» leaves one `meetings` row — `held` true once"
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "happy",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R3",
  "kind": "boundary",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one `meetings` row per lead — a changed time updates `scheduled_at`, it does not insert"
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "refusal",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the update writes; a write against a missing lead raises `refused:lead_not_found`"
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "read-back",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R3",
  "kind": "second-role",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same single meeting in the calendar day list — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "idempotence",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save with a new time leaves one `meetings` row carrying the new `scheduled_at`"
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-06.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«اهتمام مستقبلي» shows the note box only and keeps `leads.owner_id`, so the lead stays reachable with no open batch"
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the result keeps the lead; a stale panel raises `refused:stale_save`"
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-06.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same lead in the future-interest tab — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `lead_state` row and `leads.owner_id` unchanged"
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "code": "S-LEAD-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "value": "«حط وحدة جديدة» opens the unit form with the lead attached — `openResaleForLead(lead)` writes `resale_units` and `resale_interests` with no review step"
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "value": "no refusal for a seller: the unit saves directly; a missing unit field raises `refused:deal_field_required`"
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "code": "S-LEAD-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "value": "H: the head of sales reads the same unit and its interested client — pm 'Resale unit [read, other record]' = 1 for H, 0 for S1 on another seller's"
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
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
  "value": "a second save of the same unit leaves one `resale_units` row and one `resale_interests` link"
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"when\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-08.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«رقم غلط» shows the note box only — no rich, callback or meeting box (`applyResultVis`)"
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal for the boxes; the save blocks the number (D4) and a seller cannot lift it — `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"when\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-08.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same panel and the blocked number — pm 'DND and the blocked-number list [read, other record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `suppression` row — the number is blocked once"
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-10.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one transaction: status, attempt and meeting move together — `crm_save_result` (0235), so a failure writes none of them"
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_save_result` refuses `refused:attempt_cap`, `refused:stale_save`, `refused:callback_required` and `refused:meeting_required`; the build carries no failure-injection hook (`test_fail_next` is not in it)"
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-10.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same unchanged state after a failed save — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save after a failure is the same call: `attempts` and `meetings` counts unchanged"
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-10.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the panel closes and «اتسجل» toasts — `#toast` text after a successful save and `#det-<i>` hidden"
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a failed save keeps the panel open with `err.<code>` instead of closing it"
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-10.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the new status on the row — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same result leaves one `attempts` row and the panel closed again"
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "happy",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[id^=\"dpwrap-\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R1",
  "kind": "boundary",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the down-payment picker only for تقسيط, its free-text box only for «أخرى» — `applyResultVis(i)`"
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "refusal",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: switching payment to cash hides and clears the band rather than saving a stale one"
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "read-back",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "dom": {
    "selector": "[id^=\"dpwrap-\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R1",
  "kind": "second-role",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same payment and down payment — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "idempotence",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second switch to cash leaves the down payment cleared, not doubled"
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "happy",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R2",
  "kind": "boundary",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`lead_state.payment_type` and `down_payment_code` repaint on reopen — the band and the free text are stored as chosen"
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "refusal",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the values are stored; a stale panel raises `refused:stale_save`"
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "read-back",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R2",
  "kind": "second-role",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same values — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "idempotence",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `lead_state` row carrying the last values"
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the answer lives on `lead_cil.needs_cil` and survives a reload — `saveCil(lead,true)`"
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the answer writes; a write against a missing lead raises `refused:lead_not_found`"
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same answer — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «yes» leaves one `lead_cil` row — the same row is updated"
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "voided attempts are out of both list and count — `voided_at` (0224); `test_rows('attempts',{lead_id,voided:false})` newest first"
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the list is a read; voiding after the window is refused `refused:undo_window`"
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same history — pm 'Attempt and call history [read, own record]' = 1 for T1, 0 for S1 on another seller's"
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second void of the same attempt is refused `refused:attempt_not_found` — the list stays as it was"
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "three separate values: `leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` — the update time is the newest of the three"
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the three are read from their own columns; one timestamp standing for another is the defect the requirement names"
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same three times — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "lead_state",
   "column": "updated_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the same three values — no column is overwritten by another"
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one group per batch, newest first — the groups equal `test_scalar('attempts_by_batch')`"
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the groups are a read; a lead pulled once has one group"
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same groups — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "attempts_by_batch"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the same groups — one group per batch and no attempt counted twice"
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the tick writes `leads.is_dnc` at once and reverts if the write fails — `toggleDnc(i)` then `crm_set_dnc`"
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_dnc` refuses `refused:not_yours` and `refused:lead_not_found`; the tick reverts to its old state"
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same DND — pm 'DND and the blocked-number list [read, other record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tick unticks it — one flag on one column, `leads.is_dnc` false again"
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a blocked lead is out of `lead_pool` (0158: `coalesce(l.is_dnc,false) = false`), so no pull can hand it out"
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "not refused, filtered: the pull never sees it; an empty pool answers `refused:pool_empty`"
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's pool figure excludes it too — the same view"
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull leaves it out again — `is_dnc` unchanged and no `batch_leads` row for it"
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-15.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`href` is `tel:` plus `leads.phone_e164`, stored in +20 form — a number it cannot normalise is refused at the add"
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_add_lead` refuses a number it cannot normalise: `refused:bad_phone` («That number is not valid»)"
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-15.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same number and the same link on the lead — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one link with the same `href` — the row is repainted from `leads.phone_e164`"
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `href` equals `https://wa.me/` plus the digits of the phone",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": {
   "dom": {
    "selector": "[data-act=whatsapp]",
    "expect": "attr",
    "name": "href",
    "value": "https://wa.me/"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the link is https://wa.me/ plus the digits of the number"
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-16.R1",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `href` equals `https://wa.me/` plus the digits of the phone",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": {
   "dom": {
    "selector": "[data-act=whatsapp]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's panel carries the same link"
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `href` equals `https://wa.me/` plus the digits of the phone",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the fields stay locked while `meetings.held` is false and open after the tick — `[data-testid=meet-field]`"
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the lock is a state of `held`; saving extras on an unheld meeting writes nothing"
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same locked fields — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tick leaves the fields open once — `meetings.held` true, not a second meeting"
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the details land on the `meetings` row and read back in the day list (`[data-testid=cal-day-meet]`)"
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the details write onto the meeting; a missing meeting raises `refused:lead_not_found`"
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same feedback line in the day list — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one meeting row carrying the last details"
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "the author or a manager deletes one roleplay — the `roleplays_delete` policy (`author_id = auth.uid() or is_owner() or same_team(author_id)`)"
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "another seller's roleplay is not deletable: the policy's `using` refuses it and the row stays"
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "T: a team lead deletes a roleplay on their team's lead through `same_team` — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "a second delete leaves nothing more to delete — the row is gone, the lead and the other roleplays unchanged"
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "code": "S-LEAD-19.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "finding": null,
  "value": "a boss adds and removes labels on any visible lead — `setLeadLabels()`; `canLabelLeads()` is true for the owner and the team lead (app.js:3684)"
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "finding": null,
  "value": "a seller is refused «تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس» (`err.label_edit`) on the same control"
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "code": "S-LEAD-19.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "finding": null,
  "value": "S: the seller sees no add control, and the forced `test_force('lead_labels','add','seller',<lead>)` is refused with the same sentence"
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "finding": null,
  "value": "a second add of the same label leaves one `lead_labels` row — the pair is unique"
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=lbl-add]",
    "expect": "hidden"
   }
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
  "code": "S-LEAD-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the control is absent for a seller: `canLabelLeads()` is false for role seller (app.js:3684)"
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`err.label_edit` «تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس»; a forced `test_force('lead_labels','add','seller',<lead>)` is refused with it"
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=lbl-add]",
    "expect": "hidden"
   }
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
  "code": "S-LEAD-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead has the control and the write — `canLabelLeads()` true, pm 'Labels on a lead [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second forced add is refused the same way — `lead_labels` unchanged"
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-20.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«رقم غلط» writes a `suppression` row for the phone (D4), and `lead_pool` excludes that phone (0158)"
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "lifting is not the seller's: `crm_lift_block` refuses `refused:seller_cannot_lift` «فك الحظر للإدارة بس»"
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-20.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales lifts the block with `crm_lift_block`; a seller is refused `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `suppression` row — the number is blocked once and never pulled again"
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the D4 table per result: keep (follow-up, meeting, future interest), return (new, broker, resale, not interested), block (not interested, wrong number, broker) — `test_scalar('final_state',{result})`"
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: each result produces its own state; a block is lifted only by `crm_lift_block`, which refuses a seller `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner reads the same final state on the data table and the blocked list — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O"
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "final_state"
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same result leaves the same state — one `lead_state` row and one `suppression` row where the table blocks"
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"interest\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-03.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«مش مهتم» shows the note box only — `applyResultVis(i)` against `test_scalar('panel_boxes',{result})`"
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal for the boxes; the save's own refusal on a stale panel is `refused:stale_save`"
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"interest\"]",
    "expect": "hidden"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-03.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same panel for the lead — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of «مش مهتم» leaves one `attempts` row and one `lead_state` — no second result row"
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-03.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the block carries the status name as its reason — `leads.dnc_reason` plus a `suppression` row for the phone"
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "lifting it is refused to a seller: `crm_lift_block` → `refused:seller_cannot_lift` «فك الحظر للإدارة بس»"
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-03.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales or the owner lifts the block — `crm_lift_block` refuses a seller `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `suppression` row for the phone — the block is written once"
 },
 {
  "code": "S-LEAD-05.R4",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R4",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an empty meeting time is the boundary — the guard at app.js:3266 fires before the call"
 },
 {
  "code": "S-LEAD-05.R4",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "client guard → «حدد معاد الميتنج الأول» (`err.meeting_required`); the server repeats `refused:meeting_required`"
 },
 {
  "code": "S-LEAD-05.R4",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R4",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the lead unchanged — no `meetings` row and `lead_state.status_code` as it was"
 },
 {
  "code": "S-LEAD-05.R4",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save with no time is refused the same way — nothing written"
 },
 {
  "code": "S-LEAD-05.R5",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R5",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the `meetings` row is written in the same save as the result — `crm_save_result` (0235)"
 },
 {
  "code": "S-LEAD-05.R5",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the pair is written together; a stale panel raises `refused:stale_save`"
 },
 {
  "code": "S-LEAD-05.R5",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-05.R5",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same meeting in the meeting tab and on the calendar — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-05.R5",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `meetings` row — the time updates, no second meeting"
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-09.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«بروكر» is one of the picker's options and its chip paints on the row — `#f-status-<i>` options"
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the option is offered and the save writes; a stale panel raises `refused:stale_save`"
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-09.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same broker chip — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of «بروكر» leaves one `lead_state` row and one block"
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-09.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the D4 row for «بروكر»: a `suppression` row with the status as its reason, and `leads.owner_id` null"
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "lifting it is the head of sales' or the owner's — `crm_lift_block` refuses a seller `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-09.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales lifts the block with `crm_lift_block`; a seller is refused `refused:seller_cannot_lift`"
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `suppression` row and `leads.owner_id` still null"
 },
 {
  "code": "S-LEAD-12.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"cil\"]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a yes paints the prefilled mail, `[data-testid=cil-photo]` and «CIL اتبعت» — `lead_cil.needs_cil` true"
 },
 {
  "code": "S-LEAD-12.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the controls follow the answer; a photo upload with no lead raises `refused:lead_not_found`"
 },
 {
  "code": "S-LEAD-12.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"cil\"]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same controls and the marked chip — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-12.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second yes leaves one `lead_cil` row and the same controls"
 },
 {
  "code": "S-LEAD-12.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "«CIL اتبعت» writes `lead_cil.sent_at` and the row chip marks; the photo lands in `lead_cil.photo_path`"
 },
 {
  "code": "S-LEAD-12.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the marks write; a write against a missing lead raises `refused:lead_not_found`"
 },
 {
  "code": "S-LEAD-12.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the marked chip — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-LEAD-12.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «CIL اتبعت» leaves one `sent_at` — the same row is written again"
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "attempts",
   "column": "channel"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pressing call without saving writes no attempt"
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "attempts",
   "column": "lead_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot write an attempt on another seller's lead"
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "attempts",
   "column": "channel"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's panel writes no attempt either"
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "attempts",
   "column": "channel"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pressing call and then saving records one attempt with channel call"
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-15.R5",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "attempts",
   "column": "channel"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's save records the channel too"
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=call-]",
   "[data-testid=wa-]",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "one roleplay per lead and author — `roleplays.author_id` with the lead, saved by `saveRoleplay()`"
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "no refusal: the save writes; another author's roleplay is not editable under the same policy"
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "T: the team lead reads the same roleplay under the author's name (`same_team` on the read policy)"
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "a second save by the same author leaves one roleplay row for that lead and author"
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "a shared roleplay names the other agent (`roleplays.with_id`) and shows under «رول بلاي مشترك معاك»"
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "no refusal: the share writes; the read policy admits the named agent (`with_id = auth.uid()`)"
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "code": "S-LEAD-18.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "T: the team lead reads it through `same_team`; the named agent reads it through `with_id`"
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": {
   "table": "roleplays",
   "column": "author_id"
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
  "value": "a second save leaves one shared roleplay for the same pair, not two"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-LEAD · The panel and its results (generated)', () => {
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
