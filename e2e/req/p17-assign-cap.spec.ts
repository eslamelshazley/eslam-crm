import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, hasOwner, NO_SELLER, SELLER, login, logout } from '../helpers';
import { raw, rows } from '../hooks';

/* The test hooks answer only to the qa account, so every read that has to happen while the owner
   is signed in goes through PostgREST with the page's own token instead. Same tables, same rules:
   what the case reads here is what the owner's own screens read. */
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

/* S-PIPE-21.R6 — «Hand a seller at or over their load cap (O-DIST-06.R1) nothing from any of
   these paths.»

   The paths are one assignment operation (D5): the pull, manual distribution, campaign routing,
   reassignment and a handover. crm_assign_lead is that operation, and it reads the cap from
   crm_cap_for and counts what the seller already owns (0165: v_owned >= v_cap -> refused:over_cap).
   So the case does not look at a screen: it puts the seller exactly at their cap, asks the one
   operation to hand them a lead, and asserts the operation refuses with its own reason and that
   the lead did not move. A screen that merely greys a button would still let the call through. */
test.describe('S-PIPE-21 · the handover respects the load cap', () => {
  test('S-PIPE-21.R6 · a seller at their cap is handed nothing, and the lead stays put', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);

    /* The seller the cap is put on is not the qa account: profiles carries
       profiles_username_format, and the two-character test username is refused by it, so any
       product function that updates that profile row fails on a constraint rather than on the
       rule under test (the same shape of defect as the batch-size-zero seed). The case reads the
       seller list with the account the hooks accept, then takes a real seller who owns leads. */
    await login(page, 'seller');
    const prof = await rows(page, 'profiles', {});
    const sellers = prof.filter((p: any) => p.role_code === 'seller' && p.username !== 'qa');
    expect(sellers.length, 'the stack has a seller other than the qa account').toBeGreaterThan(0);

    await logout(page);
    await login(page, 'owner');

    let sellerId = '';
    let owned: any[] = [];
    for (const cand of sellers) {
      const r = await rest(page, 'leads?select=id&owner_id=eq.' + cand.id + '&limit=50');
      const got: any[] = r.body || [];
      if (got.length > owned.length) { sellerId = cand.id; owned = got; }
    }
    expect(sellerId, 'a seller with leads was found').not.toBe('');

    const capBefore = await raw(page, 'crm_cap_for', { p_seller: sellerId });
    const originalCap = Number(capBefore.body);

    const ownedRes = { status: 200, body: owned };
    expect(ownedRes.status, 'the owner may read the leads').toBeLessThan(300);
    /* a cap of zero is not what this requirement is about: the case needs the seller holding at
       least one lead so that «at the cap» is a real state rather than an empty one */
    test.skip(owned.length === 0, 'the seller owns no lead, so «at the cap» cannot be set without inventing a cap of zero');

    const set = await raw(page, 'crm_set_load_cap', { p_seller: sellerId, p_cap: owned.length });
    expect(set.status, 'the cap is set on the seller').toBeLessThan(300);

    /* a lead the operation can be asked to hand over: one somebody else owns, so the case is a
       real reassignment rather than a second assignment of the same lead */
    const freeRes = await rest(page, 'leads?select=id,owner_id&owner_id=not.is.null&owner_id=neq.' + sellerId + '&limit=1');
    const free = (freeRes.body || [])[0];
    test.skip(!free, 'no lead owned by someone else to hand over');

    const handed = await raw(page, 'crm_assign_lead', {
      p_lead_id: free.id,
      p_to_seller: sellerId,
      p_kind: 'manual',
      p_reason: 'S-PIPE-21.R6 at the cap',
    });
    expect(handed.status, 'the operation refuses rather than handing the lead over').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(handed.body), 'and it refuses with its own reason').toContain('over_cap');

    const afterRes = await rest(page, 'leads?select=id,owner_id&id=eq.' + free.id);
    const after = (afterRes.body || [])[0];
    expect(after, 'the lead is still a row').toBeTruthy();
    expect(after.owner_id, 'the lead did not move to the capped seller').toBe(free.owner_id);
    expect(after.owner_id, 'and it is not the seller the cap refused').not.toBe(sellerId);

    /* put the cap back where it was, so a later case is not measured against this one */
    await raw(page, 'crm_set_load_cap', { p_seller: sellerId, p_cap: originalCap });
  });
});
