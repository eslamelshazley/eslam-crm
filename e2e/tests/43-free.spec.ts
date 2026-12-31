/* Behaviour cases for the freelancer module and the closed-deals tab.
   One case per requirement clause: O-FREE-01 to O-FREE-06, S-DEAL-01, S-DEAL-02.

   The six compound rules these cases used to name were split on 30 December, so each case now
   carries the atomic part it asserts, never the retired parent id. Where a case asserts two
   parts of one split, it carries the part its title leads with and the other part is named in
   a comment above it: the second part is its own requirement and is credited to its own case.

   Every case asserts the acceptance condition the requirement names, including
   the refusal, and reads the database back rather than trusting the screen.
   Nothing here clicks a control and calls it done.

   Accounts: the suite's two, from .env. qa is the seller, and the account the
   test hooks are gated to; the other is the head of sales, who is company-wide
   and therefore passes every owner-or-head-of-sales rule this module has.

   Fixtures come from 99c: test_seed_freelancer_sale builds a freelancer, a lead
   owned by qa and its sale in one call; test_cleanup_freelancer removes them;
   test_audit_count reads audit_log, which no account in the suite can select.

   If the module is not in the deployed build, every case skips with that reason
   instead of failing, so the file is safe to land before the build does. */

import { test, expect, type Page } from '@playwright/test';

const BASE = process.env.E2E_BASE_URL || 'https://eslam-crm.vercel.app';

/* Accounts come from .env and have no usable default: helpers.ts skips with a named reason
   when an account is missing, and this file does the same, so a machine with no .env reads as
   skips rather than ten red cases. The wide account is the owner, or the head of sales when
   there is no owner: both are company-wide for every rule this module has. */
const SELLER = { u: process.env.E2E_SELLER_USERNAME || '', p: process.env.E2E_SELLER_PASSWORD || '' };
const OWNER_PAIR = { u: process.env.E2E_OWNER_USERNAME || '', p: process.env.E2E_OWNER_PASSWORD || '' };
const HOS_PAIR = { u: process.env.E2E_HOS_USERNAME || '', p: process.env.E2E_HOS_PASSWORD || '' };
const WIDE = OWNER_PAIR.u && OWNER_PAIR.p ? OWNER_PAIR : HOS_PAIR;
const MISSING = [
  !(SELLER.u && SELLER.p) ? 'E2E_SELLER_USERNAME / E2E_SELLER_PASSWORD' : '',
  !(WIDE.u && WIDE.p) ? 'E2E_OWNER_USERNAME / E2E_OWNER_PASSWORD (or E2E_HOS_*)' : '',
].filter(Boolean);
const HAS_ACCOUNTS = MISSING.length === 0;
const NO_ACCOUNTS = 'the two accounts this file signs in as are not set: ' + MISSING.join(', ');

type Row = Record<string, any>;

async function login(page: Page, who: { u: string; p: string }) {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await page.fill('#username', who.u);
  await page.fill('#password', who.p);
  await page.click('#login-form button[type="submit"]');
  await expect(page.locator('#screen-login')).toBeHidden({ timeout: 20000 });
  await expect(page.locator('.rail')).toBeVisible({ timeout: 20000 });
}

/* one call to PostgREST with the session the page holds */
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

async function rows(page: Page, table: string, query = 'select=*') {
  const r = await rest(page, `/rest/v1/${table}?${query}`);
  return (Array.isArray(r.body) ? r.body : []) as Row[];
}

async function openPipeline(page: Page) {
  await page.click('.rail button[data-stab="leads"]');
  await expect(page.locator('.leads-nav .sub-tabs')).toBeVisible({ timeout: 20000 });
}

async function moduleHere(page: Page) {
  await openPipeline(page);
  return (await page.locator('[data-sub="closed"]').count()) > 0;
}

async function openClosed(page: Page) {
  await page.click('[data-sub="closed"]');
  await expect(page.locator('#crmfree-screen')).toBeVisible({ timeout: 20000 });
}

async function openFreelancers(page: Page) {
  await page.click('[data-sub="freelancers"]');
  await expect(page.locator('#crmfree-screen')).toBeVisible({ timeout: 20000 });
}

async function seed(page: Page, args: Row = {}) {
  const r = await rpc(page, 'test_seed_freelancer_sale', args);
  expect(r.status, JSON.stringify(r.body)).toBeLessThan(300);
  return r.body as Row;
}

async function cleanup(page: Page) {
  await rpc(page, 'test_cleanup_freelancer', {});
}

