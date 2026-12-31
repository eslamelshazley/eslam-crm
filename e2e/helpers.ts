import fs from 'fs';
import path from 'path';
/* Shared helpers — the boring parts are solved here so a test stays a few lines.

   Sign in:            await login(page);                 await login(page, 'owner');
   Get to a lead:      const { index } = await openLead(page);
                       const { index } = await openLeadByPhone(page, '+201000000001');
   Pick a result:      await pickResult(page, index, 'interested');
   Read what shows:    const shown = await visibleFields(page, index);
   Assert the set:     await expectFieldSet(page, index, 'interested');   // sets live in expectations.ts
   Save it:            await saveResult(page, index, { status: 'new', note: '…' });
   Check the toast:    await expectToast(page, 'اتسجل');

   Every function takes the Playwright `page` first. Only one lead panel is open at a
   time, so ids like `#f-status-3` are unique and the index is all you need.
*/
import { Page, Locator, expect } from '@playwright/test';
import { FIELD_KEYS, RESULT_FIELDS, type FieldKey } from './expectations';

export const SELLER = {
  user: process.env.E2E_SELLER_USERNAME || '',
  pass: process.env.E2E_SELLER_PASSWORD || '',
};
export const HOS = {
  user: process.env.E2E_HOS_USERNAME || '',
  pass: process.env.E2E_HOS_PASSWORD || '',
};
export const SEED = {
  user: process.env.E2E_SEED_USERNAME || '',
  pass: process.env.E2E_SEED_PASSWORD || '',
};
export const OWNER = {
  user: process.env.E2E_OWNER_USERNAME || '',
  pass: process.env.E2E_OWNER_PASSWORD || '',
};
export const hasSeller = (): boolean => Boolean(SELLER.user && SELLER.pass);
export const hasOwner = (): boolean => Boolean(OWNER.user && OWNER.pass);
export const hasSeed = (): boolean => Boolean(SEED.user && SEED.pass);
export const SEED_EMAIL = process.env.E2E_SEED_EMAIL || '';
/* the team lead: four requirements sign in as one. Migration 0279's fixture makes a
   team lead for the seeded cells; this slot is for the cases that must BE one. */
export const TL = {
  user: process.env.E2E_TL_USERNAME || '',
  pass: process.env.E2E_TL_PASSWORD || '',
};
export const hasTL = (): boolean => Boolean(TL.user && TL.pass);
export const OWNER2 = {
  user: process.env.E2E_QAOWNER_USERNAME || '',
  pass: process.env.E2E_QAOWNER_PASSWORD || '',
};
export const OWNER2_EMAIL = process.env.E2E_QAOWNER_EMAIL || '';
export const hasOwner2 = (): boolean => Boolean(OWNER2.user && OWNER2.pass && OWNER2_EMAIL);

/* owner-only screens need a real owner session; same technique as the seed account */
export async function loginAsOwner(page: Page): Promise<void> {
  if (!hasOwner2()) throw new Error('no owner account in .env');
  const saved = savedSession('qaowner');
  if (saved && saved.access_token) {
    await page.addInitScript(({ s, ref }) => {
      try { localStorage.setItem('sb-' + ref + '-auth-token', JSON.stringify(s)); } catch (_) {}
    }, { s: saved, ref: 'bhwslmccrrywpxkggnlf' });
    await page.goto('/');
    await page.waitForSelector('.rail', { timeout: 40_000 });
    await page.waitForTimeout(500);
    return;
  }
  await page.goto('/');
  await page.waitForTimeout(800);
  const res = await page.evaluate(async ({ email, pass }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const r = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass }),
    });
    const text = await r.text();
    let body: any = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = { parseError: true, text: text.slice(0, 200) }; }
    return { status: r.status, body };
  }, { email: OWNER2_EMAIL, pass: OWNER2.pass });
  if (res.status >= 300 || !res.body || !res.body.access_token) throw new Error('owner sign-in failed: ' + JSON.stringify(res.body).slice(0, 200));
  await page.addInitScript(({ s, ref }) => {
    try { localStorage.setItem('sb-' + ref + '-auth-token', JSON.stringify(s)); } catch (_) {}
  }, { s: res.body, ref: 'bhwslmccrrywpxkggnlf' });
  await page.goto('/');
  await page.waitForSelector('.rail', { timeout: 40_000 });
  await page.waitForTimeout(700);
}

