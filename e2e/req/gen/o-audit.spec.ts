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
  "code": "O-AUDIT-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "lead_events"
   ],
   "raw": "rows newest first; the filter by person and date returns `test_rows('lead_events',{...})`"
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
  "code": "O-AUDIT-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": {
   "table": "lead_events",
   "column": "at"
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
  "value": "a date filter whose from and to are the same day returns only that day's rows"
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-AUDIT-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "lead_events"
   ],
   "raw": "rows newest first; the filter by person and date returns `test_rows('lead_events',{...})`"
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
  "code": "O-AUDIT-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=lead-audit]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead reads the trail of a lead in their team"
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`drawLeadAudit(lead,{person,from,to})`",
  "rb": {
   "table": "lead_events",
   "column": "event_type"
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
  "value": "reading the trail twice writes no new lead_events row"
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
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
  "code": "O-AUDIT-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
  "value": "a manager change writes one row with from_value the old manager and to_value the new one"
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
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
  "value": "an admin call made by the head of sales is refused and writes no audit row"
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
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
  "code": "O-AUDIT-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-audit]",
    "expect": "visible"
   }
  },
  "roles": [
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
  "value": "the head of sales reads the same audit table"
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`invokeAdmin()` role, manager, disable, enable, phone, reset",
  "rb": {
   "table": "audit_log",
   "column": "entity_id"
  },
  "roles": [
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
  "value": "repeating the same role change leaves one row, not two"
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an export with no filter still writes its row with the whole-scope filter summary and the full row count"
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an export whose audit row cannot be written is refused and no file is produced (app.js:4926-4934, logExport before the file)"
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' export writes its own row, separate from the owner's"
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "action"
  },
  "roles": [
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
    "click": "[data-crmadmin=open]"
   },
   {
    "click": "[data-testid=admin-tab-audit]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting the same filter twice writes two rows, one per export, and changes no lead"
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "happy",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one log row per handover: giver, receiver, count, time, reason",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-AUDIT-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-AUDIT-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one log row per handover: giver, receiver, count, time, reason",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-AUDIT-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-kind=distribution]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one log row per handover: giver, receiver, count, time, reason",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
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
  "code": "O-AUDIT-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
  "value": "the batch size changed from 10 to 8: one row holding from_value 10 and to_value 8"
 },
 {
  "code": "O-AUDIT-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-AUDIT-05.R1",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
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
  "code": "O-AUDIT-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=settings-log]",
    "expect": "visible"
   }
  },
  "roles": [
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
  "value": "the head of sales reads the same settings log as the owner"
 },
 {
  "code": "O-AUDIT-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=settings-log]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "audit_log",
   "column": "entity_id"
  },
  "roles": [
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
  "value": "saving the same setting value twice leaves one log row for that change"
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "audit_log",
   "column": "from_value"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
   "column": "from_value"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the last field the list names, the percentage split: a change from 60 to 70 leaves from_value 60 and to_value 70"
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
   "column": "field"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a change to a field the list does not name (the project) leaves no audit row"
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "audit_log",
   "column": "from_value"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller's own change to the result writes the row with their id and the manager reads it"
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "audit_log",
   "column": "entity_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same value twice leaves no second row for a field that did not change"
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
   "column": "lead_id",
   "raw": "the lead's rows go with it: `lead_events.lead_id` before the purge, and the refusal refused:has_sale when it has a sale"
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
  "code": "O-AUDIT-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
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
  "value": "a lead at 35 months still holds its rows; at 36 months the purge takes them with it"
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "sales",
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
  "value": "the purge is refused while the lead has a sale: the sale row keeps the lead and its rows"
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
   "column": "lead_id",
   "raw": "the lead's rows go with it: `lead_events.lead_id` before the purge, and the refusal refused:has_sale when it has a sale"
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
  "code": "O-AUDIT-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "dom": {
    "selector": "[data-testid=lead-audit]",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same rows before the purge"
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": {
   "table": "lead_events",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second purge pass over the same lead finds nothing left and deletes nothing more"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-AUDIT · Audit and logs (generated)', () => {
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
