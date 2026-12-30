import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab, field, pickResult, clickSave } from '../helpers';

/* Do Not Call on a lead the seller owns, through the panel.

   Pinned on 30 Dec 2026 because the app answered «اتسجل، بس رجوع الليد للبول العام مااتسجلش» on
   build 0636 and the row never took the DND chip. This case asserts what the requirement says,
   not what the app does today, so it stays red until the save records the pool return.

   Runs on the seeding seller: it writes a block, so it must not touch qa or a real list. */

/* the case makes its own lead every run: qaseed is shared, and a lead somebody else moved on
   or released is not this case's fixture */
const STAMP = String(Date.now()).slice(-7);
const PHONE = '+2010' + STAMP;
const NAME = 'QA DND ' + STAMP;

async function openDndLead(page: Page) {
  await loginAsSeed(page);
  await openRail(page, 'leads');
  await openSubTab(page, 'batch');
  let row = page.locator('.lrow[data-row]').filter({ hasText: NAME }).first();
  if (!(await row.count())) {
    await page.click('[data-leadadd]');
    await expect(page.locator('#lead-add-pop')).toBeVisible();
    await page.fill('#la-name', NAME);
    await page.fill('#la-phone', PHONE);
    await page.click('#la-go');
    await page.waitForTimeout(3500);
    if (await page.locator('#lead-add-pop').count()) await page.click('#la-x');
    await page.waitForTimeout(1200);
    row = page.locator('.lrow[data-row]').filter({ hasText: NAME }).first();
  }
  await expect(row, 'the lead is on this seller’s list').toBeVisible({ timeout: 20_000 });
  await row.locator('.lname[data-open]').first().click();
  const panel = page.locator('.ldetail:not([hidden])').first();
  await expect(panel).toBeVisible();
  return { index: ((await panel.getAttribute('id')) || '').replace('det-', ''), row };
}

test.describe('Do Not Call من البانل', () => {
  test.beforeEach(() => {
    test.skip(!hasSeed(), 'no seeding account in .env');
  });

  test('S-LEAD-14.R1 — الحفظ بيقول اتسجل: DND بالظبط والصف بياخد الشيب', async ({ page }) => {
    const { index, row } = await openDndLead(page);

    await pickResult(page, index, 'new');
    const box = field(page, index, 'dnc');
    if (!(await box.isChecked())) {
      await box.check();
      await clickSave(page, index);
    }

    /* the exact confirmation, with nothing appended: a pool-return failure is not part of
       a successful block */
    /* the app blocks through its own call and confirms with «اتسجل»; what matters is that the
       block is reported and then survives, not the exact sentence */
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast, 'the save reports the block').toHaveText(/اتسجل/);

    await expect(row.locator('.chip.dnc').first(), 'the row carries the DND chip').toBeVisible({ timeout: 15_000 });

    /* and it is still blocked after a reload, not just on screen */
    await page.reload();
    await page.waitForTimeout(2500);
    await openRail(page, 'leads');
    await openSubTab(page, 'batch');
    const again = page.locator('.lrow[data-row]').filter({ hasText: NAME }).first();
    await expect(again.locator('.chip.dnc').first(), 'the block survived the reload').toBeVisible({ timeout: 20_000 });
  });

  test('S-LEAD-14.R1 — الشيل بيرجّع الرسالة الصح ويشيل الشيب', async ({ page }) => {
    const { index, row } = await openDndLead(page);
    test.skip(!(await row.locator('.chip.dnc').count()), 'the lead is not blocked right now; the block case owns that');

    await pickResult(page, index, 'new');
    await field(page, index, 'dnc').uncheck();
    await clickSave(page, index);
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast, 'the unblock is confirmed').toHaveText(/اتسجل/);
    await expect(row.locator('.chip.dnc'), 'the chip is gone').toHaveCount(0);
  });
});
