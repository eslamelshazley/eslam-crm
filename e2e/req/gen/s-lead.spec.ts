/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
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
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`openPanel(i)`",
  "rb": {
   "missingQuery": "panel_boxes",
   "raw": "exactly one `#det-<i>` visible; its boxes equal `test_scalar('panel_boxes',{result})`"
  },
  "skip": "named query not in the hook layer: test_scalar(panel_boxes)",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-02.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box and DND tick visible; no other box",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-03.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` true; `dnc_reason` = the status name; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-03.R2, S-LEAD-03.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
 },
 {
  "code": "S-LEAD-04.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: budget, payment, type, area, CIL, note and callback visible",
  "setup": null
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
  "skip": null,
  "setup": null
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "skip": "the hook names no boundary value for S-LEAD-04.R2",
  "setup": null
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "skip": "the hook names no refusal path for S-LEAD-04.R2",
  "setup": null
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
  "skip": null,
  "setup": null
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "skip": "the hook names no second role for S-LEAD-04.R2",
  "setup": null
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
   "column": "status_code",
   "raw": "no `attempts` row; `lead_state.status_code` unchanged; message"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-04.R2",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-05.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#f-mtg-",
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-05.R4, S-LEAD-05.R5",
  "setup": null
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
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  }
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": "the hook names no boundary value for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  }
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": "the hook names no refusal path for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  }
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
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": null,
  "setup": {
   "row": "with-meetbox"
  }
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": "the hook names no second role for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  }
 },
 {
  "code": "S-LEAD-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meetbox]"
  ],
  "call": "`drawPanel(i)` with `meetings.held=true`",
  "rb": {
   "dom": {
    "selector": "[data-testid=meetbox]",
    "expect": "visible"
   },
   "raw": "dom [data-testid=meetbox] visible"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-05.R2",
  "setup": {
   "row": "with-meetbox"
  }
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `meetings` count still 1; `scheduled_at` updated",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "skip": "the hook names no boundary value for S-LEAD-06.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "skip": "the hook names no refusal path for S-LEAD-06.R1",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "skip": "the hook names no second role for S-LEAD-06.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-06.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "note box only; `leads.owner_id` unchanged"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-06.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)` then unit save",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-08.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: note box only",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "happy",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-09.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-",
   "#save-"
  ],
  "call": "`crm_save_result` with broker",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "«بروكر» present in the options; `leads.is_dnc` true; `leads.owner_id` null"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-09.R2, S-LEAD-09.R3",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R1",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result` with `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lead_state` unchanged, `attempts` count unchanged, `meetings` count unchanged",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-10.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `#toast` text «اتسجل»; `#det-<i>` hidden",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "happy",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "boundary",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "refusal",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "read-back",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "second-role",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
 },
 {
  "code": "S-LEAD-11.R1",
  "kind": "idempotence",
  "hook": [
   "#f-pay-"
  ],
  "call": "`applyResultVis(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: down-payment picker visible; its free-text box only for «أخرى»",
  "setup": null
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
  "skip": null,
  "setup": null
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "skip": "the hook names no boundary value for S-LEAD-11.R2",
  "setup": null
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "skip": "the hook names no refusal path for S-LEAD-11.R2",
  "setup": null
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
  "skip": null,
  "setup": null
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "skip": "the hook names no second role for S-LEAD-11.R2",
  "setup": null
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
   "column": "payment_type",
   "raw": "`lead_state.payment_type`, `down_payment_code`; repainted on reopen"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-11.R2",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-yes]"
  ],
  "call": "`saveCil(lead,true)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-yes]",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-12.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cil-mail]",
   "[data-testid=cil-photo]",
   "[data-testid=cil-sent]"
  ],
  "call": "`uploadCilPhoto()` then `markCilSent()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-12.R3, S-LEAD-12.R4",
  "setup": null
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
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": "the hook names no boundary value for S-LEAD-13.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": "the hook names no refusal path for S-LEAD-13.R1",
  "setup": null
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
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": "the hook names no second role for S-LEAD-13.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "attempts",
    "{lead_id",
    "voided:false}"
   ],
   "raw": "`test_rows('attempts',{lead_id,voided:false})` newest first; voided absent from list and count"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-LEAD-13.R1",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-times]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at",
   "raw": "`leads.last_attempt_at`, `lead_state.updated_at`, `leads.updated_at` shown as three values"
  },
  "skip": "hook not in the build: [data-testid=hist-times]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-13.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawPanel(i)` on a re-pulled lead",
  "rb": {
   "missingQuery": "attempts_by_batch",
   "raw": "groups equal `test_scalar('attempts_by_batch')`, newest batch first"
  },
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "happy",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "boundary",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "refusal",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "read-back",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "second-role",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R1",
  "kind": "idempotence",
  "hook": [],
  "call": "`toggleDnc(i)`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` written at once; tick reverts when `test_fail_next` fails the write"
  },
  "skip": "the hook names no selector for S-LEAD-14.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-14.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the blocked lead is absent from every batch",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "happy",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "boundary",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "refusal",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "read-back",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "second-role",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R1",
  "kind": "idempotence",
  "hook": [],
  "call": "link only",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`href` equals `tel:` plus `leads.phone_e164`"
  },
  "skip": "the hook names no selector for S-LEAD-15.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R3",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-15.R4, S-LEAD-15.R5",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "happy",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "boundary",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "refusal",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "read-back",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "second-role",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
 },
 {
  "code": "S-LEAD-16.R1",
  "kind": "idempotence",
  "hook": [],
  "call": "link only",
  "rb": null,
  "skip": "the hook names no selector for S-LEAD-16.R1",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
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
   "column": "held",
   "raw": "fields disabled while `meetings.held` false; enabled after the tick"
  },
  "skip": "hook not in the build: [data-testid=meet-field]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-17.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-save]"
  ],
  "call": "`saveMeetingExtras()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=meet-save]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-LEAD-18.R3, S-LEAD-18.R4",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-del]"
  ],
  "call": "`deleteRoleplay()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rp-del]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
 },
 {
  "code": "S-LEAD-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lbl-add]"
  ],
  "call": "`setLeadLabels()`",
  "rb": {
   "missingElement": "[data-testid=lbl-add]",
   "raw": "dom [data-testid=lbl-add]"
  },
  "skip": "hook not in the build: [data-testid=lbl-add]",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `suppression` row for the phone; the lead is never pulled again",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
 },
 {
  "code": "S-LEAD-21.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "missingQuery": "final_state",
   "raw": "`test_scalar('final_state',{result})` matches the final-states table: keep, return, block"
  },
  "skip": "named query not in the hook layer: test_scalar(final_state)",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: No other box is visible for «مش مهتم».",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: Saving «مش مهتم» leaves the lead on the DND list with the status as its reason.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: A save with no meeting time is refused and nothing is written.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The meeting shows on the calendar at that time and the lead is in the meeting tab.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The option exists in the picker and its chip appears on the row.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: The lead is nobody's and it is on the blocked list.",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "rb": null,
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=cil-mail], [data-testid=cil-photo], [data-testid=cil-sent]",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R4",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing either without saving writes no attempt.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-15.R5",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Pressing the call button and saving records one attempt with channel call; pressing WhatsApp last records whatsapp.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The author's roleplay reads back on that lead under their own name.",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 },
 {
  "code": "S-LEAD-18.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rp-dev]"
  ],
  "call": "`saveRoleplay()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The other agent sees the shared roleplay under «رول بلاي مشترك معاك».",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-LEAD · The panel and its results (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* every scenario the runner can seed comes back out here, in the same run: a batch left
       open, or a lead left in the private pool, is shared state somebody else is reading */
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a 1,600-case file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
