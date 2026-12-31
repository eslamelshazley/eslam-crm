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
  "code": "O-OPS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "table": "backup_jobs",
   "column": "kind"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "table": "backup_jobs",
   "column": "total_rows"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one quarter: the quarter's test written down with its date, its duration, what was checked and the rows counted after the restore"
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "table": "backup_jobs",
   "column": "kind"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a file that is not a backup is refused by the restore test"
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "table": "backup_jobs",
   "column": "kind"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-backup]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same restore record"
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": {
   "table": "backup_jobs",
   "column": "kind"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second run of the same quarter's test leaves one record for that quarter"
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "table": "backup_jobs",
   "column": "created_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "table": "backup_jobs",
   "column": "created_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a dump older than the plan's window and within a month: the boundary the requirement names"
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "table": "backup_jobs",
   "column": "created_at"
  },
  "roles": [
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no dump older than the plan's window can be produced from inside the app"
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "table": "backup_jobs",
   "column": "created_at"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-backup]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same dump record"
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": {
   "table": "backup_jobs",
   "column": "id"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "two dumps in the same month leave two rows, one per dump, and the older one stays"
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: both buckets exported on the same schedule as the dump",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-buckets]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one run exports both buckets, resale and CIL, in the same pass as the dump"
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-buckets]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot open the backup screen"
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: both buckets exported on the same schedule as the dump",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-buckets]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales cannot open the backup screen either"
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: both buckets exported on the same schedule as the dump",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "table": "ops_faults",
   "column": "kind"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "table": "ops_faults",
   "column": "kind"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a refused pull and a refused close are faults; a wrong password is only a log line"
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "table": "ops_faults",
   "column": "kind"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a wrong password writes no fault row"
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "table": "ops_faults",
   "column": "kind"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=admin-fault-row]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same management view"
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": {
   "table": "ops_faults",
   "column": "id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same failed save retried writes one fault per failure, not a copy of the first"
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "severity"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "severity"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "three severities: a work-stopping fault reaches the owner and the head of sales at once, a repeated error goes to the day summary, a single refusal is only logged"
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "severity"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a wrong password is only a log line, never a fault"
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "severity"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "severity"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales is one of the two who hear at once"
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": {
   "table": "ops_faults",
   "column": "id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the same fault repeated stays one row per occurrence and is summarised once in the day"
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one `settings` row holds work hours, holidays, office points and the notification defaults per event and role",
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
  "code": "O-OPS-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=set-notif-default]",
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
  "value": "a default changed once reaches a new account of that role"
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=set-work-hours]",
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
  "value": "the head of sales cannot change a company setting"
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one `settings` row holds work hours, holidays, office points and the notification defaults per event and role",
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
  "code": "O-OPS-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=set-office]",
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
  "value": "the head of sales reads the settings and has no control to change them"
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=set-work-hours]",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one `settings` row holds work hours, holidays, office points and the notification defaults per event and role",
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
  "code": "O-OPS-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead untouched for 36 months is purged with its attempts and meetings; a lead at 35 months is untouched"
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": "the row names no read back for this kind",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead inside its retention window is not purged"
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "leads",
   "column": "last_attempt_at"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "retention_policy",
   "column": "keep_months"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the retention setting and the purge outcome"
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": {
   "table": "leads",
   "column": "id"
  },
  "roles": [
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=admin]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second purge pass over the same lead finds nothing and deletes nothing more"
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "leads",
   "column": "owner_id"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller's export holds only their own leads, the narrowest scope the roles allow"
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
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
  "steps": [
   {
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a lead outside the role's scope is refused"
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "detail"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "action"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's export holds their team's rows only and the log names the scope"
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": {
   "table": "audit_log",
   "column": "action"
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
    "rail": "data"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "exporting the same filter twice writes two log rows and moves no lead"
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "the record keeps its rows and loses the contact: `leads.phone_e164` is masked on the live lead"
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
  "code": "O-OPS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "leads",
   "column": "phone_e164"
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
  "value": "the record keeps its rows and loses the contact: phone_e164 masked on the live lead"
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "suppression",
   "column": "phone_e164"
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
  "value": "re-importing the number after the deletion is refused: it is on the suppression list"
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "leads",
   "column": "phone_e164",
   "raw": "the record keeps its rows and loses the contact: `leads.phone_e164` is masked on the live lead"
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
  "code": "O-OPS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "leads",
   "column": "full_name"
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
  "value": "the head of sales' deletion follows the same rule"
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": {
   "table": "suppression",
   "column": "phone_e164"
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
  "value": "deleting the same customer twice leaves one anonymised record and one suppression row"
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is about the Supabase plan and its daily backups, not the app; nothing in the build can be read for it - a test_scalar over the provider's backup list would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": {
   "table": "backup_jobs",
   "column": "status"
  },
  "roles": [
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the last 7 days: a daily backup listed for each of them"
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-01.R5",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is about the Supabase plan and its daily backups, not the app; nothing in the build can be read for it - a test_scalar over the provider's backup list would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-backup]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same backup policy card"
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is about the Supabase plan and its daily backups, not the app; nothing in the build can be read for it - a test_scalar over the provider's backup list would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second read of the dashboard lists the same 7 days"
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is a runbook, not software - a test_scalar that returns the restore section of docs/ops-runbook.md would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-01.R6",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-01.R6",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is a runbook, not software - a test_scalar that returns the restore section of docs/ops-runbook.md would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": {
   "dom": {
    "selector": "[data-testid=ops-backup]",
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
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales reads the same runbook card"
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: the requirement is a runbook, not software - a test_scalar that returns the restore section of docs/ops-runbook.md would make it checkable",
  "setup": null,
  "steps": [
   {
    "rail": "tools"
   },
   {
    "click": "[data-tool=backup]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-OPS · Operations, retention and privacy (generated)', () => {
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
