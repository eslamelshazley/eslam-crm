/* Helpers for the A-UI, A-AUTH, S-DEAL, S-BCAST and S-RESALE cases.

   Why this file exists next to helpers.ts rather than inside it: helpers.ts is shared by every
   writer, and the three things these cases need are either missing there or wrong for this
   build.

   1. THE OPEN PANEL IS #lead-panel, NOT #det-<i>. app.js:3404 (LLD-1057) moves the id onto the
      open panel and parks the panel's own det-<i> in data-det, so `#det-<i>` only answers while
      the panel is closed. helpers.openLead() still locates `#det-<index>` and asserts it is
      visible, which is red on this build for a reason that has nothing to do with the product.
      panelFor() below answers in both states.
   2. A READ-BACK THAT SURVIVES A LOCAL STACK. helpers.leadOwnership()/leadDns() hardcode
      https://bhwslmccrrywpxkggnlf.supabase.co, so they read the live project even when the page
      under test points at a local one. api() here reads window.CRM_CONFIG.url with the session
      the page already holds, so the read follows the target.
   3. A WRITE GUARD. The suite's default base URL is the production site and its default database
      is the owner's real one. Every case here that creates a row calls refuseOnProduction()
      first, so pointing the suite at production skips them with a reason instead of writing.

   Nothing in this file changes an existing helper, so two writers cannot collide on it. */
import { test, expect, type Page } from './fixtures';
import type { Locator } from '@playwright/test';
import { gotoLogin, hasOwner, hasOwner2, login, loginAsOwner } from './helpers';

export { expect };

/* ---------- accounts the runner may or may not hold ---------- */

export const TL = {
  user: process.env.E2E_TL_USERNAME || '',
  pass: process.env.E2E_TL_PASSWORD || '',
};
export const hasTl = (): boolean => Boolean(TL.user && TL.pass);
export const NO_TL =
  'E2E_TL_USERNAME and E2E_TL_PASSWORD are not set: the team lead rail cannot be read without a ' +
  'team_lead account, and a seller is not one.';

export const DISABLED = {
  user: process.env.E2E_DISABLED_USERNAME || '',
  pass: process.env.E2E_DISABLED_PASSWORD || '',
};
export const hasDisabled = (): boolean => Boolean(DISABLED.user && DISABLED.pass);
export const NO_DISABLED =
  'E2E_DISABLED_USERNAME and E2E_DISABLED_PASSWORD are not set: A-AUTH-05.R1 needs an account ' +
  'whose profile has active = false, and the suite never deactivates a working account to make a case pass.';

/* ---------- the write guard ---------- */

const PROD_REF = 'bhwslmccrrywpxkggnlf';

/** Skips the case when the page is talking to the owner's real database.
    A case that creates a sale, a unit or a broadcast must never do it there. */
export async function refuseOnProduction(page: Page): Promise<void> {
  const url = await page.evaluate(() => ((window as any).CRM_CONFIG || {}).url || '');
  if (url.indexOf(PROD_REF) !== -1 && process.env.E2E_ALLOW_WRITE !== '1') {
    test.skip(
      true,
      'this case writes rows and the page under test is the production project (' + url + '). ' +
        'Point E2E_BASE_URL at a safe stack, or set E2E_ALLOW_WRITE=1 if you really mean it.',
    );
  }
}

/* ---------- sign-in for the accounts helpers.ts does not carry ---------- */

/** Signs in through the real form with any username and password. */
export async function loginWith(page: Page, user: string, pass: string): Promise<void> {
  await gotoLogin(page);
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.fill('#username', user);
    await page.waitForTimeout(150);
    await page.fill('#password', pass);
    await page.waitForTimeout(150);
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(1200);
    const msg = page.locator('#login-msg');
    const shown = await msg.isVisible().catch(() => false);
    if (!shown) break;
    const text = ((await msg.textContent()) || '').trim();
    if (!/6 حروف/.test(text)) throw new Error('sign-in failed for "' + user + '": ' + text);
    await page.waitForTimeout(500);
  }
  await expect(page.locator('#screen-login')).toBeHidden({ timeout: 30_000 });
  await waitShell(page);
}

