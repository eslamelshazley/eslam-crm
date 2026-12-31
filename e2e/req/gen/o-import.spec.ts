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
  "code": "O-IMPORT-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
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
  "code": "O-IMPORT-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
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
  "code": "O-IMPORT-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-name]",
   "[data-testid=imp-vendor]",
   "[data-testid=imp-price]",
   "[data-testid=imp-kind]"
  ],
  "call": "`drawImport()` upload",
  "rb": {
   "table": "lists",
   "column": "name_ar"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "happy",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `labels` row created; the form stays open with the label selected",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "boundary",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "refusal",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "read-back",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `labels` row created; the form stays open with the label selected",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "second-role",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "idempotence",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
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
  "code": "O-IMPORT-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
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
  "code": "O-IMPORT-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "happy",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: same rules as the file path; `lists` and `leads` rows written",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "boundary",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "refusal",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "read-back",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: same rules as the file path; `lists` and `leads` rows written",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "second-role",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "happy",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: skipped and counted under the duplicate category; no second lead",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "boundary",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "refusal",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "read-back",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: skipped and counted under the duplicate category; no second lead",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "second-role",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "happy",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the five categories sum exactly to the rows read, with no overlap; a duplicate that is also a bad number counted once, as duplicate",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "boundary",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "refusal",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "read-back",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the five categories sum exactly to the rows read, with no overlap; a duplicate that is also a bad number counted once, as duplicate",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "second-role",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "happy",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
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
  "code": "O-IMPORT-04.R1",
  "kind": "boundary",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "refusal",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "read-back",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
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
  "code": "O-IMPORT-04.R1",
  "kind": "second-role",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "idempotence",
  "hook": [
   "#ci-ac-go",
   "#ci-ac-seller",
   "[data-implbl]"
  ],
  "call": "`addClient()` as the owner",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: imported, called, answered, meetings, held and sales, with cost per sale, attributed to the lead's source",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: imported, called, answered, meetings, held and sales, with cost per sale, attributed to the lead's source",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "intake_perf"
   ],
   "raw": "the counts and the per-hundred figures equal `test_scalar('intake_perf',{list})`"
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
  "code": "O-IMPORT-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-IMPORT-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-IMPORT-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "intake_perf"
   ],
   "raw": "the counts and the per-hundred figures equal `test_scalar('intake_perf',{list})`"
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
  "code": "O-IMPORT-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-IMPORT-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-IMPORT · Import and what a list produced (generated)', () => {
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
