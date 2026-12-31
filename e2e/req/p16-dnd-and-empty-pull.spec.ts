import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { seed, reset, rows, raw } from '../hooks';

/* Two flows whose read back is one row after one product call.

   Neither of these has been run: they were written after the run budget was withdrawn, so they
   are runnable, not verified. The map counts them as runnable and says nothing about passing. */

test.describe('O-DND · a block a seller may not lift', () => {
  /* O-DND-01.R2 — "control absent; test_force('suppression','delete','seller',<id>) refused; the
     block stands". The block is real because the product puts it there: crm_lead_result_routing
     writes the suppression row when the result's behaviour is 'block' (0122:104-115), and
     «مش مهتم» is one of the three the design marks block (0121:68). */
  test('O-DND-01.R2-a · a seller cannot delete the suppression row their own block created', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const seeded = await seed(page, 'lead_private_pool');
    const leadId: string = seeded.lead_id;
    const lead = (await rows(page, 'leads', { id: leadId }))[0];
    const phone = lead.phone_e164;

    const routed = await raw(page, 'crm_lead_result_routing', { p_lead_id: leadId, p_new_status: 'not_interested' });
    expect(routed.status, 'the block result is accepted').toBeLessThan(300);

    const block = await rows(page, 'suppression', { phone_e164: phone });
    expect(block.length, 'the number is blocked').toBe(1);

    /* the matrix cell the requirement names: a seller deleting a suppression row */
    const forced = await raw(page, 'test_force', { p_data: 'suppression', p_op: 'delete', p_role: 'seller', p_id: block[0].id });
    expect(JSON.stringify(forced.body), 'the cell is refused for a seller').toMatch(/refus|not_allowed|مش مسموح|false/i);

    const still = await rows(page, 'suppression', { phone_e164: phone });
    expect(still.length, 'the block stands').toBe(1);

    await reset(page, 'lead_private_pool');
  });
});

test.describe('S-PIPE-01 · a pull with nothing to pull', () => {
  /* S-PIPE-01.R2 — "batches count unchanged; list unchanged; #toast text". The pull refuses when
     the pool has nothing it may offer (0125:87 raises with the pool-empty sentence), and the
     requirement is that the refusal changes nothing rather than half-opening a batch. */
  test('S-PIPE-01.R2-a · a pull that finds nothing opens no batch and says so', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    /* no open batch, and nothing in the pool this account may take */
    await reset(page, 'batch_open');
    const before = await rows(page, 'batches', {});

    const pulled = await raw(page, 'pull_batch', {});
    expect(pulled.status, 'the pull refuses rather than opening an empty batch').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(pulled.body), 'the refusal is the pool-empty one').toMatch(/pool_empty|البول فاضي/);

    const after = await rows(page, 'batches', {});
    expect(after.length, 'no batch was opened by the refusal').toBe(before.length);

    await expect(page.locator('#toast'), 'the seller is told, not left with silence').toContainText(/فاضي|مفيش/);
  });
});
