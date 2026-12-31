import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab, addOwnLead, openLeadByPhone, field } from '../helpers';
import { seed, reset, row, rows } from '../hooks';

/* Logged by, and deleting a roleplay (S-PIPE-14.R7, R8, S-LEAD-18.R2).
   Both are read back from the table, not from the toast: who logged the lead is a column on
   the row, and a deleted roleplay is a row that is gone. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

async function openSeededLead(page: Page, scenario: 'lead_private_pool'): Promise<{ index: string; leadId: string }> {
  const s = (await seed(page, scenario)) as { lead_id: string };
  await page.reload();
  await afterBoot(page);
  await openRail(page, 'leads');
  for (const key of ['follow', 'meet', 'batch', 'longterm', 'campaign', 'done']) {
    await openSubTab(page, key);
    await page.waitForTimeout(700);
    const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    if (await rowEl.count()) {
      const det = (await rowEl.getAttribute('data-det')) || '';
      await rowEl.locator('.lname[data-open]').first().click();
      const index = det.replace('det-', '');
      await expect(page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first()).toBeVisible();
      return { index, leadId: s.lead_id };
    }
  }
  throw new Error('the seeded lead is on no lead tab');
}

test.describe('S-PIPE-14 · Logged by, and S-LEAD-18 · deleting a roleplay', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'lead_private_pool'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('S-PIPE-14.R7-a · a lead added by hand records the account that added it as logged by', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await openRail(page, 'leads');
    const phone = '+2010' + String(Date.now()).slice(-7);
    await addOwnLead(page, 'QA logged by ' + phone.slice(-4), phone);
    await afterBoot(page);

    const created = (await rows(page, 'leads', { phone_e164: phone }))[0];
    expect(created, 'the lead was created').toBeTruthy();
    expect(created.logged_by, 'logged by is written once, automatically, when the lead is created').toBeTruthy();

    const me = await page.evaluate(() => {
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const j = rawTok ? JSON.parse(rawTok) : {};
      return (j.user || {}).id || '';
    });
    expect(created.logged_by, 'the account that added it is the account it names').toBe(me);

    const { index } = await openLeadByPhone(page, phone);
    const shown = page.locator('#ldata-' + index + ' [data-t=logged_by]');
    await expect(shown, 'بيانات الليد carries the logger').toBeVisible({ timeout: 20_000 });
    const prof = await row(page, 'profiles', me);
    const name = String(prof.full_name || prof.username || '');
    await expect(shown, 'the panel names the same account').toContainText(name);
  });

  test('S-PIPE-14.R8-a · logged by is read-only in the panel, with no control to change it', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index } = await openSeededLead(page, 'lead_private_pool');

    const box = page.locator('#ldata-' + index);
    await expect(box, 'بيانات الليد is on screen').toBeVisible({ timeout: 20_000 });
    await expect(box.locator('[data-t=logged_by]'), 'logged by is one of its rows').toHaveCount(1);

    /* the whole block is read-only: a span per value and no control anywhere inside it */
    const controls = await box.evaluate((el) => el.querySelectorAll('input, select, textarea, [contenteditable="true"]').length);
    expect(controls, 'there is no control inside بيانات الليد, so nobody edits logged by from the panel').toBe(0);
    const editors = await page.evaluate((i) => document.querySelectorAll('#lead-panel[data-det="det-' + i + '"] [data-f=logged_by], #det-' + i + ' [data-f=logged_by], #lead-panel[data-det="det-' + i + '"] [data-t=logged_by] input, #det-' + i + ' [data-t=logged_by] input').length, index);
    expect(editors, 'the panel has no field bound to logged by').toBe(0);
  });

  test('S-LEAD-18.R2-a · deleting a roleplay removes it and leaves the lead as it was', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index, leadId } = await openSeededLead(page, 'lead_private_pool');
    const stateBefore = await row(page, 'lead_state', leadId);

    const text = page.locator('#rp-dev-' + index);
    await expect(text, 'the roleplay box is on the follow-up panel').toBeVisible({ timeout: 20_000 });
    await text.fill('رول بلاي من الاختبار');
    await page.locator('[data-rpdev="' + index + '"]').click();
    await expect(page.locator('#toast'), 'the save is confirmed').toContainText('اتحفظت', { timeout: 20_000 });

    await expect.poll(async () => (await rows(page, 'roleplays', { lead_id: leadId })).length, { timeout: 20_000 }).toBe(1);

    /* the delete control is offered to the author, and the delete removes only that row */
    const del = page.locator('#lead-panel[data-det="det-' + index + '"] [data-testid=rp-del], #det-' + index + ' [data-testid=rp-del]').first();
    await expect(del, 'the author is offered the delete').toBeVisible({ timeout: 20_000 });
    await del.click();
    await expect.poll(async () => (await rows(page, 'roleplays', { lead_id: leadId })).length, { timeout: 20_000 }).toBe(0);

    const stateAfter = await row(page, 'lead_state', leadId);
    expect(stateAfter.status_code, 'the lead kept its result').toBe(stateBefore.status_code);
    const lead = await row(page, 'leads', leadId);
    expect(lead.owner_id, 'the lead kept its owner').toBeTruthy();
  });
});
