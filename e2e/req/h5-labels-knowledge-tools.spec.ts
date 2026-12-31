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

test.describe('H5 · the ROI numbers', () => {
  test('S-TOOLS-01.R1-a · three years, ten percent and ten million give the formula\'s own answer', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount')).toBeVisible({ timeout: 20_000 });
    const wasYears = await page.inputValue('#roi-years');
    const wasRate = await page.inputValue('#roi-rate');
    const wasAmount = await page.inputValue('#roi-amount');
    await page.fill('#roi-years', '3');
    await page.press('#roi-years', 'Tab');
    await page.waitForTimeout(400);
    await page.fill('#roi-rate', '10');
    await page.press('#roi-rate', 'Tab');
    await page.waitForTimeout(400);
    await page.fill('#roi-amount', '10000000');
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(800);
    const tiles = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    expect(tiles, 'القيمة في آخر سنة').toContain('13,310,000');
    expect(tiles, 'ROI التراكمي').toContain('33.1');
    /* put the sheet back */
    await page.fill('#roi-years', wasYears);
    await page.press('#roi-years', 'Tab');
    await page.fill('#roi-rate', wasRate);
    await page.press('#roi-rate', 'Tab');
    await page.fill('#roi-amount', wasAmount);
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(500);
  });

  test('S-TOOLS-01.R3-a · a single year\'s rate can be changed and the totals follow it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'tools');
    await expect(page.locator('[data-roirate]').first()).toBeVisible({ timeout: 20_000 });
    const row = page.locator('[data-roirate="1"]');
    test.skip(!(await row.count()), 'السنة التانية مش على الشاشة');
    const before = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    const was = await row.inputValue();
    await row.fill('0');
    await row.press('Tab');
    await page.waitForTimeout(800);
    const after = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    expect(after, 'الأرقام اتحركت مع نسبة السنة').not.toBe(before);
    const stored = await page.evaluate(() => {
      const k = Object.keys(localStorage).filter((x) => x.indexOf('crm_roi:') === 0)[0];
      return k ? localStorage.getItem(k) : '';
    });
    const parsed = JSON.parse(stored || '{}');
    expect((parsed.rows || [])[1] && parsed.rows[1].rate, 'نسبة السنة اتخزنت لوحدها').toBe(0);
    await row.fill(was);
    await row.press('Tab');
    await page.waitForTimeout(500);
  });
});

test.describe('H5 · the knowledge tree', () => {
  test('S-KNOW-02.R1-a · every node opens a list or an honest empty state, never an error card', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'sv');
    await expect(page.locator('[data-svkey]').first()).toBeVisible({ timeout: 20_000 });
    const keys = await page.locator('[data-svkey]').evaluateAll((els) => els.filter((e) => e.getAttribute('data-svdepth') === '0').map((e) => e.getAttribute('data-svkey')));
    expect(keys.length, 'في عقد في الشجرة').toBeGreaterThan(0);
    for (const k of keys) {
      await page.locator('[data-svkey="' + k + '"][data-svdepth="0"]').click();
      await page.waitForTimeout(900);
      await expect(page.locator('.msg.err, [data-t=err]'), 'العقدة ' + k + ' ما وقعتش').toHaveCount(0);
      const body = (await page.locator('#sv-body').innerText()).trim();
      expect(body, 'العقدة ' + k + ' بتعرض حاجة أو فراغ أمين').not.toBe('');
      /* a nested level, when the node has one, opens too */
      const child = page.locator('[data-svkey][data-svdepth="1"]').first();
      if (await child.count()) {
        await child.click();
        await page.waitForTimeout(700);
        await expect(page.locator('.msg.err, [data-t=err]'), 'العقدة المتداخلة تحت ' + k + ' ما وقعتش').toHaveCount(0);
      }
    }
  });

  test('S-KNOW-01.R1-a · the map pins and the list under it count the same areas and projects', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'sv');
    await page.locator('[data-svkey="map"][data-svdepth="0"]').click();
    await expect(page.locator('#kmap')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(3000);
    const listed = await page.locator('[data-testid=kmap-item]').count();
    test.skip(!listed, 'مفيش نقاط على الخريطة');
    const pins = await page.locator('#kmap .leaflet-marker-icon').count();
    expect(pins, 'كل نقطة في القايمة ليها دبوس على الخريطة').toBe(listed);
  });
});
