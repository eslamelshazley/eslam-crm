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
export const OWNER = {
  user: process.env.E2E_OWNER_USERNAME || '',
  pass: process.env.E2E_OWNER_PASSWORD || '',
};
export const hasSeller = (): boolean => Boolean(SELLER.user && SELLER.pass);
export const hasOwner = (): boolean => Boolean(OWNER.user && OWNER.pass);
export const NO_SELLER = 'E2E_SELLER_USERNAME and E2E_SELLER_PASSWORD are not set';

const SUB_TABS = ['batch', 'campaign', 'follow', 'meet', 'longterm', 'done'];

/* ---------------- sign in / out ---------------- */

/* The app boots after the first paint and redraws the login card, which wipes anything
   typed too early. Wait for the boot to settle and keep typing until the value sticks. */
export async function gotoLogin(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#login-form')).toBeVisible();
  await page.waitForTimeout(800);
}

async function typeStable(page: Page, sel: string, value: string): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await page.fill(sel, value);
    await page.waitForTimeout(250);
    if ((await page.inputValue(sel)) === value) return;
  }
  throw new Error('could not keep a value in ' + sel);
}

export async function login(page: Page, who: 'seller' | 'owner' = 'seller'): Promise<void> {
  const c = who === 'owner' ? OWNER : SELLER;
  await gotoLogin(page);
  await typeStable(page, '#username', c.user);
  await typeStable(page, '#password', c.pass);
  await page.click('#login-form button[type=submit]');
  const msg = page.locator('#login-msg');
  /* The app is up when the login card is gone and a shell is on screen. The sign-out
     button lives inside the avatar menu, so it is not visible yet at this point. */
  await Promise.race([
    page.locator('#seller, #owner').first().waitFor({ state: 'visible', timeout: 30_000 }),
    msg.waitFor({ state: 'visible', timeout: 30_000 }),
  ]);
  if (await msg.isVisible().catch(() => false)) {
    throw new Error('login failed for "' + c.user + '": ' + ((await msg.textContent()) || '').trim());
  }
  await expect(page.locator('#login')).toBeHidden();
  await expect(page.locator('#seller, #owner').first()).toBeVisible();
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
  const panel = page.locator('.ldetail:not([hidden])').first();
  await expect(panel).toBeVisible();
  const index = ((await panel.getAttribute('id')) || '').replace('det-', '');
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
      await row.locator('.lname[data-open]').first().click();
      const panel = page.locator('.ldetail:not([hidden])').first();
      await expect(panel).toBeVisible();
      const index = ((await panel.getAttribute('id')) || '').replace('det-', '');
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
