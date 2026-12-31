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
  "code": "O-USERS-01.R1",
  "kind": "happy",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "code": "O-USERS-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "value": "a password of exactly 6 characters: the boundary the requirement names"
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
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
  "value": "a password of 5 characters is refused"
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "code": "O-USERS-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "dom": {
    "selector": "[data-act=new]",
    "expect": "absent"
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
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "value": "creating the same account twice leaves one profiles row"
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "code": "O-USERS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "value": "a username already in profiles: the boundary the refusal turns on"
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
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
  "value": "a duplicate username is refused and the message names it"
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "username"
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
  "code": "O-USERS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "dom": {
    "selector": "[data-act=new]",
    "expect": "absent"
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
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": {
   "table": "profiles",
   "column": "id"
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
  "value": "the refused create leaves the profiles count unchanged"
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": {
   "table": "profiles",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": {
   "table": "profiles",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a phone already used by another profile: the boundary the refusal turns on"
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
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
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a taken phone is refused by name"
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": {
   "table": "profiles",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=user-pass]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-pass]",
   "[data-testid=user-phone]"
  ],
  "call": "`invokeAdmin('password')`, `invokeAdmin('phone')`",
  "rb": {
   "table": "profiles",
   "column": "id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "setting the same password twice leaves one profiles row and the sign-in works once"
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "every lead the account held is unowned and pullable, and its source_seller_id still reads as that account"
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner account cannot be deleted"
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=user-del]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "deleted_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "deleting the same account twice leaves one marked profile and no second pool return"
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profiles",
   "column": "role_code"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a changed name, role and manager read back on the profile"
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a change to a user that does not exist is refused"
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=user-save]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profiles",
   "column": "id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same name, role and manager twice leaves one profiles row"
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profile_phone_history",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profile_phone_history",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "changing a phone writes one history row holding the old number, the caller and the time"
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profile_phone_history",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a phone already in use by another account is refused"
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profile_phone_history",
   "column": "phone_e164"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=user-save]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": {
   "table": "profile_phone_history",
   "column": "replaced_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "changing the phone twice leaves two history rows, one per change, and the profile carries the last"
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "deleted_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "deleted_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a non-owner account other than the caller's own: the boundary the delete is allowed at"
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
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
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "deleting the owner account or the caller's own is refused"
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "deleted_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=user-del]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "username"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a deleted account cannot sign in again and its username stays held"
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "attempts",
   "column": "seller_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "attempts",
   "column": "seller_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a deleted account's attempts and meetings stay as history under the marked account"
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "attempts",
   "column": "seller_id"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a deleted account's history cannot be edited"
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "attempts",
   "column": "seller_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same history with the account's state"
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": {
   "table": "attempts",
   "column": "seller_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second read of the reports still shows the same periods' figures"
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "every user sits under their manager: `profiles.team_lead_id` against the chart's own `data-org` nesting"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "every user appears under their N+1 on the chart"
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-04.R2",
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "every user sits under their manager: `profiles.team_lead_id` against the chart's own `data-org` nesting"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=org-node]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the chart twice leaves the same nesting"
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "after the drag and a reload, `profiles.team_lead_id` is the new manager"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a dragged user appears under the new manager after a reload"
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-04.R3",
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id",
   "raw": "after the drag and a reload, `profiles.team_lead_id` is the new manager"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=org-node]",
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
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the users screen is the owner's: the head of sales' rail has none"
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": {
   "table": "profiles",
   "column": "team_lead_id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "users"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "dragging the same user to the same manager twice leaves one team_lead_id"
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T",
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
  "code": "O-USERS-05.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T",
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
  "value": "an inactive seller's pull: profiles.active false is the boundary the pull is refused at"
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "dom": {
    "selector": "#toast",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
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
  "value": "an inactive seller's pull is refused"
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T",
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
  "code": "O-USERS-05.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "dom": {
    "selector": "#pull",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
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
  "value": "the owner still pulls: the inactive account is the one refused"
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "batches",
   "column": "id"
  },
  "roles": [
   "T",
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
  "value": "the refused pull retried leaves no new batch and no lead assigned"
 },
 {
  "code": "O-USERS-05.R3",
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
   "T",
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
  "code": "O-USERS-05.R3",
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
   "T",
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
  "value": "their leads stay where they are: owner_id unchanged while the account is inactive"
 },
 {
  "code": "O-USERS-05.R3",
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
   "T",
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an inactive seller cannot pull a batch"
 },
 {
  "code": "O-USERS-05.R3",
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
   "T",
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
  "code": "O-USERS-05.R3",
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
   "T",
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
  "value": "the owner redistributes them; a manager only reads them"
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "leads",
   "column": "next_action_at"
  },
  "roles": [
   "T",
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
  "value": "re-reading the exceptions leaves the same flagged follow-ups"
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "happy",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: an inactive seller's figures in the team reports; needs an inactive-seller fixture and a report comparison",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T",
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
  "value": "their past numbers still show, marked active or inactive beside the name"
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "refusal",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-05.R4",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "read-back",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: an inactive seller's figures in the team reports; needs an inactive-seller fixture and a report comparison",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": {
   "table": "profiles",
   "column": "active"
  },
  "roles": [
   "T",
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
  "value": "the owner reads the same rows with the state"
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "idempotence",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: an inactive seller's figures in the team reports; needs an inactive-seller fixture and a report comparison",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "re-reading the report returns the same figures for that period"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-USERS · Accounts and the org chart (generated)', () => {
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
