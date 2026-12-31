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
  "code": "O-KPI-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_bounds"
   ],
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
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
  "code": "O-KPI-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_bounds"
   ],
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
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
  "code": "O-KPI-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "distinct_leads"
   ],
   "raw": "the company figure is distinct leads, not a sum: `test_scalar('distinct_leads',{company})`; the team and seller rows are their own column"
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
  "code": "O-KPI-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "distinct_leads"
   ],
   "raw": "the company figure is distinct leads, not a sum: `test_scalar('distinct_leads',{company})`; the team and seller rows are their own column"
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
  "code": "O-KPI-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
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
  "code": "O-KPI-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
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
  "code": "O-KPI-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: voided attempts absent from every figure; a no-answer lead counted called and not answered",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: voided attempts absent from every figure; a no-answer lead counted called and not answered",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: funnel",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: funnel",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: result_mix",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: result_mix",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "per-seller batches, distinct leads, answered, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})` for the team"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-KPI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-KPI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "per-seller batches, distinct leads, answered, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})` for the team"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-KPI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "tl_state"
   ],
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-KPI-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-KPI-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "tl_state"
   ],
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-KPI-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "the period's figures stay with the seller's state: `test_scalar('kpi_seller')` returns the row with its figures and `profiles.active` says the state"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-KPI-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-KPI-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "the period's figures stay with the seller's state: `test_scalar('kpi_seller')` returns the row with its figures and `profiles.active` says the state"
  },
  "roles": [
   "T"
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
  "code": "O-KPI-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-KPI-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: target_actual",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-06.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-06.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: target_actual",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-06.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-06.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_kpi_target",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "both sides equal the same definitions and range: `test_scalar('kpi_seller')` called once for each side"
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
  "code": "O-KPI-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-KPI-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-KPI-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "kpi_seller"
   ],
   "raw": "both sides equal the same definitions and range: `test_scalar('kpi_seller')` called once for each side"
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
  "code": "O-KPI-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-KPI-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-KPI-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-KPI · Numbers and targets (generated)', () => {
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
