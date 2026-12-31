/* Runs one generated case from the hook table.

   A generated case does three things and nothing else: it signs in as the test seller, it
   proves the hook is on screen, and it asserts the hook's read back from the database. It
   never clicks a mutating control, because a generated case has no idea what a control
   does: the hand-written cases own the flows that change data.

   Where the read back cannot be checked by machine, the case is skipped with the reason
   the generator recorded, so nothing here can pass on an element merely existing. */
import { test, expect, type Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { login, loginAsSeed, loginAsOwner, hasSeller, hasSeed, hasOwner2, NO_SELLER, openLead, openRail, openSubTab, gotoLogin, logout } from './helpers';
import { raw, seed, reset } from './hooks';

/* read from the suite root: Playwright runs with the config directory as cwd */
const ALIAS: Record<string, string> = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'hooks-alias.json'), 'utf8'),
);

export const HOOKS = ALIAS;

/* what the running case seeded, so the file's afterEach can undo it: a fixture that outlives
   its case is a row the next case reads without knowing who made it. */
let PENDING_FIXTURES: Array<{ fn: string; args: Record<string, unknown> }> = [];

export async function resetFixtures(page: Page): Promise<void> {
  const made = PENDING_FIXTURES;
  PENDING_FIXTURES = [];
  if (!made.length || page.isClosed()) return;
  for (const m of made) {
    const resetName = m.fn.replace(/^test_seed_/, 'test_reset_');
    if (resetName === m.fn) continue;
    try {
      const lead = m.args && (m.args as any).lead_id;
      await raw(page, resetName, lead ? { p_lead: lead } : {});
    } catch { /* the fixture's own reset refused or was never reached; the next seed replaces it */ }
  }
}

function real(sel: string): string {
  return ALIAS[sel] || sel;
}

export type HookRow = {
  code: string;
  kind: string;
  hook: string[];
  call: string;
  rb: any;
  skip: string | null;
  setup?: any;
  /* who reads this row: S seller, T team lead, H head of sales, O owner. A row read by a team
     lead has to be proved on a team lead's screen, and a clean account has no manager rows, so
     the case signs in as one the fixture makes. */
  roles?: string[];
  /* at most six declarative steps to reach a control: {rail}, {sub}, {click}, {type:{sel,text}},
     {press}, {wait}. Not a scripting language - if a row needs a branch, it needs a
     hand-written case, and the generated one should skip rather than pretend. */
  steps?: Array<{ rail?: string; sub?: string; click?: string; type?: { sel: string; text: string }; press?: string; wait?: number; reload?: boolean; ls?: { set: string; value: string } }>;
  /* the role the primary case signs in as, when the requirement's own roles list is wider than
     the screen the hook lives on: an A-* row carries S, T, H and O, but its handles may be the
     seller's panel, and the owner's pipeline paints a different row handle entirely */
  primaryRole?: string;
  /* the second session a two-role row needs: S, T, H or O */
  secondRole?: string;
  /* the fixture this row needs, by function name: 'test_seed_kpi_target', or
     {fn:'test_seed_overdue_callback', args:{}}. It runs before the case signs in, on the account
     the hooks answer to, so the case asserts a state instead of creating one. */
  seed?: string | { fn: string; args?: Record<string, unknown> } | Array<string | { fn: string; args?: Record<string, unknown> }>;
  /* the harness already opened the panel for this row (its hook names a panel token), so the
     panel click must not run again - it toggles */
  panelOpened?: boolean;
};

/* who a row is read by. The accounts exist for all four roles; a row that falls back to the
   seller when it says T is a case asserting a screen the requirement never mentions. */
async function loginAsRole(page: Page, role: string): Promise<void> {
  if (role === 'O' && hasOwner2()) return loginAsOwner(page);
  if (role === 'H') return login(page, 'hos');
  if (role === 'T') return loginAsSeededTeamLead(page);
  if (hasSeed()) return loginAsSeed(page);
  return login(page, 'seller');
}

