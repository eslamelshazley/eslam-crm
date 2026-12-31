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
  "code": "S-NOTIF-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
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
  "code": "S-NOTIF-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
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
  "code": "S-NOTIF-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type",
   "raw": "`data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar"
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
  "code": "S-NOTIF-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type",
   "raw": "`data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar"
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
  "code": "S-NOTIF-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "happy",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at",
   "raw": "every `notifications.read_at` set; badge gone"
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
  "code": "S-NOTIF-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at",
   "raw": "every `notifications.read_at` set; badge gone"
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
  "code": "S-NOTIF-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: notif_events",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: notif_events",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "happy",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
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
  "code": "S-NOTIF-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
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
  "code": "S-NOTIF-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: notif_meta",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "named query not in the hook layer: notif_meta",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "happy",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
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
  "code": "S-NOTIF-04.R1",
  "kind": "boundary",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "refusal",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "read-back",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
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
  "code": "S-NOTIF-04.R1",
  "kind": "second-role",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "idempotence",
  "hook": [
   "#push-on"
  ],
  "call": "`enablePush()`",
  "rb": {
   "table": "push_subscriptions",
   "column": "endpoint"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "happy",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: unsupported, denied and not-configured each show their own message and no silent failure",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: unsupported, denied and not-configured each show their own message and no silent failure",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "happy",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the popup showReminderPopup() builds, with snooze and dismiss; it fires once near the time and does not chase a time that has passed",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-05.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-05.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "read-back",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the popup showReminderPopup() builds, with snooze and dismiss; it fires once near the time and does not chase a time that has passed",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-05.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "idempotence",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-05.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_notif_window",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "happy",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A head of sales who turns meeting_soon off still has it off after signing in on another device.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "boundary",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "refusal",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "read-back",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A head of sales who turns meeting_soon off still has it off after signing in on another device.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "second-role",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "idempotence",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-03.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "a new seller starts on the role default, not on anyone else's choice: `notification_settings.push` for that account"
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
  "code": "S-NOTIF-03.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "a new seller starts on the role default, not on anyone else's choice: `notification_settings.push` for that account"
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
  "code": "S-NOTIF-03.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-03.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "happy",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same popup: a window that passed while the tab was closed produces nothing on reopen, which is the stated behaviour and not a gap",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "read-back",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same popup: a window that passed while the tab was closed produces nothing on reopen, which is the stated behaviour and not a gap",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "idempotence",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "happy",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same popup; a snoozed reminder is the one case where a past time does fire, because he asked to be reminded again; the snooze and reminded marks live in localStorage",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-NOTIF-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-NOTIF-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "read-back",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the same popup; a snoozed reminder is the one case where a past time does fire, because he asked to be reminded again; the snooze and reminded marks live in localStorage",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-NOTIF-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "idempotence",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-NOTIF-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-NOTIF · Notifications and reminders (generated)', () => {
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
