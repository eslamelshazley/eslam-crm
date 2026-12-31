import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, NO_LEADS, hasReachableLeads, login, openLead, pickResult, field, clickSave, expectToast } from '../helpers';

/* Future potential asks when, in the panel, and the future tab shows the answer.

   The case names no requirement, on purpose: the requirement set says this result's field set
   is note-only (S-LEAD-06.R1 and the sub-feature's own done text), while the panel keeps the
   when box. The reason and the gap are written in e2e/harness-cases.json. */
test.describe('الاهتمام المستقبلي بيسأل عن الميعاد', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-LEAD-04.R1 · اختيار اهتمام مستقبلي بيفتح خانة التاريخ وبتحفظ', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    const { index, row } = await openLead(page);
    const phone = ((await row.innerText()).match(/\+\d{8,15}/) || [''])[0];
    await pickResult(page, index, 'future_potential');

    const wrap = page.locator('#cbwrap-' + index);
    await expect(wrap).toBeVisible();
    await expect(page.locator('#cblbl-' + index)).toHaveText('مهتم امتى تقريبًا');

    await page.locator('#f-callback-' + index).fill('2027-03-15T10:00');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    /* نرجّعه زي ما كان: بعد الحفظ الليد بيخرج من الباتش ويروح تاب الاهتمام المستقبلي،
       فبنرجّعه من نفس التاب بدل ما ندور عليه في الباتش */
    await page.locator('[data-leadtab]').filter({ hasText: /مستقبلي|Future/ }).first().click();
    await page.waitForTimeout(2500);
    const back = await page.evaluate((ph) => {
      const rows = [...document.querySelectorAll('[data-lt-status]')] as HTMLSelectElement[];
      const row = rows.find((r) => {
        const host = r.closest('.item, .card, li') as HTMLElement | null;
        return host && host.innerText.includes(ph.replace('+', ''));
      });
      if (!row) return false;
      row.value = 'new';
      row.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }, phone);
    expect(back, 'الليد لقيته في تاب الاهتمام المستقبلي ورجعته جديد').toBeTruthy();
  });
});
