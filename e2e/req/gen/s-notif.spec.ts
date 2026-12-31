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
  "code": "S-NOTIF-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-bell]",
   "[data-testid=notif-row]"
  ],
  "call": "`loadNotifs()`",
  "rb": {
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the badge equals the unread count (`notifications.read_at is null`, app.js:988) and the rows are newest first, equal to `test_rows('notifications',{user_id})`"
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
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the list is a read of the viewer's own rows (`notifications.user_id`)"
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
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads their own list and badge — the same query scoped to `user_id`"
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
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load leaves the same rows — one row per notification, no duplicate"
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
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the target decides the screen — `notifications.target_type` for lead, request, broadcast and calendar"
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the route is a read; a target the viewer cannot open leaves them on the list"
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
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's notification routes the same way — the same `target_type` mapping"
 },
 {
  "code": "S-NOTIF-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`notifOpen(id)`",
  "rb": {
   "table": "notifications",
   "column": "target_type"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second tap leaves the same screen — one `data-screen` value"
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
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "every unread row is marked — `notifications.read_at` set for all of the viewer's rows and the badge drops"
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the update writes the viewer's own rows"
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
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead marks their own list read; the seller's rows are untouched (`user_id`)"
 },
 {
  "code": "S-NOTIF-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=mark-all-read]"
  ],
  "call": "`markAllNotifsRead()`",
  "rb": {
   "table": "notifications",
   "column": "read_at"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second press leaves `read_at` as it was and the badge still gone — the update is idempotent"
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_events"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "dom": {
    "selector": "[data-testid=notif-row]",
    "expect": "count",
    "value": "8"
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
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the seller's list holds eight rows, one per seller event (lead_new, lead_moved, meeting_soon, request_waiting, request_reply, reminder_due, broadcast, label_change)"
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "dom": {
    "selector": "[data-nev-row=batch_open]",
    "expect": "absent"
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
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "no row for an event the seller cannot receive: batch_open is not in the seller's list"
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_events"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_events"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "O: the owner's list is the manager set plus the owner-only events, never fewer than the head of sales' — `MANAGER_EVENTS` plus additions (app.js:11622)"
 },
 {
  "code": "S-NOTIF-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-row]"
  ],
  "call": "`drawNotifSettings()` per role",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_events"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a second render leaves one switch per event — no duplicate row for the same event"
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
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "each switch saves at once to `notification_settings.push` and reverts if the write fails"
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the write is the user's own row; a failed write reverts the switch and shows `err.<code>`"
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
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's own switches are theirs; the owner's defaults are the separate `set-notif-default` block (app.js:12020)"
 },
 {
  "code": "S-NOTIF-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-nev]"
  ],
  "call": "`saveNotifSetting(event,on)`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second toggle leaves one `notification_settings` row for the event — the same row is written again"
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "each event carries who receives it, its priority and whether it needs an action — `test_scalar('notif_meta',{event})`; the priority list is app.js:11643"
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "no refusal: the metadata is a read"
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same metadata for their own list"
 },
 {
  "code": "S-NOTIF-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=notif-meta]"
  ],
  "call": "`drawNotifSettings()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "notif_meta"
   ]
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   },
   {
    "click": "[data-testid=notif-settings]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a second render leaves one metadata block per event"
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a `push_subscriptions` row with endpoint, p256dh and auth for the user"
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
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the subscribe writes; the three failure states are messages, not refusals (R2)"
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's own device registers its own row — `push_subscriptions.user_id`"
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
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second enable leaves one subscription for the same endpoint — the same row is written again"
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "happy",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "three states, each with its own message: unsupported, denied, not-configured — `[data-t=push-state]` carries `data-state` (app.js:12032)"
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: each state paints its own message instead of failing silently (`data-state`)"
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same three messages on their own screen"
 },
 {
  "code": "S-NOTIF-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-t=push-state]"
  ],
  "call": "`enablePush()` under three conditions",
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
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second check leaves one state on the tag — `data-state` is replaced, not appended"
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "happy",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "dom": {
    "selector": "#reminder",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "once per event at the event time — `startReminders()` polls every 45s (`checkMeetings`, app.js:11463) and the reminded marks hold it"
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "no refusal: the popup is a client read of the due list"
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "read-back",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "dom": {
    "selector": "#reminder",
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "T: the team lead's own reminders fire on their own device — the marks are per device"
 },
 {
  "code": "S-NOTIF-05.R1",
  "kind": "idempotence",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` at the event time",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "a second tick does not fire the same event again — the reminded mark holds it"
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "happy",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "boundary",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the choice lives on the account, not the device — `notification_settings.push` per user and event"
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "refusal",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the write is the user's own row"
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "read-back",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "second-role",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead signs in on another device and reads the same `notification_settings` row for that account"
 },
 {
  "code": "S-NOTIF-03.R6",
  "kind": "idempotence",
  "hook": [
   "[data-nev]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second toggle off leaves one row — `push` false once"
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
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a new account starts on the role default — `set-notif-default` per event and role (app.js:12020), and the account's own `notification_settings` row is written from it"
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the owner writes the defaults; a seller has only their own switches, not the defaults block"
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
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "S: the seller has no default control and sees only their own switches"
 },
 {
  "code": "S-NOTIF-03.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-notif-default]"
  ],
  "call": "`boot()`",
  "rb": {
   "table": "notification_settings",
   "column": "push"
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "notifs"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second default change leaves one default per event and role — the same row is written again"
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
  "skip": "recorded as a finding, not a gap to fill: the hook is the thing that must not appear: the runner asserts every hook selector is on screen (hook-runner.ts:415) before the absent read back (:457), so a popup that must not show cannot be asserted by a generated case; it needs a hand-written case, or a rule that an absent read back on a hook selector replaces that assertion (the fixture exists: test_seed_overdue_callback, migrations/0289:523)",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the window is 15 minutes before to 60 minutes after — `now + 15 * 60000` and `now - 60 * 60000` (app.js:11396-11397)"
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a window that passed while the tab was closed produces nothing on reopen — the stated behaviour"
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
  "skip": "recorded as a finding, not a gap to fill: the hook is the thing that must not appear: the runner asserts every hook selector is on screen (hook-runner.ts:415) before the absent read back (:457), so a popup that must not show cannot be asserted by a generated case; it needs a hand-written case, or a rule that an absent read back on a hook selector replaces that assertion (the fixture exists: test_seed_overdue_callback, migrations/0289:523)",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R3",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's device behaves the same — the window is computed from the device clock"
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
  "skip": "recorded as a finding, not a gap to fill: the hook is the thing that must not appear: the runner asserts every hook selector is on screen (hook-runner.ts:415) before the absent read back (:457), so a popup that must not show cannot be asserted by a generated case; it needs a hand-written case, or a rule that an absent read back on a hook selector replaces that assertion (the fixture exists: test_seed_overdue_callback, migrations/0289:523)",
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second reopen leaves no popup for the same passed window — nothing is queued"
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "happy",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "dom": {
    "ls": "crm_reminded",
    "expect": "present",
    "selector": "#reminder"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "boundary",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "the snooze and the reminded marks live in `localStorage` on the device"
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "refusal",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "no refusal: a snoozed reminder is the one past time that does fire, because it was asked for"
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "read-back",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "dom": {
    "ls": "crm_reminded",
    "expect": "present",
    "selector": "#reminder"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "second-role",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "T: the team lead's marks are their own — the same `localStorage` on their device"
 },
 {
  "code": "S-NOTIF-05.R4",
  "kind": "idempotence",
  "hook": [
   "#reminder"
  ],
  "call": "`startReminders()` before and after the window",
  "rb": {
   "table": "lead_state",
   "column": "callback_at"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": "test_seed_notif_window",
  "finding": null,
  "value": "a second reload leaves the same marks — one entry per event"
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
