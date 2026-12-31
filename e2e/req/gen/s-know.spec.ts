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
  "code": "S-KNOW-01.R1",
  "kind": "happy",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": {
   "fn": "test_rows",
   "args": [
    "map_points"
   ],
   "raw": "pins equal `test_rows('map_points')`; the list shows the same nodes"
  },
  "roles": [
   "S",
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
  "code": "S-KNOW-01.R1",
  "kind": "boundary",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-KNOW-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "refusal",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-KNOW-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "fn": "test_rows",
   "args": [
    "map_points"
   ],
   "raw": "pins equal `test_rows('map_points')`; the list shows the same nodes"
  },
  "roles": [
   "S",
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
  "code": "S-KNOW-01.R1",
  "kind": "second-role",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-KNOW-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R1",
  "kind": "idempotence",
  "hook": [
   "#kmap",
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-KNOW-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-KNOW-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-KNOW-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-KNOW-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kmap-item]"
  ],
  "call": "`drawKmap(node)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-KNOW-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "node_key",
   "raw": "the page for `knowledge_pages.node_key` renders; nested level opens without an error card"
  },
  "roles": [
   "S",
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
  "code": "S-KNOW-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-KNOW-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-KNOW-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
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
   "column": "node_key",
   "raw": "the page for `knowledge_pages.node_key` renders; nested level opens without an error card"
  },
  "roles": [
   "S",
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
  "code": "S-KNOW-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-KNOW-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-svkey]"
  ],
  "call": "`drawKnowledgeNode(key)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-KNOW-02.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The point appears after saving.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-KNOW-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-KNOW-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The point appears after saving.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for S-KNOW-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-KNOW-03.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller has no add control, and a forced add is refused.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for S-KNOW-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for S-KNOW-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller has no add control, and a forced add is refused.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A seller has no add control, and a forced add is refused.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
 },
 {
  "code": "S-KNOW-03.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=kp-save]"
  ],
  "call": "`openPointForm()` as a manager, then as a seller",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for S-KNOW-03.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": "S",
  "secondRole": "T",
  "panelOpened": false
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
