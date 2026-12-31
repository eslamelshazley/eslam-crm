import { test, expect } from '../fixtures';
import { REQUIREMENTS, resolveCode } from '../requirements';
import { hasSeller, NO_SELLER, login, openRail, expectToast } from '../helpers';
import { rows } from '../hooks';

/* H3 — Calendar and notifications. Five cases per requirement, named with its code plus
   a suffix (‑a … ‑e). A case still marked fixme reads as not written, never as a pass. */
const REQS = REQUIREMENTS.filter((r) => r.module === 'H3');

test.describe('H3 · Calendar and notifications', () => {
});

/* ---- written 31 December 2026: S-NOTIF-02, S-NOTIF-04, S-CAL-02 ----
   Written against the build and wired to their codes. None has been run. */

const meIdOf = (page: any) => page.evaluate(() => {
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

test.describe('H3 · the notifications list', () => {
  test('S-NOTIF-02.R1-a · mark all read empties the unread count, the badge and every row', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'notifs');
    await expect(page.locator('#screen-notifs')).toBeVisible({ timeout: 20_000 });
    const all = await rows(page, 'notifications', {} as any);
    const unread = (all || []).filter((n: any) => !n.read_at).length;
    /* the case needs at least one unread notice to clear; the qa account's own notices are
       the fixture, and marking them read is the action the requirement asks for */
    test.skip(!unread, 'مفيش إشعار غير مقروء على الحساب');
    await expect(page.locator('#screen-notifs [data-t=notif-unread]')).toBeVisible();
    await page.click('#screen-notifs [data-act=mark-all-read]');
    await expectToast(page, 'اتعلم الكل مقروء');
    await expect(page.locator('#screen-notifs [data-t=notif-unread]'), 'عدّاد الغير مقروء اختفى').toHaveCount(0);
    await expect(page.locator('#screen-notifs .nitem:not(.read)'), 'مفيش صف غير مقروء').toHaveCount(0);
    await expect(page.locator('#bell-badge'), 'بادج الجرس اتشال').toBeHidden();
    await expect(page.locator('.rail button[data-stab=notifs] .rail-badge'), 'بادج الشريط اتشال').toHaveCount(0);
    const after = await rows(page, 'notifications', {} as any);
    expect((after || []).filter((n: any) => !n.read_at).length, 'مفيش غير مقروء في القاعدة').toBe(0);
  });
});

test.describe('H3 · turning on phone notifications', () => {
  test('S-NOTIF-04.R2-a · a browser that has blocked notifications says so instead of failing silently', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    /* the state the browser reports, not a stub of the app's own function: the screen has to
       read Notification.permission and name the case */
    await page.addInitScript(() => {
      try { Object.defineProperty(Notification, 'permission', { get: () => 'denied', configurable: true }); } catch (e) { /* leave it */ }
    });
    await login(page, 'seller');
    await openRail(page, 'notifs');
    await page.locator('[data-testid=notif-settings]').click();
    const state = page.locator('[data-t=push-state]');
    await expect(state).toHaveAttribute('data-state', 'denied');
    await expect(state).toContainText('مرفوض من المتصفح');
    await expect(page.locator('#push-on'), 'الزرار بيفضل موجود لكن الحالة بتشرح الرفض').toBeVisible();
  });
});

test.describe('H3 · month and week', () => {
  test('S-CAL-02.R1-a · switching to the week and back keeps the day and its events', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'cal');
    await expect(page.locator('[data-act=view-week]')).toBeVisible({ timeout: 20_000 });
    const withEvents = page.locator('.cal-cell.has[data-day]');
    test.skip(!(await withEvents.count()), 'مفيش يوم عليه أحداث في الشهر اللي على الشاشة');
    await withEvents.first().click();
    const dayList = page.locator('#cal-day');
    await expect(dayList.locator('li').first()).toBeVisible({ timeout: 10_000 });
    const inMonth = (await dayList.innerText()).trim();
    const items = await dayList.locator('li').count();
    expect(items, 'اليوم المختار عليه أحداث').toBeGreaterThan(0);
    await page.click('[data-act=view-week]');
    await page.waitForTimeout(1500);
    await expect(page.locator('#cal-day'), 'نفس اليوم لسه مختار في الأسبوع').toHaveText(inMonth);
    expect(await page.locator('#cal-day li').count(), 'نفس عدد الأحداث').toBe(items);
    await page.locator('[data-act=view-month], [data-view=month]').first().click();
    await page.waitForTimeout(1500);
    await expect(page.locator('#cal-day'), 'ولما نرجع للشهر').toHaveText(inMonth);
  });
});
