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
  "code": "A-SHELL-01.R1",
  "kind": "happy",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ],
   "raw": "`test_rows('leads',{name_or_phone_ilike})` count equals `#lead-search-count li` count"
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
  "code": "A-SHELL-01.R1",
  "kind": "boundary",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R1",
  "kind": "refusal",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R1",
  "kind": "read-back",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": {
   "fn": "test_rows",
   "args": [
    "leads"
   ],
   "raw": "`test_rows('leads',{name_or_phone_ilike})` count equals `#lead-search-count li` count"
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
  "code": "A-SHELL-01.R1",
  "kind": "second-role",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R1",
  "kind": "idempotence",
  "hook": [
   "#q",
   "#q-res"
  ],
  "call": "`runSearch()` at 2 characters",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-01.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "happy",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` equals the owning tab; `#det-<i>` not hidden",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "boundary",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-01.R2",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "refusal",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-01.R2",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "read-back",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` equals the owning tab; `#det-<i>` not hidden",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "second-role",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-01.R2",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-01.R2",
  "kind": "idempotence",
  "hook": [
   "#q-res .q-item[data-lead]"
  ],
  "call": "`openFromSearch(id)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-01.R2",
  "setup": null,
  "steps": null,
  "seed": "test_seed_search_lead",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R2",
  "kind": "happy",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": {
   "table": "profiles",
   "column": "phone_e164",
   "raw": "`profiles.phone_e164` in +20 form for every local form seeded"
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
  "code": "A-SHELL-02.R2",
  "kind": "boundary",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R2",
  "kind": "refusal",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R2",
  "kind": "read-back",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": {
   "table": "profiles",
   "column": "phone_e164",
   "raw": "`profiles.phone_e164` in +20 form for every local form seeded"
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
  "code": "A-SHELL-02.R2",
  "kind": "second-role",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R2",
  "kind": "idempotence",
  "hook": [
   "#ma-phone",
   "#ma-save"
  ],
  "call": "`saveMyAccount()` → `normalizePhone()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-02.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `documentElement.dataset.theme`; `localStorage.crm_theme`; no light paint before it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `documentElement.dataset.theme`; `localStorage.crm_theme`; no light paint before it",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-03.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=theme-toggle]"
  ],
  "call": "`setTheme('dark')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-03.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `documentElement.lang` and `dir`; one known label's text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `documentElement.lang` and `dir`; one known label's text",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-04.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "happy",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage.crm_lang`; the booted label",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "boundary",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "refusal",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "read-back",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `localStorage.crm_lang`; the booted label",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "second-role",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-04.R2",
  "kind": "idempotence",
  "hook": [
   "[data-testid=lang-toggle]"
  ],
  "call": "`setLang('en')` then `boot()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-04.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no Arabic character left in any `[data-i18n]` node on the screen",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: no Arabic character left in any `[data-i18n]` node on the screen",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-05.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=screen-root]"
  ],
  "call": "`setLang('en')`",
  "rb": null,
  "roles": [
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-05.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: element hidden after the event; hidden on unsupported browsers",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: element hidden after the event; hidden on unsupported browsers",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-06.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=install-row]"
  ],
  "call": "`bindInstallRow()`; `appinstalled`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-06.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` equals pipeline; the crash message is shown",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: `data-screen` equals pipeline; the crash message is shown",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-08.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=screen-crash]"
  ],
  "call": "`test_throw()` inside a screen",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-08.R1",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "happy",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: day key equals the Cairo date for a 23:30 Cairo fixture",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "boundary",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-10.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "refusal",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-10.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "read-back",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: day key equals the Cairo date for a 23:30 Cairo fixture",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "second-role",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-10.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-10.R1",
  "kind": "idempotence",
  "hook": [
   "[data-testid=cal-day]"
  ],
  "call": "`cairoDay(iso)`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-10.R1",
  "setup": null,
  "steps": null,
  "seed": "test_seed_cairo_edge",
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "happy",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A valid phone and email save and read back on the profile.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "boundary",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "refusal",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "read-back",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A valid phone and email save and read back on the profile.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "second-role",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R3",
  "kind": "idempotence",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-02.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "happy",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A duplicate phone shows «الرقم ده مستخدم على حساب تاني» and nothing changes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "boundary",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "refusal",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "read-back",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A duplicate phone shows «الرقم ده مستخدم على حساب تاني» and nothing changes.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "second-role",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-02.R4",
  "kind": "idempotence",
  "hook": [
   "#ma-phone",
   "#ma-email",
   "#ma-save"
  ],
  "call": "`saveMyAccount()`",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-02.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "happy",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Opening the app after a deploy shows the new build number without a manual refresh.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "boundary",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "refusal",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "read-back",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: Opening the app after a deploy shows the new build number without a manual refresh.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "second-role",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R2",
  "kind": "idempotence",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-07.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "happy",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A new worker activating on an open tab reloads it once and the tab then shows the new build.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "boundary",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-07.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "refusal",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-07.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "read-back",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A new worker activating on an open tab reloads it once and the tab then shows the new build.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "second-role",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-07.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-07.R3",
  "kind": "idempotence",
  "hook": [
   "#build-stamp"
  ],
  "call": "`checkBuild()` with a stale stored build",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-07.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "happy",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft typed inside 30 days comes back on redraw for the same user, screen and field.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "boundary",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "refusal",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "read-back",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft typed inside 30 days comes back on redraw for the same user, screen and field.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "second-role",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R2",
  "kind": "idempotence",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-09.R2",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "happy",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After sign-out no draft of that user remains on the device.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "boundary",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "refusal",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "read-back",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: After sign-out no draft of that user remains on the device.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "second-role",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R3",
  "kind": "idempotence",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-09.R3",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "happy",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft on a lead the user lost is gone at the next load.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "boundary",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-09.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "refusal",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-09.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "read-back",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft on a lead the user lost is gone at the next load.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "second-role",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-09.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R4",
  "kind": "idempotence",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-09.R4",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "happy",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft 31 days old is not restored, and a draft 29 days old is.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "boundary",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no boundary value for A-SHELL-09.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "refusal",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no refusal path for A-SHELL-09.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "read-back",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the read back is prose, not a machine-checkable read: A draft 31 days old is not restored, and a draft 29 days old is.",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "second-role",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook names no second role for A-SHELL-09.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 },
 {
  "code": "A-SHELL-09.R5",
  "kind": "idempotence",
  "hook": [
   "#f-note-"
  ],
  "call": "`draftSet()` per keystroke",
  "rb": null,
  "roles": [
   "S",
   "T",
   "H",
   "O"
  ],
  "skip": "the hook does not say what a second identical action should leave behind for A-SHELL-09.R5",
  "setup": null,
  "steps": null,
  "seed": null,
  "primaryRole": null,
  "secondRole": null,
  "panelOpened": false
 }
] as any[];
const SLOW = new Set<string>([]);

test.describe('A-SHELL · App shell and device layer (generated)', () => {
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
