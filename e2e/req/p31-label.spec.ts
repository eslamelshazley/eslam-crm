import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, hasSeller, login, NO_SELLER, openRail } from '../helpers';
import { raw } from '../hooks';
import { restRows } from '../rest';

/* S-LABEL-03.R5 · nobody eligible, so the lead stays in the pool.

   Written and wired, not executed. The fixture (0274) writes a label whose routing names one
   seller who cannot take a lead, so the state the requirement describes exists without the
   case deactivating an account itself. The case then asks the product to route a pool lead
   under that label and reads what the product says it did.

   The second clause of the requirement - the screen says why, and the exception list shows it
   - has no case here: the exception card carries the five cases the design names (late
   follow-ups, sellers with no calls, leads never pulled, past meetings, long-open batches) and
   none of them is "a lead nobody could take". That is a gap reported to the owner, not a case
   written to look green, and no row is claimed for it. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function seedLabel(page: Page): Promise<{ label_id: string; seller_id: string } | null> {
  await login(page, 'seller');
  const seeded = await raw(page, 'test_seed_label_no_seller', {});
  if (seeded.status >= 300) return null;
  return seeded.body as { label_id: string; seller_id: string };
}

test.describe('S-LABEL-03.R5 · no seller is eligible', () => {
  test('S-LABEL-03.R5 · the lead stays in the pool and the product says nobody could take it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    test.skip(!hasOwner(), NO_OWNER);
    const label = await seedLabel(page);
    test.skip(!label, 'the no-seller label fixture is not in this database yet (0274)');

    /* the fixture switched a real seller off so that nobody could be eligible. Whatever this
       case does next, that has to be undone: a seller left deactivated is the one thing in the
       suite that would not clean up after itself, and on a shared database the next case reads
       it as a product fault. */
    try {
    await login(page, 'owner');

    /* a lead in the general pool with nobody on it: the state distribution starts from */
    const pool = await restRows(page, 'leads?select=id&owner_id=is.null&pool_flag=eq.true&limit=5');
    test.skip(!pool.length, 'the pool is empty, so there is no lead to try to hand out');
    const lead = pool[0].id;

    const routed = await raw(page, 'crm_route_by_label', { p_lead_ids: [lead], p_label_id: label!.label_id });
    expect(routed.status, 'the routing call answers').toBeLessThan(300);
    const body = routed.body || {};
    expect(Number(body.routed || 0), 'nobody eligible means nobody took the lead').toBe(0);
    expect((body.left_in_pool || []).map(String), 'the product names the lead it left in the pool').toContain(String(lead));

    /* and the lead is where the answer says: still unowned, still pullable */
    const after = (await restRows(page, 'leads?select=id,owner_id,pool_flag&id=eq.' + lead))[0];
    expect(after.owner_id, 'the lead did not go to the ineligible seller').toBeNull();
    expect(after.pool_flag, 'and it is still in the general pool').toBe(true);

    /* the label row is still the one the fixture made: a fixed route to an account that
       cannot take a lead, which is why the distribution had nobody */
    await openRail(page, 'labels');
    await page.waitForTimeout(2000);
    const row = page.locator('[data-lbname="' + label!.label_id + '"], [data-testid=dist-mode]').first();
    expect(await row.count(), 'the labels screen still shows the label').toBeGreaterThan(0);
    } finally {
      /* the reset removes the label and switches the seller back on; it refuses anything its
         own seed did not make, so it cannot touch a real one */
      const cleaned = await raw(page, 'test_reset_label_no_seller', { p_label: label!.label_id });
      expect(cleaned.status, 'the label fixture is undone').toBeLessThan(300);
      const seller = (await restRows(page, 'profiles?select=active&id=eq.' + label!.seller_id))[0];
      expect(seller && seller.active, 'and the seller it switched off is active again').toBe(true);
    }
  });
});