/* The seeding seller authenticates on its own email, not on the app's username + '@crm.local'
   convention, so it cannot go through the login form: its session is minted against the auth
   provider and placed where the app keeps it. Only used to build state; verification stays on qa. */
/* The session is minted once per worker and written before the first paint by an init script,
   so a case pays one navigation instead of two: at ~25s a case, that is the difference between
   a set that fits under the command ceiling and one that does not. */
let seedSession: any = null;
const STATE_DIR = path.resolve(__dirname, 'state');
function savedSession(name: string): any | null {
  try { return JSON.parse(fs.readFileSync(path.join(STATE_DIR, name + '.json'), 'utf8')); } catch { return null; }
}

export async function loginAsSeed(page: Page): Promise<void> {
  if (!hasSeed() || !SEED_EMAIL) throw new Error('no seeding account in .env');
  const saved = savedSession('qaseed');
  if (saved && saved.access_token) {
    await page.addInitScript(({ s, ref }) => {
      try { localStorage.setItem('sb-' + ref + '-auth-token', JSON.stringify(s)); } catch (_) {}
    }, { s: saved, ref: 'bhwslmccrrywpxkggnlf' });
    await page.goto('/');
    await page.waitForSelector('.rail', { timeout: 40_000 });
    await page.waitForTimeout(500);
    return;
  }
  if (!seedSession) {
    await page.goto('/');
    await page.waitForTimeout(800);
    const res = await page.evaluate(async ({ email, pass }) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const r = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
        method: 'POST', headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const text = await r.text();
      let body: any = null;
      try { body = text ? JSON.parse(text) : null; } catch { body = { parseError: true, text: text.slice(0, 200) }; }
      return { status: r.status, body };
    }, { email: SEED_EMAIL, pass: SEED.pass });
    if (res.status >= 300 || !res.body || !res.body.access_token) {
      throw new Error('seed sign-in failed: ' + JSON.stringify(res.body).slice(0, 200));
    }
    seedSession = res.body;
  }
  await page.addInitScript(({ s, ref }) => {
    try { localStorage.setItem('sb-' + ref + '-auth-token', JSON.stringify(s)); } catch (_) {}
  }, { s: seedSession, ref: 'bhwslmccrrywpxkggnlf' });
  await page.goto('/');
  await page.waitForSelector('.rail', { timeout: 40_000 });
  await page.waitForTimeout(700);
}
export const hasHos = (): boolean => Boolean(HOS.user && HOS.pass);
export const NO_HOS = 'E2E_HOS_USERNAME and E2E_HOS_PASSWORD are not set';
export const NO_SELLER = 'E2E_SELLER_USERNAME and E2E_SELLER_PASSWORD are not set';

const SUB_TABS = ['batch', 'campaign', 'follow', 'meet', 'longterm', 'done'];

/* ---------------- sign in / out ---------------- */

/* The app boots after the first paint and redraws the login card, which wipes anything
   typed too early. Wait for the boot to settle and keep typing until the value sticks. */
export async function gotoLogin(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#login-form')).toBeVisible();
  /* app.js binds the login handlers at module scope and raises __crmBooted when it is
     done executing. Clicking before that is a native form submit, which reloads the
     page and eats the attempt, so wait for the flag, then for the card to settle. */
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
  /* boot() shows a loading card, then settles on the login card or a shell. Typing before
     it settles is the race that made 00-smoke see an empty field, so wait for the loading
     card to be gone and the login card to be the one on screen. */
  await page.waitForFunction(() => {
    const l = document.getElementById('loading');
    const g = document.getElementById('screen-login');
    return !!g && !g.hidden && (!l || l.hidden);
  }, null, { timeout: 30_000 });
  await page.waitForTimeout(300);
}

async function typeStable(page: Page, sel: string, value: string): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await page.fill(sel, value);
    await page.waitForTimeout(250);
    if ((await page.inputValue(sel)) === value) return;
  }
  throw new Error('could not keep a value in ' + sel);
}


/* One sign-in per role per process, then the session goes into storage and every later case boots
   straight into it. The form login is the slowest thing in a case - the card repaints, the fields
   clear, the shell has to paint - and doing it 2,500 times is what makes a pass take hours and
   what would get the accounts rate-limited halfway through. Opt in with E2E_FAST_LOGIN=1. */