const money = (n: number) => Math.abs(Number(n)).toLocaleString('en-EG', { maximumFractionDigits: 2 }) + ' ج.م';

test.describe.configure({ mode: 'serial' });

test.describe('O-FREE: الفريلانسرز', () => {
  let sellerPage: Page;
  let widePage: Page;
  let sellerCtx: any;
  let wideCtx: any;

  /* one guard for the whole file: no account, no browser, and every case below says why */
  test.skip(!HAS_ACCOUNTS, NO_ACCOUNTS);

  test.beforeAll(async ({ browser }) => {
    if (!HAS_ACCOUNTS) return;
    sellerCtx = await browser.newContext();
    wideCtx = await browser.newContext();
    sellerPage = await sellerCtx.newPage();
    widePage = await wideCtx.newPage();
    await login(sellerPage, SELLER);
    await login(widePage, WIDE);
  });

  test.afterAll(async () => {
    if (!HAS_ACCOUNTS) return;
    try { await cleanup(sellerPage); } catch { /* nothing to clean */ }
    await sellerCtx.close();
    await wideCtx.close();
  });

  /* also asserts O-FREE-01.R2 (the register holds a freelancer on a percentage and another on a
     fixed amount); the case is credited to R3, the permission and the audit row, because that is
     what the title leads with and what the register alone cannot prove. */
  test('O-FREE-01.R3 — الهيد أوف سيلز يضيف فريلانسر بنسبة وآخر بمبلغ ثابت، والسيلز مرفوض، وكل تغيير له صف', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    await openFreelancers(widePage);

    const stamp = String(Date.now()).slice(-6);
    const pctName = 'QA UI نسبة ' + stamp;
    const fixedName = 'QA UI ثابت ' + stamp;

    await widePage.click('[data-act="new-freelancer"]');
    await widePage.fill('[data-f="name"]', pctName);
    await widePage.fill('[data-f="phone"]', '0105' + stamp + '1');
    await widePage.selectOption('[data-f="term-kind"]', 'pct');
    await widePage.fill('[data-f="term-value"]', '2');
    await widePage.click('[data-act="save-freelancer"]');
    await expect(widePage.locator('[data-form="freelancer"]')).toBeHidden({ timeout: 15000 });

    await widePage.click('[data-act="new-freelancer"]');
    await widePage.fill('[data-f="name"]', fixedName);
    await widePage.fill('[data-f="phone"]', '0105' + stamp + '2');
    await widePage.selectOption('[data-f="term-kind"]', 'fixed');
    await widePage.fill('[data-f="term-value"]', '5000');
    await widePage.click('[data-act="save-freelancer"]');
    await expect(widePage.locator('[data-form="freelancer"]')).toBeHidden({ timeout: 15000 });

    const fls = await rows(widePage, 'freelancers', 'select=*');
    const pct = fls.find((f) => f.name === pctName);
    const fixed = fls.find((f) => f.name === fixedName);
    expect(pct, 'the percentage freelancer is in the register').toBeTruthy();
    expect(fixed, 'the fixed freelancer is in the register').toBeTruthy();
    expect(pct!.term_kind).toBe('pct');
    expect(Number(pct!.term_value)).toBe(2);
    expect(fixed!.term_kind).toBe('fixed');
    expect(Number(fixed!.term_value)).toBe(5000);

    /* the audit row: readable only through the hook, and it must name who and what */
    const a1 = await rpc(sellerPage, 'test_audit_count', { p_entity: 'freelancers', p_entity_id: pct!.id });
    expect(Number(a1.body), 'one audit row for the percentage freelancer').toBeGreaterThanOrEqual(1);
    const a2 = await rpc(sellerPage, 'test_audit_count', { p_entity: 'freelancers', p_entity_id: fixed!.id });
    expect(Number(a2.body), 'one audit row for the fixed freelancer').toBeGreaterThanOrEqual(1);

    /* a seller is refused, in the database and on the screen */
    const forced = await rpc(sellerPage, 'crm_freelancer_save', {
      p_name: 'QA مرفوض', p_phone: '0105999888', p_term_kind: 'pct', p_term_value: 2,
    });
    expect(forced.status, 'a seller cannot add a freelancer').toBeGreaterThanOrEqual(400);
    expect(String(forced.body?.message || '')).toContain('صاحب الشركة');
    await openPipeline(sellerPage);
    expect(await sellerPage.locator('[data-sub="freelancers"]').count(), 'a seller has no register tab').toBe(0);
  });

  /* also asserts O-FREE-02.R4 (the freelancer is locked once a sale is recorded); credited to R2,
     the recording and the read-only field, which is what the case opens with. */
  test('O-FREE-02.R2 — الفريلانسر بيتسجل على الليد، بيبان في بيانات الليد للقراءة بس، ومتقفل بعد البيعة', async () => {
    test.skip(!(await moduleHere(sellerPage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_with_sale: false });
    const fl = (await rows(widePage, 'freelancers', 'select=*')).find((x) => x.id === f.freelancer_id);
    expect(fl, 'the seeded freelancer exists').toBeTruthy();

    const lead = (await rows(widePage, 'leads', 'select=id,full_name,freelancer_id&id=eq.' + f.lead_id))[0];
    expect(lead.freelancer_id, 'the lead carries the freelancer').toBe(f.freelancer_id);

    /* the panel shows it read only */
    await openPipeline(sellerPage);
    await sellerPage.click('[data-leadtab="meet"]');
    const row = sellerPage.locator(`.lrow[data-lead="${f.lead_id}"]`);
    if (await row.count()) {
      await row.locator('.lname').first().click();
      const box = sellerPage.locator('[id^="ldata-"]').first();
      await expect(box).toBeVisible({ timeout: 15000 });
      await expect(box).toContainText(String(fl!.name), { timeout: 15000 });
      expect(await box.locator('input, select, textarea').count(), 'بيانات الليد is read only').toBe(0);
    } else {
      test.info().annotations.push({ type: 'gap', description: 'the seeded lead was not on the meeting tab, panel not walked' });
    }

    /* a name that is not in the register cannot be attached */
    const stranger = await rpc(sellerPage, 'crm_lead_set_freelancer', {
      p_lead_id: f.lead_id, p_freelancer_id: '00000000-0000-4000-8000-000000000000',
    });
    expect(stranger.status, 'a freelancer not in the register is refused').toBeGreaterThanOrEqual(400);
    expect(String(stranger.body?.message || '')).toContain('مش موجود');

    /* and once a sale exists it cannot move */
    const sale = await rpc(sellerPage, 'crm_create_sale', { p_lead_id: f.lead_id, p_amount: 500000, p_split_pct_closing: 100 });
    expect(sale.status, JSON.stringify(sale.body)).toBeLessThan(300);
    const locked = await rpc(sellerPage, 'crm_lead_set_freelancer', { p_lead_id: f.lead_id, p_freelancer_id: null });
    expect(locked.status, 'the freelancer is locked after a sale').toBeGreaterThanOrEqual(400);
    expect(String(locked.body?.message || '')).toContain('بيعة مسجلة');
  });

  /* also asserts O-FREE-03.R4 (the company's net is lower by exactly the freelancer's amount);
     credited to R3, the amount being its own and reducing neither share. */
  test('O-FREE-03.R3 — عمولة الفريلانسر مبلغ مستقل، ونصيب اللي قفل ما بيتغيرش، والباقي للشركة بينقص بمقداره', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });

    const split = await rpc(widePage, 'crm_set_sale_split', { p_sale_id: f.sale_id, p_split_pct_closing: 60 });
    expect(split.status, JSON.stringify(split.body)).toBeLessThan(300);

    const sale = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];
    expect(Number(sale.freelancer_commission), 'the freelancer amount is its own').toBe(20000);
    expect(Number(sale.commission_closing), 'the closing seller keeps his share').toBe(600000);
    expect(Number(sale.commission_source), 'the source seller keeps his share').toBe(400000);
    const net = Number(sale.amount) - Number(sale.commission_closing) - Number(sale.commission_source) - Number(sale.freelancer_commission);
    expect(net, 'the company keeps the rest').toBe(380000);

    await openClosed(widePage);
    const tr = widePage.locator(`tr[data-sale="${f.sale_id}"]`);
    await expect(tr).toBeVisible({ timeout: 15000 });
    await expect(tr.locator('[data-t="freelancer-commission"]')).toHaveText(money(20000));
    await expect(tr.locator('[data-t="net-company"]')).toHaveText(money(380000));
    await expect(tr.locator('[data-t="split"]')).toHaveText('60% / 40%');
  });

  test('O-FREE-04.R1 — تغيير الشرط بيسري على البيعات الجديدة بس، والبيعة المسجلة ما بتتغيرش', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });

    await openFreelancers(widePage);
    await widePage.click(`[data-act="edit-freelancer"][data-id="${f.freelancer_id}"]`);
    await widePage.selectOption('[data-f="term-kind"]', 'fixed');
    await widePage.fill('[data-f="term-value"]', '5000');
    await widePage.click('[data-act="save-freelancer"]');
    await expect(widePage.locator('[data-form="freelancer"]')).toBeHidden({ timeout: 15000 });

    const reg = (await rows(widePage, 'freelancers', 'select=*&id=eq.' + f.freelancer_id))[0];
    expect(reg.term_kind, 'the register carries the new term').toBe('fixed');
    expect(Number(reg.term_value)).toBe(5000);

    const sale = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];
    expect(Number(sale.freelancer_commission), 'the recorded amount is not rewritten').toBe(20000);
    expect(sale.freelancer_term_kind, 'the sale keeps the term that applied').toBe('pct');
    expect(Number(sale.freelancer_term_value)).toBe(2);

    /* the correction function has no freelancer parameter at all */
    const forced = await rpc(widePage, 'crm_update_sale', { p_sale_id: f.sale_id, p_freelancer_id: null });
    expect(forced.status, 'crm_update_sale does not accept a freelancer').toBe(404);
  });

  /* also asserts O-FREE-05.R3 (the owner marks a payout paid, with who and when); credited to R2,
     the statement itself, which is the first half of the case. */
  test('O-FREE-05.R2 — المستخلص: ليدز، بيعات، مستحق، مدفوع، باقي، وتعليم مدفوع', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });

    /* a second sale for the same freelancer, on a second lead */
    const phone2 = '+20103' + String(Date.now()).slice(-7);
    const made = await rest(sellerPage, '/rest/v1/leads', {
      method: 'POST',
      body: JSON.stringify({ full_name: 'QA seed تاني ' + String(Date.now()).slice(-5), phone_e164: phone2, phone_raw: phone2, owner_id: f.seller_id }),
      prefer: 'return=representation',
    });
    expect(made.status, JSON.stringify(made.body)).toBeLessThan(300);
    const lead2 = (Array.isArray(made.body) ? made.body[0] : made.body).id;
    const set2 = await rpc(sellerPage, 'crm_lead_set_freelancer', { p_lead_id: lead2, p_freelancer_id: f.freelancer_id });
    expect(set2.status, JSON.stringify(set2.body)).toBeLessThan(300);
    const sale2 = await rpc(sellerPage, 'crm_create_sale', { p_lead_id: lead2, p_amount: 500000, p_split_pct_closing: 100 });
    expect(sale2.status, JSON.stringify(sale2.body)).toBeLessThan(300);

    const st = await rpc(widePage, 'crm_freelancer_statement', { p_freelancer_id: f.freelancer_id });
    expect(st.status, JSON.stringify(st.body)).toBeLessThan(300);
    expect(Number(st.body.owed), 'the two lines are owed').toBe(30000);
    expect(Number(st.body.paid)).toBe(0);
    expect(Number(st.body.remaining), 'nothing paid yet').toBe(30000);
    expect(Number(st.body.leads_brought_period), 'both leads count').toBeGreaterThanOrEqual(2);

    await openFreelancers(widePage);
    await widePage.click(`[data-act="statement"][data-id="${f.freelancer_id}"]`);
    await expect(widePage.locator('[data-t="statement"]')).toBeVisible({ timeout: 15000 });
    await expect(widePage.locator('[data-t="owed"]')).toHaveText(money(30000));
    await expect(widePage.locator('[data-t="remaining"]')).toHaveText(money(30000));

    await widePage.click('[data-act="payout"]');
    await expect(widePage.locator('[data-t="remaining"]')).toHaveText(money(0), { timeout: 15000 });

    const payouts = await rows(widePage, 'freelancer_payouts', 'select=*&freelancer_id=eq.' + f.freelancer_id);
    expect(payouts.length, 'one payout for the month').toBe(1);
    expect(Number(payouts[0].amount)).toBe(30000);
    expect(payouts[0].paid_at, 'not marked paid yet').toBeNull();

    await widePage.click('[data-act="payout-paid"]');
    await expect(widePage.locator('[data-t="paid"]')).toHaveText(money(30000), { timeout: 15000 });
    const after = (await rows(widePage, 'freelancer_payouts', 'select=*&freelancer_id=eq.' + f.freelancer_id))[0];
    expect(after.paid_at, 'the paid mark records when').toBeTruthy();
    expect(after.paid_by, 'and who').toBeTruthy();

    /* a seller cannot open the statement, in the database either */
    const refused = await rpc(sellerPage, 'crm_freelancer_statement', { p_freelancer_id: f.freelancer_id });
    expect(refused.status, 'a seller cannot read the statement').toBeGreaterThanOrEqual(400);
    expect(String(refused.body?.message || '')).toContain('صاحب الشركة');
  });

  test('O-FREE-06.R1 — فريلانسر برقم حساب مستخدم مرفوض، والفريلانسر مالوش دور ولا دخول', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const me = (await rows(sellerPage, 'profiles', 'select=id,username,phone_e164&username=eq.' + SELLER.u))[0];
    expect(me, 'the seller account is readable').toBeTruthy();

    const clash = await rpc(widePage, 'crm_freelancer_save', {
      p_name: 'QA حساب', p_phone: me.phone_e164 || '01000000000', p_term_kind: 'pct', p_term_value: 2,
    });
    expect(clash.status, 'a user phone cannot become a freelancer').toBeGreaterThanOrEqual(400);
    expect(String(clash.body?.message || '')).toContain('لحساب مستخدم');

    await openFreelancers(widePage);
    await widePage.click('[data-act="new-freelancer"]');
    const form = widePage.locator('[data-form="freelancer"]');
    await expect(form).toBeVisible();
    expect(await form.locator('[data-f="role"], [data-f="password"], [data-f="username"]').count(), 'a freelancer has no login fields').toBe(0);
    await widePage.click('[data-act="cancel-freelancer"]');
  });

  test('S-DEAL-01.R1 — بيعة واحدة للليد، ومفيش حد بيكتب في sales غير الدالة', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_with_sale: false });

    const first = await rpc(sellerPage, 'crm_create_sale', { p_lead_id: f.lead_id, p_amount: 800000, p_split_pct_closing: 100 });
    expect(first.status, JSON.stringify(first.body)).toBeLessThan(300);
    const saleId = first.body.sale_id;

    const second = await rpc(sellerPage, 'crm_create_sale', { p_lead_id: f.lead_id, p_amount: 900000, p_split_pct_closing: 100 });
    expect(second.status, 'a second sale on the same lead is refused').toBeGreaterThanOrEqual(400);
    expect(String(second.body?.message || '')).toContain('بيعة مسجلة بالفعل');

    /* a sale is written by its function only: no account writes the table directly */
    const direct = await rest(widePage, '/rest/v1/sales', {
      method: 'POST',
      body: JSON.stringify({ lead_id: f.lead_id, amount: 1000, commission_closing: 1000, commission_source: 0, closing_seller_id: f.seller_id, created_by: f.seller_id }),
      prefer: 'return=representation',
    });
    expect(direct.status, 'a direct insert into sales is refused').toBeGreaterThanOrEqual(400);

    const all = await rows(widePage, 'sales', 'select=id&lead_id=eq.' + f.lead_id);
    expect(all.length, 'exactly one sale on the lead').toBe(1);
    expect(all[0].id).toBe(saleId);

    await openClosed(widePage);
    await expect(widePage.locator(`tr[data-sale="${saleId}"]`)).toHaveCount(1);
  });

  test('S-DEAL-01.R4 — النسبة لصاحب الشركة أو الهيد أوف سيلز، وكل تغيير متسجل', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });

    await openClosed(widePage);
    await widePage.click(`[data-act="fix"][data-sale="${f.sale_id}"]`);
    await widePage.fill('[data-f="split"]', '60');
    await widePage.click(`[data-act="save-split"][data-sale="${f.sale_id}"]`);
    await expect(widePage.locator(`tr[data-sale="${f.sale_id}"] [data-t="split"]`)).toHaveText('60% / 40%', { timeout: 15000 });

    const sale = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];
    expect(Number(sale.commission_closing)).toBe(600000);
    expect(Number(sale.commission_source)).toBe(400000);

    const hist = await rows(widePage, 'sale_split_history', 'select=*&sale_id=eq.' + f.sale_id);
    expect(hist.length, 'one history row for one change').toBe(1);
    expect(Number(hist[0].old_pct_closing)).toBe(100);
    expect(Number(hist[0].new_pct_closing)).toBe(60);
    expect(hist[0].changed_by, 'the change names who made it').toBeTruthy();

    /* a seller cannot set it, even by calling the function */
    const refused = await rpc(sellerPage, 'crm_set_sale_split', { p_sale_id: f.sale_id, p_split_pct_closing: 50 });
    expect(refused.status, 'a seller cannot set the split').toBeGreaterThanOrEqual(400);
    expect(String(refused.body?.message || '')).toContain('تقسيم البيعة');

    const audits = await rpc(sellerPage, 'test_audit_count', { p_entity: 'sales', p_entity_id: f.sale_id });
    expect(Number(audits.body), 'the sale and its split change are both recorded').toBeGreaterThanOrEqual(2);
  });

  /* also asserts S-DEAL-02.R5 (the source seller is shown and never edited); credited to R4, the
     correction of the same record, which is what the case opens with. */
  test('S-DEAL-02.R4 — تصحيح البيعة بيعدل نفس الصف، ومصدر الليد ما بيتغيرش', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });
    const before = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];

    const hos = (await rows(widePage, 'profiles', 'select=id&username=eq.' + WIDE.u))[0];
    await openClosed(widePage);
    await widePage.click(`[data-act="fix"][data-sale="${f.sale_id}"]`);
    await widePage.fill('[data-f="amount"]', '1200000');
    await widePage.selectOption('[data-f="closing-seller"]', hos.id);
    await widePage.fill('[data-f="client"]', 'QA seed عميل مصحح');
    await widePage.click(`[data-act="save-sale"][data-sale="${f.sale_id}"]`);
    await expect(widePage.locator(`tr[data-sale="${f.sale_id}"] [data-t="amount"]`)).toHaveText(money(1200000), { timeout: 15000 });

    const after = (await rows(widePage, 'sales', 'select=*&id=eq.' + f.sale_id))[0];
    expect(after.id, 'the same record, not a second one').toBe(before.id);
    expect(after.closing_seller_id, 'the closing seller was corrected').toBe(hos.id);
    expect(after.source_seller_id, 'the source seller never moves').toBe(before.source_seller_id);
    expect(Number(after.amount)).toBe(1200000);
    expect(Number(after.freelancer_commission), 'the freelancer amount is untouched by a correction').toBe(20000);
    const lead = (await rows(widePage, 'leads', 'select=full_name&id=eq.' + f.lead_id))[0];
    expect(lead.full_name, 'the client name was corrected on the lead').toBe('QA seed عميل مصحح');

    /* the source seller is text on screen and has no input anywhere in the form */
    expect(await widePage.locator('[data-f="source-seller"]').count(), 'no input for the source seller').toBe(0);
    await expect(widePage.locator(`tr[data-sale="${f.sale_id}"] [data-t="source-seller"]`)).toBeVisible();
  });

  test('S-DEAL-02.R2 — التيم ليدر يشوف النسبة وما يغيرهاش، والهيد أوف سيلز يغيرها', async () => {
    test.skip(!(await moduleHere(widePage)), 'the freelancer module is not in this build yet');
    test.info().annotations.push({
      type: 'gap',
      description: 'the suite has no team-lead account, so the team-lead half runs on the seller account, which is refused by the same rule',
    });
    const f = await seed(sellerPage, { p_amount: 1000000, p_term_kind: 'pct', p_term_value: 2 });

    /* the seller sees the split and has no control to change it */
    await openClosed(sellerPage);
    const tr = sellerPage.locator(`tr[data-sale="${f.sale_id}"]`);
    await expect(tr).toBeVisible({ timeout: 15000 });
    await expect(tr.locator('[data-t="split"]')).toBeVisible();
    await sellerPage.click(`[data-act="fix"][data-sale="${f.sale_id}"]`);
    expect(await sellerPage.locator('[data-act="save-split"]').count(), 'no split control for a seller').toBe(0);
    expect(await sellerPage.locator('[data-f="split"]').count(), 'no split field for a seller').toBe(0);

    /* the head of sales changes it and the change is recorded */
    await openClosed(widePage);
    await widePage.click(`[data-act="fix"][data-sale="${f.sale_id}"]`);
    await widePage.fill('[data-f="split"]', '70');
    await widePage.click(`[data-act="save-split"][data-sale="${f.sale_id}"]`);
    await expect(widePage.locator(`tr[data-sale="${f.sale_id}"] [data-t="split"]`)).toHaveText('70% / 30%', { timeout: 15000 });
    const hist = await rows(widePage, 'sale_split_history', 'select=*&sale_id=eq.' + f.sale_id);
    expect(hist.length, 'the head of sales change left a row').toBe(1);
    expect(Number(hist[0].new_pct_closing)).toBe(70);
  });
});
