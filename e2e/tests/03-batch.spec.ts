import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, login, openRail, openSubTab, noErrorCard, expectToast, saveResult } from '../helpers';

/* Drawing a batch takes real leads out of the general pool into this account, so the
   pull itself only runs when E2E_ALLOW_PULL=1. The rest of the suite uses whatever
   leads the account already has. */
test.describe('السحبة', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-PIPE-01.R5 · سحب سحبة بينزّل ليدز على الشاشة', async ({ page }) => {
    test.skip(process.env.E2E_ALLOW_PULL !== '1', 'set E2E_ALLOW_PULL=1 to draw a batch (moves real pool leads into this account)');
    await login(page, 'seller');
    await openRail(page, 'leads');
    const pull = page.locator('#pull');
    if (await pull.count()) {
      await pull.click();
      await expectToast(page, 'السحبة');
    }
    await expect(page.locator('.lname[data-open]').first()).toBeVisible({ timeout: 25_000 });
    await noErrorCard(page);
  });


  /* 0601: a lead the seller adds with the button used to land nowhere. It has to be in
     the list straight away, open, and take a result — no reload, no tricks.
     The phone is fixed so the case is re-runnable: the first run creates the lead, later
     runs hit «الرقم موجود بالفعل» and reuse it. Either way the assertion is the same. */
  test('S-PIPE-14.R4 · السيلز يضيف عميل ويلاقيه في اللستة على طول ويسجّل عليه', async ({ page }) => {
    await login(page, 'seller');
    await openRail(page, 'leads');
    await openSubTab(page, 'batch');

    const NAME = 'QA E2E added';
    /* رقم جديد كل تشغيل: الرقم الثابت بقى محظور DND من كيس الدنس، والرسالة بقت رسالة حظر */
    const PHONE = '+2010000' + String(Date.now()).slice(-6);

    await page.click('[data-leadadd]');
    await expect(page.locator('#lead-add-pop')).toBeVisible();
    await page.fill('#la-name', NAME);
    await page.fill('#la-phone', PHONE);
    await page.click('#la-go');

    await page.waitForTimeout(3500);
    const stillOpen = (await page.locator('#lead-add-pop').count()) > 0;
    if (stillOpen) {
      const out = ((await page.locator('#la-out').textContent()) || '').trim();
      /* الرقم لو اتعمل قبل كده: إما مكرر أو محظور — الاتنين معناهم إن الرقم معروف */
      expect(out, 'a known number is reported, not a silent failure').toMatch(/موجود بالفعل|عدم الاتصال/);
      test.info().annotations.push({ type: 'add', description: 'the lead already existed, reusing it' });
      await page.click('#la-x');
      await expect(page.locator('#lead-add-pop')).toHaveCount(0);
    } else {
      test.info().annotations.push({ type: 'add', description: 'the lead was created by this run' });
    }

    const row = page.locator('.lrow[data-row]').filter({ hasText: NAME }).first();
    await expect(row, 'the lead is in the list without a reload').toBeVisible({ timeout: 20_000 });
    await row.locator('.lname[data-open]').first().click();
    const panel = page.locator('.ldetail:not([hidden])').first();
    await expect(panel).toBeVisible();
    const index = ((await panel.getAttribute('id')) || '').replace('det-', '');
    expect(index, 'the panel has an index').not.toBe('');

    await saveResult(page, index, { status: 'new', note: 'اختبار آلي — ليد متضاف من الزرار' });
    await expectToast(page, 'اتسجل');
  });

  test('S-PIPE-02.R1 · الباتش المفتوح بيوريّ عدد الليدز وزر القفل', async ({ page }) => {
    await login(page, 'seller');
    await openRail(page, 'leads');
    await openSubTab(page, 'batch');
    const first = page.locator('.lname[data-open]').first();
    await expect(first).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('#seller')).toContainText('سحبة');
    await expect(page.locator('#close')).toBeVisible();
  });
});
