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
  "code": "S-DEAL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one sale per lead — `crm_create_sale` refuses a second (`refused:second_sale`), so `sales` count stays 1"
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_create_sale` → `refused:second_sale` «That lead already has a sale», plus `refused:amount_not_positive` and `refused:rate_out_of_range`"
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales reads the same sale on the closed-deals tab — pm 'Sale and its split [read, other record]' = 1 for H"
 },
 {
  "code": "S-DEAL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-create]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second create is refused: `sales` count still 1 and the closed-deals tab shows the same row"
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the split is the owner's or the head of sales' — `crm_set_sale_split`; a team lead sees it and can edit neither number"
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_sale_split` → `refused:rate_not_yours` «Commission rates are for the owner or the head of sales»"
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the split and is refused the write — pm 'Sale and its split [read, own record]' = 1 for T1"
 },
 {
  "code": "S-DEAL-02.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]"
  ],
  "call": "`setSplit()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second change by the owner leaves one `sales` row and one more audit row"
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "commission is amount × share, per seller per period — `sales.commission_closing`/`commission_source` under the `sales_comm_*` checks (0094:48-50)"
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_sale_split` → `refused:rate_out_of_range` outside 0..100 and `refused:rate_not_yours` for anyone but the owner or the head of sales"
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "H: the head of sales reads the same commission per seller — pm 'Sale and its split [read, other record]' = 1 for H"
 },
 {
  "code": "S-DEAL-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
  },
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": null,
  "steps": null,
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save of the same split leaves the same commission — one `sales` row, recomputed in place"
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "happy",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "either the owner or the head of sales sets the split alone — `crm_set_sale_split` (0188), and each change leaves an audit row"
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "`crm_set_sale_split` → `refused:rate_not_yours` for a team lead or a seller, `refused:rate_out_of_range` outside 0..100, `refused:sale_not_found`"
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: a team lead reads the split and cannot change it — pm 'Sale and its split [read, own record]' = 1 for T1, and `refused:rate_not_yours` on a write"
 },
 {
  "code": "S-DEAL-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-testid=deal-split]",
   "[data-testid=deal-save]"
  ],
  "call": "`createSale()`",
  "rb": {
   "table": "sales",
   "column": "amount"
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
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second change leaves a second audit row and the same one `sales` row — the split is updated in place"
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "happy",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "boundary",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-sale]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a deal recorded once appears once in the list"
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "refusal",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "table": "sales",
   "column": "closing_seller_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot change another seller's sale"
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "read-back",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "second-role",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-sale]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead sees their team's sales"
 },
 {
  "code": "S-DEAL-02.R4",
  "kind": "idempotence",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A deal recorded from the lead appears here once, and correcting the closing seller changes the same record.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "happy",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "boundary",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-act=correct]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the correction form offers no source-seller input"
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "refusal",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "table": "sales",
   "column": "source_seller_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the source seller does not move on a correction"
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "read-back",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "second-role",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "table": "sales",
   "column": "source_seller_id"
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner's correction does not move the source seller either"
 },
 {
  "code": "S-DEAL-02.R5",
  "kind": "idempotence",
  "hook": [
   "[data-sale]",
   "[data-act=correct]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The source seller cannot be changed from the tab.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "happy",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "boundary",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-sale-split]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the split inputs are painted for a seller and disabled"
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "refusal",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-act=save-split]",
    "expect": "absent"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a seller cannot save a split"
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "read-back",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "second-role",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": {
   "dom": {
    "selector": "[data-sale-split]",
    "expect": "visible"
   }
  },
  "roles": [
   "S"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the head of sales changes the split"
 },
 {
  "code": "S-DEAL-02.R6",
  "kind": "idempotence",
  "hook": [
   "[data-sale]",
   "[data-sale-split]"
  ],
  "call": "`saveSale()`",
  "rb": null,
  "roles": [
   "S"
  ],
  "skip": "the read back is prose, not a machine-checkable read: The split can be changed here only by the owner or the head of sales, each change leaving an audit row.",
  "setup": null,
  "steps": [
   {
    "sub": "closed"
   }
  ],
  "secondRole": "H",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-DEAL · Sales, split and closed deals (generated)', () => {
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
