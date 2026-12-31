import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, openRail, openSubTab, addOwnLead, openLeadByPhone, pickResult } from '../helpers';
import { seed, reset } from '../hooks';

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

/* The lead panel as a stack of titled boxes (A-UI-01 to A-UI-07).
   Every case here reads the panel's own markup: the boxes are <fieldset class="pbox"> with a
   <legend data-box-title>, and the panel decides which box shows from the stored result alone
   (applyResultVis). Nothing is asserted from a screenshot or from a testid the build does not
   carry: the selectors are the ones the panel actually paints. */

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** Seeds one lead on the seeding account and opens its panel on whichever tab holds it. */
async function openSeededLead(page: Page, scenario: 'lead_private_pool' | 'meeting_held'): Promise<{ index: string; leadId: string }> {
  const s = (await seed(page, scenario)) as { lead_id: string };
  await page.reload();
  await afterBoot(page);
  await openRail(page, 'leads');
  for (const key of ['follow', 'meet', 'batch', 'longterm', 'campaign', 'done']) {
    await openSubTab(page, key);
    await page.waitForTimeout(800);
    const row = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    if (await row.count()) {
      const det = (await row.getAttribute('data-det')) || '';
      await row.locator('.lname[data-open]').first().click();
      const index = det.replace('det-', '');
      /* the open panel is #lead-panel with its det-<i> parked in data-det (app.js LLD-1057) */
      await expect(page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first()).toBeVisible();
      return { index, leadId: s.lead_id };
    }
  }
  throw new Error('the seeded lead ' + s.lead_id + ' is on no lead tab');
}

/** The data-box of every box in the panel, in the order the panel paints them. */
async function boxOrder(page: Page, index: string): Promise<string[]> {
  return page.evaluate((i) => Array.from(document.querySelectorAll('#lead-panel[data-det="det-' + i + '"] fieldset.pbox, #det-' + i + ' fieldset.pbox'))
    .map((b) => (b as HTMLElement).dataset.box || ''), index);
}

/** The data-box of the boxes that are actually on screen right now. */
async function shownBoxes(page: Page, index: string): Promise<string[]> {
  return page.evaluate((i) => Array.from(document.querySelectorAll('#lead-panel[data-det="det-' + i + '"] fieldset.pbox, #det-' + i + ' fieldset.pbox'))
    .filter((b) => !(b as HTMLElement).hidden && (b as HTMLElement).offsetParent !== null)
    .map((b) => (b as HTMLElement).dataset.box || ''), index);
}

test.describe('A-UI · The lead panel is a stack of titled boxes', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    for (const s of ['lead_private_pool', 'meeting_held']) {
      try { await reset(page, s); } catch { /* not signed in, or nothing seeded */ }
    }
  });

  test('A-UI-01.R1-a · every visible field of a follow-up panel sits inside exactly one titled box', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index } = await openSeededLead(page, 'lead_private_pool');
    await pickResult(page, index, 'interested');

    const r = await page.evaluate((i) => {
      /* the id, not the bare attribute: the list row carries data-det="det-<i>" as well */
      const det = (document.querySelector('#lead-panel[data-det="det-' + i + '"], #det-' + i)) as HTMLElement;
      const loose: string[] = [];
      det.querySelectorAll('input, select, textarea').forEach((f) => {
        const el = f as HTMLElement;
        if (el.hidden || el.offsetParent === null) return;
        const box = el.closest('fieldset.pbox');
        if (!box || !box.querySelector('legend[data-box-title]')) loose.push(el.id || el.className);
      });
      const seen: Record<string, number> = {};
      det.querySelectorAll('[data-f]').forEach((f) => {
        const k = (f as HTMLElement).dataset.f || '';
        seen[k] = (seen[k] || 0) + 1;
      });
      return { loose, dupes: Object.keys(seen).filter((k) => seen[k] > 1) };
    }, index);

    expect(r.loose, 'every visible field of the panel is inside a titled box').toEqual([]);
    expect(r.dupes, 'no field key appears twice in one panel').toEqual([]);
  });

  test('A-UI-02.R1-a · the boxes keep one fixed order whatever the stored result is', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const FIXED = ['lead_info', 'result', 'interest', 'cil', 'when', 'meeting', 'note', 'history'];

    const follow = await openSeededLead(page, 'lead_private_pool');
    const followOrder = await boxOrder(page, follow.index);
    const meet = await openSeededLead(page, 'meeting_held');
    const meetOrder = await boxOrder(page, meet.index);

    const inOrder = (order: string[]): boolean => {
      const got = order.filter((b) => FIXED.indexOf(b) >= 0);
      return JSON.stringify(got) === JSON.stringify(FIXED.filter((b) => order.indexOf(b) >= 0));
    };
    expect(inOrder(followOrder), 'follow-up panel order: ' + followOrder.join(' · ')).toBe(true);
    expect(inOrder(meetOrder), 'meeting panel order: ' + meetOrder.join(' · ')).toBe(true);
    /* the shared boxes sit in the same places on both panels */
    const shared = FIXED.filter((b) => followOrder.indexOf(b) >= 0 && meetOrder.indexOf(b) >= 0);
    expect(shared.map((b) => followOrder.indexOf(b))).toEqual(shared.map((b) => meetOrder.indexOf(b)));
  });

  test('A-UI-03.R2-a · the box set follows the stored result alone, and the others hide in place', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { index } = await openSeededLead(page, 'lead_private_pool');

    const ALWAYS = ['lead_info', 'result', 'note', 'audit', 'history'];
    const sorted = (xs: string[]): string[] => [...xs].sort();

    await pickResult(page, index, 'new');
    expect(sorted(await shownBoxes(page, index)), 'جديد shows بيانات الليد, النتيجة and الملاحظة only')
      .toEqual(sorted(ALWAYS));

    await pickResult(page, index, 'interested');
    expect(sorted(await shownBoxes(page, index)), 'مهتم ومتابعة adds الاهتمام, CIL and المتابعة')
      .toEqual(sorted([...ALWAYS, 'interest', 'cil', 'when']));

    await pickResult(page, index, 'meeting_set');
    expect(sorted(await shownBoxes(page, index)), 'الالتزام بالميتنج adds CIL, الميتنج and تفاصيل الميتنج')
      .toEqual(sorted([...ALWAYS, 'cil', 'when', 'meeting']));
  });

  test('A-UI-03.R3-a · the result box and its picker stay on a lead outside any batch', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await openRail(page, 'leads');
    const phone = '+2010' + String(Date.now()).slice(-7);
    await addOwnLead(page, 'QA own lead ' + phone.slice(-4), phone);
    await afterBoot(page);
    const { index } = await openLeadByPhone(page, phone);
    await expect(page.locator('#pbox-result-' + index), 'النتيجة box is on screen for a self-added lead').toBeVisible();
    const sel = page.locator('#f-status-' + index);
    await expect(sel, 'the picker is on screen and offers the results').toBeVisible();
    expect(await sel.locator('option').count(), 'the picker carries the result list').toBeGreaterThan(1);
  });
});
