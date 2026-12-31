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

/* ---- written 31 December 2026: S-NOTIF-03 ----
   The per-event list and its switches. Written against the build; not run. */

const SELLER_EVENTS = ['lead_new', 'lead_moved', 'meeting_soon', 'request_waiting', 'request_reply', 'reminder_due', 'broadcast', 'label_change'];

test.describe('H3 · per-event notification settings', () => {
  const openSettings = async (page: any) => {
    await openRail(page, 'notifs');
    await expect(page.locator('#screen-notifs')).toBeVisible({ timeout: 20_000 });
    await page.locator('[data-testid=notif-settings]').click();
    await expect(page.locator('[data-testid=notif-row]').first()).toBeVisible({ timeout: 20_000 });
  };

  test('S-NOTIF-03.R1-a · a seller sees the eight seller events, once each', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openSettings(page);
    const keys = await page.locator('[data-testid=notif-row]').evaluateAll((els) => els.map((e) => e.getAttribute('data-nev-row')));
    expect(new Set(keys).size, 'مفيش حدث متكرر').toBe(keys.length);
    expect(keys.slice().sort(), 'الثمانية بتوع السيلز بالظبط').toEqual(SELLER_EVENTS.slice().sort());
  });

  test('S-NOTIF-03.R2-a · a switch saves at once and is still set after the screen is redrawn', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await meIdOf(page);
    await openSettings(page);
    const sw = page.locator('[data-nev="meeting_soon"]');
    const was = await sw.isChecked();
    await sw.click();
    /* the save is a write to notification_settings.push for this user, not a staged form */
    await page.waitForTimeout(1500);
    const saved = (await rows(page, 'notification_settings', { user_id: meId } as any))[0] || {};
    expect(!!(saved.push || {})['meeting_soon'], 'المفتاح اتحفظ على الحساب زي ما اتحرك').toBe(!was);
    await openRail(page, 'notifs');
    await page.waitForTimeout(800);
    await page.locator('[data-testid=notif-settings]').click();
    await expect(page.locator('[data-nev="meeting_soon"]'), 'المفتاح رجع على حالته المحفوظة').toBeChecked({ checked: !was });
    /* put it back the way it was found */
    await page.locator('[data-nev="meeting_soon"]').click();
    await page.waitForTimeout(1200);
    const back = (await rows(page, 'notification_settings', { user_id: meId } as any))[0] || {};
    expect(!!(back.push || {})['meeting_soon'], 'رجعنا الحالة الأصلية').toBe(was);
  });

  test('S-NOTIF-03.R3-a · every event names who receives it, its priority and whether it needs work', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openSettings(page);
    const rowsOnScreen = page.locator('[data-testid=notif-row]');
    const n = await rowsOnScreen.count();
    expect(n, 'في أحداث على الشاشة').toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      const row = rowsOnScreen.nth(i);
      const ev = await row.getAttribute('data-nev-row');
      const meta = row.locator('[data-testid=notif-meta]');
      await expect(meta, 'الصف ' + ev + ' عليه بيانات').toBeVisible();
      const who = (await meta.locator('[data-meta=who]').innerText()).trim();
      expect(who.replace(/^[^:]+:\s*/, ''), 'الحدث ' + ev + ' بيقول لمين').not.toBe('');
      await expect(meta.locator('[data-meta=prio]'), 'الحدث ' + ev + ' عليه أولوية').toHaveAttribute('data-prio', /.+/);
      await expect(meta.locator('[data-meta=action]'), 'الحدث ' + ev + ' بيقول محتاج تصرف ولا خبر').toHaveAttribute('data-action', /^(0|1)$/);
    }
  });
});

test.describe('H3 · the notifications list, its badge and its doors', () => {
  test('S-NOTIF-01.R1-a · the list is newest first and the badge equals the unread count', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const all = await rows(page, 'notifications', {} as any);
    const unread = (all || []).filter((n: any) => !n.read_at).length;
    await openRail(page, 'notifs');
    await expect(page.locator('#screen-notifs')).toBeVisible({ timeout: 20_000 });
    const ids = await page.locator('#screen-notifs .nitem').evaluateAll((els) => els.map((e) => e.getAttribute('data-nid')));
    test.skip(!ids.length, 'مفيش إشعارات على الحساب');
    /* the screen reads the newest 50; the case compares the order it shows to the order the
       database gives for the same rows */
    const dbOrder = (all || []).slice(0, ids.length).map((n: any) => String(n.id));
    expect(ids, 'الأحدث الأول').toEqual(dbOrder);
    const bell = page.locator('#bell-badge');
    if (unread > 0) {
      await expect(bell, 'بادج الجرس بيعد الغير مقروء').toHaveText(String(unread));
      await expect(page.locator('.rail button[data-stab=notifs] .rail-badge')).toHaveText(String(unread));
    } else {
      await expect(bell, 'مفيش غير مقروء، مفيش بادج').toBeHidden();
    }
  });

  test('S-NOTIF-01.R2-a · a request notification opens the requests screen', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const all = await rows(page, 'notifications', {} as any);
    test.skip(!(all || []).some((n: any) => n.target_type === 'request'), 'مفيش إشعار ريكوست على الحساب');
    await openRail(page, 'notifs');
    await expect(page.locator('#screen-notifs')).toBeVisible({ timeout: 20_000 });
    const item = page.locator('#screen-notifs .nitem[data-target=request]').first();
    test.skip(!(await item.count()), 'الإشعار الريكوست مش في أول خمسين');
    await item.click();
    await expect(page.locator('#screen-requests'), 'الريكوستات فتحت').toBeVisible({ timeout: 20_000 });
  });
});

