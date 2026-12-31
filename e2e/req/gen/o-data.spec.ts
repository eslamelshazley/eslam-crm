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
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "rendered ids equal `test_scalar('data_query',{filters})`; the count equals the true result count on the dates the filters name (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "boundary",
  "hook": [
   "#d-frows",
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "table": "leads",
   "column": "entered_at"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a date filter whose from and to are the same day counts only that day"
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "refusal",
  "hook": [
   "#d-frows",
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=data-count]",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal on the filter path: every value in the bar is a query, and a filter that matches nothing paints the empty state instead of the whole table"
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "read-back",
  "hook": [
   "#d-frows",
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "rendered ids equal `test_scalar('data_query',{filters})`; the count equals the true result count on the dates the filters name (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "second-role",
  "hook": [
   "#d-frows",
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ]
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same table over the whole company and the same true count"
 },
 {
  "code": "O-DATA-01.R1",
  "kind": "idempotence",
  "hook": [
   "#d-frows",
   "[data-testid=data-count]"
  ],
  "call": "`dataQuery()`",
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "applying the same filter twice leaves the same count and returns to page one"
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "happy",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "the result equals the intersection of the two filters, not the last one: rendered ids equal `test_scalar('data_query',{filters})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "boundary",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two filters at once, seller plus DND: the result is their intersection, not the last one applied"
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "refusal",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "dom": {
    "selector": "#d-frows",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal on the combine path: two filters that match nothing together paint the empty state, and neither is dropped to keep the other answering"
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "read-back",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "the result equals the intersection of the two filters, not the last one: rendered ids equal `test_scalar('data_query',{filters})` (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "second-role",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "dom": {
    "selector": "#d-frows",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same intersection"
 },
 {
  "code": "O-DATA-01.R2",
  "kind": "idempotence",
  "hook": [
   "#d-frows"
  ],
  "call": "`dataQuery()`",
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "applying the second filter twice does not drop the first"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "boundary",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": {
   "table": "saved_filters",
   "column": "payload"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a saved set holding every filter, reapplied, returns exactly the rows it was saved with"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "second-role",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": {
   "table": "saved_filters",
   "column": "user_id"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a saved set belongs to its user: the head of sales' set does not appear in the owner's list"
 },
 {
  "code": "O-DATA-02.R1",
  "kind": "idempotence",
  "hook": [
   "#d-saved"
  ],
  "call": "`saveFilter()`, `applySnapshot()`",
  "rb": {
   "table": "saved_filters",
   "column": "name"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same filter set twice under one name leaves one saved_filters row"
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "happy",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "no filter set; the count equals the unfiltered total: equal `test_scalar('data_query')` count (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "boundary",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-data-count]",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "clearing with every filter set returns the unfiltered total: the boundary is no filter at all"
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "refusal",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "dom": {
    "selector": "#d-clear",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: «مسح الفلاتر» with nothing set is not an error; the press answers with the unfiltered table rather than a message"
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "read-back",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_query"
   ],
   "raw": "no filter set; the count equals the unfiltered total: equal `test_scalar('data_query')` count (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "second-role",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "table": "saved_filters",
   "column": "user_id"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' clear empties their own filter set, not the owner's"
 },
 {
  "code": "O-DATA-02.R2",
  "kind": "idempotence",
  "hook": [
   "#d-clear"
  ],
  "call": "`resetFilterValue()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-data-count]",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pressing clear twice leaves the unfiltered table and changes nothing more"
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
   "raw": "order and paging equal `test_scalar('data_page',{sort,page})`; the sort survives the page (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the last page: sorting by last call and paging to the final page keeps the order"
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=sort]",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal on the sort path: every sortable column sorts in both directions and the page controls stay on screen; nothing in the bar is refused"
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
   "raw": "order and paging equal `test_scalar('data_page',{sort,page})`; the sort survives the page (existence read: the runner checks the read answers, not that the screen agrees)"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "data_page"
   ]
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sorts by last call and pages without losing the order"
 },
 {
  "code": "O-DATA-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=sort]",
   "#d-next"
  ],
  "call": "`dataQuery({sort,page})`",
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "paging to the same page twice shows the same rows"
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "happy",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": {
   "dom": {
    "ls": "crm_datacols",
    "expect": "present"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "read-back",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": {
   "dom": {
    "ls": "crm_datacols",
    "expect": "present"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "second-role",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": {
   "table": "profiles",
   "column": "id"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the column set is per user: the head of sales' reload keeps their own set, not the owner's"
 },
 {
  "code": "O-DATA-03.R2",
  "kind": "idempotence",
  "hook": [
   "#d-cols"
  ],
  "call": "`saveCols()`",
  "rb": {
   "dom": {
    "ls": "crm_datacols",
    "expect": "present"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "recorded as a finding, not a gap to fill: the value is a downloaded CSV; the dom read-back cannot read a file - a test_scalar that returns the built file's name and first bytes would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the header row: the file starts EF BB BF and its first line carries «العميل» and «التليفون»"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "recorded as a finding, not a gap to fill: the value is a downloaded CSV; the dom read-back cannot read a file - a test_scalar that returns the built file's name and first bytes would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' export writes its own row naming their scope"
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
  "skip": "recorded as a finding, not a gap to fill: the value is a downloaded CSV; the dom read-back cannot read a file - a test_scalar that returns the built file's name and first bytes would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting the same filter twice writes two audit rows and no lead"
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
  "skip": "recorded as a finding, not a gap to fill: the neutralised cell is in the downloaded file - a test_scalar that returns the built file's text would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": {
   "table": "leads",
   "column": "full_name"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead named =cmd is written with a leading quote; +201012345678 and 12345 stay plain numbers"
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
  "rb": {
   "table": "leads",
   "column": "full_name"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "each of = + - @ and a leading tab is neutralised in the cell, so none of them can run as a formula"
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
  "skip": "recorded as a finding, not a gap to fill: the neutralised cell is in the downloaded file - a test_scalar that returns the built file's text would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`csvCell()`",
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' export neutralises the same cells"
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
  "skip": "recorded as a finding, not a gap to fill: the neutralised cell is in the downloaded file - a test_scalar that returns the built file's text would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting the same lead twice writes the same neutralised cell both times"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "attempts",
   "column": "voided_at"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead whose only attempt is voided exports with 0 calls"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "attempts",
   "column": "voided_at"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' file counts the same standing attempts"
 },
 {
  "code": "O-DATA-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "attempts",
   "column": "voided_at"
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
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting twice leaves the voided attempt out of both files"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the first label on a lead that carries none"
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
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a viewer without the label permission is not offered the picker on a data row"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-lblrow]"
  ],
  "call": "`openLblPickerFor(lead)`",
  "rb": {
   "dom": {
    "selector": "[data-lblrow]",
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
    "click": "[data-open-lead]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales adds a label from the same data row"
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
   "column": "added_at"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "adding the same label twice leaves one lead_labels row for that lead and label"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team of one seller: the table holds that seller's leads only"
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "dom": {
    "selector": "#toast",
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
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller filter naming someone outside the team is refused"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller never reads the team's table, only their own leads"
 },
 {
  "code": "O-DATA-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-row]"
  ],
  "call": "`dataQuery()`",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same team filter applied twice returns the same count"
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
  "skip": "recorded as a finding, not a gap to fill: the exported row set is the file",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team edge: a lead owned by a seller outside the team is not in the team lead's file"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "recorded as a finding, not a gap to fill: the exported row set is the file",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": {
   "table": "audit_log",
   "column": "action"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's file holds their team only while the owner's holds every team"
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
  "skip": "recorded as a finding, not a gap to fill: the exported row set is the file",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting the same filter twice writes two audit rows and moves no lead"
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
  "skip": "recorded as a finding, not a gap to fill: the file compared to the count on screen",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": {
   "table": "leads",
   "column": "id"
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
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a filter matching fewer rows than one page exports all of them, not the page size"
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "recorded as a finding, not a gap to fill: the file compared to the count on screen",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DATA-04.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`fetchAllDataRows()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=export]",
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
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' filtered export matches their own count on screen"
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
  "skip": "recorded as a finding, not a gap to fill: the file compared to the count on screen",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two exports of the same filter record the same row count in the audit row"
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
