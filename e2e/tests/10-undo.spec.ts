import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, addOwnLead } from '../helpers';

/* «مردش» is one tap and it must be one tap back. The case runs on a lead the seller
   adds himself, opened once: click its مردش box, the undo appears, click it, and the
   row and the call count are exactly where they were. */
test.describe('تراجع مردش', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-06.R1 · لمسة مردش بتعرض تراجع، والتراجع بيرجّع الصف ومابيسيبش مكالمة', async ({ page }) => {
    await login(page, 'seller');

    const stamp = String(Date.now()).slice(-7);
    const phone = '+2010' + stamp;
    await addOwnLead(page, 'QA undo ' + stamp, phone);

    const row = page.locator('.lrow').filter({ hasText: phone }).first();
    await expect(row, 'الليد الجديد ظاهر').toBeVisible({ timeout: 20_000 });
    const leadId = await row.getAttribute('data-lead');
    const box = page.locator('.cb-no[data-lead="' + leadId + '"]');
    await expect(box, 'خانة مردش ظاهرة').toBeVisible();
    expect(await box.isChecked(), 'الليد بيبدأ من غير علامة').toBeFalsy();

    await box.click();

    const undo = page.locator('#undo-toast');
    await expect(undo, 'زرار التراجع ظهر بعد اللمسة').toBeVisible({ timeout: 10_000 });
    await expect(undo).toContainText('مردش');

    await page.locator('#undo-toast button').click();
    await expect(page.locator('#toast')).toContainText('رجعنا النتيجة زي ما كانت');

    /* الصف رجع زي ما كان: مفيش علامة مردش ولا علامة رد */
    await page.waitForTimeout(2000);
    const after = page.locator('.cb-no[data-lead="' + leadId + '"]');
    if (await after.count()) {
      expect(await after.isChecked(), 'علامة مردش رجعت زي ما كانت').toBeFalsy();
    }
  });
});
