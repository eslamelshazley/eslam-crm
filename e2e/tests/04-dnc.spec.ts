import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, addOwnLead, leadDnc } from '../helpers';

/* Do Not Call, as one flow: a lead the seller adds himself, opened once, and every
   step done inside that same panel. No tab switching and no re-finding rows, because
   a re-render between two helper calls is what made the earlier version flaky.

   The block is checked against the lead itself (is_dnc), which is the pool-side truth:
   a blocked lead does not stay with the seller once its result releases it. */
test.describe('Do Not Call', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-LEAD-14.R1 · حط Do Not Call على ليد وشيله تاني', async ({ page }) => {
    await login(page, 'seller');

    const stamp = String(Date.now()).slice(-7);
    const phone = '+2010' + stamp;
    await addOwnLead(page, 'QA dnc ' + stamp, phone);

    /* open the lead once and stay in it */
    const row = page.locator('.lrow').filter({ hasText: phone }).first();
    await expect(row, 'الليد الجديد ظاهر في القايمة').toBeVisible({ timeout: 20_000 });
    await row.locator('.lname').first().click();
    const panel = page.locator('.ldetail:not([hidden])').first();
    await expect(panel).toBeVisible();
    const index = ((await panel.getAttribute('id')) || '').replace('det-', '');
    expect(index, 'the panel has an index').not.toBe('');
    const leadId = await row.getAttribute('data-lead');
    expect(leadId, 'the row carries its lead id').toBeTruthy();

    /* 1) فولو الأول، عشان الليد يفضل مع البياع والـ DND مايرميهوش البول في نص الاختبار */
    await page.locator('#f-status-' + index).selectOption('interested');
    await page.locator('#f-callback-' + index).fill('2027-01-20T10:00');
    await page.locator('[data-save="' + index + '"]').click();
    await expect(page.locator('#toast')).toContainText('اتسجل');

    /* 2) نفتحه تاني من تاب الفولو (مكانه الجديد) ونعمل الـ DND كله في نفس البانل */
    await page.waitForTimeout(1500);
    await page.locator('[data-leadtab="follow"]').first().click();
    await page.waitForTimeout(2000);
    const followRow = page.locator('.lrow').filter({ hasText: phone }).first();
    await expect(followRow, 'الليد لقيته في تاب الفولو').toBeVisible({ timeout: 15_000 });
    await followRow.locator('.lname').first().click();
    const p2 = page.locator('.ldetail:not([hidden])').first();
    await expect(p2).toBeVisible();
    const i2 = ((await p2.getAttribute('id')) || '').replace('det-', '');

    const dnc = page.locator('#dnc-' + i2);
    await expect(dnc, 'خانة DND ظاهرة').toBeVisible();
    await dnc.check();
    await page.waitForTimeout(2500);
    expect(await leadDnc(page, String(leadId)), 'الحظر اتسجل على الليد').toBeTruthy();
    await expect(dnc, 'الخانة فضلت متعلّمة').toBeChecked();

    await dnc.uncheck();
    await page.waitForTimeout(2500);
    expect(await leadDnc(page, String(leadId)), 'الحظر اتشال من الليد').toBeFalsy();
    await expect(dnc, 'الخانة فضلت فاضية').not.toBeChecked();
  });
});
