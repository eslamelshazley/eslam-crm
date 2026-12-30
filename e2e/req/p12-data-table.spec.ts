import { test, expect, type Page } from '../fixtures';
import { hasSeed, hasOwner, hasHos, login, loginAsSeed, logout, openRail } from '../helpers';
import { seed, reset, row } from '../hooks';

/* O-DATA-07.R1 — the search row on the data table.

   The rule has three steps and the case walks them in that order: a profile that has never
   saved a filter still gets the search box, a phone fragment narrows the rows and the count
   to the matches, and a term carried in from the global search is visible in that box instead
   of filtering invisibly. The data screen is a manager screen, so the case seeds a lead on the
   QA seller and reads the table as the manager account. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_MANAGER = 'no manager account in .env (E2E_OWNER_* or E2E_HOS_*)';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** The figure the table prints for itself, from its own count tag. */
async function resultCount(page: Page): Promise<number> {
  const text = (await page.locator('[data-t="result-count"]').first().innerText()) || '';
  const n = text.match(/\d+/);
  return n ? Number(n[0]) : -1;
}

test.describe('O-DATA · The data table', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try {
      await logout(page);
      await loginAsSeed(page);
      for (const s of ['lead_private_pool']) {
        try { await reset(page, s); } catch { /* nothing seeded */ }
      }
    } catch { /* the case may have failed before signing in */ }
  });

  test('O-DATA-07.R1 · صف البحث ظاهر على طول، والرقم بينضيق بالبحث، والمصطلح الجاي من البحث العام بيبان في الخانة', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner() && !hasHos(), NO_MANAGER);

    /* a lead with a phone we know, so the fragment has something of its own to find */
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };
    const lead = await row(page, 'leads', s.lead_id);
    const phone = String(lead.phone_e164 || '');
    const fragment = phone.replace(/^\+/, '').slice(-6);
    expect(fragment.length, 'the seeded lead carries a phone to search for').toBeGreaterThanOrEqual(2);
    await logout(page);

    /* a manager, on a profile that has never saved a filter */
    if (hasOwner()) await login(page, 'owner'); else await login(page, 'hos');
    await page.evaluate(() => localStorage.removeItem('crm_datafilters'));
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'data');

    /* 1) the search row is on screen with no saved filter at all */
    const box = page.locator('#d-q');
    await expect(box, 'a profile that never saved a filter still gets the search box').toBeVisible({ timeout: 25_000 });
    await expect(page.locator('[data-fk="q"]').first(), 'and the row the box sits in').toBeVisible();

    /* 2) a phone fragment narrows the rows and the count to the matches */
    const all = await resultCount(page);
    expect(all, 'the table holds rows to narrow').toBeGreaterThan(0);
    await box.fill(fragment);
    await expect.poll(() => resultCount(page), { timeout: 25_000 }).toBeLessThan(all);
    const narrowed = await resultCount(page);
    expect(narrowed, 'the count is the matches, not the page size').toBeLessThan(all);
    expect(narrowed, 'and the search still finds the lead it is looking for').toBeGreaterThan(0);
    await expect(page.locator('#data-table table.dtable tbody tr', { hasText: fragment }).first(),
      'the seeded lead is one of the matches').toBeVisible({ timeout: 20_000 });

    /* 3) a term carried in from the global search is visible in that box */
    await box.fill('');
    await expect.poll(() => resultCount(page), { timeout: 25_000 }).toBe(all);
    await page.locator('#q').fill(fragment);
    const hit = page.locator('#q-res .q-item[data-lead]').first();
    await expect(hit, 'the global search finds the lead').toBeVisible({ timeout: 25_000 });
    await hit.click();
    await expect(page.locator('#screen-data'), 'the lead opens on the data screen').toBeVisible({ timeout: 25_000 });
    await expect(page.locator('#d-q'), 'the carried term shows in the box instead of filtering invisibly')
      .toHaveValue(fragment, { timeout: 25_000 });
  });
});