const SESSIONS = new Map<string, any>();

function projectRef(): string {
  const url = process.env.SUPABASE_URL || '';
  const m = /https:\/\/([a-z0-9]+)\.supabase\.co/.exec(url);
  return m ? m[1] : '';
}

async function sessionFor(user: string, pass: string): Promise<any | null> {
  const key = user + ':' + pass;
  if (SESSIONS.has(key)) return SESSIONS.get(key);
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  const r = await fetch(url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: user + '@crm.local', password: pass }),
  });
  if (r.status >= 300) return null;
  const j: any = await r.json();
  if (!j.access_token) return null;
  const session = {
    access_token: j.access_token,
    token_type: j.token_type || 'bearer',
    expires_in: j.expires_in || 3600,
    expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
    refresh_token: j.refresh_token,
    user: j.user,
  };
  SESSIONS.set(key, session);
  return session;
}

async function fastLogin(page: Page, user: string, pass: string): Promise<boolean> {
  if (process.env.E2E_FAST_LOGIN !== '1') return false;
  const ref = projectRef();
  if (!ref) return false;
  const session = await sessionFor(user, pass).catch(() => null);
  if (!session) return false;
  const key = 'sb-' + ref + '-auth-token';
  await page.addInitScript(([k, v]) => {
    try { localStorage.setItem(k as string, v as string); } catch { /* private mode */ }
  }, [key, JSON.stringify(session)]);
  await page.goto('/');
  try {
    await page.waitForFunction(() => {
      const vis = (el: HTMLElement | null) => !!el && !el.hidden && el.offsetParent !== null;
      return vis(document.getElementById('seller')) || vis(document.getElementById('owner'));
    }, null, { timeout: 20_000 });
    return true;
  } catch {
    return false;
  }
}

export async function login(page: Page, who: 'seller' | 'owner' | 'hos' | 'seed' = 'seller'): Promise<void> {
  /* 'seed' is the dedicated seeding seller: every scenario, batch and label is built on it so
     nothing real, and nothing the build agent is verifying, is touched. */
  const c = who === 'owner' ? OWNER : (who === 'hos' ? HOS : (who === 'seed' ? SEED : SELLER));
  /* the stored session first: one sign-in per role per process, then every case boots into it */
  if (await fastLogin(page, c.user, c.pass)) return;
  await gotoLogin(page);
  const msg = page.locator('#login-msg');
  /* The card repaints once more after boot and can clear a field typed a moment too early,
     which shows up as the app's own «اكتب اسم المستخدم وباسورد 6 حروف على الأقل». So both
     values are checked right before the click, and the whole attempt is repeated once. */
  for (let attempt = 0; attempt < 2; attempt++) {
    if ((await page.inputValue('#username').catch(() => '')) !== c.user) await typeStable(page, '#username', c.user);
    if ((await page.inputValue('#password').catch(() => '')) !== c.pass) await typeStable(page, '#password', c.pass);
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(900);
    const shown = await msg.isVisible().catch(() => false);
    const text = shown ? ((await msg.textContent()) || '') : '';
    if (!shown || !/6 حروف/.test(text) || attempt === 1) break;
    await page.waitForTimeout(600);
  }
  /* The app is up when the login card is gone and a shell is on screen. The sign-out
     button lives inside the avatar menu, so it is not visible yet at this point. */
  /* either shell can be the one that shows: a seller lands in #seller, a boss in #owner */
  const shellUp = () => page.waitForFunction(() => {
    const vis = (el: HTMLElement | null) => !!el && !el.hidden && el.offsetParent !== null;
    return vis(document.getElementById('seller')) || vis(document.getElementById('owner'));
  }, null, { timeout: 30_000 });
  await Promise.race([
    shellUp(),
    msg.waitFor({ state: 'visible', timeout: 30_000 }),
  ]);
  if (await msg.isVisible().catch(() => false)) {
    throw new Error('login failed for "' + c.user + '": ' + ((await msg.textContent()) || '').trim());
  }
  await expect(page.locator('#screen-login')).toBeHidden();
  await shellUp();
}

/* Sign-out sits in the avatar menu: open it, then press خروج. */
export async function logout(page: Page): Promise<void> {
  await page.click('#me-btn');
  await expect(page.locator('#me-menu')).toBeVisible();
  await page.click('#logout');
  await expect(page.locator('#login-form')).toBeVisible();
}