export async function waitShell(page: Page): Promise<void> {
  await page.waitForFunction(
    () => {
      const vis = (id: string) => {
        const el = document.getElementById(id) as HTMLElement | null;
        return !!el && !el.hidden && el.offsetParent !== null;
      };
      return vis('seller') || vis('owner');
    },
    null,
    { timeout: 40_000 },
  );
}

export type Who = 'seller' | 'owner' | 'hos' | 'seed' | 'tl' | 'disabled';

export async function loginAs(page: Page, who: Who): Promise<void> {
  if (who === 'tl') {
    if (!hasTl()) throw new Error(NO_TL);
    return loginWith(page, TL.user, TL.pass);
  }
  if (who === 'disabled') {
    if (!hasDisabled()) throw new Error(NO_DISABLED);
    return loginWith(page, DISABLED.user, DISABLED.pass);
  }
  if (who === 'owner') {
    if (hasOwner()) return login(page, 'owner');
    if (hasOwner2()) return loginAsOwner(page);
    throw new Error('no owner account: set E2E_OWNER_USERNAME/PASSWORD or E2E_QAOWNER_USERNAME/PASSWORD/EMAIL');
  }
  return login(page, who as 'seller' | 'hos' | 'seed');
}

/** Sign out through the avatar menu, the way a person does. */
export async function signOut(page: Page): Promise<void> {
  await page.click('#me-btn');
  await expect(page.locator('#me-menu')).toBeVisible();
  await page.click('#logout');
  await expect(page.locator('#login-form')).toBeVisible({ timeout: 20_000 });
}

/* ---------- a read through the app's own API ---------- */

export type ApiOpts = { method?: string; body?: unknown; prefer?: string; query?: string };

export type ApiResult = { status: number; body: any };

/** One REST call with the signed-in session, against whatever project the page is configured
    for. Used for the read-back the screen cannot give (a table the panel does not show). */
export async function api(page: Page, path: string, opts: ApiOpts = {}): Promise<ApiResult> {
  return page.evaluate(
    async ({ path, opts }) => {
      const cfg = (window as any).CRM_CONFIG || {};
      let tok = '';
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('sb-') !== 0 || k.indexOf('-auth-token') <= 0) continue;
        try {
          const j = JSON.parse(localStorage.getItem(k) || '{}');
          tok = j.access_token || (j.currentSession && j.currentSession.access_token) || '';
        } catch (_) {
          tok = '';
        }
        if (tok) break;
      }
      const headers: Record<string, string> = {
        apikey: cfg.anonKey || '',
        Authorization: 'Bearer ' + (tok || cfg.anonKey || ''),
        'Content-Type': 'application/json',
      };
      if (opts.prefer) headers.Prefer = opts.prefer;
      const url = (cfg.url || '') + '/rest/v1/' + path + (opts.query ? '?' + opts.query : '');
      const r = await fetch(url, {
        method: opts.method || 'GET',
        headers,
        body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      });
      const text = await r.text();
      let body: any = null;
      try {
        body = text ? JSON.parse(text) : null;
      } catch (_) {
        body = text;
      }
      return { status: r.status, body };
    },
    { path, opts: opts as any },
  );
}

/** The rows a query returns, and a loud failure when the read itself failed. */
export async function apiRows(page: Page, table: string, query: string, what?: string): Promise<any[]> {
  const r = await api(page, table, { query });
  if (r.status >= 300) {
    throw new Error('reading ' + table + (what ? ' (' + what + ')' : '') + ' failed: HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 300));
  }
  return Array.isArray(r.body) ? r.body : [];
}

/** One row, or null. */
export async function apiOne(page: Page, table: string, query: string, what?: string): Promise<any | null> {
  const rows = await apiRows(page, table, query, what);
  return rows.length ? rows[0] : null;
}

/** A function call, with the answer returned rather than thrown, so a refusal can be asserted. */
export async function rpcRaw(page: Page, fn: string, args: Record<string, unknown>): Promise<ApiResult> {
  return api(page, 'rpc/' + fn, { method: 'POST', body: args });
}

export async function rpcOk(page: Page, fn: string, args: Record<string, unknown>, what?: string): Promise<any> {
  const r = await rpcRaw(page, fn, args);
  if (r.status >= 300) {
    throw new Error((what || fn) + ' was refused: HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 300));
  }
  return r.body;
}

/** The signed-in user's own id, read from the session the page holds. */
export async function myId(page: Page): Promise<string> {
  const id = await page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      if (k.indexOf('sb-') !== 0 || k.indexOf('-auth-token') <= 0) continue;
      try {
        const j = JSON.parse(localStorage.getItem(k) || '{}');
        const u = (j.user && j.user.id) || (j.currentSession && j.currentSession.user && j.currentSession.user.id) || '';
        if (u) return u;
      } catch (_) {
        /* keep looking */
      }
    }
    return '';
  });
  if (!id) throw new Error('no session in this page: sign in first');
  return id;
}

