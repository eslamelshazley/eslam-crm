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
  "code": "O-PIPE-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-batch-row]"
  ],
  "call": "`drawLeadsAdminBatch()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-batch-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-follow-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-follow-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-meet-row]"
  ],
  "call": "`drawLeadsAdminMeet()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-meet-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-done-row]"
  ],
  "call": "`drawLeadsAdminDone()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=mp-done-row]",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "happy",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lists` row and its leads; duplicates and blocked numbers dropped and counted",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "boundary",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "refusal",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "read-back",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `lists` row and its leads; duplicates and blocked numbers dropped and counted",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "second-role",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R1",
  "kind": "idempotence",
  "hook": [
   "#camp-up-go",
   "[data-testid=camp-label]"
  ],
  "call": "`campParseLines()` then import",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "happy",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-05.R3",
  "kind": "boundary",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "refusal",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "read-back",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": {
   "table": "labels",
   "column": "auto",
   "raw": "owner set inside the team; the campaign's `labels.auto`, `dist_mode` and `routing` unchanged"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-05.R3",
  "kind": "second-role",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R3",
  "kind": "idempotence",
  "hook": [
   "#camp-route-sel"
  ],
  "call": "`crm_route_leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-05.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "happy",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "campaign_report"
   ],
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "roles": [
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
  "code": "O-PIPE-05.R4",
  "kind": "boundary",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "refusal",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "read-back",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "campaign_report"
   ],
   "raw": "leads, handed out, left, attempts, answers, interested and meetings equal `test_scalar('campaign_report',{list})`"
  },
  "roles": [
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
  "code": "O-PIPE-05.R4",
  "kind": "second-role",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R4",
  "kind": "idempotence",
  "hook": [
   "#camp-report"
  ],
  "call": "`drawLeadsAdminCampaign()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-05.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "visible ids equal `test_scalar('team_leads',{team})` with contact, result, note, attempts, follow-ups and meetings"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-row]"
  ],
  "call": "`drawLeadsAdminFollow()`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-07.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "every row the team lead sees is inside their scope: `test_scalar('team_leads',{team})` returns exactly that set and no row falls outside it"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "every row the team lead sees is inside their scope: `test_scalar('team_leads',{team})` returns exactly that set and no row falls outside it"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy on `leads`",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode the campaign card saved is the label's: `labels.dist_mode`"
  },
  "roles": [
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
  "code": "O-PIPE-05.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-05.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode the campaign card saved is the label's: `labels.dist_mode`"
  },
  "roles": [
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
  "code": "O-PIPE-05.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-05.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-05.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "happy",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode, the priority and the caps stay with the head of sales and the owner: `labels.dist_mode` is unchanged after a team lead tries"
  },
  "roles": [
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
  "code": "O-PIPE-05.R7",
  "kind": "boundary",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-05.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "refusal",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-05.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "read-back",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": {
   "table": "labels",
   "column": "dist_mode",
   "raw": "the mode, the priority and the caps stay with the head of sales and the owner: `labels.dist_mode` is unchanged after a team lead tries"
  },
  "roles": [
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
  "code": "O-PIPE-05.R7",
  "kind": "second-role",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-05.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-05.R7",
  "kind": "idempotence",
  "hook": [
   "[data-testid=camp-mode]"
  ],
  "call": "`campAutoRoute()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-05.R7",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "the team lead's list equals `test_scalar('team_leads',{team})`, limited to their scope"
  },
  "roles": [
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
  "code": "O-PIPE-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "the team lead's list equals `test_scalar('team_leads',{team})`, limited to their scope"
  },
  "roles": [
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
  "code": "O-PIPE-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-06.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=toast][data-code]",
    "expect": "attr",
    "name": "data-code",
    "value": "refused"
   }
  },
  "roles": [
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
  "code": "O-PIPE-06.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for O-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for O-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=toast][data-code]",
    "expect": "attr",
    "name": "data-code",
    "value": "refused"
   }
  },
  "roles": [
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
  "code": "O-PIPE-06.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for O-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-06.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "`saveFutureLead()`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-06.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "each row's contact, result, note, attempts, callback and meetings equal `test_scalar('team_leads',{team})`"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "team_leads"
   ],
   "raw": "each row's contact, result, note, attempts, callback and meetings equal `test_scalar('team_leads',{team})`"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-07.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the reassignment is written to `leads.owner_id`, inside the team"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "owner_id",
   "raw": "the reassignment is written to `leads.owner_id`, inside the team"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-lead-row]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-07.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "a refused change leaves `leads.future_note` as it was, and the refusal carries its code on `[data-testid=toast][data-code]`"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no boundary value for O-PIPE-07.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no refusal path for O-PIPE-07.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": {
   "table": "leads",
   "column": "future_note",
   "raw": "a refused change leaves `leads.future_note` as it was, and the refusal carries its code on `[data-testid=toast][data-code]`"
  },
  "roles": [
   "T"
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
  "code": "O-PIPE-07.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook names no second role for O-PIPE-07.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-PIPE-07.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mp-future-edit]"
  ],
  "call": "policy and function guards",
  "rb": null,
  "roles": [
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-PIPE-07.R6",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-PIPE · Manager pipeline screens (generated)', () => {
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
