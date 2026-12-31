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
  "code": "S-BCAST-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one `broadcast_recipients` row per person — the audience is resolved at send, so the sender's list counts the same set"
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_send_broadcast` → `refused:bcast_empty` «Write the message first», `refused:bcast_no_pick` «Pick at least one person», `refused:unknown_audience`, `refused:not_my_team`"
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: a team lead broadcasts to their own team only — `crm_send_broadcast` refuses `refused:not_my_team` outside it"
 },
 {
  "code": "S-BCAST-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-send]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "user_id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second send writes one row per person for the new broadcast and leaves the first broadcast's rows as they were — each recipient sees one row per broadcast"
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
    "broadcast_recipients"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "table": "broadcast_recipients",
   "column": "read_at"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a recipient who opens the message appears as read"
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-read]",
    "expect": "absent"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot see another sender's read list"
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
    "broadcast_recipients"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-read]"
  ],
  "call": "`drawBroadcasts()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-read]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sees who read their broadcast"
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
    "broadcast_recipients"
   ],
   "raw": "the read list equals `test_rows('broadcast_recipients',{broadcast_id,read_at:not null})`"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: badge equals the unread count for this user",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-badge]",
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
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "reading the last unread broadcast removes the badge"
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-BCAST-03.R1",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: badge equals the unread count for this user",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-badge]",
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
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner sees the badge for their own unread count"
 },
 {
  "code": "S-BCAST-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=bcast-badge]"
  ],
  "call": "`markBcastBadge()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: badge equals the unread count for this user",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: «اكتب الرسالة الأول» and «اختار حد على الأقل» show instead of sending.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-people]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a pick of one person sends to exactly one"
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "table": "broadcasts",
   "column": "id"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "an empty message is refused with «اكتب الرسالة الأول» and sends nothing"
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: «اكتب الرسالة الأول» and «اختار حد على الأقل» show instead of sending.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-people]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales sends to the whole company"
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: «اكتب الرسالة الأول» and «اختار حد على الأقل» show instead of sending.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The recipient list holds exactly the sender's scope.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-people]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead's pick list holds only their own team"
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-send]",
    "expect": "absent"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller has no broadcast composer"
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The recipient list holds exactly the sender's scope.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-BCAST-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=bcast-send]",
   "[data-testid=bcast-people]"
  ],
  "call": "`sendBroadcast()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=bcast-send]",
    "expect": "visible"
   }
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner sends to everyone"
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
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The recipient list holds exactly the sender's scope.",
  "setup": null,
  "steps": [
   {
    "rail": "bcast"
   },
   {
    "click": "[data-bcmode=pick]"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-BCAST · Broadcasts (generated)', () => {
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
