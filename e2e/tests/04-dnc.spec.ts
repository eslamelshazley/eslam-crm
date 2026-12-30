import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, NO_LEADS, hasReachableLeads, login, openLead, openLeadByPhone, field, pickResult, saveResult, expectToast } from '../helpers';

test.describe('Do Not Call', () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('حط Do Not Call على ليد وشيله تاني', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    let { index, row } = await openLead(page);
    const phone = ((await row.locator('.lphone').first().textContent()) || '').trim();
    expect(phone, 'the row carries a phone number').not.toBe('');

    /* 1) make sure it is on the blocked list */
    if (!(await field(page, index, 'dnc').isChecked())) {
      await saveResult(page, index, { status: 'new', dnc: true });
      await expectToast(page, 'اتسجل');
      ({ index, row } = await openLeadByPhone(page, phone));
    }
    await expect(field(page, index, 'dnc'), 'the lead is blocked before the test').toBeChecked();
    await expect(row.locator('.chip.dnc').first(), 'the row shows the DND chip').toBeVisible();

    /* 2) take it off the blocked list */
    await pickResult(page, index, 'new');
    await field(page, index, 'dnc').uncheck();
    await field(page, index, 'save').click();
    await expectToast(page, 'اتسجل');

    /* 3) it is really off */
    const again = await openLeadByPhone(page, phone);
    await expect(again.row.locator('.chip.dnc'), 'the DND chip is gone from the row').toHaveCount(0);
    await expect(field(page, again.index, 'dnc'), 'the DND box is unchecked').not.toBeChecked();
  });
});