/* ---------------- getting around ---------------- */

export async function openRail(page: Page, key: string): Promise<void> {
  await page.locator('.rail button[data-stab="' + key + '"]').click();
}

export async function openSubTab(page: Page, key: string): Promise<void> {
  const tab = page.locator('[data-leadtab="' + key + '"]');
  await expect(tab).toBeVisible();
  await tab.click();
  await expect(tab).toHaveClass(/on/);
}

export async function noErrorCard(page: Page): Promise<void> {
  await expect(page.locator('#seller .msg.err, #owner .msg.err')).toHaveCount(0);
}

async function rowsIn(page: Page): Promise<number> {
  return page.locator('.lname[data-open]').count();
}

/** Leaves the app on a lead tab that has rows. Pulls a batch only if E2E_ALLOW_PULL=1. */
export async function ensureLeads(page: Page): Promise<void> {
  await openRail(page, 'leads');
  if ((await rowsIn(page)) > 0) return;
  if (process.env.E2E_ALLOW_PULL === '1') {
    const pull = page.locator('#pull');
    if (await pull.count()) {
      await pull.click();
      await expectToast(page, 'السحبة');
      await page.waitForTimeout(1500);
      if ((await rowsIn(page)) > 0) return;
    }
  }
  for (const key of SUB_TABS) {
    await openSubTab(page, key);
    await page.waitForTimeout(1200);
    if ((await rowsIn(page)) > 0) return;
  }
  throw new Error(
    'no leads on this account. Give the QA seller its own leads, or run with E2E_ALLOW_PULL=1 ' +
      'to draw a batch from the general pool (that moves real leads into this account).',
  );
}

/** The whole row for a lead panel index: .lrow holds the name cell, the phone and the chips. */
function rowFor(page: Page, index: string): Locator {
  return page.locator('.lrow[data-row="' + index + '"]').first();
}

/** Opens the first lead on screen. */
export async function openLead(page: Page): Promise<{ panel: Locator; index: string; row: Locator }> {
  await ensureLeads(page);
  const nameCell = page.locator('.lname[data-open]').first();
  await expect(nameCell).toBeVisible();
  await nameCell.click();
  /* البانل بنقراه من الصف اللي دوسنا عليه، مش من أول بانل ظاهر — ده كان بيخلي
     الاختبار يمسك صف تاني لما يبقى فيه أكتر من بانل */
  const host = nameCell.locator('xpath=ancestor::*[starts-with(@data-det,"det-")][1]');
  const det = (await host.count()) ? await host.getAttribute('data-det') : null;
  const index = det ? det.replace('det-', '') : ((await page.locator('.ldetail:not([hidden])').first().getAttribute('id')) || '').replace('det-', '');
  /* the open panel is #lead-panel with its det-<i> parked in data-det (app.js LLD-1057) */
  const panel = page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first();
  await expect(panel).toBeVisible();
  if (!index) throw new Error('the lead panel has no index');
  return { panel, index, row: rowFor(page, index) };
}

/** Opens the lead whose row carries this phone number, searching every lead tab. */
export async function openLeadByPhone(page: Page, phone: string): Promise<{ panel: Locator; index: string; row: Locator }> {
  await openRail(page, 'leads');
  for (const key of SUB_TABS) {
    await openSubTab(page, key);
    await page.waitForTimeout(1200);
    const row = page.locator('.lrow[data-row]').filter({ hasText: phone }).first();
    if (await row.count()) {
      const det = await row.getAttribute('data-det');
      const index = det ? det.replace('det-', '') : '0';
      /* the open panel is #lead-panel with its det-<i> parked in data-det (app.js LLD-1057) */
  const panel = page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first();
      /* الصف ساعات بيترسم تاني بعد الدوسة، فبنحاول تاني مرة قبل ما نرمي */
      /* البانل بيفتح ويقفل مع كل دوسة، فبنستنى الخانة اللي الاختبارات بتستخدمها
         نفسها، مش بس الصندوق */
      const statusBox = page.locator('#f-status-' + index);
      for (let attempt = 0; attempt < 3; attempt++) {
        if (!(await panel.isVisible()) || !(await statusBox.isVisible())) {
          await row.locator('.lname[data-open]').first().click();
        }
        try {
          await expect(statusBox).toBeVisible({ timeout: 4000 });
          break;
        } catch (_) {
          if (attempt === 2) throw new Error('the panel for ' + phone + ' did not open');
          await page.waitForTimeout(700);
        }
      }
      return { panel, index, row: rowFor(page, index) };
    }
  }
  throw new Error('lead with phone ' + phone + ' was not found in any tab');
}

