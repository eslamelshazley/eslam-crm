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
  "code": "O-FREE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the recorded sale keeps its term and amount; a later sale uses the new term",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the recorded sale keeps its term and amount; a later sale uses the new term",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no `profiles` row and no auth user for a freelancer; sign-in refused",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no `profiles` row and no auth user for a freelancer; sign-in refused",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R2",
  "kind": "happy",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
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
  "code": "O-FREE-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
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
  "code": "O-FREE-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-act=save-freelancer]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "term"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead and a seller are refused, and each change leaves an audit row.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A team lead and a seller are refused, and each change leaves an audit row.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead added with a freelancer shows that name in بيانات الليد, and a name not in the register cannot be typed in.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-FREE-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-FREE-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A lead added with a freelancer shows that name in بيانات الليد, and a name not in the register cannot be typed in.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-FREE-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller picks an existing freelancer and is refused a new one.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-FREE-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-FREE-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller picks an existing freelancer and is refused a new one.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-FREE-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The freelancer cannot be altered once a sale is recorded.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-FREE-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-FREE-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The freelancer cannot be altered once a sale is recorded.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-FREE-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission",
   "raw": "`sales.freelancer_commission` computed from the recorded term in the same transaction; `seller_commission` and the split unchanged"
  },
  "roles": [
   "O",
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
  "code": "O-FREE-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission",
   "raw": "`sales.freelancer_commission` computed from the recorded term in the same transaction; `seller_commission` and the split unchanged"
  },
  "roles": [
   "O",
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
  "code": "O-FREE-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The seller's own share is the same as it would be without a freelancer.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The seller's own share is the same as it would be without a freelancer.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The net left to the company is lower by exactly the freelancer's amount.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The net left to the company is lower by exactly the freelancer's amount.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A freelancer with two closed sales and one payout marked shows the remaining balance.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A freelancer with two closed sales and one payout marked shows the remaining balance.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A payout marked paid records the owner and the time, and a team lead or a seller cannot open the screen.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no boundary value for O-FREE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A payout marked paid records the owner and the time, and a team lead or a seller cannot open the screen.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no second role for O-FREE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": null,
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-FREE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-FREE · Freelancers (generated)', () => {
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
