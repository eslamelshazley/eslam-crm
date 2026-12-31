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
  "code": "O-ATT-01.R2",
  "kind": "happy",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "last_punch"
   ],
   "raw": "the last movement per seller equals `test_scalar('last_punch',{seller})`"
  },
  "roles": [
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
  "code": "O-ATT-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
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
  "value": "a seller with exactly one punch in the period: that punch is their last movement"
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "dom": {
    "selector": "[data-att-last=\"1\"]",
    "expect": "visible"
   }
  },
  "roles": [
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
  "value": "no refusal: the last-movement list takes no input and answers for any day; a seller with no punches in the range leaves the cell empty rather than carrying a stale time"
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "last_punch"
   ],
   "raw": "the last movement per seller equals `test_scalar('last_punch',{seller})`"
  },
  "roles": [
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
  "code": "O-ATT-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "dom": {
    "selector": "[data-att-last=\"1\"]",
    "expect": "visible"
   }
  },
  "roles": [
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
  "value": "the head of sales reads the same last-movement list as the owner"
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-att-last=\"1\"]"
  ],
  "call": "`drawAttendance()`",
  "rb": {
   "table": "attendance",
   "column": "profile_id"
  },
  "roles": [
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
  "value": "reading the list twice leaves one line per seller and writes no new audit row"
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
  "rb": {
   "table": "office_points",
   "column": "radius_m"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
  "rb": {
   "table": "office_points",
   "column": "radius_m"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a point saved with radius_m 150 keeps that radius through the edit and through the pause"
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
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
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a punch inside a paused point's radius is refused and writes no attendance row"
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
  "rb": {
   "table": "office_points",
   "column": "radius_m"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=office-save]",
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
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the office-points screen is the owner's: the head of sales' rail has no attendance screen and no office control"
 },
 {
  "code": "O-ATT-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=office-save]",
   "[data-testid=office-pause]",
   "[data-testid=office-del]"
  ],
  "call": "`saveOffice()`",
  "rb": {
   "table": "office_points",
   "column": "active"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pausing a point that is already paused leaves it paused, active 0, not deleted"
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "distance_m"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "distance_m"
  },
  "roles": [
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
  "value": "a punch exactly 2 km from every active point: the boundary the accept names"
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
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
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a punch outside every active radius is refused with the distance and the radius and writes no attendance row"
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "distance_m"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "distance_m"
  },
  "roles": [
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
  "value": "a seller's punch 2 km from every active point writes no attendance row at that distance"
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "work_day"
  },
  "roles": [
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
  "value": "a refused punch retried leaves no attendance row: one row per profile per work_day"
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "happy",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "work_start",
   "raw": "`settings.work_start` and `work_end`; a past punch keeps the lateness it was written with"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "boundary",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "work_start"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "work_start 10:00: the next 09:15 check-in has late_minutes 0"
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "refusal",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-ATT-03.R1",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "read-back",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "work_start",
   "raw": "`settings.work_start` and `work_end`; a past punch keeps the lateness it was written with"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "second-role",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "work_start"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same work_start the owner saved"
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "idempotence",
  "hook": [
   "#att-save"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "table": "settings",
   "column": "updated_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the same 10:00 start twice leaves one settings row and no second change"
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at",
   "raw": "`attendance.check_in_at`, `check_out_at`, distance for the day"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-ATT-01.R1",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_in_m"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one row per person per day: `attendance` is keyed on `profile_id` and `work_day` and the punch upserts it (0132:105-110), with the distance in metres from the nearest active `office_points` row kept in `check_in_m`/`check_out_m` (0132:80-88)"
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_out_at"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second check-in is refused `already_in` and a second check-out `already_out` (0132:38-46), so the day keeps its one row"
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at",
   "raw": "`attendance.check_in_at`, `check_out_at`, distance for the day"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-ATT-01.R1",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead punches on their own row — the function keys every write on `auth.uid()` (0132:66), so their punch writes their `attendance` row and never the seller's"
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at",
   "raw": "`attendance.check_in_at`, `check_out_at`, distance for the day"
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-ATT-01.R2",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "dom": {
    "selector": "#punch",
    "expect": "text",
    "value": "تسجيل حضور"
   }
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-ATT-01.R2",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "three refusals, each a `reason` in the answer: `already_in`, `already_out` (0132:38-46) and `no_location` when the coordinates are null (0132:75); nothing is written because each returns before the insert"
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`no_location` (0132:75) is the screen's «مقدرتش أجيب موقعك» (app.js:9011). The requirement quotes the longer «مقدرتش أجيب موقعك، جرّب تاني» and the build's toast stops at «موقعك» — reported as a wording defect, not asserted here"
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "dom": {
    "selector": "#punch",
    "expect": "text",
    "value": "تسجيل حضور"
   }
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "S-ATT-01.R2",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
   "S",
   "T",
   "H"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's punch is refused on the same three paths for their own row — `auth.uid()` (0132:66)"
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": {
   "dom": {
    "selector": "#punch",
    "expect": "text",
    "value": "تسجيل حضور"
   }
  },
  "roles": [
   "S",
   "T",
   "H"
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
  "code": "O-ATT-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "late_minutes"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=att-row]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a 09:15 check-in against 09:00 work hours reads 15 minutes late"
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=att-row]",
    "expect": "absent"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot open another seller's attendance rows"
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "late_minutes"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=att-row]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same attendance rows"
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "late_minutes"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "work_day",
   "raw": "the day's row does not change: `attendance.work_day` and `attendance.check_in_at`"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "late_minutes"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a 09:15 check-in with work_start still 09:00 keeps the late_minutes written with it when the start moves to 10:00"
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-ATT-01.R4",
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "work_day",
   "raw": "the day's row does not change: `attendance.work_day` and `attendance.check_in_at`"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "dom": {
    "selector": "[data-testid=att-row]",
    "expect": "visible"
   }
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same stored day as the owner, unchanged by the later hours"
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": {
   "table": "attendance",
   "column": "check_in_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "attendance"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "saving the work hours a second time leaves the past day's lateness and check-in as they were"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-ATT · Attendance (generated)', () => {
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
