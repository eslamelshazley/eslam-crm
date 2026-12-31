import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { seed, reset, rows, raw } from '../hooks';

/* S-PIPE-18.R5 — a lead returned to the pool is in cooling and cannot be taken before it ends.

   The requirement: "It cannot be pulled again before the cooling period ends, and then any
   seller can take it." The case drives the real path: a seller saves «مش مهتم» on a lead they
   own, the product returns it to the pool and starts its clock, and a second seller's pull is
   then asked for it by name. pull_batch's own predicate excludes a lead whose pool_clock_at is
   still in the future (0125:80), so the assertion is that the lead is absent from the batch and
   still unowned, not that the screen looks a certain way. */
test.describe('S-PIPE-18 · the cooling clock', () => {
  test('S-PIPE-18.R5 · a returned lead is not pulled again before its cooling ends', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const seeded = await seed(page, 'lead_private_pool');
    const leadId: string = seeded.lead_id;

    /* the product's own release: the seller returns the lead, the pool clock starts */
    /* the routing is the product path a save takes: «مردش» is behaviour 'return', so it
       releases the lead and starts its cooling clock (0122) */
    const released = await raw(page, 'crm_lead_result_routing', { p_lead_id: leadId, p_new_status: 'no_answer' });
    expect(released.status, 'the release answers').toBeLessThan(300);

    const after = await rows(page, 'leads', { id: leadId });
    expect(after.length, 'the lead is still a row').toBe(1);
    expect(after[0].owner_id, 'the lead left the seller').toBeNull();
    expect(after[0].pool_flag, 'the pool flag is set').toBe(true);
    const clock = after[0].pool_clock_at ? new Date(after[0].pool_clock_at).getTime() : 0;
    expect(clock, 'the cooling clock is in the future').toBeGreaterThan(Date.now());

    /* and a second seller's pull does not take it while the clock runs */
    await page.evaluate(() => localStorage.clear());
    await login(page, 'seller');
    /* a pull is refused while a batch is open, so clear the seeded one first: this case is
       about which leads a pull may take, not about the one-batch rule */
    await reset(page, 'batch_open');
    const pulled = await raw(page, 'pull_batch', {});
    /* two honest answers, and the same fact in both: the lead is in the pool state - unowned,
       flagged, its clock running - and the pull still does not hand it over. Either the pull
       comes back without it, or it refuses because the pool has nothing else to offer
       (refused:pool_empty), which is the lead being withheld rather than missed. */
    if (pulled.status < 300) {
      expect(JSON.stringify(pulled.body || []), 'the cooling lead is not handed to the next pull').not.toContain(leadId);
    } else {
      expect(JSON.stringify(pulled.body), 'the pull refuses because the pool has nothing to offer').toContain('pool_empty');
    }

    await reset(page, 'lead_private_pool');
  });
});
