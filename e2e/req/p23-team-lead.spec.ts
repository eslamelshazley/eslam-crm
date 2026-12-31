/* The team lead's own scope, with a team lead signed in.

   Every case here needs a session the rest of the suite does not have: the suite is issued a
   seller, a head of sales, a seeding seller and two owners. These five rows are the ones whose
   assertion IS the team lead's scope - what their distribution screen offers, what their data
   table holds, what their export carries - so they cannot be driven from a wider account.

   They run when E2E_TL_USERNAME and E2E_TL_PASSWORD are set (the vault holds the account as
   «CRM QA team lead (qateamlead)»), and skip with that reason when they are not. Two of them
   also need the team lead to have a team: the cases read the team from profiles.team_lead_id
   and skip, saying so, when it is empty. */

import fs from 'fs';
import { test, expect, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE_URL || 'https://eslam-crm.vercel.app';
const TL = { u: process.env.E2E_TL_USERNAME || '', p: process.env.E2E_TL_PASSWORD || '' };
const WIDE = { u: process.env.E2E_OWNER_USERNAME || process.env.E2E_HOS_USERNAME || '', p: process.env.E2E_OWNER_PASSWORD || process.env.E2E_HOS_PASSWORD || '' };
const NO_TL = 'no team-lead account in .env (E2E_TL_USERNAME / E2E_TL_PASSWORD); the vault holds one as «CRM QA team lead (qateamlead)»';

type Row = Record<string, any>;

async function login(page: Page, who: { u: string; p: string }) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
  for (let i = 0; i < 4; i++) {
    await page.fill('#username', who.u);
    await page.fill('#password', who.p);
    if ((await page.inputValue('#username')) === who.u) break;
    await page.waitForTimeout(400);
  }
  await page.click('#login-form button[type="submit"]');
  await expect(page.locator('#screen-login')).toBeHidden({ timeout: 25_000 });
  await expect(page.locator('.rail')).toBeVisible({ timeout: 25_000 });
}

async function rest(page: Page, path: string, init?: { method?: string; body?: string; prefer?: string }) {
  return page.evaluate(async ({ path, init }) => {
    const cfg = (window as any).CRM_CONFIG;
    const key = Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    const raw = key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
    const token = raw && (raw.access_token || (raw.currentSession && raw.currentSession.access_token));
    const r = await fetch(cfg.url + path, {
      method: (init && init.method) || 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        ...(init && init.prefer ? { Prefer: init.prefer } : {}),
      },
      body: init && init.body ? init.body : undefined,
    });
    const text = await r.text();
    let body: any = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    return { status: r.status, body };
  }, { path, init });
}

async function rpc(page: Page, fn: string, args: Row = {}) {
  return rest(page, '/rest/v1/rpc/' + fn, { method: 'POST', body: JSON.stringify(args) });
}