/* ---------- the lead panel ---------- */

/** The open panel, whether it answers to #lead-panel (open) or #det-<i> (closed). */
export function panelFor(page: Page, index: string): Locator {
  return page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index);
}

export type OpenLead = { index: string; panel: Locator; row: Locator; phone: string };

/** Opens the lead row carrying this phone and waits for the panel to be up.
    The panel's own fields (#f-status-<i>) are the readiness signal, because the panel element
    exists in the DOM before it is painted. */
export async function openRowByPhone(page: Page, phone: string, tab?: string): Promise<OpenLead> {
  if (tab) {
    await page.locator('.rail button[data-stab="leads"]').click();
    await page.locator('[data-leadtab="' + tab + '"]').click();
    await page.waitForTimeout(1500);
  }
  const row = page.locator('.lrow[data-row]').filter({ hasText: phone }).first();
  if (!(await row.count())) throw new Error('no row carries ' + phone + ' on this screen');
  const det = await row.getAttribute('data-det');
  if (!det) throw new Error('the row for ' + phone + ' carries no data-det');
  const index = det.replace('det-', '');
  await row.locator('.lname[data-open]').first().click();
  const panel = panelFor(page, index);
  await expect(panel, 'the panel for ' + phone + ' never opened').toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#f-status-' + index), 'the panel opened but its fields did not paint').toBeVisible({ timeout: 20_000 });
  return { index, panel, row, phone };
}

/** Opens the first lead on the current tab. */
export async function openFirstRow(page: Page): Promise<OpenLead> {
  const row = page.locator('.lrow[data-row]').first();
  if (!(await row.count())) throw new Error('this tab has no lead rows');
  const det = await row.getAttribute('data-det');
  if (!det) throw new Error('the first row carries no data-det');
  const index = det.replace('det-', '');
  const phone = ((await row.locator('.lphone').innerText().catch(() => '')) || '').trim();
  await row.locator('.lname[data-open]').first().click();
  const panel = panelFor(page, index);
  await expect(panel, 'the first row did not open a panel').toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#f-status-' + index)).toBeVisible({ timeout: 20_000 });
  return { index, panel, row, phone };
}

/** Adds a client through the app's own «إضافة عميل», so the case owns a lead it may write to.
    Returns the phone it was created with; the caller finds the row by that phone. */
export async function addClient(page: Page, name: string, phone: string): Promise<string> {
  await page.locator('.rail button[data-stab="leads"]').click();
  await page.waitForTimeout(800);
  await page.locator('[data-leadadd]').first().click();
  await expect(page.locator('#la-name')).toBeVisible({ timeout: 20_000 });
  await page.fill('#la-name', name);
  await page.fill('#la-phone', phone);
  await page.locator('#la-go').click();
  await expect(page.locator('#la-out')).toBeVisible({ timeout: 20_000 });
  const out = ((await page.locator('#la-out').textContent()) || '').trim();
  if (!(await page.locator('#la-out').getAttribute('class') || '').includes('ok')) {
    throw new Error('adding the client failed: ' + out);
  }
  const close = page.locator('#la-x');
  if (await close.count()) await close.click();
  await page.waitForTimeout(1200);
  return phone;
}

