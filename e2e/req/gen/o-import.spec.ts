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
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "price"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a list with no price: price stays null and the list still saves with its name, vendor and kind"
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
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "dom": {
    "selector": "[data-testid=imp-name]",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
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
   "table": "lead_labels",
   "column": "label_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "attaching the same label twice to one lead leaves one lead_labels row"
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "happy",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": {
   "table": "labels",
   "column": "name"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "boundary",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": {
   "table": "labels",
   "column": "name"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a label created inside the form is ticked and applied to this import"
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "refusal",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a label with no name is refused: «اكتب اسم الليبل» (crm-intake.js:1007)"
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "read-back",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": {
   "table": "labels",
   "column": "name"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "second-role",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": {
   "dom": {
    "selector": "#ci-lbl-add",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
 },
 {
  "code": "O-IMPORT-01.R2",
  "kind": "idempotence",
  "hook": [
   "#ci-lbl-add"
  ],
  "call": "`createLabel()` inside the form",
  "rb": {
   "table": "labels",
   "column": "name"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "creating the same label twice leaves one labels row"
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a three-column sheet: name, phone and project mapped, every other column Ignore"
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an import with no phone column mapped is refused"
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=imp-file]",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
 },
 {
  "code": "O-IMPORT-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=imp-file]",
   "[data-testid=imp-map]"
  ],
  "call": "`readWorkbook()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the same file twice offers the same sheets and maps the same columns"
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
  "skip": "recorded as a finding, not a gap to fill: needs an import run with no phone column mapped; the refusal is a toast and the count is compared across two reads",
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no phone column mapped: the boundary the refusal turns on"
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "text",
    "value": "ظبط عمود الموبايل الأول"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an import with no phone column mapped is refused and nothing is written"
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
  "skip": "recorded as a finding, not a gap to fill: needs an import run with no phone column mapped; the refusal is a toast and the count is compared across two reads",
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-map]"
  ],
  "call": "`importRows()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=imp-map]",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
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
  "skip": "recorded as a finding, not a gap to fill: needs an import run with no phone column mapped; the refusal is a toast and the count is compared across two reads",
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the refused import retried leaves the leads count unchanged"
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
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "01012345678, 00201012345678 and +201012345678 import as one lead in +20 form; +447700900123 keeps its own country code"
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
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "12345 fails the check and is refused and counted as a bad number, not imported"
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
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=imp-file]"
  ],
  "call": "`normalizePhone()` per row",
  "rb": {
   "dom": {
    "selector": "[data-testid=imp-file]",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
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
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "import"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the three written forms of one number leave one lead, not three"
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "happy",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "table": "leads",
   "column": "list_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "boundary",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one pasted line with comma-separated fields becomes one lead with its mapped fields"
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "refusal",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "table": "leads",
   "column": "list_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pasted line with no phone is refused"
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "read-back",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "table": "leads",
   "column": "list_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "second-role",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "dom": {
    "selector": "#ci-imp-text",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
 },
 {
  "code": "O-IMPORT-03.R1",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()` from pasted lines",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pasting the same line twice leaves one lead for that phone"
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "happy",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "boundary",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a phone already in the database, written in another form, still matches after normalisation"
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "refusal",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "suppression",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a phone on the suppression list is skipped and not imported"
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "read-back",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "second-role",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "dom": {
    "selector": "#ci-imp-text",
    "expect": "absent"
   }
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the owner imports: the head of sales' rail has no import screen"
 },
 {
  "code": "O-IMPORT-03.R2",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-text"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "importing the same file twice adds no second lead for any phone"
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "happy",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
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
  "code": "O-IMPORT-03.R5",
  "kind": "boundary",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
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
  "value": "a file whose rows are all good reports added = rows read with the other four at zero"
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "refusal",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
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
  "value": "a row that is both a duplicate and a bad number is counted once, as duplicate, and writes no lead"
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "read-back",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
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
  "code": "O-IMPORT-03.R5",
  "kind": "second-role",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "dom": {
    "selector": "#ci-imp-out",
    "expect": "absent"
   }
  },
  "roles": [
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
  "value": "only the owner imports: the head of sales' rail has no import screen"
 },
 {
  "code": "O-IMPORT-03.R5",
  "kind": "idempotence",
  "hook": [
   "#ci-imp-out"
  ],
  "call": "`importRows()`",
  "rb": {
   "table": "lists",
   "column": "row_count"
  },
  "roles": [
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
  "value": "importing the same file twice reports the same five counts, every row now a duplicate"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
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
  "value": "a lead created with a seller and one label: owner_id is the chosen seller and logged_by the owner"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "rb": {
   "dom": {
    "selector": "#ci-ac-go",
    "expect": "absent"
   }
  },
  "roles": [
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
  "value": "only the owner imports: a seller's rail has no import screen"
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
  "rb": {
   "table": "leads",
   "column": "phone_e164"
  },
  "roles": [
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
  "value": "saving the same lead twice leaves one leads row"
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "table": "lists",
   "column": "price"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "table": "lists",
   "column": "price"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a list with no sale yet: cost per sale has no divisor, the boundary the report has to hold"
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "table": "lists",
   "column": "price"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the list report is refused to a seller"
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "table": "lists",
   "column": "price"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-perf-table]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same report"
 },
 {
  "code": "O-IMPORT-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_report',{list})`",
  "rb": {
   "table": "sales",
   "column": "source_seller_id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=intake]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a sale of a lead that changed sellers counts once, to its source"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": {
   "table": "lists",
   "column": "row_count"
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
  "value": "two lists of the same size: the one with more answers ranks higher, on answers and not on rows imported"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-perf]",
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
  "value": "the head of sales reads the same rates"
 },
 {
  "code": "O-IMPORT-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-perf]",
   "[data-testid=intake-perf-table]"
  ],
  "call": "`test_scalar('list_rates',{list})`",
  "rb": {
   "table": "lists",
   "column": "row_count"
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
  "value": "the rates do not move on a second read of the same range"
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