async function rows(page: Page, table: string, query = 'select=*'): Promise<Row[]> {
  const r = await rest(page, `/rest/v1/${table}?${query}`);
  if (r.status >= 300) throw new Error('reading ' + table + ' failed: HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 200));
  return (Array.isArray(r.body) ? r.body : []) as Row[];
}

/** The intake screen has no rail tab for a team lead: its own button puts it in the strip. */
async function openDistAsTl(page: Page): Promise<void> {
  const entry = page.locator('[data-ciopen]').first();
  await expect(entry, 'the intake screen has a way in for this role').toBeVisible({ timeout: 30_000 });
  await entry.click();
  await expect(page.locator('.ci-nav'), 'the intake screen is up').toBeVisible({ timeout: 30_000 });
  await page.locator('[data-ciview="dist"]').click();
  await expect(page.locator('#screen-dist'), 'the distribution view is the one on screen').toBeVisible({ timeout: 30_000 });
}

test.describe.configure({ mode: 'serial' });

test.describe('Team lead · the scope is the assertion', () => {
  let tlPage: Page;
  let widePage: Page;
  let tlCtx: any;
  let wideCtx: any;
  let tlId = '';
  let teamIds: string[] = [];

  test.beforeAll(async ({ browser }) => {
    tlCtx = await browser.newContext();
    wideCtx = await browser.newContext();
    tlPage = await tlCtx.newPage();
    widePage = await wideCtx.newPage();
    if (!TL.u || !TL.p) return;
    await login(tlPage, TL);
    const me = await rows(tlPage, 'profiles', 'select=id,role_code&username=eq.' + encodeURIComponent(TL.u));
    tlId = me[0] ? String(me[0].id) : '';
    const team = await rows(tlPage, 'profiles', 'select=id&team_lead_id=eq.' + tlId + '&active=is.true');
    teamIds = team.map((t) => String(t.id));
    if (WIDE.u && WIDE.p) await login(widePage, WIDE);
  });

  test.afterAll(async () => {
    await tlCtx.close();
    await wideCtx.close();
  });

  test('O-DIST-03.R5 · التيم ليدر ميقدرش ينقل ليد لسيلز بره فريقه', async () => {
    test.skip(!TL.u || !TL.p, NO_TL);
    test.skip(!teamIds.length, 'this team lead has no sellers on their team, so there is no move to refuse');

    const outside = await rows(tlPage, 'profiles', 'select=id&role_code=eq.seller&active=is.true&team_lead_id=neq.' + tlId);
    test.skip(!outside.length, 'every seller in the company is on this team lead’s team');

    /* one lead that is really the team seller's, so the refusal is about the target and not
       about the lead */
    const theirs = await rows(tlPage, 'leads', 'select=id&owner_id=eq.' + teamIds[0] + '&limit=1');
    test.skip(!theirs.length, 'the team seller owns no lead, so there is nothing to move');

    const forced = await rpc(tlPage, 'crm_reassign', {
      p_from_seller: teamIds[0],
      p_lead_ids: [theirs[0].id],
      p_to_seller: String(outside[0].id),
      p_reason: 'QA خارج الفريق',
    });
    expect(forced.status, 'a move outside the team is refused').toBeGreaterThanOrEqual(400);
    expect(
      String(forced.body?.message || '') + JSON.stringify(forced.body || {}),
      'and the refusal says it is the team',
    ).toMatch(/not_my_team|خارج نطاق فريقك/);

    const after = (await rows(tlPage, 'leads', 'select=owner_id&id=eq.' + theirs[0].id))[0];
    expect(String(after.owner_id), 'the lead did not move').toBe(teamIds[0]);
  });

  test('O-DIST-04.R1 · شاشة التوزيع بتاعة التيم ليدر فيها سيلز فريقه بس، والتحويل لغيرهم مرفوض', async () => {
    test.skip(!TL.u || !TL.p, NO_TL);
    test.skip(!teamIds.length, 'this team lead has no sellers on their team, so the list has nothing to show');
    await openDistAsTl(tlPage);

    const options = tlPage.locator('#ci-dist-seller option');
    const values: string[] = [];
    for (let i = 0; i < await options.count(); i++) {
      const v = String((await options.nth(i).getAttribute('value')) || '');
      if (v) values.push(v);
    }
    expect(values.length, 'the screen offers sellers to pick from').toBeGreaterThan(0);
    for (const v of values) {
      expect(teamIds, 'every seller on the list is on this team lead’s team').toContain(v);
    }

    /* and a handover to a seller outside the team is refused by the call the screen makes */
    const outside = await rows(tlPage, 'profiles', 'select=id&role_code=eq.seller&active=is.true&team_lead_id=neq.' + tlId);
    if (outside.length) {
      const pool = await rows(tlPage, 'leads', 'select=id&owner_id=is.null&limit=1');
      if (pool.length) {
        const forced = await rpc(tlPage, 'crm_distribute', {
          p_lead_ids: [pool[0].id],
          p_to_seller: String(outside[0].id),
          p_reason: 'QA بره الفريق',
        });
        expect(forced.status, 'a handover to another team is refused').toBeGreaterThanOrEqual(400);
        const after = (await rows(tlPage, 'leads', 'select=owner_id&id=eq.' + pool[0].id))[0];
        expect(after.owner_id, 'the lead stayed in the pool').toBeNull();
      }
    }
  });

  test('O-DIST-06.R2 · التيم ليدر بيرفع سقف سيلز واحد، والتحويل اللي بعده بيعدي', async () => {
    test.skip(!TL.u || !TL.p, NO_TL);
    test.skip(!teamIds.length, 'this team lead has no sellers on their team, so there is no cap to raise');
    test.skip(!WIDE.u || !WIDE.p, 'no wide account in .env to put a lead in the pool with');

    /* a lead in the pool, added by the wide account with no seller chosen */
    const stamp = String(Date.now()).slice(-7);
    const local = '0108' + stamp + '1';
    await widePage.click('.rail button[data-stab="import"]');
    await expect(widePage.locator('#ci-ac-name')).toBeVisible({ timeout: 30_000 });
    await widePage.fill('#ci-ac-name', 'QA سقف التيم ' + stamp);
    await widePage.fill('#ci-ac-phone', local);
    const sellerSel = widePage.locator('#ci-ac-seller');
    if (await sellerSel.count()) await sellerSel.selectOption('');
    await widePage.click('#ci-ac-go');
    await expect(widePage.locator('#ci-ac-out')).toContainText('البول', { timeout: 30_000 });
    const phone = '+20' + local.slice(1);

    await openDistAsTl(tlPage);
    const rowEl = tlPage.locator('tr[data-ci-work="' + teamIds[0] + '"]');
    await expect(rowEl, 'the team seller has a row with a cap').toBeVisible({ timeout: 30_000 });
    await rowEl.locator('[data-cicap="' + teamIds[0] + '"]').fill('60');
    await rowEl.locator('[data-cicapsave="' + teamIds[0] + '"]').click();
    await expect(tlPage.locator('#toast'), 'the cap is saved').toContainText('السقف اتحفظ', { timeout: 20_000 });
    const prof = (await rows(tlPage, 'profiles', 'select=load_cap&id=eq.' + teamIds[0]))[0];
    expect(Number(prof.load_cap), 'the team lead raised that one seller to 60').toBe(60);

    /* and the handover that follows goes through, which is the second half of the rule */
    const poolRow = tlPage.locator('.dist-row', { hasText: phone }).first();
    await expect(poolRow, 'the lead just added is in the pool list').toBeVisible({ timeout: 30_000 });
    await poolRow.locator('input[data-cilead]').check();
    await tlPage.selectOption('#ci-dist-target', teamIds[0]);
    await tlPage.fill('#ci-dist-reason', 'QA سقف');
    await tlPage.click('#ci-route');
    if (await tlPage.locator('[data-t="load-warning"]').count()) await tlPage.click('#ci-route');
    await expect(tlPage.locator('#toast'), 'the handover runs').toContainText('اتحوّل', { timeout: 30_000 });

    const moved = (await rows(tlPage, 'leads', 'select=owner_id&phone_e164=eq.' + encodeURIComponent(phone)))[0];
    expect(String(moved.owner_id), 'the lead went to the team seller').toBe(teamIds[0]);
    await rest(widePage, '/rest/v1/leads?phone_e164=eq.' + encodeURIComponent(phone), { method: 'DELETE' });
  });

  test('O-DATA-06.R1 · جدول البيانات عند التيم ليدر فريقه بس، وقايمة السيلز زيها', async () => {
    test.skip(!TL.u || !TL.p, NO_TL);
    test.skip(!teamIds.length, 'this team lead has no sellers on their team');
    await tlPage.click('.rail button[data-stab="data"]');
    await expect(tlPage.locator('[data-testid="data-count"]'), 'the table counted its rows').toBeVisible({ timeout: 30_000 });
    await tlPage.waitForTimeout(1500);

    /* the seller filter lists the team, and nothing outside it */
    const options = tlPage.locator('#d-seller option');
    const listed: string[] = [];
    for (let i = 0; i < await options.count(); i++) {
      const v = String((await options.nth(i).getAttribute('value')) || '');
      if (v && v !== 'all' && v !== 'none') listed.push(v);
    }
    for (const v of listed) {
      expect(teamIds, 'every seller in the filter is on this team').toContain(v);
    }

    /* the count is the team's leads, read from the database with the same rule the screen
       applies: the sellers on the team plus the team lead's own */
    const countText = (await tlPage.locator('[data-testid="data-count"]').first().innerText()) || '';
    const shown = Number((countText.match(/(\d+)/) || ['-1'])[1]);
    const mine = teamIds.concat([tlId]).join(',');
    const db = await rows(tlPage, 'leads', 'select=id&owner_id=in.(' + mine + ')');
    expect(shown, 'the table holds the team’s leads, not the company’s').toBe(db.length);
  });

  test('O-DATA-04.R5 · تصدير التيم ليدر فيه صفوف فريقه بس', async () => {
    test.skip(!TL.u || !TL.p, NO_TL);
    test.skip(!teamIds.length, 'this team lead has no sellers on their team');
    await tlPage.click('.rail button[data-stab="data"]');
    await expect(tlPage.locator('[data-testid="export"]'), 'the export button is on the data screen')
      .toBeVisible({ timeout: 30_000 });

    const teamNames = (await rows(tlPage, 'profiles', 'select=id,full_name,username&id=in.(' + teamIds.join(',') + ')'))
      .map((p) => String(p.full_name || p.username || '')).filter(Boolean);
    const meRow = (await rows(tlPage, 'profiles', 'select=full_name,username&id=eq.' + tlId))[0] || {};
    const allowed = teamNames.concat([String(meRow.full_name || meRow.username || '')]).filter(Boolean);

    const [download] = await Promise.all([
      tlPage.waitForEvent('download', { timeout: 90_000 }),
      tlPage.locator('[data-testid="export"]').click(),
    ]);
    const path = await download.path();
    expect(path, 'the export produced a file').toBeTruthy();
    const text = fs.readFileSync(String(path), 'utf8');
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
    expect(lines.length, 'the file has a header and rows').toBeGreaterThan(1);

    /* the seller column is the third one; every row's seller must be on this team */
    let checked = 0;
    for (const line of lines.slice(1)) {
      const cells = line.split(',');
      const seller = String(cells[2] || '').replace(/^"|"$/g, '').trim();
      if (!seller) continue;
      expect(allowed, 'row ' + checked + ' belongs to a seller on this team (' + seller + ')').toContain(seller);
      checked++;
    }
    expect(checked, 'the export carried rows to check').toBeGreaterThan(0);
  });
});
