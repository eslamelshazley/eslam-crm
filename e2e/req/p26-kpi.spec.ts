import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { raw } from '../hooks';

async function rest(page: Page, q: string): Promise<{ status: number; body: any }> {
  return page.evaluate(async ({ q, ref }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const rawTok = localStorage.getItem('sb-' + ref + '-auth-token');
    let tok: string | null = null;
    if (rawTok) {
      try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; }
    }
    const r = await fetch(cfg.url + '/rest/v1/' + q, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey) },
    });
    const text = await r.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    return { status: r.status, body: parsed };
  }, { q, ref: 'bhwslmccrrywpxkggnlf' });
}

function num(v: any): number {
  if (v && typeof v === 'object') {
    for (const k of ['count', 'n', 'value', 'calls', 'answered']) if (typeof v[k] === 'number') return v[k];
    return 0;
  }
  return Number(v) || 0;
}

/* O-KPI-02.R2 — «Leave voided attempts out of every count (M1), and count a no-answer lead as called
   but not answered (M3).»

   The M3 half is driven and asserted: the case records «مردش» on a lead it just added and reads the
   seller's KPI for today before and after - called goes up by one, answered does not.
   The M1 half is out of scope by decision (2026-12-31, requirements-atomic.json decisions): an
   attempt is a call log, not money, so it gets no void path - which is why sales (0100, 0101) and
   payouts (0112, 0113) have one and attempts do not. attempts.voided_at is a leftover column that
   nothing writes; the app still filters on it in three places (app.js:1239, 2116, 4067), which is
   harmless while it is always null. The row's sentence now covers M3 only, and that is what this
   case asserts. */
test.describe('O-KPI-02 · what the counts leave out', () => {
  test('O-KPI-02.R2 · a no-answer lead counts as called and not as answered', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;
    const today = new Date().toISOString().slice(0, 10);

    const before = await raw(page, 'crm_kpi_seller', { p_from: today, p_to: today });
    expect(before.status, 'the KPI answers').toBeLessThan(300);

    const phone = '+2013' + String(Date.now()).slice(-8);
    const added = await raw(page, 'crm_add_lead', { p_full_name: 'QA kpi R2', p_phone_e164: phone, p_project: 'QA seed', p_owner: sellerId });
    expect(added.status, 'the lead is added').toBeLessThan(300);
    const leadId = (added.body && (added.body.lead_id || added.body.id)) || null;

    const routed = await raw(page, 'crm_lead_result_routing', { p_lead_id: leadId, p_new_status: 'no_answer' });
    expect(routed.status, 'the no-answer is recorded').toBeLessThan(300);

    const after = await raw(page, 'crm_kpi_seller', { p_from: today, p_to: today });
    expect(after.status, 'the KPI answers again').toBeLessThan(300);

    const calledBefore = num((before.body || {}).called);
    const calledAfter = num((after.body || {}).called);
    const answeredBefore = num((before.body || {}).answered);
    const answeredAfter = num((after.body || {}).answered);

    expect(calledAfter - calledBefore, 'a no-answer counts as called').toBe(1);
    expect(answeredAfter - answeredBefore, 'and not as answered').toBe(0);
  });
});
