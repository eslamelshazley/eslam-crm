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
  "code": "S-KNOW-01.R1",
  "kind": "happy",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "boundary",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one pin per `map_points` row inside Egypt — the pins equal `test_rows('map_points')` and the caption counts them"
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "refusal",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the map is a read, and `map_points_read` admits every signed-in user (0167:145)"
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "read-back",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "second-role",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead sees the same pins — `map_points_read` is `auth.uid() is not null`"
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "idempotence",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one pin per row — the list is rebuilt from `map_points`"
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "dom": {
    "selector": "#kmap[data-lat]",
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "pressing a name centres the map on that pin — `#kmap[data-lat]` carries the centre it moved to"
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the move is a read"
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "dom": {
    "selector": "#kmap[data-lat]",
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's map moves the same way — same component, same rows"
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second press on the same pin leaves the same centre — `data-lat`/`data-lng` unchanged"
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "happy",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "every node in the tree opens without an error card — `knowledge_pages.node_key` renders, nested level included"
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a missing node shows an honest empty state, not an error card"
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead opens the same node; the edit is the owner's — pm '0128 kp_update: a seller cannot edit a knowledge page' = 0 for S1"
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": {
   "table": "knowledge_pages",
   "column": "node_key"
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
    "rail": "sv"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second open leaves the same page — one render per `node_key`"
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a manager adds a point with a name and coordinates — the `map_points_insert` policy `with check (public.is_staff())` (0167:152)"
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller's insert fails the policy — `map_points_insert` is `is_staff()` only"
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "S: the seller has no add control, and a forced insert fails the same `is_staff()` policy (0167:152)"
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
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
    "rail": "sv"
   },
   {
    "wait": 800
   },
   {
    "click": "#kmap-add"
   },
   {
    "click": "#kmap"
   },
   {
    "wait": 800
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same name and coordinates adds a second `map_points` row — nothing in the chain dedupes them, and the requirement only asks that the point appears"
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "happy",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "dom": {
    "selector": "#kmap-add",
    "expect": "hidden"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a seller has no add control: `openPointForm()` is reached only from the manager's map"
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the forced insert fails `map_points_insert` (`with check (public.is_staff())`, 0167:152)"
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "dom": {
    "selector": "#kmap-add",
    "expect": "hidden"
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
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "T: the team lead has the control and the write — `is_staff()` is true for a team lead"
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-act=pin-add]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": {
   "table": "map_points",
   "column": "name_ar"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a second forced insert is refused the same way — `map_points` unchanged"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-KNOW · Knowledge (generated)', () => {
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
