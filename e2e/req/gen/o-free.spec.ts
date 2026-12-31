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
  "code": "O-FREE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_term_value"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_term_value"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a freelancer changed from 2% to a fixed amount leaves an earlier sale's freelancer_term_value as it was"
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "editing a recorded sale's freelancer or amount is refused"
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_term_value"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales' change follows the same rule"
 },
 {
  "code": "O-FREE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "changing the term and changing it back leaves every recorded sale's amount as recorded"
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
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": {
   "table": "freelancers",
   "column": "phone_e164"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a freelancer whose phone_e164 equals an existing account's phone: the boundary the refusal turns on"
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "adding a freelancer with the phone of an existing account is refused"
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
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=login-user]"
  ],
  "call": "`saveFreelancer()`; sign-in attempt",
  "rb": {
   "table": "freelancers",
   "column": "phone_e164"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales cannot record a user account as a freelancer either"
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
  "skip": "the read back is prose, not a machine-checkable read: no `profiles` row and no auth user for a freelancer; sign-in refused",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the refused save leaves no freelancers row and no profiles row for that phone"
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
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "term_kind"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one freelancer on a percentage and another on a fixed amount: term_kind holds each"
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
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a freelancer saved with two terms, or with none, is refused: the register holds one term"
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
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "column": "term_value"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales adds a freelancer to the same register"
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
   "column": "phone_e164"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same freelancer twice leaves one freelancers row"
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the role edge the accept names: a team lead and a seller"
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's or a seller's save of a freelancer is refused"
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "audit_log",
   "column": "actor_id"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "freelancers",
   "column": "id"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales may add and change one, as the owner does"
 },
 {
  "code": "O-FREE-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-save]",
   "[data-testid=free-term]"
  ],
  "call": "`saveFreelancer()`",
  "rb": {
   "table": "audit_log",
   "column": "entity_id"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "each change leaves one audit row; the same change made twice leaves two rows, one per change"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "freelancer_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead added with a freelancer from the register: freelancer_id set from the register"
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a freelancer name not in the register cannot be typed in: refused"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "freelancer_id"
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller picks the freelancer at intake and بيانات الليد shows it read-only"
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
  "skip": "the read back is prose, not a machine-checkable read: A lead added with a freelancer shows that name in بيانات الليد, and a name not in the register cannot be typed in.",
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same lead added once carries one freelancer_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "leads",
   "column": "freelancer_id"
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
  "value": "a seller picks an existing freelancer: freelancer_id set from the register"
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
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
  "value": "a seller's attempt to create a freelancer or change a term is refused"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "freelancers",
   "column": "term_value"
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
  "value": "the owner creates the freelancer the seller then picks"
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
  "skip": "the read back is prose, not a machine-checkable read: A seller picks an existing freelancer and is refused a new one.",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller picking the same freelancer twice leaves one freelancer_id"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "sales",
   "column": "lead_id"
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
  "value": "a lead with a recorded sale: the freelancer on it is the boundary where editing stops"
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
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
  "value": "changing the freelancer on a lead that has a sale is refused"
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-pick]",
   "[data-testid=box-lead]"
  ],
  "call": "`addClient()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_id"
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
  "value": "the owner cannot change it either: the recorded sale locks the freelancer"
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
  "skip": "the read back is prose, not a machine-checkable read: The freelancer cannot be altered once a sale is recorded.",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a refused edit leaves the sale's freelancer_id as recorded"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission"
  },
  "roles": [
   "O",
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
  "value": "a freelancer on 2%: freelancer_commission is 2% of the sale, recorded with freelancer_term_kind and freelancer_term_value"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission"
  },
  "roles": [
   "O",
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
  "value": "the head of sales reads the same commission on the sale"
 },
 {
  "code": "O-FREE-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "lead_id"
  },
  "roles": [
   "O",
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
  "value": "one sale writes one freelancer_commission: recording the same sale twice leaves one sales row"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "commission_closing"
  },
  "roles": [
   "O",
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
  "value": "the closing seller's commission and the split are the same with and without a freelancer"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "split_pct_closing"
  },
  "roles": [
   "O",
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
  "value": "the head of sales reads the same split"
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
  "skip": "the read back is prose, not a machine-checkable read: The seller's own share is the same as it would be without a freelancer.",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the freelancer's amount is written once per sale, not added again on a re-read"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "freelancer_commission"
  },
  "roles": [
   "O",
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
  "value": "the net left to the company is lower by exactly the freelancer_commission"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "O",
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
  "value": "the head of sales reads the same figures"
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
  "skip": "the read back is prose, not a machine-checkable read: The net left to the company is lower by exactly the freelancer's amount.",
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same sale's figures do not change on a second read"
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "amount"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "amount"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two closed sales and one payout marked paid: the remaining balance is the difference"
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "amount"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": "the hook names no refusal path for O-FREE-05.R2",
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "amount"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=free-statement]",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same statement"
 },
 {
  "code": "O-FREE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "amount"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the statement twice leaves the same balance"
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "paid_by"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "paid_at"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a payout marked paid: paid_by and paid_at are written on that row"
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead or a seller cannot open the statement: refused"
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "paid_by"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=free-statement]",
    "expect": "visible"
   }
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the statement and does not mark it"
 },
 {
  "code": "O-FREE-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=free-statement]",
   "[data-testid=free-paid]"
  ],
  "call": "`drawFreeStatement()`, `markPaid()`",
  "rb": {
   "table": "freelancer_payouts",
   "column": "paid_at"
  },
  "roles": [
   "O",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "data"
   },
   {
    "click": "[data-crmfree=freelancers]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "marking the same payout paid twice leaves one payout row with one paid_at"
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
