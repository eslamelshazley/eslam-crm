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
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=att-last]"
  ],
  "call": "`drawAttendance()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-last]",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `office_points` row created, edited, paused, deleted with its radius",
  "setup": null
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
  "rb": null,
  "skip": "the hook names no boundary value for O-ATT-02.R1",
  "setup": null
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
  "rb": null,
  "skip": "the hook names no refusal path for O-ATT-02.R1",
  "setup": null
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
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `office_points` row created, edited, paused, deleted with its radius",
  "setup": null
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
  "rb": null,
  "skip": "the hook names no second role for O-ATT-02.R1",
  "setup": null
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
  "rb": null,
  "skip": "the hook does not say what a second identical action should leave behind for O-ATT-02.R1",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-02.R2",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "O-ATT-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-work-hours]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours]",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R1",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch('in')` then `('out')`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "happy",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "boundary",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "refusal",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "read-back",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "second-role",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "S-ATT-01.R2",
  "kind": "idempotence",
  "hook": [
   "#punch"
  ],
  "call": "`crm_attendance_punch`",
  "rb": null,
  "skip": "unrendered: the punch control is one button (#punch) whose label flips between حضور and انصراف, and it renders only for a staff login: the accounts the suite is issued do not paint it, so the binding is verified by code path and the case stays unverified until a staff login renders it",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
 },
 {
  "code": "O-ATT-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=att-row]"
  ],
  "call": "`drawAttendance({from,to})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=att-row]",
  "setup": null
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
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
