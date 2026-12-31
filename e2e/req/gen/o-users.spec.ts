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
  "code": "O-USERS-01.R1",
  "kind": "happy",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `profiles` row with a unique username, role and `active=true`; auth user created",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `profiles` row with a unique username, role and `active=true`; auth user created",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=new]",
   "[data-testid=user-role]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: refused; the message names the username; `profiles` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: refused; the message names the username; `profiles` count unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-act=new]"
  ],
  "call": "`invokeAdmin('create')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: sign-in with the new password; a phone already in use refused",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: sign-in with the new password; a phone already in use refused",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: that account's leads have `owner_id` null; `batches` and `roleplays` kept; `source_seller_id` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: that account's leads have `owner_id` null; `batches` and `roleplays` kept; `source_seller_id` unchanged",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A changed name, role and manager read back on the profile.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A changed name, role and manager read back on the profile.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Changing a phone writes one history row holding the old number, the caller and the time, and the profile carries the new number.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Changing a phone writes one history row holding the old number, the caller and the time, and the profile carries the new number.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-save]"
  ],
  "call": "`invokeAdmin('update')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A deleted account cannot sign in, and a new user cannot take its username.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A deleted account cannot sign in, and a new user cannot take its username.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-03.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its attempts and meetings still read with its name, and its numbers still show in the reports for the periods it worked.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-USERS-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Its attempts and meetings still read with its name, and its numbers still show in the reports for the periods it worked.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-03.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=user-del]"
  ],
  "call": "`invokeAdmin('delete')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-03.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=org-node]"
  ],
  "call": "drag then `saveManager()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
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
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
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
  "skip": "the hook names no refusal path for O-USERS-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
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
  "skip": "the read back is prose, not a machine-checkable read: An inactive seller pulls nothing.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R2",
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
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-05.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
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
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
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
  "skip": "the hook names no refusal path for O-USERS-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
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
  "skip": "the read back is prose, not a machine-checkable read: Their leads stay with them, and their late follow-ups appear in the exception list.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R3",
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
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "boundary",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no boundary value for O-USERS-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: Their past numbers still show.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-USERS-05.R4",
  "kind": "second-role",
  "hook": [
   "#pull"
  ],
  "call": "`pull_batch`",
  "rb": null,
  "roles": [
   "T",
   "O"
  ],
  "skip": "the hook names no second role for O-USERS-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the hook does not say what a second identical action should leave behind for O-USERS-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
