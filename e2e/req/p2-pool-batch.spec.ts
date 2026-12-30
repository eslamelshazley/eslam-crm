import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab, pickResult, field, clickSave } from '../helpers';
import { seed, reset, rows, row } from '../hooks';

/* The pool, the batch and the rows inside them (S-PIPE-05, 06, 07).
   Everything is seeded on the QA account and read back from the tables through the test
   hooks, so a case never depends on what the live pool happens to hold and never draws real
   leads out of it. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** A batch with rows on the seeding account, and the batch tab open. */
async function batchWithRows(page: Page): Promise<{ batchId: string; leadIds: string[] }> {
  const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
  await page.reload();
  await afterBoot(page);
  await openRail(page, 'leads');
  await openSubTab(page, 'batch');
  await page.waitForSelector('.lrow[data-row]', { timeout: 20_000 });
  const leadIds = await page.evaluate(() => Array.from(document.querySelectorAll('.lrow[data-row]'))
    .map((r) => (r as HTMLElement).dataset.lead || ''));
  return { batchId: s.batch_id, leadIds };
}

test.describe('S-PIPE · The pool, the batch and the rows', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    for (const s of ['batch_open', 'lead_private_pool']) {
      try { await reset(page, s); } catch { /* not signed in, or nothing seeded */ }
    }
  });

  test('S-PIPE-05.R1-a · a blocked lead carries the DND chip with its reason in the row', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'leads');
    for (const key of ['follow', 'batch', 'longterm', 'campaign', 'meet', 'done']) {
      await openSubTab(page, key);
      await page.waitForTimeout(600);
      if (await page.locator('.lrow[data-lead="' + s.lead_id + '"]').count()) break;
    }
    const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    await expect(rowEl, 'the seeded lead is on a list').toBeVisible();
    const index = ((await rowEl.getAttribute('data-det')) || '').replace('det-', '');

    await pickResult(page, index, 'new');
    const box = field(page, index, 'dnc');
    if (!(await box.isChecked())) {
      await box.check();
      await clickSave(page, index);
    }
    await expect(page.locator('#toast'), 'the block is confirmed').toHaveText(/اتسجل/);

    const chip = page.locator('.lrow[data-lead="' + s.lead_id + '"] [data-testid=row-chip-dnd]');
    await expect(chip, 'the row carries the DND chip').toBeVisible({ timeout: 15_000 });
    await expect(chip, 'the chip carries the block itself, not a bare flag').toContainText('DND');

    /* and the block is in the table, not only on the row */
    const lead = await row(page, 'leads', s.lead_id);
    expect(lead.is_dnc, 'the lead is blocked in the table too').toBe(true);
    expect(String(lead.dnc_reason || '').length, 'the block records why').toBeGreaterThan(0);
  });

  test('S-PIPE-06.R1-a · ticking «مردش» records a no-answer attempt and offers the undo', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];
    expect(leadId, 'the batch has a row to tick').toBeTruthy();

    const before = await rows(page, 'attempts', { lead_id: leadId });
    const live = before.filter((a: any) => !a.voided_at);

    await page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first().check();

    await expect(page.locator('#undo-toast'), 'the one-touch undo is offered').toBeVisible();
    await expect(page.locator('#undo-toast'), 'the toast says what was recorded').toContainText('مردش');

    await expect.poll(async () => (await rows(page, 'attempts', { lead_id: leadId }))
      .filter((a: any) => !a.voided_at).length, { timeout: 15_000 })
      .toBe(live.length + 1);

    const after = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    const newest = after.sort((a: any, b: any) => String(b.attempted_at).localeCompare(String(a.attempted_at)))[0];
    expect(newest.outcome, 'the attempt is recorded as a no-answer').toBe('no_answer');
    expect(newest.channel, 'the attempt is a call').toBe('call');

    const state = await row(page, 'lead_state', leadId);
    expect(state.status_code, 'the lead reads مردش').toBe('no_answer');
  });

  test('S-PIPE-06.R1-b · the undo voids the attempt and puts the row back', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];

    const box = page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first();
    await box.check();
    await expect(page.locator('#undo-toast')).toBeVisible();
    await expect(box, 'the row is ticked').toBeChecked();

    const withAttempt = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(withAttempt.length, 'the attempt landed before the undo').toBeGreaterThan(0);

    await page.locator('#undo-toast [data-testid=toast-undo]').click();
    await expect(page.locator('#undo-toast'), 'the undo toast goes away').toHaveCount(0, { timeout: 15_000 });

    await expect.poll(async () => (await rows(page, 'attempts', { lead_id: leadId }))
      .filter((a: any) => !a.voided_at).length, { timeout: 15_000 }).toBe(0);

    const state = await row(page, 'lead_state', leadId);
    expect(state.status_code, 'the status came back to what it was').not.toBe('no_answer');
    await expect(page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first(),
      'the row is unticked again').not.toBeChecked({ timeout: 15_000 });
  });

  test('S-PIPE-07.R1-a · search narrows the list to the rows carrying the fragment, and the count agrees', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await batchWithRows(page);

    const rowsAll = page.locator('.lrow[data-row]');
    const total = await rowsAll.count();
    test.skip(total < 2, 'a search needs at least two rows to narrow anything');

    const phone = (await rowsAll.first().locator('.lphone').first().innerText()).trim();
    const fragment = phone.replace(/\D/g, '').slice(-5);
    test.skip(fragment.length < 4, 'the first row carries no usable phone fragment');

    await page.locator('#lead-search').fill(fragment);
    await page.waitForTimeout(600);

    const shown = await page.evaluate(() => Array.from(document.querySelectorAll('.lrow[data-row]'))
      .filter((r) => (r as HTMLElement).style.display !== 'none')
      .map((r) => (r.textContent || '')));
    expect(shown.length, 'the search leaves fewer rows than the whole list').toBeLessThan(total);
    expect(shown.length, 'the search leaves the rows that carry the fragment').toBeGreaterThan(0);
    for (const text of shown) {
      expect(text.replace(/\s+/g, ''), 'every visible row carries the fragment').toContain(fragment);
    }
    await expect(page.locator('#lead-search-count'), 'the count matches what is on screen')
      .toHaveText(new RegExp('^' + shown.length + ' من ' + total + '$'));
  });
});