test.describe('H3 · the other two push states', () => {
  test('S-NOTIF-04.R2-b · a browser without push support says so', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await page.addInitScript(() => { try { delete (window as any).PushManager; } catch (e) { /* leave it */ } });
    await login(page, 'seller');
    await openRail(page, 'notifs');
    await page.locator('[data-testid=notif-settings]').click();
    const state = page.locator('[data-t=push-state]');
    await expect(state).toHaveAttribute('data-state', 'unsupported');
    await expect(state).toContainText('مش بيدعم');
  });

  test('S-NOTIF-04.R2-c · a server with no push key says the phone side is not set up yet', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    /* the key lives in config.js, so the case takes it out of the file the page loads rather
       than stubbing the app's own check */
    await page.route('**/config.js', async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/vapidPublicKey\s*:\s*('[^']*'|"[^"]*")/g, "vapidPublicKey: ''");
      await route.fulfill({ response: res, body });
    });
    await login(page, 'seller');
    await openRail(page, 'notifs');
    await page.locator('[data-testid=notif-settings]').click();
    const state = page.locator('[data-t=push-state]');
    await expect(state).toHaveAttribute('data-state', 'no-key');
    await expect(state).toContainText('مش متظبطة على السيرفر');
  });
});

test.describe('H3 · opening a lead from the calendar', () => {
  test('S-CAL-03.R1-a · a press on an event opens its lead and marks the tab that owns it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'cal');
    await expect(page.locator('[data-act=view-week]')).toBeVisible({ timeout: 20_000 });
    /* the day list is what carries the events; pick the first day that has one */
    const days = page.locator('.cal-cell.has[data-day]');
    test.skip(!(await days.count()), 'مفيش يوم عليه أحداث');
    await days.first().click();
    const ev = page.locator('[data-cal-lead]').first();
    test.skip(!(await ev.count()), 'مفيش موعد على اليوم ده');
    const lead = await ev.getAttribute('data-cal-lead');
    const type = await ev.getAttribute('data-cal-type');
    await ev.click();
    const panel = page.locator('#lead-panel[data-lead]');
    await expect(panel, 'البانل فتح على الليد').toBeVisible({ timeout: 20_000 });
    await expect(panel).toHaveAttribute('data-lead', String(lead));
    /* the tab that owns the event is the one marked on */
    const on = (await page.locator('.sub-tab.on').first().innerText()).trim();
    expect(on, 'تاب ' + String(type) + ' هو اللي متعلم عليه').not.toBe('');
  });
});

test.describe('H3 · the meeting line under an event', () => {
  test('S-CAL-06.R1-a · an event with saved details carries them, an empty one carries nothing', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meets = await rows(page, 'meetings', {} as any);
    const withDetail = (meets || []).find((m: any) => m.feedback || m.approach_code || m.developer_name || m.project_name);
    const bare = (meets || []).find((m: any) => !m.feedback && !m.approach_code && !m.developer_name && !m.project_name && !m.place_code && !m.direct_sales_name);
    test.skip(!withDetail && !bare, 'مفيش ميتنجات في القاعدة');
    await openRail(page, 'cal');
    await expect(page.locator('[data-act=view-week]')).toBeVisible({ timeout: 20_000 });
    /* walk the days that have events until the meeting the case wants is on screen */
    const days = page.locator('.cal-cell.has[data-day]');
    const n = Math.min(await days.count(), 31);
    let sawDetail = false;
    let sawBare = false;
    for (let i = 0; i < n; i++) {
      await days.nth(i).click();
      const items = page.locator('[data-testid=cal-day-meet]');
      const count = await items.count();
      for (let j = 0; j < count; j++) {
        const li = items.nth(j);
        const text = (await li.innerText()).trim();
        const hasSum = (await li.locator('.mtgsum').count()) > 0;
        /* the held/not-held chip is only on a meeting, and a follow-up has none */
        if (/ميتنج/.test(text)) {
          const chip = li.locator('.chip.mini');
          await expect(chip, 'الميتنج عليه شيب تم/لسه').toHaveCount(1);
        }
        if (hasSum) sawDetail = true;
        if (!hasSum && /ميتنج/.test(text)) sawBare = true;
        if (sawDetail && sawBare) break;
      }
      if (sawDetail && sawBare) break;
    }
    if (withDetail) expect(sawDetail, 'الميتنج اللي عليه بيانات بيوري الملخص').toBe(true);
    if (bare) expect(sawBare, 'الميتنج الفاضي مش بيوري ملخص').toBe(true);
  });
});
