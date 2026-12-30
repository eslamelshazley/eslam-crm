import { test, expect, type Page } from '../fixtures';
import { hasSeed, hasSeller, NO_SELLER, login, loginAsSeed, openRail } from '../helpers';
import { seed, reset, rows } from '../hooks';

/* The calendar and the notifications list (S-CAL-01, 03, 04, S-NOTIF-01).
   The calendar is read from its own grid: one button per day, a dot per event, a legend, and
   a day list that opens the lead. Everything is in Cairo time, which the config pins. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** The Cairo calendar month and day of an instant, as the page computes them. */
async function cairoParts(page: Page, iso: string): Promise<{ month: string; day: number }> {
  return page.evaluate((v) => {
    const d = new Date(v);
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', ...o }).format(d);
    return { month: f({ year: 'numeric', month: '2-digit' }), day: Number(f({ day: '2-digit' })) };
  }, iso);
}

async function nowMonth(page: Page): Promise<string> {
  return page.evaluate(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' }).format(new Date()));
}

test.describe('S-CAL · The calendar', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'meeting_held'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('S-CAL-01.R1-a · the month grid draws a cell per day, a dot on a day with an event, and the legend', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'meeting_held')) as { lead_id: string };
    const meet = (await rows(page, 'meetings', { lead_id: s.lead_id }))[0];
    expect(meet, 'the seeded meeting is in the table').toBeTruthy();

    await page.reload();
    await afterBoot(page);
    await openRail(page, 'cal');
    await expect(page.locator('.cal-grid'), 'the month grid is on screen').toBeVisible({ timeout: 20_000 });

    /* one cell per day of the month that is displayed, and seven weekday headers */
    const grid = await page.evaluate(() => {
      const cells = Array.from(document.querySelectorAll('.cal-grid .cal-cell[data-day]'));
      return {
        days: cells.map((c) => Number((c as HTMLElement).dataset.day)),
        weekdays: document.querySelectorAll('.cal-grid .wd').length,
      };
    });
    expect(grid.weekdays, 'seven weekday columns').toBe(7);
    expect(grid.days.length, 'one cell per day of the month').toBe(Math.max(...grid.days));
    expect(grid.days[0], 'the days run from 1').toBe(1);

    const legend = page.locator('.cal-legend');
    await expect(legend, 'the legend is on screen').toBeVisible();
    await expect(legend, 'the legend names the meeting dot').toContainText('ميتنج');
    await expect(legend, 'the legend names the follow-up dot').toContainText('فولو');

    /* the seeded meeting's own day carries a dot of its kind */
    const parts = await cairoParts(page, String(meet.scheduled_at));
    if (parts.month !== (await nowMonth(page))) {
      await page.locator('#cal-prev').click();
      await page.waitForTimeout(1500);
    }
    const cell = page.locator('.cal-grid .cal-cell[data-day="' + parts.day + '"]');
    await expect(cell, 'the day of the meeting is a cell on the grid').toHaveCount(1);
    await expect(cell, 'a day with an event is marked').toHaveClass(/has/);
    await expect(cell.locator('i.dot.meeting'), 'the mark is a meeting dot').toHaveCount(1);
  });

  test('S-CAL-03.R1-a · a calendar event opens the lead behind it and marks its own tab', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'meeting_held')) as { lead_id: string };
    const meet = (await rows(page, 'meetings', { lead_id: s.lead_id }))[0];
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'cal');
    await expect(page.locator('.cal-grid')).toBeVisible({ timeout: 20_000 });

    const parts = await cairoParts(page, String(meet.scheduled_at));
    if (parts.month !== (await nowMonth(page))) {
      await page.locator('#cal-prev').click();
      await page.waitForTimeout(1500);
    }
    await page.locator('.cal-grid .cal-cell[data-day="' + parts.day + '"]').click();
    await page.waitForTimeout(1200);

    const ev = page.locator('#cal-day [data-testid=cal-day-meet][data-cal-lead="' + s.lead_id + '"]').first();
    await expect(ev, 'the day list carries the seeded meeting').toBeVisible({ timeout: 20_000 });
    await ev.click();
    await page.waitForTimeout(1500);

    await expect(page.locator('.ldetail:not([hidden])').first(), 'the lead panel opened').toBeVisible({ timeout: 20_000 });
    const panelLead = await page.locator('.ldetail:not([hidden])').first().getAttribute('data-lead');
    expect(panelLead, 'the panel is the lead behind the event').toBe(s.lead_id);
    await expect(page.locator('[data-leadtab=meet]'), 'the meeting tab is the one marked on').toHaveClass(/on/);
  });

  test('S-CAL-04.R1-a · one press steps one month, and the grid reloads that month', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    await openRail(page, 'cal');
    await expect(page.locator('.cal-grid')).toBeVisible({ timeout: 20_000 });

    const title = page.locator('.cal-head b');
    const before = (await title.innerText()).trim();
    const firstDayBefore = await page.locator('.cal-grid .cal-cell[data-day]').first().getAttribute('data-day');

    await page.locator('#cal-next').click();
    await page.waitForTimeout(1500);
    const after = (await title.innerText()).trim();
    expect(after, 'the title names a different month').not.toBe(before);
    expect(after.length, 'the title still names a month and a year').toBeGreaterThan(3);

    await page.locator('#cal-prev').click();
    await page.waitForTimeout(1500);
    expect((await title.innerText()).trim(), 'stepping back returns to the month it started on').toBe(before);
    expect(await page.locator('.cal-grid .cal-cell[data-day]').first().getAttribute('data-day'),
      'the grid is the same month again').toBe(firstDayBefore);
  });
});

test.describe('S-NOTIF · The notifications list', () => {
  test('S-NOTIF-01.R1-a · the list renders, and the unread count is the number of unread items', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    await openRail(page, 'notifs');
    await expect(page.locator('#screen-notifs'), 'the notifications screen is the one on screen').toBeVisible({ timeout: 20_000 });

    const facts = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('#screen-notifs li.nitem'));
      const unread = items.filter((li) => !li.classList.contains('read')).length;
      const tag = document.querySelector('#screen-notifs [data-t=notif-unread]');
      return {
        items: items.length,
        unread,
        tag: tag ? Number((tag.textContent || '').trim()) : null,
        empty: (document.querySelector('#screen-notifs') as HTMLElement).innerText.indexOf('مفيش إشعارات') >= 0,
      };
    });

    if (!facts.items) {
      expect(facts.empty, 'with nothing to list the screen says so instead of showing a bare card').toBe(true);
      test.info().annotations.push({ type: 'note', description: 'the account has no notifications, so only the empty state was checked' });
      return;
    }
    expect(facts.tag, 'the unread count is on screen').not.toBeNull();
    expect(facts.tag, 'the count equals the items that are not read').toBe(facts.unread);
  });
});