/* ---------------- the lead panel ---------------- */

export function field(page: Page, index: string, key: string): Locator {
  return page.locator('#' + key + '-' + index);
}

export async function pickResult(page: Page, index: string, code: string): Promise<void> {
  const sel = field(page, index, 'f-status');
  await expect(sel).toBeVisible();
  await sel.selectOption(code);
  await expect(sel).toHaveValue(code);
  await page.waitForTimeout(150); // the panel repaints its fields on change
}

/** Which of the known fields are actually showing on the open lead right now. */
export async function visibleFields(page: Page, index: string): Promise<FieldKey[]> {
  const shown: string[] = await page.evaluate(
    ([keys, i]) => {
      const out: string[] = [];
      for (const k of keys as string[]) {
        const el = document.getElementById(k + '-' + i);
        if (!el) continue;
        const hidden = (el as HTMLElement).hidden || (el as HTMLElement).offsetParent === null;
        if (!hidden) out.push(k);
      }
      return out;
    },
    [FIELD_KEYS as unknown as string[], index],
  );
  return shown as FieldKey[];
}

/** Asserts the exact set of visible fields for a result, against expectations.ts. */
export async function expectFieldSet(page: Page, index: string, code: string): Promise<void> {
  const want = RESULT_FIELDS[code];
  if (!want) throw new Error('no expectation for result "' + code + '" in expectations.ts');
  const shown = await visibleFields(page, index);
  expect(shown.sort(), 'visible fields for ' + code).toEqual([...want.shown].sort());
}

/** The meeting-details box follows the meeting itself: shown for a meeting result,
    or for a lead whose meeting already happened. Asserted separately from the field set. */
export async function expectMeetboxFollowsMeeting(page: Page, index: string, code: string): Promise<void> {
  const box = field(page, index, 'meetbox');
  if (code === 'meeting_set') {
    await expect(box, 'meetbox shows for a meeting result').toBeVisible();
    return;
  }
  const held = (await box.getAttribute('data-held')) === '1';
  if (held) await expect(box, 'a held meeting keeps its box').toBeVisible();
  else await expect(box, 'meetbox stays hidden for ' + code).toBeHidden();
}

export type ResultInput = {
  status: string;
  note?: string;
  callback?: Date;
  meeting?: Date;
  dnc?: boolean;
};

/** Fills in a result and saves it. Returns nothing: assert the toast or the list after it. */
export async function saveResult(page: Page, index: string, input: ResultInput): Promise<void> {
  await expectOwnLead(page, index); // never write to a lead this account does not own
  await pickResult(page, index, input.status);
  if (input.callback) await field(page, index, 'f-callback').fill(localDateTime(input.callback));
  if (input.meeting) await field(page, index, 'f-mtg').fill(localDateTime(input.meeting));
  if (input.note !== undefined) await field(page, index, 'f-note').fill(input.note);
  if (input.dnc !== undefined) {
    const box = field(page, index, 'dnc');
    if (input.dnc) await box.check();
    else await box.uncheck();
  }
  await field(page, index, 'save').click();
}

export async function clickSave(page: Page, index: string): Promise<void> {
  await field(page, index, 'save').click();
}

export async function expectToast(page: Page, text: string): Promise<void> {
  const t = page.locator('#toast');
  await expect(t).toBeVisible();
  await expect(t).toContainText(text);
}

/* ---------------- time ---------------- */

/** The local datetime string a datetime-local input accepts. */
export function localDateTime(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
}

export function inHours(h: number): Date {
  return new Date(Date.now() + h * 3600_000);
}

export const NO_LEADS =
  'the QA seller has no leads the app can show: a lead is only visible when it is in an open batch ' +
  'or carries a campaign label. Put the account\'s leads in an open batch (or label them as a campaign) ' +
  'and run again. E2E_ALLOW_PULL=1 is the other way, but it takes real leads out of the general pool.';