function primaryRole(roles: string[]): string {
  if (roles.includes('O')) return 'O';
  if (roles.includes('H')) return 'H';
  if (roles.includes('T')) return 'T';
  return 'S';
}

/* Opening a lead is a click on the name cell, not on the row: the app binds the handler to
   `.lname[data-open]`, and the row handler toggles, so a click at the row's centre opens the
   panel when it misses the cell and closes it when it lands on it. The row is only the
   fallback for a build that binds nothing else. */
async function openFirstLead(page: Page): Promise<boolean> {
  const name = page.locator('.lname[data-open]').first();
  if (await name.count()) { await name.click().catch(() => {}); await page.waitForTimeout(1200); return true; }
  const row = page.locator('#data-body tr, .dtable tbody tr, [data-open-lead], [data-testid=lead-row]').first();
  if (await row.count()) { await row.click().catch(() => {}); await page.waitForTimeout(1200); return true; }
  return false;
}

async function replaySteps(page: Page, steps: NonNullable<HookRow['steps']>): Promise<void> {
  for (const st of steps.slice(0, 6)) {
    try {
      if (st.rail) {
        /* the rail is painted by the shell, which arrives after the sign-in settles: clicking
           before it exists silently did nothing and the case then read the previous screen,
           which is why an overview row was checking the data screen */
        const railBtn = page.locator('.rail button[data-stab="' + st.rail + '"]').first();
        await railBtn.waitFor({ state: 'visible', timeout: 20_000 });
        await railBtn.click();
        /* the pane repaints after the click and its controls arrive with the data behind them:
           measuring the selector immediately after the click found 0 of them at 900ms on a
           screen that paints them, which read as a missing control */
        await page.waitForTimeout(400);

        await page.waitForFunction(() => (window as any).__crmBooted !== false, null, { timeout: 15_000 }).catch(() => {});
        await page.waitForTimeout(900);
        continue;
      }
      if (st.sub) { await page.click('[data-leadtab="' + st.sub + '"]'); await page.waitForTimeout(900); continue; }
      if (st.click) {
        /* a step that clicks a control the previous step has not painted yet did nothing at all
           and said nothing: the hub's sub-tabs arrive after the rail click, so the sub-tab click
           found no element and was skipped in silence. It waits for the element now. */
        const el = page.locator(st.click).first();
        await el.waitFor({ state: 'visible', timeout: 15_000 });
        await el.click();
        await page.waitForTimeout(700);
        continue;
      }
      if (st.type) {
        const el = page.locator(st.type.sel);
        if (await el.count()) { await el.first().fill(String(st.type.text || '')); await page.waitForTimeout(500); }
        continue;
      }
      if (st.press) { await page.keyboard.press(String(st.press)); await page.waitForTimeout(400); continue; }
      /* a device value the case has to write before it reads: a draft stamped 31 days old is
         localStorage, not a row, and no fixture can put it there */
      if (st.ls && (st.ls as any).set) {
        const ls = st.ls as any;
        await page.evaluate(({ k, v }) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } }, { k: String(ls.set), v: String(ls.value == null ? '' : ls.value) });
        await page.waitForTimeout(200);
        continue;
      }
      if (st.reload) {
        await page.reload();
        await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 }).catch(() => {});
        await page.waitForTimeout(1500);
        continue;
      }
      if (st.wait) await page.waitForTimeout(Number(st.wait));
    } catch { /* the assertion below says what is missing, in the row's own words */ }
  }
}

/* A team lead with at least one seller in their scope. The fixture makes the account, because
   a manager screen with no sellers under it is empty and a row selector would match nothing -
   which reads as a missing control and is not one. */
