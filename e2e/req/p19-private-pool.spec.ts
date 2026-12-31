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

/* S-PIPE-22.R9 — «Put a lead a seller adds himself straight into his own private pool the moment
   he sets a result on it, meeting, follow-up or future interest, with the period.»

   The path is the product's own: crm_add_lead writes the lead owned by the seller, then
   crm_save_result records «فولو» with a next-call time, and crm_assign_lead's own bookkeeping
   (0165) is what writes private_pool_until from crm_resolve_pool_days. So the assertion is not
   that a screen shows a tag: it is that the row the seller just added carries the private-pool
   clock, that the clock is the configured period, and that the lead never left the seller. */
test.describe('S-PIPE-22 · the private pool a seller fills himself', () => {
  test('S-PIPE-22.R9 · a lead he adds and sets a follow-up on is in his private pool with the period on it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const me = await rest(page, 'profiles?select=id,username&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;
    expect(sellerId, 'the seller has a profile row').toBeTruthy();

    const days = await raw(page, 'crm_resolve_pool_days', { p_seller: sellerId });
    const period = Number(days.body);

    const phone = '+2010' + String(Date.now()).slice(-8);
    const added = await raw(page, 'crm_add_lead', {
      p_full_name: 'QA private pool R9',
      p_phone_e164: phone,
      p_project: 'QA seed',
      p_owner: sellerId,
    });
    expect(added.status, 'the lead is added').toBeLessThan(300);
    const leadId = (added.body && (added.body.lead_id || added.body.id)) || null;
    expect(leadId, 'the add answers with the lead it wrote').toBeTruthy();

    /* the seller's own result, «فولو» (interested) with a next-call time: the moment the requirement names */
    const saved = await raw(page, 'crm_save_result', {
      p_lead_id: leadId,
      p_status: 'interested',
      p_callback_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    });
    expect(saved.status, 'the result is saved — ' + JSON.stringify(saved.body)).toBeLessThan(300);

    const row = ((await rest(page, 'leads?select=id,owner_id,private_pool_until,pool_flag&id=eq.' + leadId)).body || [])[0];
    expect(row, 'the lead is still a row').toBeTruthy();
    expect(row.owner_id, 'it stayed with the seller who added it').toBe(sellerId);
    expect(row.private_pool_until, 'it carries a private-pool clock').toBeTruthy();
    const until = new Date(row.private_pool_until).getTime();
    const expected = Date.now() + period * 24 * 3600 * 1000;
    expect(Math.abs(until - expected), 'and the clock is the configured period, not a number of its own')
      .toBeLessThan(5 * 60 * 1000);

    /* leave the stack as it was */
    await raw(page, 'crm_release_lead', { p_lead_id: leadId, p_kind: 'manual', p_reason: 'S-PIPE-22.R9 cleanup' });
  });
});
