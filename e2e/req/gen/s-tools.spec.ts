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
  "code": "S-TOOLS-01.R1",
  "kind": "happy",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R1",
  "kind": "boundary",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "3 years at 10% on 10,000,000 gives 13,310,000 and 33.1% cumulative — `roiState` defaults (app.js:7716); the four figures equal `test_scalar('roi',{paid,rate,years})`"
 },
 {
  "code": "S-TOOLS-01.R1",
  "kind": "refusal",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the tiles are computed; a paid amount of 0 leaves the rates at zero instead of dividing by zero"
 },
 {
  "code": "S-TOOLS-01.R1",
  "kind": "read-back",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R1",
  "kind": "second-role",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the seller reads the same four figures on their own tools screen"
 },
 {
  "code": "S-TOOLS-01.R1",
  "kind": "idempotence",
  "hook": [
   "#roi-amount",
   ".roi-tiles"
  ],
  "call": "`roiCalc()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "roi"
   ]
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
    "rail": "tools"
   }
  ],
  "secondRole": "S",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second calculation leaves the same four figures — recomputed, not accumulated"
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "happy",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "boundary",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "#roi-years",
    "expect": "attr",
    "name": "max",
    "value": "30"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the top of the sheet is thirty years (`#roi-years` max 30, app.js:7801), and every year up to it takes its own rate; the case asserts the ceiling, not the thirty-first input"
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "refusal",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the per-year rate is a local value with no server rule, and the sheet still carries the value typed into it"
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "read-back",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "second-role",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead keeps their own sheet on the same device — `crm_roi:<uid>` is keyed by the account, and year 2's rate input still paints"
 },
 {
  "code": "S-TOOLS-01.R3",
  "kind": "idempotence",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second change to the same year leaves one rate for it — the row holds the last value"
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "happy",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "boundary",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "#roi-years",
    "expect": "attr",
    "name": "min",
    "value": "1"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the smallest sheet the build allows is one year (`#roi-years` min 1, app.js:7801); the case asserts that floor, not a one-year sheet restoring"
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "refusal",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a reload reads the stored sheet and falls back to the defaults when there is none; the case asserts the stored value comes back, not the fallback"
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "read-back",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "second-role",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead on the same device has their own key — `crm_roi:<uid>`, not a shared sheet — and the sheet paints for them"
 },
 {
  "code": "S-TOOLS-01.R4",
  "kind": "idempotence",
  "hook": [
   "[data-roirate]"
  ],
  "call": "`roiSave()`",
  "rb": {
   "dom": {
    "selector": "[data-roirate=\"1\"]",
    "expect": "attr",
    "name": "value",
    "value": "12.5"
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
    "rail": "tools"
   },
   {
    "type": {
     "sel": "[data-roirate=\"1\"]",
     "text": "12.5"
    }
   },
   {
    "press": "Tab"
   },
   {
    "reload": true
   },
   {
    "rail": "tools"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second save leaves one entry — the same key is overwritten"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-TOOLS · ROI calculator (generated)', () => {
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