/** True when the account has at least one lead the app can show. Never throws. */
export async function hasReachableLeads(page: Page): Promise<boolean> {
  try {
    await ensureLeads(page);
    return true;
  } catch (_) {
    return false;
  }
}

/* ---------------- language ---------------- */

export type Lang = 'ar' | 'en';

/* Latin words that belong on an Arabic screen: the brand and a few abbreviations
   the app keeps in English on purpose. Anything else in Latin letters is a leak. */
const AR_ALLOW = ['Leads', 'CRM', 'CIL', 'DND', 'KPI', 'ROI', 'CSV', 'Excel', 'WhatsApp', 'iOS', 'EN', 'AR', 'PDF', 'ID'];

/* Containers that hold data, not labels: a lead's name, a phone, a note, a search hit. */
/* Every entry here is data by definition: a row of a lead list, a lead panel, a search
   hit, a toast, an appointment, a name cell in the data table, a select option, or the
   signed-in person's own name. Labels (th, h1-h3, buttons, tabs) are never skipped. */
const DATA_SELECTORS = [
  '.lrow', '.ldetail', '#q-res', '#toast', '#peek-pop', '.peek-card', '.cal-ev-click',
  '.hist-row', 'option', '#who-name', '#me-av', '.me-name', '.av',
  '#owner-body table td', '.kname', '.dname', '.lname', '.lphone',
];

/** Switches the app language. Safe to call before the first navigation: the value is
    written by an init script, so the app boots in that language. */
export async function setLang(page: Page, lang: Lang): Promise<void> {
  await page.addInitScript((l) => {
    try { localStorage.setItem('crm_lang', l); } catch (_) {}
  }, lang);
  if (page.url() !== 'about:blank') {
    await page.reload();
    await page.waitForTimeout(1200);
  }
}

type Leak = { text: string; where: string };

/**
 * Reads the visible text of the screen and fails with every string that is in the
 * wrong language. Data is skipped: values inside rows, panels, search results,
 * toasts, and anything that is only a number, a phone or punctuation.
 */
export async function expectLanguage(page: Page, lang: Lang): Promise<void> {
  const leaks: Leak[] = await page.evaluate(
    ({ lang, allow, skip }) => {
      const out: { text: string; where: string }[] = [];
      const latinOk = new Set((allow as string[]).map((x) => x.toLowerCase()));
      const isData = (el: Element | null): boolean => {
        let n: Element | null = el;
        while (n && n !== document.body) {
          for (const sel of skip as string[]) if (n.matches && n.matches(sel)) return true;
          n = n.parentElement;
        }
        return false;
      };
      const looksLikeData = (t: string): boolean => {
        if (/^[\s\d+()\-–—.,:،/\\|]+$/.test(t)) return true;
        if (/^\+?\d[\d\s\-()]{6,}$/.test(t)) return true;
        if (/@/.test(t)) return true;
        if (/^\d{1,2}[\/.\-]\d{1,2}/.test(t)) return true;
        return false;
      };
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const t = (node.nodeValue || '').trim();
          if (!t) return NodeFilter.FILTER_REJECT;
          const el = node.parentElement;
          if (!el) return NodeFilter.FILTER_REJECT;
          const st = window.getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || el.offsetParent === null) return NodeFilter.FILTER_REJECT;
          if (el.closest('[hidden]')) return NodeFilter.FILTER_REJECT;
          if (isData(el)) return NodeFilter.FILTER_REJECT;
          if (looksLikeData(t)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const t = (node.nodeValue || '').replace(/\s+/g, ' ').trim();
        if (!t) continue;
        const el = node.parentElement as Element;
        const where = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.split(/\s+/)[0] : '');
        if (lang === 'en') {
          if (/[\u0600-\u06FF]/.test(t)) out.push({ text: t.slice(0, 120), where });
        } else {
          const words = t.match(/[A-Za-z][A-Za-z'.-]{1,}/g) || [];
          const bad = words.filter((w) => !latinOk.has(w.toLowerCase()));
          if (bad.length) out.push({ text: t.slice(0, 120) + '   [' + bad.join(', ') + ']', where });
        }
      }
      return out;
    },
    { lang, allow: AR_ALLOW, skip: DATA_SELECTORS },
  );

  if (leaks.length) {
    const lines = leaks.map((l) => '  - "' + l.text + '"  in ' + l.where).join('\n');
    throw new Error(
      leaks.length + ' string(s) not in ' + (lang === 'en' ? 'English' : 'Arabic') + ' on this screen:\n' + lines,
    );
  }
}