/** Picks a result in the open panel and saves it. `callback` and `meeting` are filled only when
    the result asks for them, because 0156's lead_state_callback_required refuses a save to
    «interested» with no next-call time. */
export async function saveResult(
  page: Page,
  index: string,
  input: { status: string; callback?: Date; meeting?: Date; note?: string },
): Promise<void> {
  await pickResult(page, index, input.status);
  if (input.callback) await page.fill('#f-callback-' + index, localDateTime(input.callback));
  if (input.meeting) await page.fill('#f-mtg-' + index, localDateTime(input.meeting));
  if (input.note !== undefined) await page.fill('#f-note-' + index, input.note);
  await page.locator('#save-' + index).click();
  await expect(page.locator('#toast'), 'the save said nothing').toBeVisible({ timeout: 20_000 });
  const said = ((await page.locator('#toast').textContent()) || '').trim();
  if (!/اتسجل/.test(said)) throw new Error('the save was refused: ' + said);
}

export async function pickResult(page: Page, index: string, code: string): Promise<void> {
  const sel = page.locator('#f-status-' + index);
  await expect(sel).toBeVisible();
  await sel.selectOption(code);
  await expect(sel).toHaveValue(code);
  await page.waitForTimeout(250);
}

/** A datetime-local value, in the browser's own timezone (Africa/Cairo per the config). */
export function localDateTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
}

export function inHours(h: number): Date {
  return new Date(Date.now() + h * 3600_000);
}

/* ---------- reading the panel's boxes ---------- */

export type BoxRead = { box: string; title: string; visible: boolean };

/** Every titled box in the open panel, in DOM order. */
export async function boxes(page: Page): Promise<BoxRead[]> {
  return page.evaluate(() => {
    const panel = document.getElementById('lead-panel') || document.querySelector('.ldetail:not([hidden])');
    if (!panel) return [] as any[];
    const out: any[] = [];
    panel.querySelectorAll('[data-box]').forEach((el) => {
      const t = el.querySelector('[data-box-title]');
      const h = el as HTMLElement;
      out.push({
        box: el.getAttribute('data-box') || '',
        title: ((t && t.textContent) || '').trim(),
        visible: !h.hidden && h.offsetParent !== null,
      });
    });
    return out;
  });
}

/** The visible boxes' keys, in DOM order. */
export async function visibleBoxes(page: Page): Promise<string[]> {
  return (await boxes(page)).filter((b) => b.visible).map((b) => b.box);
}

/** Visible fields that sit outside every titled box, and fields that appear twice.
    This is A-UI-01.R1's whole rule, read off the live DOM rather than off a list. */
export async function fieldPlacement(page: Page): Promise<{ outside: string[]; twice: string[] }> {
  return page.evaluate(() => {
    const panel = document.getElementById('lead-panel') || document.querySelector('.ldetail:not([hidden])');
    if (!panel) return { outside: ['(no panel is open)'], twice: [] };
    const outside: string[] = [];
    const seen = new Map<string, number>();
    panel.querySelectorAll('input, select, textarea').forEach((el) => {
      const h = el as HTMLElement;
      const id = h.id || h.getAttribute('data-testid') || h.tagName;
      seen.set(id, (seen.get(id) || 0) + 1);
      if (h.hidden || h.offsetParent === null) return;
      if ((h as HTMLInputElement).type === 'hidden') return;
      if (!el.closest('[data-box]')) outside.push(id);
    });
    const twice: string[] = [];
    seen.forEach((n, id) => {
      if (n > 1) twice.push(id);
    });
    return { outside, twice };
  });
}

/* ---------- the rail ---------- */

export async function railTabs(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    document.querySelectorAll('.rail button[data-stab]').forEach((b) => {
      const k = b.getAttribute('data-stab') || '';
      if (k) out.push(k);
    });
    return out;
  });
}

export async function railOn(page: Page): Promise<string> {
  const on = page.locator('.rail button[data-stab].on').first();
  if (!(await on.count())) return '';
  return (await on.getAttribute('data-stab')) || '';
}

/** A unique suffix so two runs of the same case never collide on a phone or a title. */
export function stamp(): string {
  return String(Date.now()).slice(-7);
}
