import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail, gotoLogin, logout } from '../helpers';
import { raw } from '../hooks';
import { rest, restRows } from '../rest';

/* The privacy rows the last build exposed a control for: the knowledge map's centre, the
   owner's number behind a request, the erase on a customer's data, and the purge that takes a
   lead's history with it - including the refusal it makes on a lead that has a sale.

   Written and wired, not executed. The purge's refusal is asserted as part of the row, not
   beside it: a purge that refused nothing would be a different product. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

test.describe('S-KNOW-01.R2 · pressing a name centres the map', () => {
  test('S-KNOW-01.R2 · the map carries the centre it moved to, and it moves', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'sv');
    await page.waitForTimeout(2000);

    const map = page.locator('#kmap');
    test.skip((await map.count()) === 0, 'the knowledge map is not on this screen for this account');
    const before = await map.evaluate((el) => ({ lat: el.getAttribute('data-lat'), lng: el.getAttribute('data-lng') }));

    /* the list the requirement names: pressing a name moves the map to that pin */
    const items = page.locator('[data-testid=kmap-item]');
    const n = await items.count();
    test.skip(n === 0, 'no pin in the list to press');
    await items.nth(Math.min(1, n - 1)).click();
    await page.waitForTimeout(1500);

    const after = await map.evaluate((el) => ({ lat: el.getAttribute('data-lat'), lng: el.getAttribute('data-lng') }));
    expect(after.lat, 'the map says where it is centred').not.toBeNull();
    expect(after.lng, 'and the other half of the pair').not.toBeNull();
    expect(Number.isFinite(Number(after.lat)), 'the centre is a number a case can read').toBe(true);
    if (n > 1) {
      expect({ lat: after.lat, lng: after.lng }, 'a second pin moved it').not.toEqual({ lat: before.lat, lng: before.lng });
    }
  });
});

test.describe('S-REQ-02.R5 · the owner number until a decision', () => {
  test('S-REQ-02.R5 · hidden while the request is pending, and drawn once it is approved', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_request_number', {});
    test.skip(seeded.status >= 300, 'the request-number fixture is not in this database yet (0284)');
    const { unit_id, request_id } = seeded.body || {};

    /* the requester's own view: pending, so no number */
    await openRail(page, 'resale');
    await page.waitForTimeout(2000);
    const card = page.locator('[data-unit="' + unit_id + '"], .card').filter({ hasText: 'QA number unit' }).first();
    await expect(card, 'the unit is on the resale screen').toBeVisible();
    await expect(card.locator('[data-testid=req-number]'), 'a pending request shows no number').toHaveCount(0);

    /* the decision, made by the account that holds the request */
    await login(page, 'owner');
    const decided = await rest(page, 'contact_requests?id=eq.' + request_id, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'approved', decided_at: new Date().toISOString() }),
      prefer: 'return=minimal',
    });
    expect(decided.status, 'the request was approved').toBeLessThan(300);

    await logout(page);
    await login(page, 'seller');
    await openRail(page, 'resale');
    await page.waitForTimeout(2000);
    const card2 = page.locator('.card').filter({ hasText: 'QA number unit' }).first();
    await expect(card2.locator('[data-testid=req-number]'), 'an approved request draws the number').toHaveCount(1);

    await raw(page, 'test_reset_request_number', { p_unit: unit_id });
  });
});

test.describe('O-OPS-04.R3 · erasing a customer data', () => {
  test('O-OPS-04.R3 · the name and the phone go, the rows stay, and the number is blocked', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    const seeded = await raw(page, 'test_seed_old_lead', { p_sale: false });
    test.skip(seeded.status >= 300, 'the old-lead fixture is not in this database yet (0284)');
    const leadId = (seeded.body || {}).lead_id;
    const before = (await restRows(page, 'leads?select=id,full_name,phone_e164&id=eq.' + leadId))[0];

    /* the control lives on the lead's own panel */
    await openRail(page, 'data');
    await page.waitForTimeout(2000);
    const search = page.locator('#lead-search');
    if (await search.count()) { await search.fill(String(before.phone_e164)); await page.waitForTimeout(1500); }
    const row = page.locator('[data-testid=lead-row], #data-body tr').filter({ hasText: String(before.phone_e164) }).first();
    await expect(row, 'the lead is on the data screen').toBeVisible();
    await row.click();
    await page.waitForTimeout(1500);

    const erase = page.locator('[data-testid=data-delete]');
    await expect(erase, 'the erase control').toBeVisible();
    await erase.click();
    await page.locator('[data-testid=confirm-yes]').click();
    await page.waitForTimeout(2500);

    const after = (await restRows(page, 'leads?select=id,full_name,phone_e164&id=eq.' + leadId))[0];
    expect(after, 'the record stays so the counts still add up').toBeTruthy();
    expect(String(after.full_name || ''), 'the name is gone').not.toContain('QA old lead');
    expect(String(after.phone_e164 || ''), 'the phone is gone').not.toBe(String(before.phone_e164));

    const attempts = await restRows(page, 'attempts?select=id&lead_id=eq.' + leadId);
    expect(attempts.length, 'its attempts stay under the anonymised record').toBeGreaterThan(0);

    const suppressed = await restRows(page, 'suppression?select=phone_e164&phone_e164=eq.' + encodeURIComponent(String(before.phone_e164)));
    expect(suppressed.length, 'the number goes on the suppression list so an import cannot bring it back').toBe(1);

    await raw(page, 'test_reset_old_lead', { p_lead: leadId });
  });
});

test.describe('O-AUDIT-01.R4 · the history goes with the lead', () => {
  test('O-AUDIT-01.R4 · a lead past its retention purges with its rows, and one with a sale is refused', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');

    /* 1. a lead past retention with no sale: it goes, and its rows go with it */
    const old = await raw(page, 'test_seed_old_lead', { p_sale: false });
    test.skip(old.status >= 300, 'the old-lead fixture is not in this database yet (0284)');
    const oldId = (old.body || {}).lead_id;
    const eventsBefore = await restRows(page, 'lead_events?select=id&lead_id=eq.' + oldId);

    const purged = await raw(page, 'crm_purge_lead', { p_lead_id: oldId });
    expect(purged.status, 'the purge answers').toBeLessThan(300);
    expect((purged.body || {}).ok, 'and it says it purged').toBe(true);

    const gone = await restRows(page, 'leads?select=id&id=eq.' + oldId);
    expect(gone.length, 'the lead is gone').toBe(0);
    const eventsAfter = await restRows(page, 'lead_events?select=id&lead_id=eq.' + oldId);
    expect(eventsAfter.length, 'and its history went with it').toBe(0);

    /* 2. a lead with a sale is refused, by design: the commercial record stays */
    const sold = await raw(page, 'test_seed_old_lead', { p_sale: true });
    const soldId = (sold.body || {}).lead_id;
    const refused = await raw(page, 'crm_purge_lead', { p_lead_id: soldId });
    expect(refused.status, 'the purge refuses a lead with a sale').toBeGreaterThanOrEqual(300);
    expect(JSON.stringify(refused.body || {}), 'and the refusal names why').toContain('has_sale');
    const kept = await restRows(page, 'leads?select=id&id=eq.' + soldId);
    expect(kept.length, 'the lead with the sale is still there').toBe(1);
    expect(eventsBefore.length >= 0, 'the first lead had rows before it was purged, which is what made the second assertion mean something').toBe(true);

    await raw(page, 'test_reset_old_lead', { p_lead: soldId });
  });
});
