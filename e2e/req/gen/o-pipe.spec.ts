/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "O-PIPE-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "batches",
    "{scope}",
    "opened_at desc"
   ],
   "raw": "rows equal `test_rows('batches',{scope},'opened_at desc')` with size and state"
  },
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "follow_late",
   "raw": "callback time, seller, late flag and minutes equal `test_scalar('follow_late',{scope})`"
  },
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-upload]",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-upload]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-05.R6, O-PIPE-05.R7",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-assign]"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "skip": "hook not in the build: [data-testid=camp-assign]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-report]"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "missingQuery": "campaign_report",
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "skip": "hook not in the build: [data-testid=camp-report]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-06.R2, O-PIPE-06.R3",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "missingQuery": "team_leads",
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "skip": "hook not in the build: [data-testid=mp-lead-row]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "happy",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "boundary",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "refusal",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "read-back",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "second-role",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "idempotence",
  "hook": [],
  "call": "policy on `leads`",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R2",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "happy",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "boundary",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "refusal",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "read-back",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "second-role",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R3",
  "kind": "idempotence",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by O-PIPE-07.R4, O-PIPE-07.R5, O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=camp-mode]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=mp-future-edit]",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "happy",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "boundary",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "refusal",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "read-back",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "second-role",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "idempotence",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R4",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "happy",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "boundary",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "refusal",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "read-back",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "second-role",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "idempotence",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R5",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "happy",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "boundary",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "refusal",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "read-back",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "second-role",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "idempotence",
  "hook": [],
  "call": "policy and function guards",
  "rb": null,
  "skip": "the hook names no selector for O-PIPE-07.R6",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-PIPE · Manager pipeline screens (generated)', () => {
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
