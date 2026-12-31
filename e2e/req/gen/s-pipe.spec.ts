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
  "code": "S-PIPE-01.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "happy",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` closed; `localStorage['batch:<uid>']` absent"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R1",
  "kind": "boundary",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "refusal",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "read-back",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` closed; `localStorage['batch:<uid>']` absent"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R1",
  "kind": "second-role",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "idempotence",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "happy",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R3",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "refusal",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "read-back",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R3",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "idempotence",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "happy",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_count"
   ],
   "raw": "the two labels equal `test_scalar('batch_count')` and `test_scalar('owned_count')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R2",
  "kind": "boundary",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "refusal",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "read-back",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_count"
   ],
   "raw": "the two labels equal `test_scalar('batch_count')` and `test_scalar('owned_count')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R2",
  "kind": "second-role",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "idempotence",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at",
   "raw": "chip state follows `lead_cil.sent_at` null or set"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at",
   "raw": "chip state follows `lead_cil.sent_at` null or set"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: attempt voided for the caller within 2 minutes; refused for another seller and after 2 minutes",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: attempt voided for the caller within 2 minutes; refused for another seller and after 2 minutes",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ],
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ],
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   "#lead-search"
  ],
  "call": "`bindSearch()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ],
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-09.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-09.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-09.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ],
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-09.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-09.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-09.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ],
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ],
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-10.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "happy",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "`leads.future_note` after reload"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R2",
  "kind": "boundary",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "refusal",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "read-back",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "`leads.future_note` after reload"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R2",
  "kind": "second-role",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "idempotence",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-10.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ],
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ],
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-11.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "dom": {
    "selector": "[data-testid=empty-state]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "dom": {
    "selector": "[data-testid=empty-state]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-11.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ],
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-11.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-11.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ],
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-11.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-11.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ],
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ],
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-12.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-13.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `leads` count unchanged; `[data-testid=la-err]` text «موجود بالفعل»",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `leads` count unchanged; `[data-testid=la-err]` text «موجود بالفعل»",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-15.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-15.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-15.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R3",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-15.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-15.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R3",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-15.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "happy",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R1",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "refusal",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "read-back",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R1",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "idempotence",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-17.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-18.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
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
  "code": "S-PIPE-19.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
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
  "code": "S-PIPE-19.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-19.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the column is in the six lists, the data table and the CSV header",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the column is in the six lists, the data table and the CSV header",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-19.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-20.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-20.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at"
  },
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` null; the lead is in the pool count and ready"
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
  "code": "S-PIPE-20.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-20.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-20.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` null; the lead is in the pool count and ready"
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
  "code": "S-PIPE-20.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-20.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "pool_count"
   ],
   "raw": "`test_scalar('pool_count')` excludes a cooling lead; a batch of 10 is not short"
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
  "code": "S-PIPE-20.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-20.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-20.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "pool_count"
   ],
   "raw": "`test_scalar('pool_count')` excludes a cooling lead; a batch of 10 is not short"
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
  "code": "S-PIPE-20.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-20.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the warning is on screen and the assignment is written: `leads.owner_id` is the seller the lead was handed to"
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
  "code": "S-PIPE-21.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the warning is on screen and the assignment is written: `leads.owner_id` is the seller the lead was handed to"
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
  "code": "S-PIPE-21.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R6",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R6",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-01.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-01.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-01.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_union"
   ],
   "raw": "rendered lead ids equal `test_scalar('batch_union')`; 300 per page with `[data-testid=load-more]`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_union"
   ],
   "raw": "rendered lead ids equal `test_scalar('batch_union')`; 300 per page with `[data-testid=load-more]`"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-04.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-04.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-04.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-04.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "named query not in the hook layer: list_by_label",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "named query not in the hook layer: list_by_label",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Picking a label leaves only its leads; «كل الليبلز» restores all rows.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-08.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-08.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Picking a label leaves only its leads; «كل الليبلز» restores all rows.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-08.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-08.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lead appears in the list at once.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The lead appears in the list at once.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A result set in the same action lands the lead in the right tab with the clock running.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A result set in the same action lands the lead in the right tab with the clock running.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its source shows what the user typed, and an empty source is accepted.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its source shows what the user typed, and an empty source is accepted.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "[data-testid=la-phone]",
   "[data-testid=la-go]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead qa adds by hand shows qa as logged by, and a lead created by an import shows the importing account.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead qa adds by hand shows qa as logged by, and a lead created by an import shows the importing account.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The value cannot be changed from the panel, and changing the source leaves logged by as it was.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-14.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-14.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The value cannot be changed from the panel, and changing the source leaves logged by as it was.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-14.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-14.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-15.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-15.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-15.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R6",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-15.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-15.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R6",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-15.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no boundary value for S-PIPE-16.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no refusal path for S-PIPE-16.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no second role for S-PIPE-16.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-16.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no boundary value for S-PIPE-16.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no refusal path for S-PIPE-16.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook names no second role for S-PIPE-16.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-16.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead pulled twice starts its second batch at جديد with an attempt count of its own.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-17.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-17.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead pulled twice starts its second batch at جديد with an attempt count of its own.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-17.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-17.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The first batch's attempts read as their own group, and neither batch's state overwrites the other.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-17.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-17.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The first batch's attempts read as their own group, and neither batch's state overwrites the other.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-17.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-17.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-18.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-18.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no boundary value for S-PIPE-18.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no refusal path for S-PIPE-18.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook names no second role for S-PIPE-18.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-18.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_count"
   ],
   "raw": "the seller's open batch count is unchanged - `test_scalar('batch_count')` before and after the handover"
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
  "code": "S-PIPE-21.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for S-PIPE-21.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for S-PIPE-21.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "batch_count"
   ],
   "raw": "the seller's open batch count is unchanged - `test_scalar('batch_count')` before and after the handover"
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
  "code": "S-PIPE-21.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for S-PIPE-21.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-21.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R8",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead added by a seller with a follow-up result appears in his follow-up tab at once with the clock running.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R9",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R9",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead added by a seller with a follow-up result appears in his follow-up tab at once with the clock running.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R9",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R9",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its source field is whatever he typed, including empty.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-PIPE-22.R10",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-PIPE-22.R10",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its source field is whatever he typed, including empty.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-PIPE-22.R10",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-22.R10",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>(["S-PIPE-03.R3"]);

test.describe('S-PIPE · Lead pool, batches and pipeline (generated)', () => {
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
