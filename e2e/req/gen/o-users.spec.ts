/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "O-USERS-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new], [data-testid=user-role]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-new]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-02.R3, O-USERS-02.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-pass], [data-testid=user-phone]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-03.R4, O-USERS-03.R5",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "`profiles.team_lead_id` for the moved node"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-04.R2, O-USERS-04.R3",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-05.R1",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-USERS-05.R2, O-USERS-05.R3, O-USERS-05.R4",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-save]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=user-del]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=org-node]",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-USERS · Accounts and the org chart (generated)', () => {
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
