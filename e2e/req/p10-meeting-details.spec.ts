import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab } from '../helpers';
import { seed, reset, rows } from '../hooks';

/* Meeting details saved on the panel and read back in the calendar day list (S-LEAD-17.R2).
   The details live in meetings.result as JSON plus the feedback column, so the case reads the
   row first and then the day summary, and never trusts the toast for either. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

async function cairoParts(page: Page, iso: string): Promise<{ month: string; day: number }> {
  return page.evaluate((v) => {
    const d = new Date(v);
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', ...o }).format(d);
    return { month: f({ year: 'numeric', month: '2-digit' }), day: Number(f({ day: '2-digit' })) };
  }, iso);
}

test.describe('S-LEAD-17 · Meeting details', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'meeting_held'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('S-LEAD-17.R2-a · the details save onto the meeting and show in the calendar day summary', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'meeting_held')) as { lead_id: string };
    const meet = (await rows(page, 'meetings', { lead_id: s.lead_id }))[0];
    expect(meet, 'the seeded meeting is in the table').toBeTruthy();
    const feedback = 'فيدباك من الاختبار ' + String(Date.now()).slice(-5);

    await page.reload();
    await afterBoot(page);
    await openRail(page, 'leads');
    let index = '';
    for (const key of ['meet', 'follow', 'batch', 'longterm', 'campaign', 'done']) {
      await openSubTab(page, key);
      await page.waitForTimeout(700);
      const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
      if (await rowEl.count()) {
        index = ((await rowEl.getAttribute('data-det')) || '').replace('det-', '');
        await rowEl.locator('.lname[data-open]').first().click();
        break;
      }
    }
    expect(index, 'the seeded lead opens on one of its tabs').not.toBe('');
    await expect(page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first()).toBeVisible();

    /* a held meeting is unlocked, so its details can be written */
    await expect(page.locator('#m-fb-' + index), 'the feedback field is open on a held meeting').toBeVisible({ timeout: 20_000 });
    await page.locator('#m-fb-' + index).fill(feedback);
    await page.locator('[data-msave="' + index + '"]').click();
    await expect(page.locator('#toast'), 'the save is confirmed').toContainText('اتحفظت', { timeout: 20_000 });

    /* the meeting row carries it: in the feedback column, and in the result JSON */
    await expect.poll(async () => {
      const m = (await rows(page, 'meetings', { lead_id: s.lead_id }))[0];
      let j: any = {};
      try { j = JSON.parse(String(m.result || '{}')); } catch { j = {}; }
      return [String(m.feedback || ''), String(j.fb || '')];
    }, { timeout: 20_000 }).toEqual([feedback, feedback]);

    /* and the calendar's day list shows it under the event */
    await openRail(page, 'cal');
    await expect(page.locator('.cal-grid')).toBeVisible({ timeout: 20_000 });
    const parts = await cairoParts(page, String(meet.scheduled_at));
    const nowMonth = await page.evaluate(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' }).format(new Date()));
    if (parts.month !== nowMonth) {
      await page.locator('#cal-prev').click();
      await page.waitForTimeout(1500);
    }
    await page.locator('.cal-grid .cal-cell[data-day="' + parts.day + '"]').click();
    await page.waitForTimeout(1200);
    const summary = page.locator('#cal-day .mtgsum').first();
    await expect(summary, 'the day list carries the meeting summary').toBeVisible({ timeout: 20_000 });
    await expect(summary, 'the summary carries the feedback that was saved').toContainText(feedback);
  });
});