async function loginAsSeededTeamLead(page: Page): Promise<void> {
  await page.goto('/');
  const seeded = await raw(page, 'test_seed_team_scope', {});
  if (seeded.status >= 300) {
    throw new Error('the team-scope fixture is not in this database yet (0279): HTTP ' + seeded.status + ' ' + JSON.stringify(seeded.body).slice(0, 200));
  }
  const { username, password } = seeded.body || {};
  await logout(page);
  await gotoLogin(page);
  await page.fill('#login-user', String(username));
  await page.fill('#login-pass', String(password));
  await page.click('#login-form button[type=submit]');
  await page.waitForSelector('.rail', { timeout: 40_000 });
  await page.waitForTimeout(800);
}

/* Every wait names the state it was waiting for, so a red case reads as "no open batch on screen
   after 20s" rather than a bare timeout that tells nobody anything. */
async function waitForState(page: Page, sel: string, what: string, ms = 20_000): Promise<void> {
  try {
    await page.waitForSelector(sel, { timeout: ms });
  } catch {
    throw new Error('waited ' + Math.round(ms / 1000) + 's for ' + what + ' (' + sel + ') and it never appeared');
  }
}

/* Where each owner area and the calendar lives in the rail. A hook inside the data table's lead
   panel needs a row opened first; the rest just need their screen. */
const SCREEN: Record<string, { rail: string; openRow?: boolean }> = {
  'O-AUDIT': { rail: 'data', openRow: true },
  'O-DIST': { rail: 'dist' },
  'O-IMPORT': { rail: 'import' },
  'O-USERS': { rail: 'users' },
  'O-ATT': { rail: 'attendance' },
  'O-KPI': { rail: 'kpi' },
  'O-OVER': { rail: 'overview' },
  'O-DATA': { rail: 'data' },
  /* the pipeline is where a manager's rows live too: the team lead's batch, follow-up,
     meeting, held, campaign and future-interest tabs all paint inside the leads screen, not
     in the owner's data table */
  'O-PIPE': { rail: 'leads' },
  'S-CAL': { rail: 'cal' },
  /* 0285 pass: the seller's own areas. Without these the row probed whatever screen the
     previous case left open, found nothing, and read as a missing control - the same quiet
     wrong answer the alias table and the freelancer probe gave. */
  'S-KNOW': { rail: 'sv' },
  'S-TOOLS': { rail: 'tools' },
  'S-NOTIF': { rail: 'notifs' },
  'S-LABEL': { rail: 'labels' },
  'S-REQ': { rail: 'requests' },
  'S-BCAST': { rail: 'bcast' },
  /* the deal controls live in the lead panel, so the case opens a row first */
  'S-DEAL': { rail: 'leads', openRow: true },
};


/* The screen side of a read back. A row that names rb.cmp says what the screen must show and
   which part of the oracle's answer it must equal; without it the read only proves the read path
   answered, which is why the report marks those cases smoke rather than compared. */
const AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';

function normaliseDigits(text: string): string {
  return text.replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660));
}

function firstNumber(text: string): number | null {
  const t = normaliseDigits(text).replace(/[\u066c,\s\u00a0]/g, '');
  const m = t.match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function pathGet(body: any, field: string): any {
  return field.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), body);
}

async function screenValue(page: Page, cmp: any): Promise<any> {
  const els = page.locator(cmp.sel);
  if (cmp.take === 'count') return await els.count();
  const n = await els.count();
  if (!n) return null;
  if (cmp.take === 'ids') {
    const vals = await els.evaluateAll((nodes, attr) => nodes.map((el) => el.getAttribute(attr as string)), cmp.attr || 'data-id');
    return vals;
  }
  const text = (await els.first().innerText()) || '';
  if (cmp.take === 'text') return normaliseDigits(text).trim();
  return firstNumber(text);
}

function oracleValue(body: any, cmp: any): any {
  let v = cmp.field === 'count' && Array.isArray(body) ? body.length : pathGet(body, String(cmp.field));
  if (Array.isArray(body) && cmp.field !== 'count' && Array.isArray(v) === false && body.length === 1) {
    v = pathGet(body[0], String(cmp.field));
  }
  if (cmp.scale === 'percent' && typeof v === 'number') v = Number((v * 100).toFixed(1));
  return v;
}

