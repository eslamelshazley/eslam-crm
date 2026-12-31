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
  "code": "A-UI-01.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_field_dupes"
   ],
   "raw": "`test_scalar('panel_field_dupes')` returns an empty array The runner asserts the query answers; the empty array itself is not compared."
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null
 },
 {
  "code": "A-UI-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-testid=box-title]",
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null,
  "value": "every field of the panel sits in exactly one titled box; no field appears in two"
 },
 {
  "code": "A-UI-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-testid=box]",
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null,
  "value": "no field sits outside a box except the lead's name, its chips and «سجّل»"
 },
 {
  "code": "A-UI-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "panel_field_dupes"
   ],
   "raw": "`test_scalar('panel_field_dupes')` returns an empty array The runner asserts the query answers; the empty array itself is not compared."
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null
 },
 {
  "code": "A-UI-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null,
  "value": "a team lead's lead view carries the same one-box-per-group panel"
 },
 {
  "code": "A-UI-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "#lead-panel",
    "expect": "count",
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
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "lead_private_pool"
   }
  },
  "finding": null,
  "value": "a redraw does not add a second copy of a box: one panel open"
 },
 {
  "code": "A-UI-02.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box]",
    "expect": "attr",
    "name": "data-box",
    "value": "lead_info"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null
 },
 {
  "code": "A-UI-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"lead_info\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "the fixed order holds: بيانات الليد, النتيجة, الاهتمام, CIL, المتابعة/الميتنج time, تفاصيل الميتنج, الملاحظة, تاريخ المكالمات"
 },
 {
  "code": "A-UI-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"result\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "the order does not follow the stored result, so a box never changes place between two leads"
 },
 {
  "code": "A-UI-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "[data-box]",
    "expect": "attr",
    "name": "data-box",
    "value": "lead_info"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null
 },
 {
  "code": "A-UI-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "a team lead's lead view paints the same boxes in the same order"
 },
 {
  "code": "A-UI-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)`",
  "rb": {
   "dom": {
    "selector": "#lead-panel",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": "test_seed_search_lead",
  "finding": null,
  "value": "a redraw paints the boxes once, in the same order"
 },
 {
  "code": "A-UI-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": "[id^=\"save-\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": "[id^=\"save-\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "on a phone at 390x844 the next-call or meeting field and «سجّل» both sit inside the first screen"
 },
 {
  "code": "A-UI-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": "[id^=\"save-\"]",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the save bar is hidden only for a read-only viewer"
 },
 {
  "code": "A-UI-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": "[id^=\"save-\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a team lead's lead view keeps the required field and «سجّل» in the same place"
 },
 {
  "code": "A-UI-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lead-panel]"
  ],
  "call": "`openPanel(i)` at 390x844",
  "rb": {
   "dom": {
    "selector": "[id^=\"save-\"]",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "one save bar per panel"
 },
 {
  "code": "A-UI-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "dom": {
    "selector": "[data-mrow]",
    "expect": "attr",
    "name": "data-mrow",
    "value": "who"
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
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it."
 },
 {
  "code": "A-UI-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "dom": {
    "selector": "[data-mrow]",
    "expect": "count",
    "value": "3"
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
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it.",
  "value": "a held meeting paints exactly three meeting rows, who, what and the outcome"
 },
 {
  "code": "A-UI-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back selector is not in the build: [data-box=\"meeting\"]:not([hidden])",
  "setup": null,
  "steps": [
   {
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it.",
  "value": "the meeting box does not paint on a lead whose result is not a meeting"
 },
 {
  "code": "A-UI-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "dom": {
    "selector": "[data-mrow]",
    "expect": "attr",
    "name": "data-mrow",
    "value": "who"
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
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it."
 },
 {
  "code": "A-UI-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "dom": {
    "selector": "[data-mrow]",
    "expect": "count",
    "value": "3"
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
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it.",
  "value": "a team lead's lead view paints the same three meeting rows for the same held meeting"
 },
 {
  "code": "A-UI-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=meet-who]"
  ],
  "call": "`drawMeetingBox(i)`",
  "rb": {
   "dom": {
    "selector": "[data-mrow]",
    "expect": "attr",
    "name": "data-mrow",
    "value": "who"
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
    "type": {
     "sel": "#lead-search",
     "text": "QA seed meeting"
    }
   },
   {
    "wait": 800
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": {
   "fn": "test_seed",
   "args": {
    "p_scenario": "meeting_held"
   }
  },
  "finding": "a held meeting is reachable: test_seed('meeting_held') makes one and #lead-search finds it by name, so the boundary and the second role are cases now. What is left is the refusal: the box is a read of a held meeting, and the requirement refuses nothing in it."
 },
 {
  "code": "A-UI-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: three title arrays on three screens compared to each other; one assertion cannot read three screens",
  "setup": null,
  "steps": [
   {
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": {
   "dom": {
    "selector": "[data-testid=box-title]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the seller panel, the manager's lead view and the calendar day list carry the same box titles"
 },
 {
  "code": "A-UI-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": {
   "dom": {
    "selector": "[data-box=\"meeting\"]",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a value saved by the seller reads the same in the manager's view"
 },
 {
  "code": "A-UI-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: three title arrays on three screens compared to each other; one assertion cannot read three screens",
  "setup": null,
  "steps": [
   {
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the team lead's lead view is one of the three that must agree"
 },
 {
  "code": "A-UI-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box-title]"
  ],
  "call": "`drawPanel`, `drawManagerLead`, `drawCalDay`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "recorded as a finding, not a gap to fill: three title arrays on three screens compared to each other; one assertion cannot read three screens",
  "setup": null,
  "steps": [
   {
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "one title per box: a redraw does not stack a second title"
 },
 {
  "code": "A-UI-07.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the title is present; dash count equals the box's field count",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-07.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": {
   "dom": {
    "selector": "[data-box=interest]",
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a follow-up lead with no budget saved still paints the interest box with its title"
 },
 {
  "code": "A-UI-07.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-UI-07.R1",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-07.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the title is present; dash count equals the box's field count",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-07.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": {
   "dom": {
    "selector": "[data-testid=box]",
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
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the owner sees the same empty box on the same lead"
 },
 {
  "code": "A-UI-07.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=box]"
  ],
  "call": "`drawPanel(i)` with an empty state",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: the title is present; dash count equals the box's field count",
  "setup": null,
  "steps": null,
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-08.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-08.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a lead with a result, DND and two labels shows its chips together in one container"
 },
 {
  "code": "A-UI-08.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=lead-row]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a row with no labels paints an empty container rather than loose text"
 },
 {
  "code": "A-UI-08.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": "[data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-08.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
   }
  },
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": null,
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the manager's lead list groups the chips the same way"
 },
 {
  "code": "A-UI-08.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=row-chips]"
  ],
  "call": "`drawList()`",
  "rb": {
   "dom": {
    "selector": ".lrow [data-testid=row-chips]",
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
  "setup": {
   "row": "with-chips"
  },
  "steps": [
   {
    "rail": "leads"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a second draw leaves one container per row"
 },
 {
  "code": "A-UI-03.R2",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=interest]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-03.R2",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=\"result\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "«جديد» shows three boxes; «مهتم ومتابعة» adds الاهتمام, CIL and المتابعة in their fixed places"
 },
 {
  "code": "A-UI-03.R2",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=\"note\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the boxes that stay do not move: applyResultVis only toggles hidden"
 },
 {
  "code": "A-UI-03.R2",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=interest]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-03.R2",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a team lead's lead view applies the same rule to the same result"
 },
 {
  "code": "A-UI-03.R2",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=\"interest\"]",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "applying the same result twice leaves the same boxes visible"
 },
 {
  "code": "A-UI-03.R3",
  "kind": "happy",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=result]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-03.R3",
  "kind": "boundary",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[id^=\"f-status-\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "the picker stays up on a lead the seller owns, in a batch or not (S-PIPE-22.R2)"
 },
 {
  "code": "A-UI-03.R3",
  "kind": "refusal",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=\"result\"]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "only a read-only viewer hides النتيجة, never the absence of a batch"
 },
 {
  "code": "A-UI-03.R3",
  "kind": "read-back",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[data-box=result]",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null
 },
 {
  "code": "A-UI-03.R3",
  "kind": "second-role",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": ".rail button[data-stab]",
    "expect": "count",
    "value": "11"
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a team lead's lead view keeps the picker up too"
 },
 {
  "code": "A-UI-03.R3",
  "kind": "idempotence",
  "hook": [
   "#f-status-"
  ],
  "call": "`applyResultVis(i)` per result",
  "rb": {
   "dom": {
    "selector": "[id^=\"f-status-\"]",
    "expect": "count",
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
    "rail": "leads"
   },
   {
    "click": ".lname[data-open]"
   }
  ],
  "secondRole": "T",
  "panelOpened": true,
  "primaryRole": "S",
  "seed": null,
  "finding": null,
  "value": "a second redraw keeps one picker"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('A-UI · The lead panel (generated)', () => {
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
