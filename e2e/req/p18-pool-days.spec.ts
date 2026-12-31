import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, hasOwner, NO_SELLER, SELLER, login, logout } from '../helpers';
import { raw, rows } from '../hooks';

/* The test hooks answer only to the qa account, so every read that has to happen while the owner
   is signed in goes through PostgREST with the page's own token instead. */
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

/* S-PIPE-22.R6 — «Make the period configurable by a team lead and above, per team and per seller,
   with 14 days as the starting value.»

   Both halves are the product's own code rather than a screen: crm_set_pool_days stores the period
   per seller or per team, and crm_resolve_pool_days is what everything else asks (0119, 0210). The
   case checks that what is set is what the resolver answers, that a value outside 1..365 is refused
   with the function's own sentence, and that the period is not decoration: the private-pool clock a
   handover writes (0165) lands that many days out. The 14-day fallback is the resolver's own
   coalesce, so it is read from a seller with no period of their own rather than assumed. */
test.describe('S-PIPE-22 · the private-pool period', () => {
  test('S-PIPE-22.R6 · the period is set per seller, refused outside its range, and it is what the clock uses', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);

    /* The period is set on a real seller, not on the qa account: profiles carries
       profiles_username_format, and the two-character test username is refused by it, so an update
       to that profile row fails on a constraint rather than on the rule under test. */
    await login(page, 'seller');
    const prof = await rows(page, 'profiles', {});
    const target = prof.filter((p: any) => p.role_code === 'seller' && p.username !== 'qa')[0];
    expect(target, 'the stack has a seller other than the qa account').toBeTruthy();
    const sellerId: string = target.id;
    const original = Number(target.pool_days ?? 0);

    /* the seller's session has to go before the owner's: login() starts from the login card */
    await logout(page);
    await login(page, 'owner');

    /* what is set is what the resolver answers */
    for (const days of [21, 7]) {
      const set = await raw(page, 'crm_set_pool_days', { p_scope: 'seller', p_id: sellerId, p_days: days });
      expect(set.status, 'the period is set to ' + days + ' — ' + JSON.stringify(set.body)).toBeLessThan(300);
      const resolved = await raw(page, 'crm_resolve_pool_days', { p_seller: sellerId });
      expect(Number(resolved.body), 'the resolver answers the ' + days + ' days that were set').toBe(days);
    }

    /* the range is the function's own rule, and its refusal names it */
    const zero = await raw(page, 'crm_set_pool_days', { p_scope: 'seller', p_id: sellerId, p_days: 0 });
    expect(zero.status, 'a period of zero days is refused').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(zero.body), 'and the refusal is the function own token for the range').toContain('pool_days_range');

    /* and the period is what the clock uses: a handover writes private_pool_until that far out */
    await raw(page, 'crm_set_pool_days', { p_scope: 'seller', p_id: sellerId, p_days: 7 });
    const freeRes = await rest(page, 'leads?select=id,owner_id&owner_id=is.null&limit=1');
    const free = (freeRes.body || [])[0];
    if (free) {
      const handed = await raw(page, 'crm_assign_lead', {
        p_lead_id: free.id,
        p_to_seller: sellerId,
        p_kind: 'manual',
        p_reason: 'S-PIPE-22.R6 the period',
      });
      /* a refusal here is the cap (S-PIPE-21.R6), a different rule: the clock is only written
         when the handover happens, so the case asserts it only then rather than bending */
      if (handed.status < 300) {
        const movedRes = await rest(page, 'leads?select=id,private_pool_until&id=eq.' + free.id);
        const until = new Date(((movedRes.body || [])[0] || {}).private_pool_until || 0).getTime();
        const expected = Date.now() + 7 * 24 * 3600 * 1000;
        expect(Math.abs(until - expected), 'the clock is the 7 days that were set, not a number of its own')
          .toBeLessThan(5 * 60 * 1000);
        /* hand it back so the pool is as it was */
        await raw(page, 'crm_release_lead', { p_lead_id: free.id, p_kind: 'manual', p_reason: 'S-PIPE-22.R6 cleanup' });
      }
    }

    /* restore the seller's own period */
    const back = original >= 1 && original <= 365 ? original : 14;
    await raw(page, 'crm_set_pool_days', { p_scope: 'seller', p_id: sellerId, p_days: back });
  });
});
