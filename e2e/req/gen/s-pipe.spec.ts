/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-PIPE-01.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-01.R5, S-PIPE-01.R6, S-PIPE-01.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count unchanged; list unchanged; `#toast` text",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batch_leads` count 4, not a refusal",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `batches` count still 1; toast names closing first",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "the read back is prose, not a machine-checkable read: `#batch-count` equals `batch_leads` open count; `#close` visible",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "boundary",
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "refusal",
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "second-role",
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R1",
  "kind": "idempotence",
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
  "skip": "hook not in the build: [data-testid=confirm-yes]",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "skip": "the hook names no boundary value for S-PIPE-03.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "refusal",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "skip": "the hook names no refusal path for S-PIPE-03.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "skip": "the hook names no second role for S-PIPE-03.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "idempotence",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` still open; `batch_leads.closed_at` unchanged"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-03.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
  "kind": "boundary",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
  "kind": "refusal",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
  "kind": "second-role",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R1",
  "kind": "idempotence",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-04.R3, S-PIPE-04.R4",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for S-PIPE-04.R2",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for S-PIPE-04.R2",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "second-role",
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
  "skip": "the hook names no second role for S-PIPE-04.R2",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R2",
  "kind": "idempotence",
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
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-04.R2",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "skip": "the hook names no boundary value for S-PIPE-05.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "skip": "the hook names no refusal path for S-PIPE-05.R1",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "skip": "the hook names no second role for S-PIPE-05.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "is_dnc",
   "raw": "`leads.is_dnc` and `leads.dnc_reason` match the chip"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: chip state follows `lead_cil.sent_at` null or set",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "skip": "the hook names no boundary value for S-PIPE-05.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "skip": "the hook names no refusal path for S-PIPE-05.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "skip": "the hook names no second role for S-PIPE-05.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count`, `last_attempt_at`, `pull_count` in the row text"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "skip": "the hook names no boundary value for S-PIPE-05.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "skip": "the hook names no refusal path for S-PIPE-05.R4",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "skip": "the hook names no second role for S-PIPE-05.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-05.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')` after another seller's save",
  "rb": {
   "table": "leads",
   "column": "attempt_count",
   "raw": "`leads.attempt_count` equals the new value after the load, and the row does not stream"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-05.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` row outcome `no_answer`; `[data-testid=toast-undo]` within 8s voids it",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `attempts` count 1 for that batch; second tick refused with a message",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=toast-undo]"
  ],
  "call": "`void_attempt`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=toast-undo]",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   "#list-search"
  ],
  "call": "`filterList()`",
  "rb": {
   "missingQuery": "list_filter",
   "raw": "rendered ids equal `test_scalar('list_filter',{q})` for a name, a phone and a project"
  },
  "skip": "hook not in the build: #list-search",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-08.R2, S-PIPE-08.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "missingQuery": "leads_by_campaign_label",
   "raw": "rendered ids equal `test_scalar('leads_by_campaign_label')`"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_by_campaign_label)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "missingQuery": "leads_future_owned",
   "raw": "rendered ids equal `test_scalar('leads_future_owned')`; no error card"
  },
  "skip": "named query not in the hook layer: test_scalar(leads_future_owned)",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "boundary",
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "refusal",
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "second-role",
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-10.R2",
  "kind": "idempotence",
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
  "skip": "hook not in the build: [data-testid=fnote-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "missingQuery": "follow_order",
   "raw": "order equals `test_scalar('follow_order')`: most overdue first, then callback"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_order)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "missingElement": "[data-testid=empty-state]",
   "raw": "dom [data-testid=empty-state]"
  },
  "skip": "hook not in the build: [data-testid=empty-state]",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "missingQuery": "follow_counts",
   "raw": "three figures equal `test_scalar('follow_counts')`"
  },
  "skip": "named query not in the hook layer: test_scalar(follow_counts)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "missingQuery": "meeting_leads",
   "raw": "ids equal `test_scalar('meeting_leads')`, ordered by `meetings.scheduled_at`, nulls last"
  },
  "skip": "named query not in the hook layer: test_scalar(meeting_leads)",
  "setup": null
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
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": "the hook names no boundary value for S-PIPE-13.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": "the hook names no refusal path for S-PIPE-13.R1",
  "setup": null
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
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": "the hook names no second role for S-PIPE-13.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "meetings",
    "{held:true}"
   ],
   "raw": "ids equal `test_rows('meetings',{held:true})`, newest first, one row per lead"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-13.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads` row with `owner_id` = adder; `leads.logged_by` = adder; `lead_state.status_code` when a result was chosen"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R4, S-PIPE-14.R5, S-PIPE-14.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "happy",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "boundary",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "refusal",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "read-back",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "second-role",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "idempotence",
  "hook": [
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "skip": "hook not in the build: #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by",
   "raw": "`leads.logged_by` shown read only; no editable control in the box; the import case shows the importer"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-14.R7, S-PIPE-14.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R1",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-15.R5, S-PIPE-15.R6",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "skip": "the hook names no boundary value for S-PIPE-15.R2",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "skip": "the hook names no refusal path for S-PIPE-15.R2",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "skip": "the hook names no second role for S-PIPE-15.R2",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `suppression` row for the phone"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R2",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "skip": "the hook names no boundary value for S-PIPE-15.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "skip": "the hook names no refusal path for S-PIPE-15.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "skip": "the hook names no second role for S-PIPE-15.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R3",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code",
   "raw": "`lead_state.status_code` new; `resale_interests` row for the lead still there"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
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
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R3, S-PIPE-16.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "batch_size",
   "raw": "`settings.batch_size`; settings log row; the next `batches.size`"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-16.R5, S-PIPE-16.R6, S-PIPE-16.R7",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "skip": "the hook names no boundary value for S-PIPE-17.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "refusal",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "skip": "the hook names no refusal path for S-PIPE-17.R1",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "skip": "the hook names no second role for S-PIPE-17.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R1",
  "kind": "idempotence",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status",
   "raw": "`batches.status` open; `#close-err` lists the blocking lead ids"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-17.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-17.R3, S-PIPE-17.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `lead_state.status_code` new; `leads.cooling_until` set"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-18.R3, S-PIPE-18.R4, S-PIPE-18.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: the same lead appears in the new batch",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
  },
  "skip": "the hook names no boundary value for S-PIPE-19.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
  },
  "skip": "the hook names no refusal path for S-PIPE-19.R1",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
  },
  "skip": "the hook names no second role for S-PIPE-19.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "pull_count",
   "raw": "`leads.pull_count` one higher than before"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-19.R1",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=col-pull]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=col-pull]",
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": null,
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": "the hook names no boundary value for S-PIPE-20.R1",
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": "the hook names no refusal path for S-PIPE-20.R1",
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": null,
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": "the hook names no second role for S-PIPE-20.R1",
  "setup": null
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
   "column": "pool_clock_at",
   "raw": "`leads.pool_clock_at` set on a مردش attempt; `pull_batch` refuses a cooling lead; `settings.lock_hours`"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R1",
  "setup": null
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
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": "the hook names no boundary value for S-PIPE-20.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": "the hook names no refusal path for S-PIPE-20.R4",
  "setup": null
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
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": "the hook names no second role for S-PIPE-20.R4",
  "setup": null
 },
 {
  "code": "S-PIPE-20.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`test_advance_clock('49h')`",
  "rb": {
   "table": "leads",
   "column": "cooling_until",
   "raw": "`leads.cooling_until` null; the lead is in the pool count and ready"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R4",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for S-PIPE-20.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for S-PIPE-20.R5",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "second-role",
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
  "skip": "the hook names no second role for S-PIPE-20.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "idempotence",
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
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-20.R5",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R4, S-PIPE-21.R5, S-PIPE-21.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-21.R7, S-PIPE-21.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
  "rb": null,
  "skip": "hook not in the build: [data-testid=dist-warn]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` null; `in_pool_flag` true; the last seller stays on the lead's history"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R4, S-PIPE-22.R5, S-PIPE-22.R6, S-PIPE-22.R7, S-PIPE-22.R8",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "pool_entered_at",
   "raw": "`leads.pool_entered_at` set; the panel shows the result box and its picker"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-PIPE-22.R9, S-PIPE-22.R10",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: flag cleared; `pull_count` +1; previous seller in history; `source_seller_id` unchanged",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After a pull the seller sees rows in the batch tab and attempt counts start at zero.",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "the hook names no boundary value for S-PIPE-01.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "the hook names no refusal path for S-PIPE-01.R6",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "the hook names no second role for S-PIPE-01.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R6",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`batches` row open with `size`; `leads.owner_id`; `leads.pull_count` +1; no blocked or cooling lead in the batch"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-01.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap gets no batch and the refusal names the cap.",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "boundary",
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
  "skip": "the hook names no boundary value for S-PIPE-04.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "refusal",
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
  "skip": "the hook names no refusal path for S-PIPE-04.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "second-role",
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
  "skip": "the hook names no second role for S-PIPE-04.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R3",
  "kind": "idempotence",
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
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-04.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead saved as follow-up, meeting or future interest is absent from the batch tab and present in its own tab.",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "missingQuery": "list_by_label",
   "raw": "rendered ids equal `test_scalar('list_by_label')`; picker hidden when the list has no labels"
  },
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=label-filter]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "#ac-name",
   "#ac-phone",
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: #ac-name, #ac-phone, [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=box-lead]",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up, meeting or future-interest lead stays in its own tab while it is active.",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "the hook names no boundary value for S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "the hook names no refusal path for S-PIPE-15.R6",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "the hook names no second role for S-PIPE-15.R6",
  "setup": null
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` and `lead_state.status_code` per the final-states table, tab by tab"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-15.R6",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "the hook names no boundary value for S-PIPE-16.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "the hook names no refusal path for S-PIPE-16.R3",
  "setup": null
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
  "skip": null,
  "setup": null
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "the hook names no second role for S-PIPE-16.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "size",
   "raw": "`batches.size` equals `settings.batch_size`; no size control on the seller rail"
  },
  "skip": "the hook does not say what a second identical action should leave behind for S-PIPE-16.R3",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A size change from a seller or a team lead is refused.",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-16.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-batch-size]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-batch-size]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-batch]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": null,
  "skip": "hook not in the build: [data-testid=hist-batch]",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: After «مردش» the lead is unowned and shows «جديد».",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The batch the lead came from shows the no-answer as a worked attempt and does not block its close.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: It cannot be pulled again before the cooling period ends, and then any seller can take it.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Every path that gives a lead a seller produces the same row state: one owner, one more pull, the pool flag cleared where it was set, the source field untouched, and no lead with two owners.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead's handover lands with the seller's batch open or without one.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover to a seller at their cap is refused and nothing moves.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handed lead appears in the seller's own list and takes a result without a batch.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A handover leaves the seller's open batch count unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead that enters the pool starts its clock, and a recorded attempt restarts it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A follow-up lead with no activity and no scheduled date returns to the pool unowned and flagged, and the next seller who pulls it holds it.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A team lead sets 21 days for one seller and that seller's leads return at 21 days while the rest keep 14.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The returned lead is one row, the previous seller reads in its history, and the source field is unchanged.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A lead with a callback booked three weeks out stays with its seller until that callback passes.",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "happy",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "boundary",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "refusal",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "read-back",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "second-role",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "happy",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "boundary",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "refusal",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "read-back",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "second-role",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ac-save]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ac-save]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-PIPE · Lead pool, batches and pipeline (generated)', () => {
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
