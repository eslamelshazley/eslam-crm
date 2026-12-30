/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-BCAST-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-BCAST-01.R3, S-BCAST-01.R4",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "broadcast_recipients",
    "{broadcast_id",
    "read_at:not null}"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "skip": "hook not in the build: [data-testid=bcast-read]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-badge]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": null,
  "skip": "hook not in the build: [data-testid=bcast-send], [data-testid=bcast-people]",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-BCAST · Broadcasts (generated)', () => {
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
