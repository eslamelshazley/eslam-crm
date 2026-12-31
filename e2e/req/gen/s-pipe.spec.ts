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
  "code": "S-PIPE-01.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the server's own rejection of the call, not a client guard: `pull_batch` raises and the list stays as it was"
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`pull_batch` refuses `refused:pool_empty` «البول فاضي، مفيش ليدز متاحة» or `refused:pull_open_batch`; `#toast` carries `err.<code>`"
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: `pull_batch` refuses any non-seller `refused:not_yours`, so the same pull is the seller's alone and no manager screen can run it"
 },
 {
  "code": "S-PIPE-01.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch` forced to fail by `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull after the refusal leaves nothing behind: `batches` count unchanged and `batch_leads` unchanged"
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "6 in the pool for a batch size of 10 — `pull_batch` takes `limit v_size` and writes `batches.size = array_length(v_ids,1)`, so 6"
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal at 6: `refused:pool_empty` only when the pool holds none (`err.pool_empty`)"
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's pipeline shows the same short batch of 6 — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-01.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull is refused `refused:pull_open_batch`: one batch of 6, `batches` count 1"
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one open batch per seller — `select id from public.batches where seller_id = v_me and status = 'open'` (0233)"
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`pull_batch` → `refused:pull_open_batch`, toast «اقفل السحبة الأول» (`err.pull_open_batch`, app.js:1842)"
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same open batch and cannot pull for the seller — `pull_batch` refuses a non-seller `refused:not_yours`"
 },
 {
  "code": "S-PIPE-01.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pull sent anyway leaves one batch: `refused:pull_open_batch`, `batches` count still 1"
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
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the batch's own count, not the owned count (S-PIPE-04.R2): `#batch-count` reads the open `batch_leads` rows and the header says «سحبة N ليد»"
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
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "with no open batch neither the header nor `#close` paints — `drawList()` only builds the block for an open batch"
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
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=batch-header]",
   "#batch-count",
   "#close"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's pipeline shows the same batch header for the seller — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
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
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second `drawList()` leaves one header and one `#close` — the block is rebuilt, not appended"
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
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R1",
  "kind": "boundary",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the close waits for every lead: `close_batch` (0236) raises `close_open_leads` until each lead carries a result or an attempt"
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
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`close_batch` → `refused:close_open_leads` «فيه ليدز لسه ماتعملتش:» with the blocking lead names in the detail (0174, app.js:4010)"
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
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R1",
  "kind": "second-role",
  "hook": [
   "#close",
   "[data-testid=confirm-yes]"
  ],
  "call": "`closeBatch()` → `close_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the closed batch on the seller's pipeline and cannot close it for them — `close_batch` refuses `refused:batch_not_yours`"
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
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second close leaves it closed: `refused:batch_not_open` (`err.batch_not_open`), `batches.status` still closed"
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "happy",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R3",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one transaction: the batch's state, the leads that stay and the leads that return move together (0236), so a failure leaves the batch open"
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "refusal",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`close_batch` refuses `refused:close_open_leads` and `refused:batch_not_open`; the build carries no failure-injection hook (`test_fail_next` is nowhere in app.js or the migrations)"
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "read-back",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-03.R3",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same batch state after a failed close — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-03.R3",
  "kind": "idempotence",
  "hook": [
   "#close"
  ],
  "call": "`close_batch` with `test_fail_next`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second close after a failure is the same call: `batches.status` open and `batch_leads.closed_at` unchanged"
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
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R2",
  "kind": "boundary",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "10 batch leads against 40 owned — `#batch-count` reads `test_scalar('batch_count')` and `#owned-count` reads `test_scalar('owned_count')`, two separate queries"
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
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "neither figure is a refusal: with no batch `#batch-count` reads 0 while `#owned-count` keeps the owned total"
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
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R2",
  "kind": "second-role",
  "hook": [
   "#batch-count",
   "#owned-count"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the seller's owned count on the team screen, not the batch count — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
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
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the two figures as they were — one element each, rebuilt from the queries"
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
   "column": "dnc_reason"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "dnc_reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the chip follows `leads.is_dnc` and `leads.dnc_reason`; a blocked lead is out of `lead_pool` (0158), so it shows only where it is owned"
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
   "column": "dnc_reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "ticking is not refused — `crm_set_dnc` writes at once and only fails `refused:lead_not_found` / `refused:not_yours`"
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
   "column": "dnc_reason"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-dnd]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "dnc_reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same DND chip — pm 'DND and the blocked-number list [read, other record]' = 1 for T1"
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
   "column": "dnc_reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tick leaves one flag — `crm_set_dnc` sets the same column, `leads.is_dnc` true once"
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
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "unmarked while `lead_cil.sent_at` is null, marked once `markCilSent()` sets it"
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the chip is a state of `lead_cil.sent_at`; a write against a missing lead raises `refused:lead_not_found`"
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
   "column": "sent_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same marked chip — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chip-cil]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_cil",
   "column": "sent_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «CIL اتبعت» leaves one `sent_at` — the same `lead_cil` row is written again, not a second one"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`leads.attempt_count`, `last_attempt_at` and `pull_count` on the row — a lead pulled twice reads 2 without opening it"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the row paints from the lead's own columns; a lead the seller does not own is out of scope (`crm_scope_ok`)"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "leads",
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same three figures on the row — pm 'Attempt and call history [read, own record]' = 1 for T1"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the same numbers — the row is repainted from `leads`, never incremented in the DOM"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a manager's DND shows at the next load of the tab, not before: `loadSellerTab('batch')` re-reads `leads` and there is no live subscription"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the row is re-read; a save on a stale panel raises `refused:stale_save` «حد تاني عدّل الليد» (`err.stale_save`)"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the manager who set the DND reads the same `leads.is_dnc` — pm 'DND and the blocked-number list [read, other record]' = 1 for T1"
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
   "column": "attempt_count"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves one row per lead — the list is rebuilt from the tab's own set"
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-06.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "8 seconds — `setTimeout(close, ms || 8000)` (app.js:110); after it `crm_void_attempt` refuses `refused:undo_window` («The undo window has passed»)"
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a no-answer already recorded in this batch → `refused:second_no_answer` «مردش متسجل على العميل ده خلاص في السحبة دي» (app.js:2730)"
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-06.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the voided attempt as absent — `voided_at` hides it from the list and the count (pm 'Attempt and call history [read, own record]' = 1 for T1)"
 },
 {
  "code": "S-PIPE-06.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «مردش» on the same lead in the same batch is refused `refused:second_no_answer`: `attempts` count 1 for that batch"
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one no-answer per lead per batch — `crm_mark_no_answer` raises `refused:second_no_answer` (0219); a later batch records a fresh one"
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_mark_no_answer` → `refused:second_no_answer` (app.js:2730) and `refused:attempt_cap` at the rolling cap «الليد وصل الحد الأقصى للمحاولات»"
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the one attempt on the lead — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tick is refused and the box unticks: `attempts` count still 1 for that batch and `attempt_count` unchanged"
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
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: attempt voided for the caller within 2 minutes; refused for another seller and after 2 minutes",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "name, phone and project, case- and space-insensitive — `filterList()` over the loaded page against `test_scalar('list_filter',{q})`"
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "no refusal: a query that matches nothing paints the empty state, not an error card"
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "T: the team lead's list filters the same way — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   ".searchrow"
  ],
  "call": "`bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_filter"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "01"
    }
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "a second search with the same text leaves the same rows — the filter is recomputed, ids equal `test_scalar('list_filter')`"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-09.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead needs a campaign-kind label — `labels.kind` (0081) decides the tab, and the ids equal `test_scalar('leads_by_campaign_label')`"
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: no campaign label, empty state, not an error card"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-09.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same lead under the campaign tab — pm 'Labels on a lead [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-09.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-campaign]"
  ],
  "call": "`loadSellerTab('campaign')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_by_campaign_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves one row per lead — ids equal `leads_by_campaign_label`, no duplicate"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "future interest is `status_code` future_potential — the ids equal `test_scalar('leads_future_owned')`"
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal and no error card: an empty account paints `[data-testid=empty-state]`"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same future-interest lead — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-10.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-future]"
  ],
  "call": "`loadSellerTab('future')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "leads_future_owned"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves the same rows — ids equal `leads_future_owned`, no duplicate"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R2",
  "kind": "boundary",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the note lives on `leads.future_note` and survives a reload — `saveFutureNote(i)` writes that column"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: an empty note saves as empty; a lead the seller does not own raises `refused:not_yours`"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-10.R2",
  "kind": "second-role",
  "hook": [
   "#f-fnote-",
   "[data-testid=fnote-save]"
  ],
  "call": "`saveFutureNote(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same note — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one note — `leads.future_note` holds the last value, not two"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "most overdue first, then callback — the order equals `test_scalar('follow_order')`"
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the order is a read; an empty account paints the empty state"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's follow-up list orders the same way — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-11.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('follow')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_order"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves the same order — ids equal `follow_order`"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "zero follow-ups — `[data-testid=empty-state]`, not an error card"
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal and no error card: the empty message is the honest answer"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: a team lead whose team has no follow-ups sees the same empty message, not an error"
 },
 {
  "code": "S-PIPE-11.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=empty-state]"
  ],
  "call": "`loadSellerTab('follow')` with none",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves the same empty state — one `empty-state`, no error card"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "three figures — due today, late, coming — equal `test_scalar('follow_counts')`"
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the figures are counts; an empty account reads three zeros"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-11.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same three figures for the team — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-11.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=follow-counts]"
  ],
  "call": "`drawList()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "follow_counts"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the three figures once — the block is repainted, not appended"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-12.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "ordered by `meetings.scheduled_at`, unknown times last — the ids equal `test_scalar('meeting_leads')`"
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: no meetings, empty state"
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
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-12.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same meeting list — pm 'Meeting and its details [read, own record]' = 1 for T1, 0 for S1 on another seller's"
 },
 {
  "code": "S-PIPE-12.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-meet]"
  ],
  "call": "`loadSellerTab('meet')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "meeting_leads"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves one row per lead — ids equal `meeting_leads`"
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-13.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`meetings.held = true`, newest first, one row per lead — `test_rows('meetings',{held:true})`"
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: no held meetings, empty state"
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-13.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same held meetings — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-13.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tab-done]"
  ],
  "call": "`loadSellerTab('done')`",
  "rb": {
   "table": "meetings",
   "column": "held"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves one row per lead — the tab reads `meetings` by `lead_id`, no duplicate"
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `leads` count unchanged; `#ac-err` text «موجود بالفعل»",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `leads` count unchanged; `#ac-err` text «موجود بالفعل»",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
  ],
  "call": "`addClient()` on an existing phone",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `leads` count unchanged; `#ac-err` text «موجود بالفعل»",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "happy",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R2",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the final-states table (D4): «مش مهتم» returns the lead and blocks the number — a `suppression` row for the phone, which `lead_pool` excludes (0158)"
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "refusal",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the save is not refused; the number is blocked, and lifting it is refused to a seller: `crm_lift_block` → `refused:seller_cannot_lift` «فك الحظر للإدارة بس»"
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "read-back",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R2",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: lifting the block is the head of sales' or the owner's — `crm_lift_block` refuses a seller `refused:seller_cannot_lift`"
 },
 {
  "code": "S-PIPE-15.R2",
  "kind": "idempotence",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "suppression",
   "column": "reason"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of «مش مهتم» leaves one `suppression` row — the phone is blocked once and `leads.owner_id` is already null"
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
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R3",
  "kind": "boundary",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the released lead's result resets to جديد (`lead_state.status_code` 'new') and `resale_interests` keeps its row (D6)"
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
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the release writes; the manual path `crm_return_to_pool` refuses a non-manager `refused:owner_or_tl_only`"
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
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R3",
  "kind": "second-role",
  "hook": [
   "#save-"
  ],
  "call": "`crm_save_result`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same lead back in the pool with «جديد» — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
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
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `lead_state` row and one `resale_interests` row — both keyed by `lead_id`"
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
   "column": "status"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R1",
  "kind": "boundary",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one unworked lead blocks the close — `close_batch` (0236) raises `close_open_leads`; a lead recorded «مردش» counts as worked even after it returned"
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
   "column": "status"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`close_batch` → `refused:close_open_leads` with the blocking lead names in the detail; `#close-err` lists them (app.js:3995)"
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
   "column": "status"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R1",
  "kind": "second-role",
  "hook": [
   "#close"
  ],
  "call": "`close_batch`",
  "rb": {
   "table": "batches",
   "column": "status"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same open batch and cannot close it — `close_batch` refuses `refused:batch_not_yours`"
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
   "column": "status"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second close with the same unworked lead is refused the same way — `batches.status` open and the same names listed"
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "any seller, including the one who had it — `lead_pool` returns the lead once `pool_clock_at` has passed (0158)"
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "before the clock passes the lead is not in `lead_pool`, so the pull answers `refused:pool_empty` when nothing else is ready"
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the returned lead in the pool and can route it — `crm_route_leads` refuses `refused:not_my_team` outside their team"
 },
 {
  "code": "S-PIPE-18.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull takes the lead once — `crm_claim_leads` counts it only while `owner_id` differs, `pull_count` +1"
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one per move: `crm_claim_leads` adds 1 for a pull, a handover or a reassignment, and only where `owner_id` differs (0119:472)"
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the count is written with the move; a caller who is not staff raises `refused:not_yours`"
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner reads the same `leads.pull_count` on the data table — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O"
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
   "column": "owner_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second claim by the same seller leaves the count — `owner_id is distinct from p_to_seller` guards the increment"
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one column in the six seller tabs, the data table, the distribution screen and the CSV header — `[data-testid=pull-count]`"
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the column is painted from `leads.pull_count` and the CSV carries the same header (`exportCsv`)"
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner's data table shows the same number — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O"
 },
 {
  "code": "S-PIPE-19.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pull-count]"
  ],
  "call": "`drawList()` and `exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one column and the same number — the table is rebuilt, not appended"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "3 attempts inside 3 days — `settings.attempt_cap` 3 and `attempt_window_days` 3 (0199), read by `pull_batch` and `crm_save_result`"
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_save_result` → `refused:attempt_cap` «الليد وصل الحد الأقصى للمحاولات» (`err.attempt_cap`); the lead is then held for `lock_hours` 48"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales sets the cap and the cooling through `crm_settings_update` — a seller is refused `refused:not_yours`"
 },
 {
  "code": "S-PIPE-20.R1",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`crm_save_result` on the fourth",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a fourth attempt is refused the same way — `attempts` count still 3 in the window and `leads.pool_clock_at` set once"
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "48 hours — `coalesce(profiles.cooling_hours, settings.lock_hours, 48)`; after it `lead_pool` shows the lead ready with nobody acting"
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the clock is read, not written; a pull before the clock passes answers `refused:pool_empty` when nothing else is ready"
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's distribution screen marks the lead ready on the same clock (`leads.pool_clock_at`)"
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
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second advance leaves one state — the lead is in the pool once (`lead_pool` returns one row per lead)"
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "6 ready and 4 cooling — `test_scalar('pool_count')` reads 6 and a pull of 10 opens a batch of 6"
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal at 6: `refused:pool_empty` only when the ready count is 0"
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's pool figure reads the same 6 — `lead_pool` is the one source both roles count"
 },
 {
  "code": "S-PIPE-20.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-count]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the figure at 6 — it is a read of `lead_pool`, not an increment"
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
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "twice the team's load — `[data-testid=dist-warn]` shows before the write and the handover is not blocked"
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the warning is not a refusal: `crm_route_leads` still writes; the hard stop is `refused:over_cap` from `crm_claim_leads`"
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
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales routes company-wide — `crm_route_leads` refuses `refused:not_my_team` only for a team lead"
 },
 {
  "code": "S-PIPE-21.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-warn]"
  ],
  "call": "`crm_route_leads` above the team's load",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second handover of the same lead to the same seller leaves one owner — `crm_claim_leads` counts only where `owner_id` differs"
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the flag is cleared and `pull_count` +1 through `crm_claim_leads`, which sets `pool_flag = false` and leaves `source_seller_id` alone (D3)"
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the claim writes; a non-seller caller answers `refused:not_yours`"
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the lead owned by the pulling seller, the previous seller only in its history — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-22.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull by the same seller leaves one owner and the same `pull_count` — equal-owner rows are skipped"
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R5",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`leads.pull_count` reads 0 before the first pull and 1 after it — `crm_claim_leads` sets `pull_count = coalesce(pull_count,0)+1` (0119:472)"
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no session → `refused:not_authenticated`; a non-seller or a disabled account → `refused:not_yours` (0233)"
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R5",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same lead owned by the seller — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1; the pull screen itself is the seller's"
 },
 {
  "code": "S-PIPE-01.R5",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second claim by the same seller leaves `pull_count` as it was — `crm_claim_leads` only counts rows where `owner_id is distinct from p_to_seller`"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R6",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "cooling is `coalesce(profiles.cooling_hours, settings.lock_hours, 48)` hours (0104b); `lead_pool` hides `is_dnc`, a suppressed phone and `pool_clock_at > now()` (0158)"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a blocked or cooling lead is filtered out of the pull, not refused: `lead_pool`'s own `where` (0158:34); one that lands anyway is named by `err.pool_blocked`"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R6",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's pool figure reads the same filtered set — `lead_pool` is the one view every role pulls from"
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
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull leaves the same exclusion: the cooling lead is still absent (`pool_clock_at` in the future) and `pull_count` moved once"
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R7",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the load cap — `coalesce(profiles.load_cap, 50)` in `crm_claim_leads` (0119:461); the settings seed carries `load_cap` 50 (0199)"
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_claim_leads` → `refused:over_cap` «وصلت للحد بتاعك، اقفل شغل الأول» (`err.over_cap`); the pull writes no batch"
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-01.R7",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sets the cap with `crm_set_load_cap` (`refused:load_cap_range` outside 1..1000, `refused:not_my_team` outside their team)"
 },
 {
  "code": "S-PIPE-01.R7",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pullBatch()` → `pull_batch`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull at the cap leaves nothing new: `refused:over_cap` again, `leads.owner_id` unchanged"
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
   ]
  },
  "roles": [
   "S"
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
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "300 rows per page — `sellerState.limit = 300` (app.js:764, 1351) with `[data-testid=load-more]` for the rest; a tab change starts at 300 again"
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
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the list pages — the first 300 paint and `load-more` asks for the rest of `test_scalar('batch_union')`"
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
   ]
  },
  "roles": [
   "S"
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
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same union through team scope — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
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
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second `load-more` press leaves no repeated row — rendered ids still equal `test_scalar('batch_union')`"
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the result picks the tab: interested → follow, meeting_set → meet, future_potential → future (`crm_save_result`, then `loadSellerTab`)"
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a lead that reached follow-up, meeting or future interest is simply absent from the batch list"
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-04.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same lead in its own tab, not the batch tab — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-04.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawList()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same result leaves the lead in one tab — one `lead_state` row per `lead_id`"
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-08.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the picker paints only when the list carries a label: no labels, no `[data-testid=label-filter]`"
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the picker is absent rather than disabled when the list has no labels"
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-08.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's list shows the same picker — pm 'Labels on a lead [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-08.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one picker — the block is repainted, not appended"
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-08.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pick leaves only that label's leads and «كل الليبلز» restores all — the filtered ids equal `test_scalar('list_by_label')`"
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a label with no leads in this list paints the empty state"
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-08.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead filters their team's list by the same label — pm 'Labels on a lead [read, own record]' = 1 for T1, 0 for S1 on another seller's lead"
 },
 {
  "code": "S-PIPE-08.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=label-filter]"
  ],
  "call": "`openLblFilterPick(label)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "list_by_label"
   ]
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pick of the same label leaves the same rows — ids equal `list_by_label`, and «كل الليبلز» restores the same full set"
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=add-client]",
   "[data-testid=box-lead]",
   "#dlg-add-lead"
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
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`leads.logged_by` is forced on insert to the caller's uid — `crm_leads_force_logged_by`, a before-insert trigger (0129:211); an import writes the importer (app.js:6222)"
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the value is never asked for and never refused: the trigger overwrites whatever the client sends while a session exists, and leaves it as given only where `auth.uid()` is null (service_role)"
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner reads the same logged-by on the data table — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O"
 },
 {
  "code": "S-PIPE-14.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second insert of the same lead is a new row with the caller's uid again — the trigger sets `logged_by` on insert only, and no update path writes it"
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "read-only in بيانات الليد: the panel paints «اللي دخّل الليد» from `leads.logged_by` as text with no control (app.js:1674)"
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "nothing to refuse: the panel sends no write for it, and no update path writes `logged_by` — the only forcing is the before-insert trigger (0129:211), so a direct update could still set it"
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "logged_by"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner's panel shows the same value and offers no control either — the rule is not a role test"
 },
 {
  "code": "S-PIPE-14.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-lead]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "overview"
   },
   {
    "click": "[data-testid=admin-tab-overview]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves the value — `logged_by` is set at insert and no update path touches it"
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R5",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "follow-up, meeting_set and future_potential keep the lead — `lead_state.status_code` decides the tab and `leads.owner_id` stays"
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a follow-up with no callback is refused `refused:callback_required` «حدد معاد المكالمة الجاية الأول»; a meeting with no time `refused:meeting_required`"
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R5",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same kept lead in its own tab — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-15.R5",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same result leaves one `lead_state` row and one `attempts` row for that batch"
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R6",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "جديد, رقم غلط, مش مهتم, بروكر and ريسيل release at the save — `leads.owner_id` null, plus the D4 block where the table names one"
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal on the release itself; a save from a stale panel raises `refused:stale_save` («حد تاني عدّل الليد») instead of releasing twice"
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-15.R6",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the lead unowned in the pool — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-15.R6",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`crm_save_result` once per result",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one `attempts` row per batch and one `lead_state` — the lead is not released twice"
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "10 — `settings.batch_size` default 10 (0156 alter, 0199 seed), clamped 1..50 in `pull_batch`; `batches.size` equals it"
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the size is read, never asked: no size control on the seller rail, and `crm_set_batch_size` refuses a seller `refused:batch_size_not_yours`"
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: only the head of sales or the owner changes it — `crm_set_batch_size` `refused:batch_size_not_yours` «Only the head of sales or the owner changes the batch size»"
 },
 {
  "code": "S-PIPE-16.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull reads the same size — one `settings` row (id = 1) and `batches.size` 10 each time"
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no screen and no call for a seller or a team lead: `crm_set_batch_size` is the only writer and it refuses them"
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_batch_size` → `refused:batch_size_not_yours` (0189:549, app.js `err.batch_size_not_yours`)"
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-PIPE-16.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales changes it and the change lands on `settings.batch_size` within `settings_batch_size_check` 1..50"
 },
 {
  "code": "S-PIPE-16.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "settings",
   "column": "batch_size"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second refused call leaves `settings.batch_size` as it was — the row is untouched, `updated_by` unchanged"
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
  "skip": "the read back is prose, not a machine-checkable read: After the size is set to 8 the next pull opens 8 for every seller.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no boundary value for S-PIPE-16.R5",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no refusal path for S-PIPE-16.R5",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: After the size is set to 8 the next pull opens 8 for every seller.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no second role for S-PIPE-16.R5",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: After the size is set to 8 the next pull opens 8 for every seller.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: A batch opened before the change still shows its own size.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no boundary value for S-PIPE-16.R6",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no refusal path for S-PIPE-16.R6",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: A batch opened before the change still shows its own size.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no second role for S-PIPE-16.R6",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: A batch opened before the change still shows its own size.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: The change appears in the settings log with its author and its time.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no boundary value for S-PIPE-16.R7",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no refusal path for S-PIPE-16.R7",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: The change appears in the settings log with its author and its time.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the hook names no second role for S-PIPE-16.R7",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": "the read back is prose, not a machine-checkable read: The change appears in the settings log with its author and its time.",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": null,
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a re-pulled lead starts its second batch at جديد with its own attempts — `batch_leads` per batch, `lead_state` per lead"
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the second batch is a new `batch_leads` row and the first batch's rows stay where they are"
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same two groups in the lead's history — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-17.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull into a new batch leaves the first batch's group intact — one `batch_leads` row per batch, no overwrite"
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "each batch's attempts are their own group — `[data-testid=hist-group]` per batch, newest first"
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the groups are a read; a lead pulled once has one group"
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-17.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same groups — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-17.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=hist-group]"
  ],
  "call": "`drawLead()` on a re-pulled lead",
  "rb": {
   "table": "attempts",
   "column": "outcome"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves the same groups — one group per batch and no attempt in two of them"
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R3",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "at once: `leads.owner_id` null and `lead_state.status_code` جديد — `crm_mark_no_answer` releases the lead on the same save"
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «مردش» in the same batch → `refused:second_no_answer` (app.js:2730); at the rolling cap `refused:attempt_cap`"
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R3",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the lead unowned and «جديد» in the pool — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-18.R3",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tick is refused: the lead is already released, `leads.owner_id` null and `attempts` count 1 for the batch"
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R4",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the no-answer is an `attempts` row carrying that `batch_id`, so `close_batch` does not list the lead as open"
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the attempt is written; a second one in the same batch is `refused:second_no_answer`"
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R4",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the attempt in the batch's history — pm 'Attempt and call history [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-18.R4",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second «مردش» leaves one attempt for the batch — `refused:second_no_answer`, `attempts` count 1"
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "happy",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R5",
  "kind": "boundary",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "cooling is `coalesce(profiles.cooling_hours, settings.lock_hours, 48)` hours (0104b, 0105); the pull skips the lead until `pool_clock_at` passes"
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "refusal",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "not refused, filtered: `lead_pool`'s `pool_clock_at <= now()` (0158); an empty ready set answers `refused:pool_empty`"
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "read-back",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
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
  "code": "S-PIPE-18.R5",
  "kind": "second-role",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the cooling lead out of the ready figure too — the same view feeds the pool count"
 },
 {
  "code": "S-PIPE-18.R5",
  "kind": "idempotence",
  "hook": [
   ".cb-no"
  ],
  "call": "`markNoAnswer(i)`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pull inside the window leaves the lead out — `pool_clock_at` and `pull_count` both unchanged"
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one row state from every path: `crm_claim_leads` sets the owner, `pull_count` +1, clears `pool_flag`, sets `pool_clock_at`, and writes no `source` (D3)"
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_claim_leads` → `refused:over_cap` at the cap, `refused:not_my_team` outside the team, `refused:not_yours` for a non-staff caller"
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner's data table shows the same single owner — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O"
 },
 {
  "code": "S-PIPE-21.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second claim by the same seller leaves one owner and the same `pull_count` — rows with `owner_id` equal are skipped"
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no batch-size limit on a handover: `crm_route_by_label` opens no batch (0227, LLD-761) and the lead lands in the seller's own list"
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_route_leads` → `refused:owner_or_tl_only` for a seller, `refused:route_to_owner` for an owner target, `refused:not_my_team` outside the team"
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales hands over company-wide — the `not_my_team` test binds a team lead only"
 },
 {
  "code": "S-PIPE-21.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second handover of the same leads leaves one owner each and one `pull_count` step — equal-owner rows are skipped"
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the cap is `coalesce(profiles.load_cap, 50)` — `crm_claim_leads` refuses when `owned + want > cap`"
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_claim_leads` → `refused:over_cap` «وصلت للحد بتاعك، اقفل شغل الأول» (`err.over_cap`) and nothing moves"
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales sets the cap with `crm_set_load_cap` (1..1000, `refused:load_cap_range`)"
 },
 {
  "code": "S-PIPE-21.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads` → the assignment operation",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second handover at the cap is refused the same way — `leads.owner_id` and `pull_count` unchanged"
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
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
  "code": "S-PIPE-21.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no batch: `crm_route_by_label` opens none (0227) and the lead paints in the seller's own list with the same results"
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller works it through the same `crm_save_result`; a stale panel raises `refused:stale_save`"
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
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
  "code": "S-PIPE-21.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales sees the lead owned by the seller on the data table — pm 'Lead: contact, result, note, callback [read, other record]' = 1 for O and H"
 },
 {
  "code": "S-PIPE-21.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second handover leaves one row in the seller's list — the same lead id, no duplicate"
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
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
  "code": "S-PIPE-21.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the handover adds no batch — `test_scalar('batch_count')` reads the same before and after"
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the count is a read, and `crm_route_by_label` writes no `batches` row (0227)"
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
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
  "code": "S-PIPE-21.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the seller's batch count unchanged on the team screen"
 },
 {
  "code": "S-PIPE-21.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`loadSellerTab('batch')`",
  "rb": {
   "table": "batches",
   "column": "size"
  },
  "roles": [
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second handover leaves the same batch count — `batches` rows untouched"
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the clock starts on entry and restarts on activity: `pool_clock_at = now()` and `private_pool_until = now() + crm_resolve_pool_days(...)`"
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the clock is written with the claim; `crm_set_pool_days` refuses a value outside 1..365 `refused:pool_days_range`"
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sets the days per seller — `crm_set_pool_days` refuses `refused:not_my_team` outside their team"
 },
 {
  "code": "S-PIPE-22.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "pull_count"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second activity leaves one clock — `leads.pool_clock_at` moves forward on the same row"
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "14 days by default — `settings.pool_days` 14 (0199) through `crm_resolve_pool_days`; `release_stale_leads` returns the lead unowned with `pool_flag`"
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the release writes; the manual path `crm_return_to_pool` refuses a non-manager `refused:owner_or_tl_only`"
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the returned lead in the pool carrying the «متاح في البول» flag — the same `leads` row"
 },
 {
  "code": "S-PIPE-22.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second sweep leaves one row — the lead is already unowned and `pool_flag` is set once"
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "14 days default and 21 for one seller — `crm_resolve_pool_days(seller)` reads `profiles.pool_days` then `settings.pool_days` (0119:46)"
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_pool_days` → `refused:pool_days_range` outside 1..365, `refused:unknown_scope` for an unknown scope, `refused:not_my_team`"
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales sets the company days (scope 'company', 0188); a team lead is refused `refused:not_my_team` for another team"
 },
 {
  "code": "S-PIPE-22.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "profiles",
   "column": "pool_days"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second set of the same value leaves one row — `profiles.pool_days` holds the last value"
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one `leads` row: the previous seller rides in the history and `source` is untouched (D3) — `crm_claim_leads` writes `owner_id` only"
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the return writes the row; a second write of the core fields is refused `refused:lead_fields_locked` by `guard_lead_update`"
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same single lead with the previous seller in its history — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-22.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second sweep leaves one lead — the `leads` count is unchanged and there is no second copy"
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the later of the last activity and the next scheduled date — `lead_pool` keeps a lead with a future `meetings.scheduled_at` out of the pool (0158)"
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the clock is read; a callback three weeks out keeps the lead with its seller until that date"
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the lead still with its seller on the team screen — the same `leads` row"
 },
 {
  "code": "S-PIPE-22.R8",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`test_advance_clock('15d')` then `release_stale_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second sweep leaves the lead with the seller — `leads.owner_id` unchanged while the meeting is in the future"
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the lead enters the seller's private pool at the save: `crm_add_lead` then `crm_save_result`, with `pool_clock_at` set and the follow-up tab painting it"
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_add_lead` → `refused:dup_phone` «That number is already in the database», `refused:bad_phone`, and `refused:callback_required` at the save"
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the added lead in the team's follow-up list — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-22.R9",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "lead_state",
   "column": "status_code"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second add of the same number is refused `refused:dup_phone`: one `leads` row and `owner_id` unchanged"
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the source is whatever he typed, empty allowed; a blank source reads «إدخال يدوي» — `crm_add_lead` writes `source` as given (D3)"
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal for an empty source: the field is optional; the add's content refusals are `refused:dup_phone` and `refused:bad_phone`"
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same source on the lead — pm 'Lead: contact, result, note, callback [read, own record]' = 1 for T1"
 },
 {
  "code": "S-PIPE-22.R10",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-add-client]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=add-client]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves the first source — no path writes `source` after the insert (`crm_claim_leads` sets the owner, the count, the flag and the clock only)"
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
