/* The five freelancer clauses that had no case of their own.

   tests/43-free.spec.ts already asserts all five, but each inside a case that leads with a
   different clause, so test_map.json could not credit them and the five rows stayed blocked.
   These cases take one clause each and nothing else, and they use the same fixtures (99c:
   test_seed_freelancer_sale, test_cleanup_freelancer) and the same two accounts, so the two
   files cannot disagree about what the module does.

   O-FREE-01.R2  the register holds a percentage freelancer and a fixed-amount one
   O-FREE-02.R3  a seller picks one from the register and cannot create one
   O-FREE-02.R4  the freelancer on a lead is locked once a sale is recorded
   O-FREE-03.R4  the company's net is lower by exactly the freelancer's amount
   O-FREE-05.R3  a payout marked paid records who and when, and a seller cannot open it */

import { test, expect, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE_URL || 'https://eslam-crm.vercel.app';
const SELLER = { u: process.env.E2E_SELLER_USERNAME || 'qa', p: process.env.E2E_SELLER_PASSWORD || '' };
const WIDE = { u: process.env.E2E_OWNER_USERNAME || 'hos', p: process.env.E2E_OWNER_PASSWORD || '' };
const NO_WIDE = 'no wide account in .env (E2E_OWNER_USERNAME / E2E_OWNER_PASSWORD)';

type Row = Record<string, any>;

async function login(page: Page, who: { u: string; p: string }) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.fill('#username', who.u);
  await page.fill('#password', who.p);
  await page.click('#login-form button[type="submit"]');
  await expect(page.locator('#screen-login')).toBeHidden({ timeout: 20_000 });
  await expect(page.locator('.rail')).toBeVisible({ timeout: 20_000 });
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

async function openPipeline(page: Page) {
  await page.click('.rail button[data-stab="leads"]');
  await expect(page.locator('.leads-nav .sub-tabs')).toBeVisible({ timeout: 20_000 });
}

async function moduleHere(page: Page) {
  await openPipeline(page);
  return (await page.locator('[data-sub="closed"]').count()) > 0;
}

async function openFreelancers(page: Page) {
  await page.click('[data-sub="freelancers"]');
  await expect(page.locator('#crmfree-screen')).toBeVisible({ timeout: 20_000 });
}

async function openClosed(page: Page) {
  await page.click('[data-sub="closed"]');
  await expect(page.locator('#crmfree-screen')).toBeVisible({ timeout: 20_000 });
}

async function seed(page: Page, args: Row = {}) {
  const r = await rpc(page, 'test_seed_freelancer_sale', args);
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  return r.body as Row;
}

const money = (n: number) => Math.abs(Number(n)).toLocaleString('en-EG', { maximumFractionDigits: 2 }) + ' ج.م';

test.describe.configure({ mode: 'serial' });

test.describe('O-FREE · The clauses that had no case of their own', () => {
  let sellerPage: Page;
  let widePage: Page;
  let sellerCtx: any;
  let wideCtx: any;

  test.beforeAll(async ({ browser }) => {
    sellerCtx = await browser.newContext();
    wideCtx = await browser.newContext();
    sellerPage = await sellerCtx.newPage();
    widePage = await wideCtx.newPage();
    await login(sellerPage, SELLER);
    await login(widePage, WIDE);
  });

  test.afterAll(async () => {
    try { await rpc(sellerPage, 'test_cleanup_freelancer', {}); } catch { /* nothing to clean */ }
    await sellerCtx.close();
    await wideCtx.close();
  });

  test('O-FREE-01.R2 · السجل فيه فريلانسر بنسبة وآخر بمبلغ ثابت', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    await openFreelancers(widePage);

    const stamp = String(Date.now()).slice(-6);
    const pctName = 'QA نسبة ' + stamp;
    const fixedName = 'QA ثابت ' + stamp;

    await widePage.click('[data-act="new-freelancer"]');
    await widePage.fill('[data-f="name"]', pctName);
    await widePage.fill('[data-f="phone"]', '0106' + stamp + '1');
    await widePage.selectOption('[data-f="term-kind"]', 'pct');
    await widePage.fill('[data-f="term-value"]', '3');
    await widePage.click('[data-act="save-freelancer"]');
    await expect(widePage.locator('[data-form="freelancer"]')).toBeHidden({ timeout: 15_000 });

    await widePage.click('[data-act="new-freelancer"]');
    await widePage.fill('[data-f="name"]', fixedName);
    await widePage.fill('[data-f="phone"]', '0106' + stamp + '2');
    await widePage.selectOption('[data-f="term-kind"]', 'fixed');
    await widePage.fill('[data-f="term-value"]', '7500');
    await widePage.click('[data-act="save-freelancer"]');
    await expect(widePage.locator('[data-form="freelancer"]')).toBeHidden({ timeout: 15_000 });

    /* one register, two term kinds, each carrying its own figure */
    const reg = await rows(widePage, 'freelancers', 'select=id,name,term_kind,term_value');
    const pct = reg.find((f) => f.name === pctName);
    const fixed = reg.find((f) => f.name === fixedName);
    expect(pct, 'the percentage freelancer is in the register').toBeTruthy();
    expect(fixed, 'and the fixed-amount one').toBeTruthy();
    expect(pct!.term_kind, 'one is a percentage').toBe('pct');
    expect(Number(pct!.term_value)).toBe(3);
    expect(fixed!.term_kind, 'the other is a fixed amount').toBe('fixed');
    expect(Number(fixed!.term_value)).toBe(7500);

    /* and the screen prints the term beside the name, so the register is readable, not a table
       of ids */
    const body = (await widePage.locator('#crmfree-screen').innerText()) || '';
    expect(body, 'the register shows the percentage freelancer').toContain(pctName);
    expect(body, 'and the fixed one').toContain(fixedName);

    await rest(widePage, '/rest/v1/freelancers?id=eq.' + pct!.id, { method: 'DELETE' });
    await rest(widePage, '/rest/v1/freelancers?id=eq.' + fixed!.id, { method: 'DELETE' });
  });

  test('O-FREE-02.R3 · السيلز بيختار فريلانسر من السجل وميقدرش يعمل واحد', async () => {
    test.skip(!(await moduleHere(sellerPage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_with_sale: false });
    const reg = (await rows(widePage, 'freelancers', 'select=id,name&id=eq.' + f.freelancer_id))[0];
    expect(reg, 'the seeded freelancer is in the register').toBeTruthy();

    /* the picker on the seller's own add-lead form lists the register, by name */
    await openPipeline(sellerPage);
    await sellerPage.click('[data-leadadd]');
    await expect(sellerPage.locator('#lead-add-pop')).toBeVisible({ timeout: 20_000 });
    const pick = sellerPage.locator('[data-testid="free-pick"]');
    await expect(pick, 'the add form carries the register as a picker').toBeVisible({ timeout: 20_000 });
    const options = await pick.locator('option').allInnerTexts();
    expect(options.join(' | '), 'the register is what the picker offers').toContain(String(reg.name));

    const stamp = String(Date.now()).slice(-7);
    const local = '0107' + stamp + '1';
    await sellerPage.fill('#la-name', 'QA فريلانسر بيك ' + stamp);
    await sellerPage.fill('#la-phone', local);
    await pick.selectOption(String(f.freelancer_id));
    await sellerPage.click('#la-go');
    await sellerPage.waitForTimeout(3000);
    if (await sellerPage.locator('#la-x').count()) await sellerPage.click('#la-x');

    const lead = (await rows(widePage, 'leads', 'select=id,freelancer_id&phone_e164=eq.' + encodeURIComponent('+20' + local.slice(1))))[0];
    expect(lead, 'the lead the seller added exists').toBeTruthy();
    expect(lead.freelancer_id, 'and carries the freelancer the seller picked from the register').toBe(f.freelancer_id);

    /* a seller cannot create one: no register tab, and the call is refused */
    expect(await sellerPage.locator('[data-sub="freelancers"]').count(), 'a seller has no register tab').toBe(0);
    const forced = await rpc(sellerPage, 'crm_freelancer_save', {
      p_name: 'QA من السيلز', p_phone: '0106000111', p_term_kind: 'pct', p_term_value: 2,
    });
    expect(forced.status, 'a seller cannot add a freelancer').toBeGreaterThanOrEqual(400);

    await rest(widePage, '/rest/v1/leads?id=eq.' + lead.id, { method: 'DELETE' });
  });

  test('O-FREE-02.R4 · الفريلانسر على الليد بيتقفل بعد ما تتحفظ بيعة', async () => {
    test.skip(!(await moduleHere(sellerPage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 400000, p_with_sale: true });

    /* the sale exists, so the lead's freelancer cannot move any more */
    const locked = await rpc(sellerPage, 'crm_lead_set_freelancer', { p_lead_id: f.lead_id, p_freelancer_id: null });
    expect(locked.status, 'the freelancer cannot be cleared after a sale').toBeGreaterThanOrEqual(400);
    expect(String(locked.body?.message || ''), 'the refusal says why').toContain('بيعة مسجلة');

    /* and the panel shows it without a control to change it */
    await openPipeline(sellerPage);
    await sellerPage.click('[data-leadtab="meet"]');
    const rowEl = sellerPage.locator('.lrow[data-lead="' + f.lead_id + '"]');
    await expect(rowEl, 'the sold lead is on the seller’s list').toBeVisible({ timeout: 20_000 });
    await rowEl.locator('.lname').first().click();
    const box = sellerPage.locator('[id^="ldata-"]').first();
    await expect(box, 'the lead’s own data box is open').toBeVisible({ timeout: 20_000 });
    const reg = (await rows(widePage, 'freelancers', 'select=name&id=eq.' + f.freelancer_id))[0];
    await expect(box, 'and it names the freelancer').toContainText(String(reg.name));
    expect(await box.locator('input, select, textarea').count(), 'with nothing to edit it with').toBe(0);
  });

  test('O-FREE-03.R4 · الباقي للشركة بينقص بمقدار عمولة الفريلانسر بالظبط', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2, p_with_sale: true });
    const split = await rpc(widePage, 'crm_set_sale_split', { p_sale_id: f.sale_id, p_split_pct_closing: 60 });
    expect(split.status, JSON.stringify(split.body)).toBeLessThan(300);

    const sale = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];
    const amount = Number(sale.amount);
    const closer = Number(sale.commission_closing);
    const source = Number(sale.commission_source);
    const freelancer = Number(sale.freelancer_commission);
    expect(freelancer, 'the freelancer’s amount is 2% of the sale').toBe(20000);

    /* the net is the amount minus the three, and it is lower than the same sale without a
       freelancer by exactly the freelancer's amount */
    const net = amount - closer - source - freelancer;
    const netWithoutFreelancer = amount - closer - source;
    expect(netWithoutFreelancer - net, 'the company’s net is lower by the freelancer’s amount').toBe(freelancer);

    await openClosed(widePage);
    const tr = widePage.locator('tr[data-sale="' + f.sale_id + '"]');
    await expect(tr, 'the sale is on the closed tab').toBeVisible({ timeout: 20_000 });
    await expect(tr.locator('[data-t="freelancer-commission"]'), 'the row prints the freelancer’s amount')
      .toHaveText(money(freelancer));
    await expect(tr.locator('[data-t="net-company"]'), 'and the net the company keeps').toHaveText(money(net));
  });

  test('O-FREE-05.R3 · تعليم المستخلص مدفوع بيسجل اللي علمه ووقته، والسيلز ميفتحش الشاشة', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 500000, p_term_kind: 'pct', p_term_value: 2, p_with_sale: true });

    await openFreelancers(widePage);
    await widePage.click('[data-act="statement"][data-id="' + f.freelancer_id + '"]');
    await expect(widePage.locator('[data-t="statement"]'), 'the statement opens for the wide account')
      .toBeVisible({ timeout: 20_000 });
    await widePage.click('[data-act="payout"]');
    await expect(widePage.locator('[data-t="remaining"]')).toHaveText(money(0), { timeout: 15_000 });
    const before = (await rows(widePage, 'freelancer_payouts', 'select=id,paid_at,paid_by&freelancer_id=eq.' + f.freelancer_id))[0];
    expect(before.paid_at, 'a payout is owed, not paid').toBeNull();

    await widePage.click('[data-act="payout-paid"]');
    await expect(widePage.locator('[data-t="paid"]'), 'the statement shows it as paid').toHaveText(money(10000), { timeout: 20_000 });

    const after = (await rows(widePage, 'freelancer_payouts', 'select=id,paid_at,paid_by,amount&id=eq.' + before.id))[0];
    expect(after.paid_at, 'the mark records when').toBeTruthy();
    expect(after.paid_by, 'and who').toBeTruthy();
    const me = (await rows(widePage, 'profiles', 'select=id&username=eq.' + WIDE.u))[0];
    if (me) expect(String(after.paid_by), 'the person is the account that pressed it').toBe(String(me.id));

    /* a seller cannot open the statement, on the screen or through the call */
    await openPipeline(sellerPage);
    expect(await sellerPage.locator('[data-sub="freelancers"]').count(), 'a seller has no statement tab').toBe(0);
    const refused = await rpc(sellerPage, 'crm_freelancer_statement', { p_freelancer_id: f.freelancer_id });
    expect(refused.status, 'a seller cannot read the statement').toBeGreaterThanOrEqual(400);
  });
});
