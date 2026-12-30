import { test, expect, type Page } from '../fixtures';
import { hasSeed, hasOwner, login, loginAsSeed, logout } from '../helpers';
import { seed, reset, raw } from '../hooks';

/* A pull at or over the load cap is refused, and the refusal names the cap (S-PIPE-01.R7).

   A refusal moves nothing: the case sets the QA seller's cap to one through crm_set_load_cap
   as the owner, attempts one pull as that seller, and puts the cap back. The restore runs in
   a finally even when an assertion throws, and the case fails loudly if the restore did not
   take — a case that leaves a setting changed is worse than no case at all. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** The seller's cap, read with whoever is signed in. Not the test hooks: those refuse any
 *  account but qa, and the owner is the one who sets the cap. */
async function capOf(page: Page, sellerId: string): Promise<number | null> {
  return page.evaluate(async (id) => {
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = rawTok ? JSON.parse(rawTok).access_token : '';
    const cfg = (window as any).CRM_CONFIG || {};
    const r = await fetch(cfg.url + '/rest/v1/profiles?select=id,load_cap&id=eq.' + id, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok },
    });
    const rows = await r.json();
    return Array.isArray(rows) && rows[0] ? rows[0].load_cap : null;
  }, sellerId);
}

test.describe('S-PIPE-01 · The load cap on a pull', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try {
      await logout(page);
      await loginAsSeed(page);
      await reset(page, 'lead_private_pool');
    } catch { /* the case may have failed before signing in */ }
  });

  test('S-PIPE-01.R7-a · a seller at their cap gets no batch, and the refusal names the cap', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);

    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string; seller_id: string };
    const sellerId = s.seller_id;
    const original = await capOf(page, sellerId);

    try {
      await logout(page);
      await login(page, 'owner');
      await afterBoot(page);
      const set = await raw(page, 'crm_set_load_cap', { p_seller: sellerId, p_cap: 1 });
      expect(set.status, 'the owner can set the cap on that one seller').toBeLessThan(300);
      expect(await capOf(page, sellerId), 'the cap is one before the pull is attempted').toBe(1);

      await logout(page);
      await loginAsSeed(page);
      await afterBoot(page);

      /* the seller owns one lead, so one is at their cap */
      const pull = await raw(page, 'pull_batch', {});
      const said = JSON.stringify(pull.body || {});
      expect(pull.status, 'a pull at the cap is refused, and nothing is drawn').toBeGreaterThanOrEqual(400);
      expect(said, 'the refusal names the cap rather than saying the pool is empty').toMatch(/سقف|cap|حد/);
    } finally {
      /* put the cap back with the owner, whatever happened above */
      let restored = false;
      try {
        await logout(page);
        await login(page, 'owner');
        await afterBoot(page);
        const back = await raw(page, 'crm_set_load_cap', { p_seller: sellerId, p_cap: original });
        restored = back.status < 300 && (await capOf(page, sellerId)) === original;
      } catch {
        restored = false;
      }
      expect(restored, 'the cap was put back exactly as it was found (was ' + String(original) + ')').toBe(true);
    }
  });
});
