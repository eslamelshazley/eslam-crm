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
   ],
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   ],
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-04.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-04.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` guard",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  },
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "happy",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "boundary",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "refusal",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "read-back",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "second-role",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-05.R3",
  "kind": "idempotence",
  "hook": [
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-06.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-06.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `resale_units` row; `resale_interests` row linking the lead; no review step",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `resale_units` row; `resale_interests` row linking the lead; no review step",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "happy",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "boundary",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "refusal",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "read-back",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "second-role",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "idempotence",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R2",
  "kind": "boundary",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "refusal",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-11.R2",
  "kind": "second-role",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-11.R2",
  "kind": "idempotence",
  "hook": [
   "#f-dp-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "needs_cil",
   "raw": "`lead_cil.needs_cil` true after reload"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "needs_cil",
   "raw": "`lead_cil.needs_cil` true after reload"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-13.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-13.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-13.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-13.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   ],
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-13.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-13.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   ],
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-13.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-13.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-13.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-14.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-14.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-14.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-14.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dnc-]"
  ],
  "call": "`toggleDnc(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-14.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-15.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-15.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-15.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-15.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-15.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=call-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-15.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=wa-]"
  ],
  "call": "link only",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-17.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-field]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `meetings` detail columns; the same values in the calendar day list",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-17.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-17.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `meetings` detail columns; the same values in the calendar day list",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-17.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-17.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: that row gone; the lead and the other roleplays unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: that row gone; the lead and the other roleplays unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lead_labels` row added; chips repainted",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lead_labels` row added; chips repainted",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-20.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   ],
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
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
  "code": "S-LEAD-21.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-21.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-21.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   ],
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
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
  "code": "S-LEAD-21.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-21.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-21.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-03.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-05.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-05.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-05.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-05.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-09.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A yes shows the prefilled mail, the photo control and «CIL اتبعت».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-12.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-12.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A yes shows the prefilled mail, the photo control and «CIL اتبعت».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-12.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-12.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "photo_path",
   "raw": "`lead_cil.photo_path`, `sent_at`; the row chip shows sent"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-LEAD-12.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-LEAD-12.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "photo_path",
   "raw": "`lead_cil.photo_path`, `sent_at`; the row chip shows sent"
  },
  "roles": [
   "S"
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
  "code": "S-LEAD-12.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-LEAD-12.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-12.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=wa-]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-LEAD-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-LEAD-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-LEAD-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
