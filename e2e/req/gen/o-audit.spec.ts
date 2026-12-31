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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for O-AUDIT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "second-role",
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
  "skip": "the hook names no second role for O-AUDIT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R2",
  "kind": "idempotence",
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
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "actor_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-AUDIT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for O-AUDIT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-02.R1",
  "kind": "second-role",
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
  "skip": "the hook names no second role for O-AUDIT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "actor_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one log row with who, when and the filter set or range used",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-AUDIT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-AUDIT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one log row with who, when and the filter set or range used",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-AUDIT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-audit]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-log]"
  ],
  "call": "`crm_route_leads`, `crm_return_to_pool`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=dist-log]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "actor_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-AUDIT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-05.R1",
  "kind": "second-role",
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
  "skip": "the hook names no second role for O-AUDIT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "actor_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for O-AUDIT-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R3",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for O-AUDIT-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "from_value"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-AUDIT-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "from_value"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-AUDIT-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-AUDIT-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-AUDIT-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-AUDIT-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-audit]"
  ],
  "call": "`crm_save_result`, DND toggle, label change, split change",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-AUDIT-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