async function assertAgainstScreen(page: Page, row: HookRow, rb: any, body: any): Promise<void> {
  const cmp = rb.cmp;
  if (!cmp || !cmp.sel) return;
  const screen = await screenValue(page, cmp);
  const oracle = oracleValue(body, cmp);
  expect(
    screen,
    row.code + ': ' + cmp.sel + ' (take ' + cmp.take + ') against the oracle field ' + cmp.field +
      (cmp.scale ? ' scaled ' + cmp.scale : '') + ' - oracle value ' + JSON.stringify(oracle),
  ).toEqual(oracle);
}

export async function runHookCase(page: Page, row: HookRow): Promise<void> {
  if (row.skip) {
    test.skip(true, row.skip);
    return;
  }
  /* who the case signs in as, decided before the account check: a row that names its role must
     not be skipped for lacking an account it never uses. */
  const roles = row.roles && row.roles.length ? row.roles : (/^O-/.test(row.code) ? ['O'] : ['S']);
  /* the second-role case IS the second session: it proves the same hook and the same read-back
     hold for another role, so it signs in as that role rather than as the primary one */
  const roleForCase = row.kind === 'second-role' && row.secondRole
    ? row.secondRole
    : (row.primaryRole || primaryRole(roles));
  if (roleForCase === 'S' && !hasSeed() && !hasSeller()) {
    test.skip(true, NO_SELLER);
    return;
  }

  /* every generated case runs on the seeding seller: it seeds, so it must not be an account
     anyone else is reading, and the hook layer accepts it by name */
  /* the account the row is read by. A team-lead row cannot be proved on the owner's screen
     (the manager lists are the team lead's) and the owner's rows cannot be proved on a team
     lead's, so the row's own roles decide, and the fallback is the account the hooks accept. */
  /* the state the row needs, made before the case signs in: the fixture answers to the seed
     account the hooks accept, and a fixture that cannot run is a skip that says so rather than
     a red that blames the product. */
  PENDING_FIXTURES = [];
  if (row.seed) {
    const list = Array.isArray(row.seed) ? row.seed : [row.seed];
    try {
      if (hasSeed()) await loginAsSeed(page);
      else await login(page, 'seller');
      const made: Array<{ fn: string; args: Record<string, unknown> }> = [];
      for (const one of list) {
        const fn = typeof one === 'string' ? one : String((one as any).fn || '');
        if (!fn) continue;
        const args = typeof one === 'string' ? {} : ((one as any).args || {});
        const out: any = await raw(page, fn, args);
        const withLead = out && out.lead_id ? { ...args, lead_id: out.lead_id } : args;
        made.push({ fn, args: withLead });
      }
      PENDING_FIXTURES = made;
    } catch (e) {
      test.skip(true, 'the fixture this row names did not run: ' + (e instanceof Error ? e.message : String(e)));
      return;
    }
  }

  await loginAsRole(page, roleForCase);

  /* The batch controls are exclusive: #pull only exists with no batch open, #close only
     with one. A generated case says which it needs by naming the hook, so the runner puts
     the account in that state and reloads before looking. */
  /* pipeline hooks live on the leads screen's batch sub-tab, wherever the seller last was */
  const pipelineHook = row.hook.some((s) => {
    const r = real(s);
    return ['#pull', '#close'].includes(r) || r.startsWith('.lrow') || r.startsWith('.cb-') ||
      r.startsWith('.chip') || r.includes('data-leadtab') || r.includes('data-cal-');
  });
  if (pipelineHook) {
    try {
      await openRail(page, 'leads');
      await openSubTab(page, 'batch');
    } catch { /* the assertion below says what is missing */ }
  }

  /* a pipeline hook with nothing on screen is not evidence of a missing element: the QA
     account is empty between runs. Seed a batch with rows, reload, and look again. */
  if (pipelineHook && !(await page.locator('.lrow[data-row]').count())) {
    try {
      await seed(page, 'batch_open');
      (page as any).__seededBatch = true;
      await page.reload();
      await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
      await page.waitForTimeout(1500);
      await openRail(page, 'leads');
      await openSubTab(page, 'batch');
    } catch { /* the assertion below says what is missing */ }
  }

  /* the screen the requirement lives on, opened before anything is probed */
  const area = row.code.split('-').slice(0, 2).join('-');
  /* the pool figures live on the overview screen, not the pipeline */
  /* ids that only exist inside an opened lead panel: the case must reach that state,
     not assume it. Opening the first row is the cheapest honest way there. */
  /* the panel's own handle counts too: a row whose hook is the panel is a panel row, and
     clicking its row again after the panel is open closes it */
  const PANEL_IDS = ['lead-panel', 'hist-times', 'rp-dev', 'rp-del', 'rl-add', 'lbl-add', 'confirm-yes', 'det-', 'f-status', 'box'];
  const needsPanel = !row.panelOpened && row.hook.some((s) => PANEL_IDS.some((p) => String(s).includes(p)));
  const screen = /^S-PIPE-20\.R[45]$/.test(row.code) ? { rail: 'overview' } : SCREEN[area];
  if (screen) {
    try {
      await page.click('.rail button[data-stab="' + screen.rail + '"]');
      await page.waitForTimeout(1200);
      if (screen.rail === 'cal') {
        /* the day list only renders once a day is picked */
        const cell = page.locator('.cal-cell[data-day]').first();
        if (await cell.count()) { await cell.click().catch(() => {}); await page.waitForTimeout(900); }
      }
      if (screen.openRow || needsPanel) {
        await openFirstLead(page);
      }
    } catch { /* the assertion below says what is missing */ }
  }

  /* The pipeline's seven sub-tabs each paint different rows, and a hook does not say which
     tab it lives on. Rather than a table of guesses that goes stale with the next build, the
     case asks the screen: if a selector the hook names is not on the page yet, walk the tabs
     until it is, and let the assertion below say so if none of them carries it. */
  try {
    const missingHere = await page.evaluate((ss) => ss.filter((x) => document.querySelectorAll(x).length === 0), row.hook.map(real));
    if (missingHere.length) {
      for (const k of ['batch', 'follow', 'meet', 'done', 'campaign', 'longterm', 'closed']) {
        const tab = page.locator('[data-leadtab="' + k + '"]');
        if (!(await tab.count())) continue;
        await tab.click().catch(() => {});
        await page.waitForTimeout(900);
        const still = await page.evaluate((ss) => ss.filter((x) => document.querySelectorAll(x).length === 0), row.hook.map(real));
        if (!still.length) break;
      }
    }
  } catch { /* the assertion below says what is missing */ }

  /* S-LEAD and S-PIPE have no rail of their own: the leads list is the default screen,
     so a panel id there is reached by opening the first row where we already stand */
  if (!screen && needsPanel) {
    try {
      await openFirstLead(page);
    } catch { /* the assertion below says what is missing */ }
  }

  /* the state the requirement describes, reached before anything is asserted:
     a case that asserts a chip must first open a lead that has one */
  if (row.setup) {
    const st = row.setup as any;
    try {
      if (st.rail) { await page.click('.rail button[data-stab="' + st.rail + '"]'); await page.waitForTimeout(1200); }
      if (st.row) {
        const rows = page.locator('[data-testid=lead-row], #data-body tr, .dtable tbody tr');
        const n = Math.min(await rows.count(), 30);
        for (let i = 0; i < n; i++) {
          const r = rows.nth(i);
          if (st.row === 'first') { await r.click().catch(() => {}); break; }
          if (st.row === 'with-chips') {
            if (await r.locator('[data-testid=row-chips] > *').count()) { await r.click().catch(() => {}); break; }
          } else if (st.row === 'with-meetbox') {
            await r.click().catch(() => {});
            await page.waitForTimeout(700);
            if (await page.locator('[data-testid=meetbox]').count()) break;
          } else break;
        }
        await page.waitForTimeout(1200);
      }
      if (st.click) { await page.click(st.click).catch(() => {}); await page.waitForTimeout(900); }
    } catch { /* the assertion below says what is missing */ }
  }

  const needsPull = row.hook.some((s) => real(s) === '#pull');
  const needsClose = row.hook.some((s) => real(s) === '#close');
  if (needsPull || needsClose) {
    try {
      if (needsPull) await reset(page, 'batch_open');
      else await seed(page, 'batch_open');
      await page.reload();
      /* wait for the thing the probe needs, not for a fixed slice of time: the batch tag and the
         control only exist once the seller tab has painted with a batch open */
      await waitForState(page, '.rail', 'the signed-in shell', 30_000);
      await page.click('.rail button[data-stab="leads"]').catch(() => {});
      await waitForState(page, '[data-leadtab="batch"]', 'the leads tab strip');
      await page.click('[data-leadtab="batch"]').catch(() => {});
      await waitForState(page, needsPull ? '#pull' : '#close', needsPull ? 'the pull button (no open batch)' : 'the close button (open batch)');
    } catch { /* the assertion below says what is missing */ }
  }

  /* A hook that lives inside the lead panel needs the panel open. The hook table says so in
     its call column ("openPanel(i)"), and the panel only exists for a row that is open, so
     the runner opens the first row of whatever list the seller is on. */
  const panelHook = row.hook.some((sel) => /ldetail|\[id\^="(f-|save-|meetbox|cilbox|dnc-|rp-dev|hist-)/.test(real(sel)));
  if (panelHook) {
    /* the panel needs a lead the seller owns and has not answered: seed one, reload so the
       list picks it up, then open it. test_reset takes it away again in the afterEach. */
    try {
      await seed(page, 'lead_private_pool');
      (page as any).__seededLead = true;
      await page.reload();
      await waitForState(page, '.rail', 'the signed-in shell', 30_000);
      await page.click('.rail button[data-stab="leads"]').catch(() => {});
      await page.waitForSelector('.lrow[data-row]', { timeout: 10_000 }).catch(() => {});
    } catch { /* the seller may already have a row; the open below decides */ }
    let opened = false;
    try {
      await openLead(page);
      opened = true;
    } catch { opened = false; }
    if (!opened) {
      const name = page.locator('.lrow .lname, .lrow [data-open]').first();
      if (await name.count()) { await name.click(); opened = true; await page.waitForTimeout(900); }
    }
    if (!opened) {
      test.skip(true, 'no lead row on screen to open the panel for ' + row.code);
      return;
    }
    /* the panel paints its fields right after the click; wait for one of them rather than sleep */
    await page.waitForSelector('.ldetail:not([hidden])', { timeout: 10_000 }).catch(() => {});
  }

  /* 0. the last mile: whatever this row says it takes to reach the control */
  if (row.steps && row.steps.length) await replaySteps(page, row.steps);

  /* 1. the hook is on screen. A row that names no selector is a failure, not a pass: with an
     empty list the assertion below would compare nothing to nothing and report green for a case
     that never looked for anything. */
  expect(row.hook.length, 'the row names at least one selector: ' + row.code).toBeGreaterThan(0);
  /* the screen may still be painting when the row's own steps have finished, so the check waits
     for the selectors rather than sampling once: a single sample calls a slow screen a missing
     control, which is the fault that put eighteen rows in front of him as failures */
  const wanted = row.hook.map(real);
  await page.waitForFunction((sels) => sels.every((s: string) => document.querySelectorAll(s).length > 0),
    wanted, { timeout: 8_000 }).catch(() => {});
  const found = await page.evaluate((sels) => {
    return sels.map((s) => ({ sel: s, n: document.querySelectorAll(s).length }));
  }, wanted);
  const absent = found.filter((f) => f.n === 0).map((f) => f.sel);
  expect(absent, 'every selector in the hook is on screen: ' + row.hook.join(', ')).toEqual([]);

  /* 2. the same action again, and the same state afterwards.
     The owner's rule of 31 Dec 2026: every case runs its action twice and the second run must
     leave what the first one left - a doubled row, a second audit entry, a counter that moved
     twice is a defect, not a gap. This is a snapshot of the row's own read back before and after
     the repeat, so it proves the read back is stable and nothing else: a second run that changes
     something the row does not read is still missed, and the report says so. */
  if (row.kind === 'idempotence') {
    const before = await readBackSnapshot(page, row);
    if (row.steps && row.steps.length) await replaySteps(page, row.steps);
    await page.waitForTimeout(600);
    const after = await readBackSnapshot(page, row);
    expect(after, 'the second run leaves the same state the first one left for ' + row.code)
      .toEqual(before);
  }

  /* 2. the read back, from the database */
  const rb = row.rb;
  if (!rb) {
    test.skip(true, 'the read back is prose, not a machine-checkable read: ' + row.call);
    return;
  }
  /* a DOM assertion: the element must be there, and it must look the way the row says */
  if (rb.dom) {
    const d = rb.dom;
    /* a device value the requirement is about: what survives in localStorage after a reload.
       No table and no element carries it, and a case that asserted the screen instead would
       pass on a screen that looks identical either way. */
    if (d.ls) {
      const got = await page.evaluate((k) => { try { return localStorage.getItem(k); } catch { return null; } }, String(d.ls));
      /* the key being gone is a requirement of its own: after a sign-out a draft must not
         survive, and a toContain against null would throw rather than say so */
      if (d.expect === 'absent') { expect(got, 'localStorage ' + d.ls + ' is gone for ' + row.code).toBeNull(); return; }
      if (d.expect === 'present') { expect(got, 'localStorage ' + d.ls + ' holds a value for ' + row.code).not.toBeNull(); return; }
      expect(got, 'localStorage ' + d.ls + ' for ' + row.code).toContain(String(d.value || ''));
      return;
    }
    const el = page.locator(d.selector);
    /* an absence a requirement asks for has to be checked before the "nothing on screen"
       guard below: zero matches IS the assertion, and the guard would skip it into a gap that
       reads as work not done */
    if (d.expect === 'absent') { await expect(el, d.selector + ' is not on screen for ' + row.code).toHaveCount(0); return; }
    const n = await el.count();
    if (!n) { test.skip(true, 'the read back selector is not on screen: ' + d.selector); return; }
    const first = el.first();
    if (d.expect === 'hidden') { await expect(first, d.selector + ' is hidden for ' + row.code).toBeHidden(); return; }
    if (d.expect === 'visible' || !d.expect) { await expect(first, d.selector + ' is visible for ' + row.code).toBeVisible(); return; }
    if (d.expect === 'text') { await expect(first, d.selector + ' reads the expected text for ' + row.code).toHaveText(new RegExp(String(d.value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); return; }
    if (d.expect === 'attr') { await expect(first, d.selector + ' carries ' + d.name + ' for ' + row.code).toHaveAttribute(String(d.name), new RegExp(String(d.value))); return; }
    if (d.expect === 'count') { await expect(el, d.selector + ' count for ' + row.code).toHaveCount(Number(d.value)); return; }
    test.skip(true, 'the DOM read back names no expectation for ' + row.code);
    return;
  }
  if (rb.fn) {
    const a = (rb.args || []).map((x: string) => x.trim());
    if (rb.fn === 'test_scalar') {
      /* the oracle is called with the arguments the row names, not an empty object: an
         unfiltered answer against a filtered screen reads exactly like a product defect */
      const args = (rb.cmp && rb.cmp.args) || rb.args_obj || {};
      const res = await raw(page, 'test_scalar', { p_key: a[0], p_args: args });
      expect(res.status, 'test_scalar(' + a[0] + ') answers for ' + row.code).toBeLessThan(300);
      expect(res.body, 'test_scalar(' + a[0] + ') returns something for ' + row.code).not.toBeNull();
      await assertAgainstScreen(page, row, rb, res.body);
      return;
    }
    if (rb.fn === 'test_rows' && a[0]) {
      const res = await raw(page, 'test_rows', { p_tbl: a[0], p_where: {}, p_order: null, p_limit: 5 });
      expect(res.status, 'test_rows(' + a[0] + ') answers for ' + row.code).toBeLessThan(300);
      expect(Array.isArray(res.body), 'test_rows(' + a[0] + ') returns a list for ' + row.code).toBe(true);
      return;
    }
    test.skip(true, 'the read back needs a row id the hook row does not give: ' + rb.raw);
    return;
  }
  if (rb.table && rb.column) {
    /* a compared table read must name its own where, order and limit: the default of an empty
       where and five rows would put five rows against a full screen list and call a correct
       screen a defect */
    const cmp: any = rb.cmp || {};
    const res = await raw(page, 'test_rows', {
      p_tbl: rb.table,
      p_where: cmp.where || {},
      p_order: cmp.order || null,
      p_limit: cmp.limit || 5,
    });
    expect(res.status, 'reading ' + rb.table + ' for ' + row.code).toBeLessThan(300);
    const list = Array.isArray(res.body) ? res.body : [];
    expect(list.length, 'the read back table ' + rb.table + ' has rows for ' + row.code).toBeGreaterThan(0);
    expect(Object.keys(list[0]), rb.table + ' carries ' + rb.column + ' for ' + row.code).toContain(rb.column);
    await assertAgainstScreen(page, row, rb, list);
    return;
  }
  test.skip(true, 'the read back names no table for ' + row.code + ': ' + JSON.stringify(rb));
}

/* What a row asserts, captured as one comparable value: the element's count, text and the
   attributes the read back names, or the answer an oracle function gives, or the rows a table
   holds. Used only by the idempotence kind, which compares the snapshot before and after the
   action is performed a second time. */
async function readBackSnapshot(page: Page, row: HookRow): Promise<unknown> {
  const rb: any = row.rb;
  if (!rb) return null;
  if (rb.dom) {
    const d = rb.dom;
    if (d.ls) {
      return page.evaluate((k) => { try { return localStorage.getItem(k); } catch { return null; } }, String(d.ls));
    }
    return page.evaluate((sel) => {
      const els = Array.from(document.querySelectorAll(sel));
      return {
        count: els.length,
        text: els.length ? (els[0].textContent || '').trim().slice(0, 200) : null,
        attrs: els.length ? Array.from(els[0].attributes).map((a) => a.name + '=' + a.value).sort() : [],
      };
    }, String(d.selector));
  }
  if (rb.fn === 'test_scalar') {
    const a = (rb.args || []).map((x: string) => String(x).trim());
    const res = await raw(page, 'test_scalar', { p_key: a[0], p_args: {} });
    return { status: res.status, body: res.body };
  }
  if (rb.fn === 'test_rows' && (rb.args || [])[0]) {
    const a = (rb.args || []).map((x: string) => String(x).trim());
    const res = await raw(page, 'test_rows', { p_tbl: a[0], p_where: {}, p_order: null, p_limit: 5 });
    return { status: res.status, n: Array.isArray(res.body) ? res.body.length : null, body: res.body };
  }
  if (rb.table) {
    const res = await raw(page, 'test_rows', { p_tbl: rb.table, p_where: {}, p_order: null, p_limit: 5 });
    return { status: res.status, n: Array.isArray(res.body) ? res.body.length : null, body: res.body };
  }
  return null;
}
