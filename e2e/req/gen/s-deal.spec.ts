/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = [
 {
  "code": "S-DEAL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: `sales` row for the lead; a second call refused; `sales` count still 1",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-01.R3, S-DEAL-01.R4",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "requirement retired in the atomic re-cut: replaced by S-DEAL-02.R4, S-DEAL-02.R5, S-DEAL-02.R6",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: refused for the team lead and the seller; allowed for the owner and the head of sales; audit row each time",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal's commission equals its amount times its share, shown per seller for the period.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: Either the owner or the head of sales sets a split alone and it takes effect; both can change it later; each change leaves an audit row; a team lead or a seller is refused.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "happy",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "read-back",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "happy",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "boundary",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "refusal",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "read-back",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "second-role",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deals-row]",
   "[data-testid=deal-edit]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null
 }
] as any[];
const SLOW = new Set(['S-PIPE-03.R3']);

test.describe('S-DEAL · Sales, split and closed deals (generated)', () => {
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
