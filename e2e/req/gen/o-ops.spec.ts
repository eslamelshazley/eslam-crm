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
  "code": "O-OPS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a quarterly restore record exists for the database, both buckets, the rules and the roles",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a quarterly restore record exists for the database, both buckets, the rules and the roles",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a dump exists that is older than the plan's window, within a month",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a dump exists that is older than the plan's window, within a month",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-01.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one fault row with what failed, for whom, when and severity; a wrong password writes no fault",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: one fault row with what failed, for whom, when and severity; a wrong password writes no fault",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a work-stopping fault reaches the owner and the head of sales at once; a repeated error goes to the day summary; a single refusal is logged only",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: a work-stopping fault reaches the owner and the head of sales at once; a repeated error goes to the day summary; a single refusal is logged only",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "happy",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "boundary",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "refusal",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "read-back",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "second-role",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-03.R1",
  "kind": "idempotence",
  "hook": [
   "#att-save",
   "[data-testid=set-notif-default]",
   "[data-testid=set-office]"
  ],
  "call": "`saveSettings()`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "hook not in the build: [data-testid=set-office]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the lead, its attempts, meetings, details and audit rows are gone in one pass",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the lead, its attempts, meetings, details and audit rows are gone in one pass",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=admin-ops-retention]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the file holds only the rows the role may see; the export log records the scope",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the file holds only the rows the role may see; the export log records the scope",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-OPS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-04.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: The dashboard lists a daily backup for each of the last 7 days, and the project does not pause when nobody signs in for a week.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no boundary value for O-OPS-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: The dashboard lists a daily backup for each of the last 7 days, and the project does not pause when nobody signs in for a week.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-01.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: The runbook names who restores and how long it takes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the read back is prose, not a machine-checkable read: The runbook names who restores and how long it takes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "roles": [
   "O"
  ],
  "skip": "the hook names no second role for O-OPS-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "skip": "the hook does not say what a second identical action should leave behind for O-OPS-01.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
