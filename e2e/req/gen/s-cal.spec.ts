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
  "code": "S-CAL-01.R1",
  "kind": "happy",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "boundary",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "Cairo time — `cairoDay`/`cairoHHMM` carry `timeZone: 'Africa/Cairo'` (app.js:1017-1018), so a 23:30 Cairo meeting lands on its own day; the day keys equal `test_scalar('cal_month',{month})`"
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "refusal",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the grid is a read; an empty month paints an empty grid"
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "read-back",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "second-role",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the team lead's month grid dots the same Cairo days for their own team"
 },
 {
  "code": "S-CAL-01.R1",
  "kind": "idempotence",
  "hook": [
   "[data-view=month]",
   "[data-testid=cal-dot]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_month"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one dot per event — the grid is rebuilt from `test_scalar('cal_month')`, no duplicate dots"
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "happy",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "boundary",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "only the visible range is fetched — the request bounds equal `test_scalar('cal_range')`"
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "refusal",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: nothing outside the range is requested, so nothing outside it can paint"
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "read-back",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "second-role",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead's month fetches the same bounds"
 },
 {
  "code": "S-CAL-01.R2",
  "kind": "idempotence",
  "hook": [
   "[data-view=month]"
  ],
  "call": "`calLoad()`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_range"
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
  "steps": null,
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second load asks for the same bounds — no event fetched twice"
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "happy",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
    "expect": "attr",
    "name": "class",
    "value": "on"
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "boundary",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the selected day survives the switch — `calWeekStart()` keeps it and `data-view` becomes week"
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "refusal",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the switch is a read"
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "read-back",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
    "expect": "attr",
    "name": "class",
    "value": "on"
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "second-role",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead switches the same way on the team's calendar"
 },
 {
  "code": "S-CAL-02.R1",
  "kind": "idempotence",
  "hook": [
   "[data-act=view-week]"
  ],
  "call": "`calWeekStart()`",
  "rb": {
   "dom": {
    "selector": "[data-view=week]",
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
    "click": "[data-act=view-week]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second switch back to month leaves the same selected day — `data-view` month, same day"
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the lead opens on the tab that owns it — `openCalLead(id)` sets `data-screen` and `data-lead-id` to the lead's own tab"
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the open is a read; a lead outside the viewer's scope does not open"
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead opens the same lead from their team's calendar — `crm_scope_ok` team scope"
 },
 {
  "code": "S-CAL-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`openCalLead(id)`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
  },
  "roles": [
   "S",
   "T"
  ],
  "skip": null,
  "setup": null,
  "steps": [
   {
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second open leaves one panel for the same lead — the same `data-lead-id`"
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
    "expect": "attr",
    "name": "class",
    "value": "on"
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "one month or one week per press, keeping the view — `data-view` unchanged"
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the step is a read"
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
    "expect": "attr",
    "name": "class",
    "value": "on"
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead steps the same way on the team's calendar"
 },
 {
  "code": "S-CAL-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-next]",
   "[data-testid=cal-prev]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "dom": {
    "selector": "[data-view=month]",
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
    "click": "[data-testid=cal-next]"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second next then prev returns the same range — the title and the grid are the same"
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a team lead sees their team plus themselves, the owner sees everyone — the options equal `test_scalar('cal_people',{role})`"
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: a seller is not offered the picker at all — the list is built from the viewer's role"
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "O: the owner's picker lists every seller — `test_scalar('cal_people',{role:'owner'})`"
 },
 {
  "code": "S-CAL-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-seller]"
  ],
  "call": "`drawCalendar('seller')`",
  "rb": {
   "fn": "test_scalar",
   "args": [
    "cal_people"
   ]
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
    "rail": "cal"
   }
  ],
  "secondRole": "O",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second pick leaves one seller selected — the grid reloads that one person's events"
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "the saved details render under the event with a held/not-held chip — the values equal `meetings` and the chip follows `meetings.held`"
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "no refusal: the day list is a read; an empty meeting shows no summary"
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "T: the team lead reads the same summary line in the day list — pm 'Meeting and its details [read, own record]' = 1 for T1"
 },
 {
  "code": "S-CAL-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day-meet]"
  ],
  "call": "`drawCalendar()`",
  "rb": {
   "table": "meetings",
   "column": "scheduled_at"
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
    "rail": "cal"
   }
  ],
  "secondRole": "T",
  "panelOpened": false,
  "primaryRole": null,
  "seed": null,
  "finding": null,
  "value": "a second render leaves one summary per meeting — the list is rebuilt from `meetings`"
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('S-CAL · Calendar (generated)', () => {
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
