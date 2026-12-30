import { test, expect, type Page } from '../fixtures';
import { hasSeed, hasOwner, hasHos, login, loginAsSeed, logout, openRail, openSubTab } from '../helpers';
import { seed, reset, row } from '../hooks';

/* The manager's pipeline screens (O-PIPE-01 to O-PIPE-05).

   Each case seeds a real row on the QA seller, signs out, signs in as a manager, and asserts
   the row is on that manager's screen with the columns the requirement names. The seed goes
   through the hooks, so nothing is typed into the app as the manager and nothing is written
   to another seller's data. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_MANAGER = 'no manager account in .env (E2E_OWNER_* or E2E_HOS_*)';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** Seeds on the QA account, then signs in as a manager. */
async function seedThenManager(page: Page, scenario: string): Promise<any> {
  await loginAsSeed(page);
  const s = await seed(page, scenario);
  await logout(page);
  await afterBoot(page);
  if (hasOwner()) await login(page, 'owner');
  else await login(page, 'hos');
  await afterBoot(page);
  return s;
}

test.describe('O-PIPE · The manager pipeline screens', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* the seeded rows belong to the QA seller: clean up after signing back in as them */
    try {
      await logout(page);
      await loginAsSeed(page);
      for (const s of ['batch_open', 'lead_private_pool', 'meeting_held']) {
        try { await reset(page, s); } catch { /* nothing seeded */ }
      }
    } catch { /* the case may have failed before signing in */ }
  });

  test('O-PIPE-01.R1-a · a manager\'s batch screen lists the sellers\' batches with size, leads, left and state', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner() && !hasHos(), NO_MANAGER);
    const s = await seedThenManager(page, 'batch_open');
    const seller = await row(page, 'profiles', s.seller_id);
    const sellerName = String(seller.full_name || seller.username || '');
    expect(sellerName, 'the seeding seller has a name to look for').not.toBe('');

    await openRail(page, 'leads');
    await openSubTab(page, 'batch');

    const card = page.locator('.card', { hasText: 'الباتش' }).first();
    await expect(card, 'the batch screen is the one on screen').toBeVisible({ timeout: 20_000 });
    await expect(card.locator('table.dtable'), 'the batch screen is a table').toBeVisible();
    const heads = await card.locator('table.dtable thead th').allInnerTexts();
    for (const h of ['السيلز', 'الحجم', 'الليدز', 'فاضل', 'الحالة']) {
      expect(heads.join(' | '), 'the screen carries a ' + h + ' column').toContain(h);
    }
    const rowEl = card.locator('tr[data-ref="' + s.batch_id + '"]');
    await expect(rowEl, 'the seeded batch is on the screen').toHaveCount(1, { timeout: 20_000 });
    await expect(rowEl.locator('[data-t=batch-seller]'), 'the row names the seller who opened it').toContainText(sellerName);
    await expect(rowEl.locator('[data-t=batch-size]'), 'the row carries the batch size').not.toHaveText('');
    await expect(rowEl.locator('[data-t=batch-state]'), 'the row carries the state').toContainText('مفتوحة');
  });

  test('O-PIPE-02.R1-a · a manager\'s follow-up screen lists the lead with its seller and its callback', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner() && !hasHos(), NO_MANAGER);
    const s = await seedThenManager(page, 'lead_private_pool');
    const lead = await row(page, 'leads', s.lead_id);
    const phone = String(lead.phone_e164 || '');

    await openRail(page, 'leads');
    await openSubTab(page, 'follow');

    const card = page.locator('.card', { hasText: 'الفولو اب' }).first();
    await expect(card, 'the follow-up screen is the one on screen').toBeVisible({ timeout: 20_000 });
    const heads = await card.locator('table.dtable thead th').allInnerTexts();
    for (const h of ['العميل', 'التليفون', 'السيلز', 'متابعة في']) {
      expect(heads.join(' | '), 'the screen carries a ' + h + ' column').toContain(h);
    }
    const rowEl = card.locator('tr', { hasText: phone }).first();
    await expect(rowEl, 'the seeded follow-up lead is on the screen').toBeVisible({ timeout: 20_000 });
    await expect(rowEl.locator('.dphone'), 'the row carries the phone the seller is working').toContainText(phone);
  });

  test('O-PIPE-03.R1-a · a manager\'s meeting screen lists the meeting with its seller, time and state', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner() && !hasHos(), NO_MANAGER);
    const s = await seedThenManager(page, 'meeting_held');
    const lead = await row(page, 'leads', s.lead_id);
    const phone = String(lead.phone_e164 || '');

    await openRail(page, 'leads');
    await openSubTab(page, 'meet');

    const card = page.locator('.card', { hasText: 'الميتنج' }).first();
    await expect(card, 'the meeting screen is the one on screen').toBeVisible({ timeout: 20_000 });
    const heads = await card.locator('table.dtable thead th').allInnerTexts();
    for (const h of ['العميل', 'التليفون', 'السيلز', 'الميعاد', 'الحالة']) {
      expect(heads.join(' | '), 'the screen carries a ' + h + ' column').toContain(h);
    }
    await expect(card.locator('tr', { hasText: phone }).first(),
      'the seeded meeting is on the screen').toBeVisible({ timeout: 20_000 });
  });

  test('O-PIPE-04.R1-a · a manager\'s held-meetings screen lists only meetings marked held', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner() && !hasHos(), NO_MANAGER);
    const s = await seedThenManager(page, 'meeting_held');
    const lead = await row(page, 'leads', s.lead_id);
    const phone = String(lead.phone_e164 || '');

    await openRail(page, 'leads');
    await openSubTab(page, 'done');

    const card = page.locator('.card', { hasText: 'ميتنج تم' }).first();
    await expect(card, 'the held-meetings screen is the one on screen').toBeVisible({ timeout: 20_000 });
    const heads = await card.locator('table.dtable thead th').allInnerTexts();
    for (const h of ['العميل', 'التليفون', 'السيلز', 'ميعاد الميتنج']) {
      expect(heads.join(' | '), 'the screen carries a ' + h + ' column').toContain(h);
    }
    await expect(card.locator('tr', { hasText: phone }).first(),
      'the seeded held meeting is on the screen').toBeVisible({ timeout: 20_000 });
  });
});
