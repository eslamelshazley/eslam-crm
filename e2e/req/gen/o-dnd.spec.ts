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
  "code": "O-DND-01.R2",
  "kind": "happy",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: control absent; `test_force('suppression','delete','seller',<id>)` refused; the block stands",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no boundary value for O-DND-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no refusal path for O-DND-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the read back is prose, not a machine-checkable read: control absent; `test_force('suppression','delete','seller',<id>)` refused; the block stands",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook names no second role for O-DND-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "S",
   "T"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for O-DND-01.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "O-DND-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=intake-dnd] tbody tr",
   "[data-cilift]"
  ],
  "call": "`liftBlock(phone)`",
  "rb": null,
  "roles": [
   "H",
   "O"
  ],
  "skip": "hook not in the build: [data-testid=intake-dnd] tbody tr",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('O-DND · Blocked numbers (generated)', () => {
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
