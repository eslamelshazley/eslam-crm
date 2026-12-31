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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "table": "batches",
   "column": "opened_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a one-day range from and to the same Cairo date counts only that day; the 7-day window is the 168 hours before now"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=kpi-range]",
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same range bounds"
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "table": "batches",
   "column": "opened_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "re-selecting the same range returns the same counts"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "value": "a lead held by two sellers appears in both seller rows and once in the company total"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-kpi-total]",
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
  "value": "the head of sales reads the same distinct company figure"
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-total]",
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "leads",
   "column": "id"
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
  "value": "reading the total twice returns the same distinct count, never a sum of the rows"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead with only a «مردش» attempt counts as called and not answered; a lead answered «رقم غلط» raises answered and not qualified"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-kpi-row]",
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same seller row"
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same range read twice returns the same columns"
 },
 {
  "code": "O-KPI-02.R2",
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
   "raw": "voided attempts absent from every figure; a no-answer lead counted called and not answered: equal `test_scalar('kpi_seller')` (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a «مردش» lead raises calls and not answered"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-02.R2",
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
   "raw": "voided attempts absent from every figure; a no-answer lead counted called and not answered: equal `test_scalar('kpi_seller')` (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-kpi-row]",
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same count"
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "re-reading the range leaves the no-answer count as it was"
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "funnel"
   ],
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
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
  "code": "O-KPI-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=funnel-step]",
    "expect": "count",
    "value": "6"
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
  "value": "the funnel holds six rows, one per step from pulled to sale"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "funnel"
   ],
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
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
  "code": "O-KPI-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "funnel"
   ]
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
  "value": "the team lead reads the same six steps and five rates for their own team"
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "meetings",
   "column": "id"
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
  "value": "reading the funnel twice returns the same six steps and five rates"
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "result_mix"
   ],
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
  "code": "O-KPI-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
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
  "value": "a seller's row shows the count of each result it recorded in the period"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "result_mix"
   ],
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
  "code": "O-KPI-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "result_mix"
   ]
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
  "value": "the team lead reads the same result mix for their own sellers"
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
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
  "value": "the mix does not double on a second read"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "batches",
   "column": "seller_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team of one seller: the row equals the company screen's row for that seller on the same range"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-kpi-row]",
    "expect": "visible"
   }
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same seller row on the company screen"
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "batches",
   "column": "seller_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the team screen twice returns the same figures"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "batches",
   "column": "status"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller with no open batch reads 0, not blank"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-kpi-pool]",
    "expect": "visible"
   }
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner reads the same pool count beside the rows"
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-pool]",
   "[data-testid=admin-kpi-row] [data-col=open-batch-leads]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "batches",
   "column": "status"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading twice leaves the pool count the same"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller deactivated mid-month still shows that month's numbers with the «موقوف» mark"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same row with its state"
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the figures do not change when the seller is deactivated again"
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "target_actual"
   ],
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
  "seed": "test_seed_kpi_target",
  "finding": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "table": "targets",
   "column": "target_value"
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
  "seed": "test_seed_kpi_target",
  "finding": null,
  "value": "a target of 40 meetings against 32 actual shows 80%"
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "dom": {
    "selector": "#toast",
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
  "seed": "test_seed_kpi_target",
  "finding": null,
  "value": "a target that is not a number, or is below zero, is refused: «قيمة التارجت» (crm-admin.js:990)"
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "target_actual"
   ],
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
  "seed": "test_seed_kpi_target",
  "finding": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "target_actual"
   ]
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
  "seed": "test_seed_kpi_target",
  "finding": null,
  "value": "the team lead reads the same target and the same share met for their team"
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "table": "targets",
   "column": "period_month"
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
  "seed": "test_seed_kpi_target",
  "finding": null,
  "value": "saving the same monthly target twice leaves one targets row for that seller and month"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": {
   "table": "batches",
   "column": "opened_at"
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two months side by side: the same figure reads the same in both columns"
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-compare]",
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead compares their team on the same definitions"
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": {
   "table": "batches",
   "column": "opened_at"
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
    "rail": "kpi"
   },
   {
    "click": "[data-testid=admin-tab-numbers]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "repeating the same comparison returns the same two sides"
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
