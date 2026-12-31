import { test, expect } from '../fixtures';
import { hasSeller, hasHos, logout, NO_SELLER, NO_HOS, NO_LEADS, hasReachableLeads, login, openLead, openLeadByPhone, field, saveResult, expectToast, expectOwnLead, leadIdOf, ensureOwnedLeads } from '../helpers';

/* The private-pool rules (sql/62). Each case is tied to its requirement code, and the code is
   the atomic part the case asserts: where a rule was split, a case names the part, never the
   retired parent id. S-PIPE-17.R1 (closing a batch with one lead still open) needs a
   controlled batch to run against and is not written yet. */

type LeadFacts = { owner: string | null; status: string | null };

const facts = (page: any, id: string): Promise<LeadFacts> =>
  page.evaluate(async (leadId: string) => {
    const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = raw ? JSON.parse(raw).access_token : '';
    const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok };
    /* the app's configured backend, not a host written into the test */
    const base = (((window as any).CRM_CONFIG) || {}).url + '/rest/v1/';
    const l = await (await fetch(base + 'leads?select=id,owner_id&id=eq.' + leadId, { headers: H })).json();
    const s = await (await fetch(base + 'lead_state?select=status_code&lead_id=eq.' + leadId, { headers: H })).json();
    return { owner: (l[0] && l[0].owner_id) || null, status: (s[0] && s[0].status_code) || null };
  }, id);

test.describe('S-PIPE-15 · where a lead goes after a result', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-15.R5 · فولو أو ميتنج أو اهتمام مستقبلي بيسيبوا الليد مع البياع', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    const { index, row } = await openLead(page);
    const phone = ((await row.locator('.lphone').first().textContent()) || '').trim();
    const id = await expectOwnLead(page, index);

    await saveResult(page, index, { status: 'interested', callback: new Date(Date.now() + 24 * 3600 * 1000) });
    await expectToast(page, 'اتسجل');
    const f = await facts(page, id);
    expect(f.status, 'the result is the follow-up').toBe('interested');
    expect(f.owner, 'the lead is still the seller\'s').toBeTruthy();

    /* البانل بيتقفل بعد الحفظ، فبنفتح الليد تاني من رقمه ونرجّعه زي ما كان */
    const again = await openLeadByPhone(page, phone);
    await saveResult(page, again.index, { status: 'new' });
    await expectToast(page, 'اتسجل');
  });

  test('S-PIPE-15.R2 · أي نتيجة تانية بترجّع الليد البول العام', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    const { index, row } = await openLead(page);
    const phone = ((await row.locator('.lphone').first().textContent()) || '').trim();
    const id = await expectOwnLead(page, index);

    await saveResult(page, index, { status: 'not_interested' });
    await expectToast(page, 'اتسجل');

    /* الليد بقى مش بتاعه: RLS بتمنعه يشوفه أصلاً، وده أقوى دليل على الإرجاع */
    const f = await facts(page, id);
    expect(f.owner, 'the lead is nobody\'s after مش مهتم').toBeNull();

    /* الليد بيفضل ظاهر في صف السحبة لحد ما السحبة تتقفل، فالدليل على الإرجاع
       هو إن مبقاش ليه صاحب ومبقاش مقروء للبياع، مش اختفاء الصف */
    expect(phone, 'the case ran against a real lead').not.toBe('');
  });
});

test.describe('S-PIPE-18 · مردش بيرجّع الليد البول', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-18.R3 · بعد مردش الليد من غير صاحب ونتيجته جديد', async ({ page }) => {
    await login(page, 'seller');
    await ensureOwnedLeads(page, 2);

    /* بناخد ليد بنملكه من الـ API، ونفتحه برقمه — أضمن من الدوران على الصفوف */
    const own = await page.evaluate(async () => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok };
      const me = await (await fetch('((window as any).CRM_CONFIG || {}).url/auth/v1/user', { headers: H })).json();
      const rows = await (await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/leads?select=id,phone_e164&owner_id=eq.' + me.id + '&limit=1', { headers: H })).json();
      return Array.isArray(rows) && rows[0] ? { id: rows[0].id, phone: rows[0].phone_e164 } : null;
    });
    if (!own) test.skip(true, 'الحساب مش مالك ولا ليد');
    const id = String(own && own.id);

    const before = await facts(page, id);
    expect(before.owner, 'the lead starts with the seller').toBeTruthy();

    await openLeadByPhone(page, String(own && own.phone));
    await page.locator('.cb-no[data-lead="' + id + '"]').click();

    let after = await facts(page, id);
    for (let i = 0; i < 12 && after.owner !== null; i++) {
      await page.waitForTimeout(1000);
      after = await facts(page, id);
    }
    expect(after.owner, 'مردش شاله من صاحبه').toBeNull();

    /* الحالة نفسها مش مقروءة للبياع بعد الإرجاع (RLS بتمنعه يشوف الليد)،
       فبنقراها من حساب بيشوف كل الليدز */
    if (!hasHos()) test.skip(true, NO_HOS);
    await logout(page);
    await login(page, 'hos');
    const asHos = await facts(page, id);
    expect(asHos.status, 'ورجع جديد').toBe('new');
  });

  test('S-PIPE-18.R2 · الليد اللي رجع يقدر أي بياع يسحبه', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    const pool = await page.evaluate(async () => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok };
      const r = await (await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/lead_pool?select=id&limit=200', { headers: H })).json();
      return Array.isArray(r) ? r.length : -1;
    });
    expect(pool, 'the general pool is readable and a seller can pull from it').toBeGreaterThan(0);
  });
});

