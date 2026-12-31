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
  "code": "O-DIST-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "dist_buckets"
   ],
   "raw": "bucket counts equal `test_scalar('dist_buckets')`; select all and select some both work"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "dist_buckets"
   ],
   "raw": "bucket counts equal `test_scalar('dist_buckets')`; select all and select some both work"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-01.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` for every selected lead; `pull_count` +1 each"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "`leads.owner_id` for every selected lead; `pull_count` +1 each"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-02.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: owner null, `status_code` new, `callback_at` null, open `batch_leads` row closed, previous seller notified, `meetings` kept, `resale_interests` kept",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: owner null, `status_code` new, `callback_at` null, open `batch_leads` row closed, previous seller notified, `meetings` kept, `resale_interests` kept",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-02.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: only sellers in the team appear as targets; `test_force` on another team refused",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-DIST-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-DIST-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: only sellers in the team appear as targets; `test_force` on another team refused",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-DIST-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-04.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "seller_load"
   ],
   "raw": "owned leads, open batches and late follow-ups as three figures equal `test_scalar('seller_load',{seller})`"
  },
  "roles": [
   "T",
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
  "code": "O-DIST-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-05.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-05.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "seller_load"
   ],
   "raw": "owned leads, open batches and late follow-ups as three figures equal `test_scalar('seller_load',{seller})`"
  },
  "roles": [
   "T",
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
  "code": "O-DIST-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-05.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-05.R1",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "happy",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "boundary",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-03.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "refusal",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-03.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "read-back",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "second-role",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-03.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R4",
  "kind": "idempotence",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": {
   "table": "leads",
   "column": "pull_count"
  },
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-03.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "happy",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's move outside their team is refused.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "boundary",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-03.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "refusal",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-03.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "read-back",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead's move outside their team is refused.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "second-role",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-03.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "idempotence",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-03.R5",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "happy",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The move shows its count first and records the reason.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "boundary",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-03.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "refusal",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-03.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "read-back",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The move shows its count first and records the reason.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "second-role",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-03.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "idempotence",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-03.R6",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "happy",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: No lead ends with two owners.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "boundary",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-03.R7",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "refusal",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-03.R7",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "read-back",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: No lead ends with two owners.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "second-role",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-03.R7",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "idempotence",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-03.R7",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead raises that one seller to 60 and the next handover goes through.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-06.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-06.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead raises that one seller to 60 and the next handover goes through.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-06.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-06.R2",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The cap figure equals the seller's owned-lead count.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-06.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-06.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The cap figure equals the seller's owned-lead count.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-06.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-06.R3",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap of 50 owned leads receives nothing from a pull, a handover, routing or a reassignment, and changing a campaign's cap changes nothing about this one.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-DIST-06.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-DIST-06.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap of 50 owned leads receives nothing from a pull, a handover, routing or a reassignment, and changing a campaign's cap changes nothing about this one.",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-DIST-06.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DIST-06.R4",
  "setup": null,
  "steps": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-DIST · Distribution and the load cap (generated)', () => {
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
