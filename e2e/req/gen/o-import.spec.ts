/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `lists` row with name, vendor, price, kind; the chosen labels on its leads",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-newlabel]"
  ],
  "call": "`createLabel()` inside the form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-newlabel]",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: sheets offered; every column mapped to a field or Ignore; the imported row count",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused; `leads` count unchanged",
  "setup": null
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
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": "the hook names no boundary value for O-IMPORT-02.R3",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": "the hook names no refusal path for O-IMPORT-02.R3",
  "setup": null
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
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": "the hook names no second role for O-IMPORT-02.R3",
  "setup": null
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "table": "leads",
   "column": "phone_e",
   "raw": "`leads.phone_e164` in +20 form or with its own country code; bad numbers counted and not imported"
  },
  "skip": "the hook does not say what a second identical action should leave behind for O-IMPORT-02.R3",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-paste]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-paste]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-report]"
  ],
  "call": "`importRows()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=imp-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=own-add]",
   "[data-testid=own-seller]",
   "[data-testid=own-labels]"
  ],
  "call": "`addClient()` as the owner",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` is the chosen seller; `lead_labels` written; `leads.logged_by` is the owner"
  },
  "skip": "hook not in the build: [data-testid=own-add], [data-testid=own-seller], [data-testid=own-labels]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=list-report]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=list-report]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-IMPORT · Import and what a list produced (generated)', () => {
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
