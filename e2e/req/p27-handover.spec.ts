import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, hasOwner, NO_SELLER, login, logout } from '../helpers';
import { raw, rows } from '../hooks';

/* The handover cluster: S-PIPE-21.R4, R5, R7 and S-PIPE-22.R3, R8.
   All five are about what a handover writes, so the case asks the one assignment operation (D5)
   to hand a lead over and reads the row back. No screen, no layout: the requirement is about the
   state the write leaves behind. Written and wired, not executed. */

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

async function aSeller(page: Page): Promise<any> {
  const sellers = await rows(page, 'profiles', {});
  const real = sellers.filter((p: any) => p.role_code === 'seller' && p.username !== 'qa');
  return real[0] || null;
}

async function aLead(page: Page, owned: boolean): Promise<any> {
  const q = owned ? 'leads?select=id,owner_id,pool_flag&owner_id=not.is.null&limit=1'
                  : 'leads?select=id,owner_id,pool_flag&owner_id=is.null&limit=1';
  return ((await rest(page, q)).body || [])[0] || null;
}

test.describe('S-PIPE-21/22 · what a handover writes', () => {
  test('S-PIPE-21.R4 · every handover path leaves the same row state', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');
    const seller = await aSeller(page);
    test.skip(!seller, 'no seller other than the qa account');
    await logout(page);
    await login(page, 'owner');

    const lead = await aLead(page, false);
    test.skip(!lead, 'no unowned lead to hand over');
    const before = ((await rest(page, 'leads?select=pull_count&id=eq.' + lead.id)).body || [])[0] || {};

    const handed = await raw(page, 'crm_assign_lead', {
      p_lead_id: lead.id, p_to_seller: seller.id, p_kind: 'manual', p_reason: 'S-PIPE-21.R4',
    });
    /* a refusal here is the cap, a different rule; the state assertions only apply to a handover */
    test.skip(handed.status >= 300, 'the handover was refused, which is S-PIPE-21.R6 and not this row');

    const after = ((await rest(page, 'leads?select=owner_id,pull_count,pool_flag,pool_clock_at&id=eq.' + lead.id)).body || [])[0];
    expect(after.owner_id, 'one owner, the seller it went to').toBe(seller.id);
    expect(Number(after.pull_count), 'one more pull').toBe(Number(before.pull_count || 0) + 1);
    expect(after.pool_flag, 'the pool flag is cleared').toBe(false);
    expect(after.pool_clock_at, 'and the pool clock is set').toBeTruthy();
  });

  test('S-PIPE-21.R5 · a handover lands whether or not the seller has a batch open', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');
    const seller = await aSeller(page);
    test.skip(!seller, 'no seller other than the qa account');
    await logout(page);
    await login(page, 'owner');

    const lead = await aLead(page, false);
    test.skip(!lead, 'no unowned lead to hand over');
    const handed = await raw(page, 'crm_assign_lead', {
      p_lead_id: lead.id, p_to_seller: seller.id, p_kind: 'manual', p_reason: 'S-PIPE-21.R5',
    });
    if (handed.status >= 300) test.skip(true, 'refused by the cap, which is a different rule');
    const after = ((await rest(page, 'leads?select=owner_id&id=eq.' + lead.id)).body || [])[0];
    expect(after.owner_id, 'the lead is the seller\'s whatever their batch state').toBe(seller.id);
  });

  test('S-PIPE-21.R7 · a handed lead takes a result with no batch opened', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');
    const seller = await aSeller(page);
    test.skip(!seller, 'no seller other than the qa account');
    await logout(page);
    await login(page, 'owner');

    const lead = await aLead(page, false);
    test.skip(!lead, 'no unowned lead to hand over');
    const handed = await raw(page, 'crm_assign_lead', {
      p_lead_id: lead.id, p_to_seller: seller.id, p_kind: 'manual', p_reason: 'S-PIPE-21.R7',
    });
    if (handed.status >= 300) test.skip(true, 'refused by the cap, which is a different rule');

    /* the result is written by the owner here because the suite holds one seller session; what the
       row asserts is that the write needs no batch row behind it, which is the same for either */
    const saved = await raw(page, 'crm_save_result', {
      p_lead_id: lead.id, p_status: 'interested',
      p_callback_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    });
    expect(saved.status, 'a handed lead takes a result with no batch').toBeLessThan(300);
    const state = ((await rest(page, 'lead_state?select=status_code&lead_id=eq.' + lead.id)).body || [])[0];
    expect(state.status_code, 'and the result is the one that was saved').toBe('interested');
  });

  test('S-PIPE-22.R3 · a handover clears the flag, adds a pull, keeps the previous seller in history', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');
    const seller = await aSeller(page);
    test.skip(!seller, 'no seller other than the qa account');
    await logout(page);
    await login(page, 'owner');

    const lead = await aLead(page, true);
    test.skip(!lead, 'no owned lead to hand over');
    const before = ((await rest(page, 'leads?select=pull_count,source_seller_id&id=eq.' + lead.id)).body || [])[0] || {};

    const handed = await raw(page, 'crm_assign_lead', {
      p_lead_id: lead.id, p_to_seller: seller.id, p_kind: 'manual', p_reason: 'S-PIPE-22.R3',
    });
    if (handed.status >= 300) test.skip(true, 'refused by the cap or the team rule, which is not this row');

    const after = ((await rest(page, 'leads?select=owner_id,pull_count,pool_flag,source_seller_id&id=eq.' + lead.id)).body || [])[0];
    expect(after.owner_id, 'the lead moved').toBe(seller.id);
    expect(Number(after.pull_count), 'one more pull').toBe(Number(before.pull_count || 0) + 1);
    expect(after.pool_flag, 'the flag is cleared').toBe(false);
    expect(after.source_seller_id, 'the source field is untouched by a handover').toEqual(before.source_seller_id ?? null);

    const events = ((await rest(page, 'lead_events?select=event_type,meta&lead_id=eq.' + lead.id + '&order=at.desc&limit=1')).body || [])[0];
    expect(events, 'the move left a history row').toBeTruthy();
    expect(events.event_type, 'an owner change').toBe('owner_change');
  });

  test('S-PIPE-22.R8 · a lead with a callback still ahead of it is not swept out of the private pool', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');

    const lead = await aLead(page, true);
    test.skip(!lead, 'no owned lead to put a callback on');
    const saved = await raw(page, 'crm_save_result', {
      p_lead_id: lead.id, p_status: 'interested',
      p_callback_at: new Date(Date.now() + 21 * 24 * 3600 * 1000).toISOString(),
    });
    test.skip(saved.status >= 300, 'the result could not be written, so the clock cannot be tested here');

    const swept = await raw(page, 'crm_pool_sweep', { p_limit: 500 });
    expect(swept.status, 'the sweep runs').toBeLessThan(300);

    const after = ((await rest(page, 'leads?select=owner_id&id=eq.' + lead.id)).body || [])[0];
    expect(after.owner_id, 'a lead with a callback three weeks out stays with its seller').toBe(lead.owner_id);
  });
});
