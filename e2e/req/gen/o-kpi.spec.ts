/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "O-KPI-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-range]"
  ],
  "call": "`drawKpi({from,to})`",
  "rb": {
   "missingQuery": "kpi_bounds",
   "raw": "the range bounds equal `test_scalar('kpi_bounds',{preset})` in Cairo; today starts at Cairo midnight"
  },
  "skip": "named query not in the hook layer: test_scalar(kpi_bounds)",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-total]",
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "distinct_leads",
   "raw": "company total equals `test_scalar('distinct_leads',{company})`; seller rows are separate and are not summed into it"
  },
  "skip": "hook not in the build: [data-testid=kpi-total], [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "kpi_seller",
   "raw": "batches, distinct leads, answered, qualified, follow-ups and meetings equal `test_scalar('kpi_seller',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=funnel-step]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "funnel",
   "raw": "the six steps and five rates equal `test_scalar('funnel',{range})`; no rate mixes two ranges"
  },
  "skip": "hook not in the build: [data-testid=funnel-step]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=mix-row]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "result_mix",
   "raw": "result mix per seller equals `test_scalar('result_mix',{seller,range})`"
  },
  "skip": "hook not in the build: [data-testid=mix-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tl-pool]",
   "[data-testid=tl-open-batch]"
  ],
  "call": "`drawKpi()`",
  "rb": {
   "missingQuery": "tl_state",
   "raw": "pool size and each seller's open-batch count equal `test_scalar('tl_state',{team})`"
  },
  "skip": "hook not in the build: [data-testid=tl-pool], [data-testid=tl-open-batch]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-05.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=tl-kpi-row]"
  ],
  "call": "`drawKpi()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=tl-kpi-row]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-target]",
   "[data-testid=kpi-actual]"
  ],
  "call": "`saveTarget()`, `drawKpi()`",
  "rb": {
   "missingQuery": "target_actual",
   "raw": "`targets` row; actual and share met equal `test_scalar('target_actual',{seller,month})`"
  },
  "skip": "hook not in the build: [data-testid=kpi-target], [data-testid=kpi-actual]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 },
 {
  "code": "O-KPI-06.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kpi-compare]"
  ],
  "call": "`drawKpi({compare})`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=kpi-compare]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('O-KPI · Numbers and targets (generated)', () => {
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
