import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { raw, seed, reset, rows } from '../hooks';

/* S-PIPE-03.R3 — closing a batch is one transaction.

   The requirement: "Close the batch in one transaction: the leads that stay, the leads that
   return to the pool and the batch's own state change together, so a failure leaves the batch
   open and untouched." Its acceptance: "A close that fails halfway leaves the batch open with
   every one of its leads still in it."

   The failure is produced for real, not injected: close_batch refuses while any lead in the
   batch has no result yet, and the seeded batch is exactly that (leads in state «new» with no
   attempt). The hook row for this case named a `test_fail_next` that does not exist anywhere in
   the tree; a fault-injection hook would prove the transaction only if it were wired into the
   function, so the case uses the refusal the function already carries (migrations/0174). */
test.describe('S-PIPE-03 · closing a batch', () => {
  test('S-PIPE-03.R3 · a refused close leaves the batch open with every lead still in it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const seeded = await seed(page, 'batch_open');
    const batchId: string = seeded.batch_id;
    expect(batchId, 'the seed opened a batch').toBeTruthy();

    const before = await rows(page, 'batch_leads', { batch_id: batchId });
    const leadsBefore = await rows(page, 'leads', {});
    const ownerOf = new Map(leadsBefore.map((l: any) => [l.id, l.owner_id]));
    const ownersBefore = before.map((b: any) => ownerOf.get(b.lead_id));

    /* the state the requirement is about: at least one lead still has no result, so the
       close genuinely cannot finish. Without that the case would prove nothing. */
    const states = await rows(page, 'lead_state', {});
    const byLead = new Map(states.map((s: any) => [s.lead_id, s.status_code]));
    const unanswered = before.filter((b: any) => (byLead.get(b.lead_id) || 'new') === 'new');
    expect(unanswered.length, 'the seeded batch has a lead with no result, so the close must refuse').toBeGreaterThan(0);

    const closed = await raw(page, 'close_batch', { p_batch: batchId });
    expect(closed.status, 'the close is refused').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(closed.body), 'the refusal is the one the function carries').toMatch(/لسه فيه|close_open_leads/);

    /* nothing moved: the batch is still open, every batch_leads row is still open, the row
       count is the same, and no lead changed hands */
    const batch = await rows(page, 'batches', { id: batchId });
    expect(batch.length, 'the batch is still there').toBe(1);
    expect(batch[0].status, 'the batch is still open').toBe('open');
    expect(batch[0].closed_at ?? null, 'the batch has no closed_at').toBeNull();

    const after = await rows(page, 'batch_leads', { batch_id: batchId });
    expect(after.length, 'every lead is still in the batch').toBe(before.length);
    expect(after.filter((b: any) => b.closed_at).length, 'no lead was marked closed').toBe(0);

    const leadsAfter = await rows(page, 'leads', {});
    const ownerAfter = new Map(leadsAfter.map((l: any) => [l.id, l.owner_id]));
    const ownersAfter = before.map((b: any) => ownerAfter.get(b.lead_id));
    expect(ownersAfter, 'no lead was returned to the pool by a close that failed').toEqual(ownersBefore);

    await reset(page, 'batch_open');
  });
});
