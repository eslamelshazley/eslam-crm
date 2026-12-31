import { test, expect } from '../fixtures';
import { REQUIREMENTS, resolveCode } from '../requirements';
import { hasSeller, NO_SELLER, login, openRail } from '../helpers';
import { rows } from '../hooks';

/* H5 — Labels, knowledge and tools. Five cases per requirement, named with its code plus
   a suffix (‑a … ‑e). A case still marked fixme reads as not written, never as a pass. */
const REQS = REQUIREMENTS.filter((r) => r.module === 'H5');

test.describe('H5 · Labels, knowledge and tools', () => {
});

/* ---- written 31 December 2026: S-LABEL-01, S-TOOLS-01 ----
   Written against the build and wired to their codes. None has been run. */

test.describe('H5 · the label rows', () => {
  test('S-LABEL-01.R2-a · each label row carries the number of leads on it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const box = page.locator('#lbl-body');
    if (await box.isHidden()) await page.click('#lbl-toggle');
    const tags = page.locator('#lbl-list [data-t=label-count][data-label]');
    test.skip(!(await tags.count()), 'مفيش ليبلز في القاعدة');
    const n = Math.min(await tags.count(), 3);
    for (let i = 0; i < n; i++) {
      const tag = tags.nth(i);
      const id = await tag.getAttribute('data-label');
      /* the count is filled after the list paints, one exact count per label */
      await expect(tag).not.toHaveText('…', { timeout: 20_000 });
      const links = await rows(page, 'lead_labels', { label_id: id } as any);
      expect(Number((await tag.innerText()).trim()), 'عدد الليدز على الليبل زي القاعدة').toBe((links || []).length);
    }
  });
});

test.describe('H5 · the ROI sheet', () => {
  test('S-TOOLS-01.R4-a · the sheet comes back as it was left, per user, on the device', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await page.evaluate(() => {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('sb-') !== 0 || k.indexOf('auth-token') < 0) continue;
        try {
          const j = JSON.parse(localStorage.getItem(k) || '{}');
          const u = j.user || (j.currentSession && j.currentSession.user);
          if (u && u.id) return u.id as string;
        } catch (e) { /* not the session key */ }
      }
      return '';
    });
    expect(meId, 'عرفنا المستخدم من التوكن').toBeTruthy();
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount')).toBeVisible({ timeout: 20_000 });
    const was = await page.inputValue('#roi-amount');
    await page.fill('#roi-amount', '777777');
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(800);
    const kept = await page.evaluate((uid) => localStorage.getItem('crm_roi:' + uid), meId);
    expect(kept, 'الحالة اتخزنت على الجهاز تحت مفتاح المستخدم').toBeTruthy();
    expect(JSON.parse(kept || '{}').amount, 'المبلغ اللي كتبناه هو اللي اتخزن').toBe(777777);
    await page.reload();
    await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount'), 'المبلغ رجع بعد الريلود').toHaveValue('777777');
    /* leave the sheet as it was found */
    await page.fill('#roi-amount', was);
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(500);
  });
});
