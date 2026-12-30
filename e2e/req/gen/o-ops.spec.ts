/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "O-OPS-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-OPS-01.R5, O-OPS-01.R6",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-restore-test]"
  ],
  "call": "`test_scalar('restore_test')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-restore-test]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-dump]"
  ],
  "call": "`test_scalar('dump_age')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-dump]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-buckets]"
  ],
  "call": "`test_scalar('bucket_export')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-buckets]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "`test_fail_next('crm_save_result')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
 },
 {
  "code": "O-OPS-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=fault-row]"
  ],
  "call": "the same faults at three severities",
  "rb": null,
  "skip": "hook not in the build: [data-testid=fault-row]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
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
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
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
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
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
  "rb": null,
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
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
  "skip": "hook not in the build: [data-testid=set-work-hours], [data-testid=set-notif-default], [data-testid=set-office]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-purge]"
  ],
  "call": "`test_advance_clock('37 months')` then the purge job",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-purge]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=data-export]"
  ],
  "call": "`exportCsv()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-export]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-04.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=data-delete]"
  ],
  "call": "`deleteCustomer(lead)`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=data-delete]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 },
 {
  "code": "O-OPS-01.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=ops-backup]"
  ],
  "call": "`test_scalar('backup_policy')`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=ops-backup]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-OPS · Operations, retention and privacy (generated)', () => {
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