/* ---------------- safety: only the signed-in account's own leads ---------------- */

export type OwnLead = { leadId: string; ownerId: string; mine: boolean };

/** The lead behind a row index, read from the row's data attribute. */
export async function leadIdOf(page: Page, index: string): Promise<string> {
  const row = page.locator('.lrow[data-row="' + index + '"]').first();
  const id = await row.getAttribute('data-lead');
  if (!id) throw new Error('the row has no lead id');
  return id;
}

/** Reads a lead's owner straight from the API with the signed-in session. */
export async function leadOwnership(page: Page, leadId: string): Promise<OwnLead> {
  return page.evaluate(async (id) => {
    const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = raw ? JSON.parse(raw).access_token : '';
    const uid = raw ? (JSON.parse(raw).user || {}).id || '' : '';
    /* the app's own configured backend, never a host written into the test: a run against a
       preview or a local stack must not read production for its ownership check */
    const res = await fetch(((window as any).CRM_CONFIG || {}).url + '/rest/v1/leads?select=id,owner_id&id=eq.' + id, {
      headers: { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok },
    });
    const rows = await res.json();
    const ownerId = rows && rows[0] ? rows[0].owner_id : null;
    return { leadId: id, ownerId, mine: !!ownerId && ownerId === uid };
  }, leadId);
}

/** Fails before anything is written if the lead is not this account's own. */
export async function expectOwnLead(page: Page, index: string): Promise<string> {
  const id = await leadIdOf(page, index);
  const o = await leadOwnership(page, id);
  expect(o.mine, 'the test only writes to leads this account owns (lead ' + id + ', owner ' + o.ownerId + ')').toBeTruthy();
  return id;
}

/** The Do Not Call state of a lead, read from the API. */
export async function leadDnc(page: Page, leadId: string): Promise<boolean> {
  return page.evaluate(async (id) => {
    const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = raw ? JSON.parse(raw).access_token : '';
    const res = await fetch(((window as any).CRM_CONFIG || {}).url + '/rest/v1/leads?select=is_dnc&id=eq.' + id, {
      headers: { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok },
    });
    const rows = await res.json();
    return !!(rows && rows[0] && rows[0].is_dnc);
  }, leadId);
}

/* ---------------- test data ---------------- */

/** Adds a lead through the app's own «أضف عميل» so the seller owns something to work.
    A releasing case sends the lead back to the pool, so a run that only releases would
    empty the account and make every later case skip. This tops it back up. */
export async function addOwnLead(page: Page, name: string, phone: string): Promise<void> {
  await page.locator('[data-leadadd]').first().click();
  await page.locator('#la-name').waitFor({ state: 'visible' });
  await page.locator('#la-name').fill(name);
  await page.locator('#la-phone').fill(phone);
  await page.locator('#la-go').click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const x = document.getElementById('la-x'); if (x) (x as HTMLElement).click(); });
  await page.waitForTimeout(600);
  /* القايمة مش بتتحدّث لوحدها بعد الإضافة، فبنعيد تحميل الشاشة مرة */
  await page.reload();
  await page.waitForTimeout(2500);
}

/** Makes sure the account owns at least `want` leads, adding fresh ones if it does not. */
export async function ensureOwnedLeads(page: Page, want = 3): Promise<number> {
  const owned = (): Promise<number> => page.evaluate(async () => {
    const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = raw ? JSON.parse(raw).access_token : '';
    const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok };
    const base = ((window as any).CRM_CONFIG || {}).url;
    const me = await (await fetch(base + '/auth/v1/user', { headers: H })).json();
    const rows = await (await fetch(base + '/rest/v1/leads?select=id&owner_id=eq.' + me.id, { headers: H })).json();
    return Array.isArray(rows) ? rows.length : 0;
  });

  let have = await owned();
  let made = 0;
  while (have < want && made < 4) {
    const n = String(Date.now()).slice(-7) + made;
    await addOwnLead(page, 'QA top-up ' + n, '+2010' + n);
    made++;
    have = await owned();
  }
  return have;
}
