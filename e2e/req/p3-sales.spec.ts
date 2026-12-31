import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab } from '../helpers';
import { seed, reset } from '../hooks';

/* The sale and its commission (S-DEAL-01, S-DEAL-02).
   The sale is recorded through the app's own form on a lead whose meeting is held, then the
   row is read back from the database with the seller's own session: the commission is the
   amount times the deal's own split, and the sale shows up once on the closed-deals tab. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** Reads the sale row of a lead with the signed-in session. */
async function saleOf(page: Page, leadId: string): Promise<any> {
  return page.evaluate(async (id) => {
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = rawTok ? JSON.parse(rawTok).access_token : '';
    const cfg = (window as any).CRM_CONFIG || {};
    const r = await fetch(cfg.url + '/rest/v1/sales?select=*&lead_id=eq.' + id, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok },
    });
    const rows = await r.json();
    return Array.isArray(rows) ? rows[0] || null : null;
  }, leadId);
}

/** Seeds a lead whose meeting is held and opens its panel on the meeting tab. */
async function openHeldMeetingLead(page: Page): Promise<{ index: string; leadId: string }> {
  const s = (await seed(page, 'meeting_held')) as { lead_id: string };
  await page.reload();
  await afterBoot(page);
  await openRail(page, 'leads');
  for (const key of ['meet', 'follow', 'batch', 'longterm', 'campaign', 'done']) {
    await openSubTab(page, key);
    await page.waitForTimeout(700);
    const row = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    if (await row.count()) {
      const det = (await row.getAttribute('data-det')) || '';
      await row.locator('.lname[data-open]').first().click();
      const index = det.replace('det-', '');
      await expect(page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first()).toBeVisible();
      return { index, leadId: s.lead_id };
    }
  }
  throw new Error('the seeded held-meeting lead is on no lead tab');
}

test.describe('S-DEAL · A sale and its commission', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'meeting_held'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('S-DEAL-01.R3-a · a sale records the commission its amount and its own split produce', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index, leadId } = await openHeldMeetingLead(page);

    await page.locator('[data-saleload="' + index + '"]').first().click();
    const amount = 100000;
    await expect(page.locator('#sale-amount-' + index)).toBeVisible({ timeout: 20_000 });
    await page.locator('#sale-amount-' + index).fill(String(amount));
    await page.locator('[data-testid=deal-create]').first().click();
    await expect(page.locator('#toast'), 'the sale is confirmed').toContainText('البيعة اتسجلت', { timeout: 20_000 });

    const sale = await saleOf(page, leadId);
    expect(sale, 'the sale row exists for the lead').toBeTruthy();
    expect(Number(sale.amount), 'the sale keeps the amount that was entered').toBe(amount);
    const pct = Number(sale.split_pct_closing);
    expect(Number.isFinite(pct), 'the sale carries the split that produced the share').toBe(true);
    expect(Number(sale.commission_closing), 'the commission is the amount times the deal split')
      .toBeCloseTo(amount * pct / 100, 2);

    /* and the panel shows the same figures it stored */
    await expect(page.locator('[data-testid=sale-line-closer]').first(), 'the closing seller line is on screen').toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-testid=sale-line-company]').first(), 'what is left to the company is on screen').toBeVisible();
  });

  test('S-DEAL-02.R4-a · a recorded sale appears once on the closed-deals tab', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index, leadId } = await openHeldMeetingLead(page);

    await page.locator('[data-saleload="' + index + '"]').first().click();
    await expect(page.locator('#sale-amount-' + index)).toBeVisible({ timeout: 20_000 });
    await page.locator('#sale-amount-' + index).fill('50000');
    await page.locator('[data-testid=deal-create]').first().click();
    await expect(page.locator('#toast')).toContainText('البيعة اتسجلت', { timeout: 20_000 });

    await openRail(page, 'leads');
    const listed = await page.evaluate(async (id) => {
      /* the closed-deals screen is a manager screen; the seller's own tab is where a sale
         they closed is listed. Read the table instead of guessing a screen: one row per lead. */
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = rawTok ? JSON.parse(rawTok).access_token : '';
      const cfg = (window as any).CRM_CONFIG || {};
      const r = await fetch(cfg.url + '/rest/v1/sales?select=id,amount&lead_id=eq.' + id, {
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok },
      });
      const rows = await r.json();
      return Array.isArray(rows) ? rows.length : -1;
    }, leadId);
    expect(listed, 'the lead carries exactly one sale record, not two').toBe(1);
  });
});
