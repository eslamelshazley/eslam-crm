/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-RESALE-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-row]"
  ],
  "call": "`resaleLoad()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{}",
    "created_at desc"
   ],
   "raw": "ids and order equal `test_rows('resale_units',{}, 'created_at desc')`; code, price, size, rooms, finish and status in the row"
  },
  "skip": "hook not in the build: [data-testid=unit-row]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-filter]"
  ],
  "call": "`resaleLoad({status})`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "resale_units",
    "{status}"
   ],
   "raw": "ids equal `test_rows('resale_units',{status})`; the count still shows"
  },
  "skip": "hook not in the build: [data-testid=unit-filter]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-RESALE-02.R4, S-RESALE-02.R5",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-photo]"
  ],
  "call": "`uploadResalePhotos()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-photo]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`test_seed('two_units_concurrent')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rl-add]"
  ],
  "call": "`openResaleForLead(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=rl-add]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=req-decide]"
  ],
  "call": "`decideRequest(id)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=req-decide]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-status]"
  ],
  "call": "`setUnitStatus(id,status)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-status]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-remaining]"
  ],
  "call": "`saveUnit()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-remaining]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 },
 {
  "code": "S-RESALE-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=unit-save]"
  ],
  "call": "`openResaleForLead()` and the manager form",
  "rb": null,
  "skip": "hook not in the build: [data-testid=unit-save]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-RESALE · Resale units (generated)', () => {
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
