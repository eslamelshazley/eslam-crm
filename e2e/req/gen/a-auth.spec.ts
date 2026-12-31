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
  "code": "A-AUTH-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "table": "profiles",
   "column": "username",
   "raw": "`profiles.username`; session user id"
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": {
   "table": "profiles",
   "column": "username",
   "raw": "`profiles.username`; session user id"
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=login-user]",
   "[data-testid=login-pass]",
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` → `auth.signInWithPassword`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `[data-testid=login-pass]` attribute `type` flips password/text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `[data-testid=login-pass]` attribute `type` flips password/text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=login-pass]",
   "[data-testid=auth-eye]"
  ],
  "call": "`togglePass()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-err` text is one string for both wrong cases; session null",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-err` text is one string for both wrong cases; session null",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no auth request issued; `#login-err` text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no auth request issued; `#login-err` text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` client guard",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: session null from `auth.getSession`",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-03.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-03.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: session null from `auth.getSession`",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-03.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=avatar-menu]",
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-03.R1",
  "setup": null,
  "steps": [
   {
    "click": "[data-testid=avatar-menu]"
   }
  ],
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage` keys equal exactly `crm_build`, `crm_lang`, `crm_theme`",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage` keys equal exactly `crm_build`, `crm_lang`, `crm_theme`",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#screen-seller` and `#screen-owner` innerHTML empty",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#screen-seller` and `#screen-owner` innerHTML empty",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=menu-logout]"
  ],
  "call": "`signOut()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-err` blocked text; session null",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-err` blocked text; session null",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=auth-submit]"
  ],
  "call": "`signIn()` with `profiles.active=false`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: count and order of `[data-testid=rail-item]`: 7, 9, 10, 16",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: count and order of `[data-testid=rail-item]`: 7, 9, 10, 16",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage['crmtab:<uid>']`; `data-screen` on the shell",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage['crmtab:<uid>']`; `data-screen` on the shell",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=rail]"
  ],
  "call": "`boot()` with a saved tab",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "happy",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: session present; `#login-card` hidden",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "boundary",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "refusal",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "read-back",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: session present; `#login-card` hidden",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "second-role",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R1",
  "kind": "idempotence",
  "hook": [
   "#build-stamp"
  ],
  "call": "`boot()` after reload",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "happy",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-card` visible after two retries",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "boundary",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-AUTH-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "refusal",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-AUTH-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "read-back",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `#login-card` visible after two retries",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "second-role",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-AUTH-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-07.R2",
  "kind": "idempotence",
  "hook": [
   "#login-card"
  ],
  "call": "`boot()` with an unreadable token",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-AUTH-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "happy",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "boundary",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "refusal",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "read-back",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "second-role",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R2",
  "kind": "idempotence",
  "hook": [],
  "call": "one matrix cell",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "happy",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "boundary",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "refusal",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "read-back",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "second-role",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R4",
  "kind": "idempotence",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "happy",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "boundary",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "refusal",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "read-back",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "second-role",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-AUTH-08.R5",
  "kind": "idempotence",
  "hook": [],
  "call": "policy on `leads`; then `crm_save_result`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no selector for A-AUTH-08.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('A-AUTH · Access and session (generated)', () => {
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
