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
  "code": "O-DATA-01.R1",
  "kind": "happy",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "rendered ids equal `test_scalar('data_query',{filters})`; the count equals the true result count on the dates the filters name"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "boundary",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "refusal",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "read-back",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "rendered ids equal `test_scalar('data_query',{filters})`; the count equals the true result count on the dates the filters name"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "second-role",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "idempotence",
  "hook": [
   "#d-frows",
   "[data-testid=admin-data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "happy",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the result equals the intersection of the two filters, not the last one",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "boundary",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "refusal",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "read-back",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the result equals the intersection of the two filters, not the last one",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "second-role",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "idempotence",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-01.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "happy",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": {
   "table": "saved_filters",
   "column": "payload",
   "raw": "`saved_filters.payload` and the reapplied result set match exactly The screen applies its filters on change: there is no apply control and none is expected."
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "boundary",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "refusal",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "read-back",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": {
   "table": "saved_filters",
   "column": "payload",
   "raw": "`saved_filters.payload` and the reapplied result set match exactly The screen applies its filters on change: there is no apply control and none is expected."
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "second-role",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "idempotence",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "happy",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no filter set; the count equals the unfiltered total",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "boundary",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "refusal",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "read-back",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no filter set; the count equals the unfiltered total",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "second-role",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "idempotence",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_page"
   ],
   "raw": "order and paging equal `test_scalar('data_page',{sort,page})`; the sort survives the page"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_page"
   ],
   "raw": "order and paging equal `test_scalar('data_page',{sort,page})`; the sort survives the page"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-03.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "happy",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage['cols:<uid>']` and the restored columns after reload",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "boundary",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-03.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "refusal",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-03.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "read-back",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage['cols:<uid>']` and the restored columns after reload",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "second-role",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-03.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "idempotence",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-03.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: file named `crm-leads-YYYY-MM-DD.csv`, starts with the UTF-8 BOM, Arabic header row",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: file named `crm-leads-YYYY-MM-DD.csv`, starts with the UTF-8 BOM, Arabic header row",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the cell is neutralised for `=`, `+`, `-`, `@` and a leading tab; plain numbers untouched",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-04.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-04.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the cell is neutralised for `=`, `+`, `-`, `@` and a leading tab; plain numbers untouched",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-04.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-04.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "attempts",
   "column": "voided_at",
   "raw": "the file's attempt counts equal the screen: `attempts.voided_at` null rows per lead"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-04.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-04.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "attempts",
   "column": "voided_at",
   "raw": "the file's attempt counts equal the screen: `attempts.voided_at` null rows per lead"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-04.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-04.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "happy",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-05.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-05.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-05.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-05.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "happy",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads_data"
   ],
   "raw": "ids equal `test_scalar('team_leads_data',{team})` with the same filters, sort, paging and export"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-DATA-06.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-DATA-06.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads_data"
   ],
   "raw": "ids equal `test_scalar('team_leads_data',{team})` with the same filters, sort, paging and export"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-DATA-06.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-06.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's export holds their team's rows only.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-04.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-04.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's export holds their team's rows only.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-04.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-04.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A filtered export matches the count on screen.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DATA-04.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DATA-04.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A filtered export matches the count on screen.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DATA-04.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DATA-04.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-DATA · The data table and export (generated)', () => {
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
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
