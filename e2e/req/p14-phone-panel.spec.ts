import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab, pickResult, field, localDateTime } from '../helpers';
import { seed, reset } from '../hooks';

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

/* A-UI-04.R1 — the first screen of the panel on a phone.

   The requirement: "On a phone, opening a follow-up lead shows المتابعة and «سجّل» without
   scrolling." The phone is 390x844, the viewport the design was approved at (its own note in
   requirements-atomic.json says the original wording had no viewport height, so this is the
   one that defines "no scrolling").

   The generated case for this row was skipped with "the read back is prose, not a
   machine-checkable read". It is machine-checkable, but not as a database scalar: the question
   is where two elements sit on screen, so the case measures them in the browser. A box counts
   as "on the first screen" only when its whole rectangle is inside the viewport without
   scrolling the panel. */

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** Opens the seeded lead's panel from whichever tab holds it. */
async function openLeadById(page: Page, leadId: string): Promise<string> {
  await openRail(page, 'leads');
  for (const key of ['follow', 'meet', 'batch', 'longterm', 'campaign', 'done']) {
    await openSubTab(page, key);
    await page.waitForTimeout(700);
    const row = page.locator('.lrow[data-lead="' + leadId + '"]').first();
    if (await row.count()) {
      const det = (await row.getAttribute('data-det')) || '';
      const index = det.replace('det-', '');
      /* the open panel answers to #lead-panel and parks its own det-<i> in data-det
         (app.js LLD-1057), so both addresses are the same element */
      const panel = page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first();
      /* on a phone the row itself is the tap target; the name link is the desktop one */
      await row.locator('.lname[data-open]').first().click().catch(() => {});
      if (!(await panel.isVisible().catch(() => false))) {
        await row.click().catch(() => {});
        await page.waitForTimeout(800);
      }
      if (!(await panel.isVisible().catch(() => false))) {
        const opener = row.locator('[data-open]').first();
        if (await opener.count()) { await opener.click().catch(() => {}); await page.waitForTimeout(800); }
      }
      await expect(panel, 'the lead panel opens from the list').toBeVisible({ timeout: 15_000 });
      return index;
    }
  }
  throw new Error('the seeded lead ' + leadId + ' is on no lead tab');
}

/** True when the element's whole box is inside the viewport, without scrolling. */
async function insideViewport(page: Page, selector: string): Promise<{ ok: boolean; why: string }> {
  const vp = page.viewportSize() || { width: 0, height: 0 };
  const box = await page.locator(selector).first().boundingBox();
  if (!box) return { ok: false, why: selector + ' has no box on screen' };
  const bottom = box.y + box.height;
  const right = box.x + box.width;
  const ok = box.y >= -0.5 && box.x >= -0.5 && bottom <= vp.height + 0.5 && right <= vp.width + 0.5;
  return {
    ok,
    why: selector + ' sits at y ' + Math.round(box.y) + '..' + Math.round(bottom) + ' in a viewport ' + vp.height + ' high, x ' +
      Math.round(box.x) + '..' + Math.round(right) + ' in ' + vp.width + ' wide',
  };
}

test.use({ viewport: { width: 390, height: 844 } });

test.describe('A-UI-04 · the panel on a phone', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'lead_private_pool'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('A-UI-04.R1-a · a follow-up lead opens with المتابعة and سجّل on the first screen', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };

    /* make it a follow-up lead for real: save a فولو result with a next call, then reopen it */
    await page.reload();
    await afterBoot(page);
    let index = await openLeadById(page, s.lead_id);
    const openedLead = await page.locator('#lead-panel').first().getAttribute('data-lead');
    expect(openedLead, 'the panel that opened is the seeded lead, not another row').toBe(s.lead_id);
    /* the save is written here rather than through saveResult: its ownership guard resolves the
       lead by row index, and on a phone the same index exists in more than one list, so it
       would guard a different row. The panel's own data-lead is the identity that matters, and
       the line above has just proved it is the seeded lead. */
    await pickResult(page, index, 'interested');
    await field(page, index, 'f-callback').fill(localDateTime(new Date(Date.now() + 24 * 3600 * 1000)));
    await field(page, index, 'save').click();
    await page.waitForTimeout(2500);

    await page.reload();
    await afterBoot(page);
    index = await openLeadById(page, s.lead_id);
    await page.waitForTimeout(1200);

    const stored = await page.locator('#f-status-' + index).inputValue();
    expect(stored, 'the lead is saved as a follow-up').toBe('interested');

    const title = page.locator('#whenlbl-' + index);
    await expect(title, 'the المتابعة box is on screen').toBeVisible();
    await expect(title, 'the box carries its title').toHaveText(/المتابعة/);

    const cb = await insideViewport(page, '#f-callback-' + index);
    expect(cb.ok, 'the next-call field is on the first screen: ' + cb.why).toBe(true);

    const save = await insideViewport(page, '#save-' + index);
    expect(save.ok, 'سجّل is on the first screen: ' + save.why).toBe(true);
  });
});
