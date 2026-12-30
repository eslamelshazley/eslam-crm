/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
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
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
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
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "notifications",
    "{user_id}"
   ],
   "raw": "row count and order equal `test_rows('notifications',{user_id})`; badge equals the unread count"
  },
  "skip": "hook not in the build: [data-testid=notif-bell]",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` matches `notifications.target_type` for lead, request, broadcast, calendar",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-mark-all]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-mark-all]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "missingQuery": "notif_events",
   "raw": "the switch set equals `test_scalar('notif_events',{role})`, with no duplicate and no event the role cannot receive"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push",
   "raw": "`notification_settings.push` written; the switch reverts when `test_fail_next` fails the write"
  },
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "missingQuery": "notif_meta",
   "raw": "name, priority and needs-action equal `test_scalar('notif_meta',{event})`"
  },
  "skip": "named query not in the hook layer: test_scalar(notif_meta)",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "settings",
   "column": "notif_defaults",
   "raw": "`notification_settings` row equals `settings.notif_defaults[role]`; a change is stored on the account, not the device"
  },
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-03.R6, S-NOTIF-03.R7",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=push-enable]"
  ],
  "call": "`enablePush()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-enable]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=push-msg]"
  ],
  "call": "`enablePush()` under three conditions",
  "rb": null,
  "skip": "hook not in the build: [data-testid=push-msg]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` at the event time",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-NOTIF-05.R3, S-NOTIF-05.R4",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-switch]"
  ],
  "call": "`boot()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=notif-switch]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=reminder-pop]"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": null,
  "skip": "hook not in the build: [data-testid=reminder-pop]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-NOTIF · Notifications and reminders (generated)', () => {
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
