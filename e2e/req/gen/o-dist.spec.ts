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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a bucket holding one unassigned lead: «اختار الكل» ticks it and the selected count reads 1"
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-count]",
    "expect": "text",
    "value": "0"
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
  "value": "the bucket tabs take no input; the screen's refusal sits on the hand-out path, where returning to the pool with nothing ticked is refused with «اختار ليدز الأول» (app.js 10797) and the selection count stays at 0"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-bucket]",
    "expect": "visible"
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
  "value": "the head of sales reads the same buckets and counts"
 },
 {
  "code": "O-DIST-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-bucket]"
  ],
  "call": "`drawDist()`",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "ticking the same bucket twice leaves the same selected count, not double"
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
  "code": "O-DIST-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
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
  "value": "one selected lead: assigning it drops the unassigned count by exactly one"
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
  "code": "O-DIST-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-assign]",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' assignment lands the same way"
 },
 {
  "code": "O-DIST-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-assign]",
   "[data-testid=dist-seller]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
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
  "value": "assigning the same lead to the same seller twice leaves one owner, with a pull added each time"
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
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
  "code": "O-DIST-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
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
  "value": "a returned lead keeps its meeting and its resale link while owner is null, status_code new and callback_at null"
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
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
  "value": "a lead already in the pool cannot be returned again"
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
  },
  "roles": [
   "O"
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
  "code": "O-DIST-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "dom": {
    "selector": "[data-testid=pool-return]",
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
    "rail": "dist"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the distribution screen is the owner's: the head of sales has no pool-return control"
 },
 {
  "code": "O-DIST-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=pool-return]"
  ],
  "call": "`crm_return_to_pool`",
  "rb": {
   "table": "batch_leads",
   "column": "closed_at"
  },
  "roles": [
   "O"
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
  "value": "returning the same lead twice leaves owner null and status new, and closes its batch row once"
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
  "skip": "recorded as a finding, not a gap to fill: the read-back is the set of sellers the target list offers plus a forced refusal; the options are data-dependent and test_force needs a role and a lead id the row does not carry",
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
  "code": "O-DIST-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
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
  "value": "a team of one seller: that seller is the only target the screen lists"
 },
 {
  "code": "O-DIST-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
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
    "rail": "dist"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a request for another team's seller is refused"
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
  "skip": "recorded as a finding, not a gap to fill: the read-back is the set of sellers the target list offers plus a forced refusal; the options are data-dependent and test_force needs a role and a lead id the row does not carry",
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
  "code": "O-DIST-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-assign]"
  ],
  "call": "`crm_route_leads`",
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
  "value": "the owner distributes to any account in the company, not only inside one team"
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
  "skip": "recorded as a finding, not a gap to fill: the read-back is the set of sellers the target list offers plus a forced refusal; the options are data-dependent and test_force needs a role and a lead id the row does not carry",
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
  "value": "distributing the same leads to the same seller twice leaves one owner and one more pull each"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "table": "batches",
   "column": "status"
  },
  "roles": [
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
  "value": "a seller with two open batches and 40 owned leads reads as two figures, never one number"
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-workload]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: three read-only load figures; the screen takes no input to refuse"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=intake-workload]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead reads the same three figures for their team's sellers"
 },
 {
  "code": "O-DIST-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-workload]"
  ],
  "call": "`drawDist()`",
  "rb": {
   "table": "batches",
   "column": "id"
  },
  "roles": [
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
  "value": "reading the load twice returns the same three figures and writes nothing"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "moving one lead to another seller adds exactly one pull to it"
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
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a move with no target seller chosen is refused"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "owner_id"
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
  "value": "the head of sales makes the same move in the same one operation"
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
   "column": "owner_id"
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
  "value": "moving the same lead back to the seller it came from leaves one owner and one more pull"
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
  "skip": "recorded as a finding, not a gap to fill: a refused move persists nothing; needs the refusal code read off the toast as O-PIPE-06.R3 does",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "boundary",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team edge: a lead owned by a seller in another team"
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "refusal",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's move outside their team is refused"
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
  "skip": "recorded as a finding, not a gap to fill: a refused move persists nothing; needs the refusal code read off the toast as O-PIPE-06.R3 does",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-03.R5",
  "kind": "second-role",
  "hook": [
   "#ci-route"
  ],
  "call": "`assign_lead` per selected lead",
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales moves anywhere in the company, the owner anywhere"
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
  "skip": "recorded as a finding, not a gap to fill: a refused move persists nothing; needs the refusal code read off the toast as O-PIPE-06.R3 does",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a refused move leaves the lead with its one owner and adds no pull"
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "happy",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
  "code": "O-DIST-03.R6",
  "kind": "boundary",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a move of one lead shows its count as 1 before it runs"
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "refusal",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a move with an empty reason is refused"
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "read-back",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
  },
  "roles": [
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
  "code": "O-DIST-03.R6",
  "kind": "second-role",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-count]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead sees the count for their own team's leads before the move"
 },
 {
  "code": "O-DIST-03.R6",
  "kind": "idempotence",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same move run twice records its reason once per move and leaves one owner"
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "happy",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "boundary",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead already held by the target seller: moving it again leaves one owner"
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "refusal",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
  "rb": {
   "dom": {
    "selector": "#toast",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a move that would leave one lead with two owners is refused"
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "read-back",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "second-role",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales makes the same move and no lead ends with two owners"
 },
 {
  "code": "O-DIST-03.R7",
  "kind": "idempotence",
  "hook": [
   "#ci-dist-reason",
   "[data-testid=dist-count]"
  ],
  "call": "`assign_lead`",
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
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two moves of the same lead leave it with one owner, not two"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-cap]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a cap of 1 is the smallest value the screen accepts"
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "table": "profiles",
   "column": "load_cap"
  },
  "roles": [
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
  "value": "a cap of 0 is refused before the call and writes nothing"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-cap]",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead sets the cap for a seller in their team"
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
  "skip": "the read back is prose, not a machine-checkable read: A team lead raises that one seller to 60 and the next handover goes through.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "seller_load"
   ],
   "raw": "The cap figure equals the seller's owned-lead count: equal `test_scalar('seller_load',{seller})` owned (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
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
  "code": "O-DIST-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller owning exactly the cap count reads as at the cap"
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-cap]",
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the cap is a figure the screen reads; it hands nothing out, so nothing is refused at the cap here"
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "seller_load"
   ],
   "raw": "The cap figure equals the seller's owned-lead count: equal `test_scalar('seller_load',{seller})` owned (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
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
  "code": "O-DIST-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "dom": {
    "selector": "[data-testid=dist-cap]",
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
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner reads the same cap figure"
 },
 {
  "code": "O-DIST-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "seller_load"
   ],
   "raw": "The cap figure equals the seller's owned-lead count: equal `test_scalar('seller_load',{seller})` owned (existence read: the runner checks the read answers, not that the screen agrees)"
  },
  "roles": [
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller holding exactly 50 owned leads receives nothing from any path"
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pull for a seller at their cap is refused and writes no owner"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-DIST-06.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=dist-cap]"
  ],
  "call": "`saveLoadCap()` then each of the four paths",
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's handover to a capped seller in their team is refused too"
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
  "skip": "the read back is prose, not a machine-checkable read: A seller at their cap of 50 owned leads receives nothing from a pull, a handover, routing or a reassignment, and changing a campaign's cap changes nothing about this one.",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
