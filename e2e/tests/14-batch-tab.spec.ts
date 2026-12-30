import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, ensureOwnedLeads, openLead, saveResult, expectToast, openLeadByPhone } from '../helpers';

/* S-PIPE-04.R1 — what the batch tab holds.
   The open batch's leads plus the seller's own leads, minus anything that already
   moved on: follow-up, meeting and future interest have their own tabs. */
test.describe('S-PIPE-04 · تاب الباتش', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-04.R1 · الباتش بيعرض ليدز البياع اللي لسه من غير نتيجة، ومش اللي مشيت لحالها', async ({ page }) => {
    await login(page, 'seller');
    await ensureOwnedLeads(page, 3);
    await page.waitForTimeout(2000);   /* القايمة بتترسم تاني بعد الإضافة */

    const rowsOf = async (): Promise<string> => {
      const t = await page.locator('#seller').innerText();
      return t;
    };

    /* نصف أول: ليد جديد لسه مع البياع لازم يبان */
    await page.locator('[data-leadtab="batch"]').first().click();
    await page.waitForTimeout(1500);
    const { index, row } = await openLead(page);
    const phone = ((await row.locator('.lphone').first().textContent()) || '').trim();
    expect(phone, 'the opened row carries a phone').not.toBe('');
    const before = await rowsOf();
    expect(before, 'الليد الجديد ظاهر في الباتش').toContain(phone.replace('+', ''));

    /* نصف تاني: لما يمشي للفولو اب، يخرج من الباتش ويروح تاب الفولو */
    await saveResult(page, index, { status: 'interested', callback: new Date(Date.now() + 24 * 3600 * 1000) });
    await expectToast(page, 'اتسجل');

    await page.locator('[data-leadtab="batch"]').first().click();
    await page.waitForTimeout(2500);
    const after = await rowsOf();
    expect(after, 'الليد خرج من الباتش بعد ما بقى فولو').not.toContain(phone.replace('+', ''));

    await page.locator('[data-leadtab="follow"]').first().click();
    await page.waitForTimeout(2500);
    const follow = await rowsOf();
    expect(follow, 'ولقيته في تاب الفولو').toContain(phone.replace('+', ''));

    /* نرجّعه زي ما كان */
    const back = await openLeadByPhone(page, phone);
    await saveResult(page, back.index, { status: 'new' });
    await expectToast(page, 'اتسجل');
  });
});