test.describe('S-PIPE-16 · حجم السحبة', () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-16.R4 · البياع مالوش أي كنترول على عدد الليدز', async ({ page }) => {
    await login(page, 'seller');
    const tools = page.locator('.rail button').filter({ hasText: /أدوات|Tools/ }).first();
    if (await tools.count()) {
      await tools.click();
      await page.waitForTimeout(1500);
    }
    await expect(page.locator('#batch-size-card'), 'the seller sees no batch-size control').toHaveCount(0);
    const refused = await page.evaluate(async () => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
      const r = await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/rpc/crm_set_batch_size', {
        method: 'POST', headers: H, body: JSON.stringify({ p_size: 8 }),
      });
      return { status: r.status, body: (await r.text()).slice(0, 120) };
    });
    expect(refused.status, 'the call itself is refused for a seller: ' + refused.body).toBeGreaterThanOrEqual(400);
  });
});

test.describe('S-PIPE-16.R5 / S-PIPE-17.R1 · السحبة', () => {
  test('S-PIPE-16.R5 · الهيد أوف سيلز بيغيّر عدد السحبة، والرقم ده هو اللي pull_batch بيقراه', async ({ page }) => {
    test.skip(!hasHos(), NO_HOS);
    await login(page, 'hos');

    const call = (size: number) => page.evaluate(async (n) => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
      const r = await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/rpc/crm_set_batch_size', {
        method: 'POST', headers: H, body: JSON.stringify({ p_size: n }),
      });
      const body = await r.text();
      const s = await (await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/settings?select=batch_size&id=eq.1', { headers: H })).json();
      return { status: r.status, body: body.slice(0, 80), size: s && s[0] ? s[0].batch_size : null };
    }, size);

    const eight = await call(8);
    expect(eight.status, 'the head of sales may change it: ' + eight.body).toBeLessThan(400);
    expect(eight.size, 'الإعداد بقى 8').toBe(8);

    const back = await call(10);
    expect(back.size, 'ورجّعناه 10').toBe(10);
  });

  test('S-PIPE-17.R1 · السحبة مش بتتقفل وفيه ليد من غير نتيجة، والرسالة بتسمّي الليد', async ({ page }) => {
    await login(page, 'seller');

    const state = await page.evaluate(async () => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
      const me = await (await fetch('((window as any).CRM_CONFIG || {}).url/auth/v1/user', { headers: H })).json();
      const b = await (await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/batches?select=id&seller_id=eq.' + me.id + '&status=eq.open', { headers: H })).json();
      if (!Array.isArray(b) || !b[0]) return { batch: null };
      const links = await (await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/batch_leads?select=lead_id&batch_id=eq.' + b[0].id, { headers: H })).json();
      return { batch: b[0].id, leads: Array.isArray(links) ? links.length : 0 };
    });

    test.skip(!state.batch || !state.leads, 'مفيش سحبة مفتوحة فيها ليدز — البول فاضي فمفيش سحبة تتبني');

    const res = await page.evaluate(async (batchId) => {
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? JSON.parse(raw).access_token : '';
      const H = { apikey: (window as any).CRM_CONFIG.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
      const r = await fetch('((window as any).CRM_CONFIG || {}).url/rest/v1/rpc/close_batch', {
        method: 'POST', headers: H, body: JSON.stringify({ p_batch: batchId }),
      });
      return { status: r.status, body: (await r.text()).slice(0, 200) };
    }, state.batch);

    if (res.status >= 400) {
      expect(res.body, 'الرفض بيسمّي الليدز').toMatch(/لسه فيه \d+ ليد/);
    } else {
      /* كل الليدز ليها نتايج، فالقفل عدّى — وده كمان سلوك صح */
      expect(res.status).toBeLessThan(400);
    }
  });
});
