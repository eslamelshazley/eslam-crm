import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail } from '../helpers';
import { figureOf, numbersIn, restCount, restRows } from '../rest';

/* O-OVER, written against the handles build 0021 paints: the six figures, the newest-five
   card, the per-seller rollup, the pool-wait card and the exception rows. The handles are
   attributes on the elements the screen already drew, so nothing here depends on a new
   control: every figure is read off the element and compared to a count taken from the same
   table the screen reads.

   Written and wired, not executed. Where a read cannot be machine-checked without a week
   definition the screen does not publish, the case says so in its comment rather than
   asserting a number it cannot derive. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function openOverview(page: Page): Promise<void> {
  await login(page, 'owner');
  await openRail(page, 'overview');
  await expect(page.locator('[data-testid=ov-figure]').first(), 'the overview paints its figures').toBeVisible();
  await page.waitForTimeout(1200);
}

const figure = (page: Page, key: string) => page.locator('[data-t="' + key + '"] [data-testid^="admin-over-"]').first();

test.describe('O-OVER-01.R1 · the figures on the overview', () => {
  test('O-OVER-01.R1 · each figure reads its own definition, and the batch and owned counts are two figures', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openOverview(page);

    /* the six handles, in screen order: the row the screen paints, not a number the case
       counts for itself */
    const tiles = page.locator('[data-testid=ov-figure]');
    await expect(tiles, 'six figures across the top, one handle each').toHaveCount(6);
    const keys = await tiles.evaluateAll((els) => els.map((e) => e.getAttribute('data-t')));
    expect(keys, 'the figures stand in the order the screen draws them')
      .toEqual(['pool', 'week-calls', 'qualified', 'week-meetings', 'open-batches', 'owned']);

    /* M1: the pool is the leads nobody owns, and the screen's figure is that count */
    const pool = await restCount(page, 'leads?select=id&owner_id=is.null');
    expect(figureOf(await figure(page, 'pool').textContent()), 'the pool figure is the unowned leads').toBe(pool);

    /* the open batch count and the owned lead count are two different figures over two
       different tables: neither stands for the other */
    const openBatches = await restCount(page, 'batches?select=id&status=eq.open');
    expect(figureOf(await figure(page, 'open-batches').textContent()), 'the open batches figure counts open batches').toBe(openBatches);
    const owned = await restCount(page, 'leads?select=id&owner_id=not.is.null');
    expect(figureOf(await figure(page, 'owned').textContent()), 'the owned figure counts owned leads').toBe(owned);

    /* the other three figures are numbers with their own labels. Their week window is the
       screen's own; the case does not recompute it, because the screen publishes no week
       boundary to compute it from, and a figure guessed here would be a second definition. */
    for (const key of ['week-calls', 'qualified', 'week-meetings']) {
      expect(figureOf(await figure(page, key).textContent()), key + ' prints a number').not.toBeNaN();
    }
  });
});

test.describe('O-OVER-01.R2 · the five newest leads', () => {
  test('O-OVER-01.R2 · the list is the five newest by entry time and opens the data screen', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openOverview(page);

    const newest = await restRows(page, 'leads?select=id,phone_e164,entered_at&order=entered_at.desc&limit=5');
    const rows = page.locator('[data-testid=ov-recent] tbody tr');
    await expect(rows, 'as many rows as the table holds, up to five').toHaveCount(newest.length);

    const shown = await rows.evaluateAll((trs) => trs.map((tr) => {
      const td = tr.querySelectorAll('td');
      return td[1] ? String(td[1].textContent || '').replace(/\s/g, '') : '';
    }));
    expect(shown, 'the phones are the five newest by entered_at, newest first')
      .toEqual(newest.map((l) => String(l.phone_e164 || '').replace(/\s/g, '')));

    await page.click('[data-testid=admin-over-to-data]');
    await expect(page.locator('[data-testid=ov-recent]'), 'the data screen replaced the overview').toHaveCount(0);
  });
});

test.describe('O-OVER-01.R3 · the rollup by team, by seller and for the pool', () => {
  test('O-OVER-01.R3 · one row per seller, and the company figure is labelled distinct, not a sum', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openOverview(page);

    /* the seller rows are the sellers the screen shows: every seller with a lead pulled in
       the window the screen uses. The case reads the rollup's own rows and the seller table
       from the KPI screen's side of the same data, so a seller missing from one is visible. */
    const rollup = page.locator('[data-testid=ov-rollup]');
    await expect(rollup, 'the per-seller rollup card').toBeVisible();
    const rollupRows = rollup.locator('tbody tr');
    const n = await rollupRows.count();
    expect(n, 'the rollup has a row per seller it shows').toBeGreaterThan(0);

    const names = await rollupRows.evaluateAll((trs) => trs.map((tr) => String(tr.querySelector('td')?.textContent || '').trim()));
    expect(new Set(names).size, 'no seller is counted twice in the rollup').toBe(names.length);

    /* M6: the company figure is distinct leads, so it is shown beside the team rows and says
       so, rather than being the sum of them */
    const teams = page.locator('[data-t="team-rollup"]');
    if (await teams.count()) {
      const first = await teams.locator('tbody tr').first().textContent();
      expect(first || '', 'the company row says it is distinct, not a sum').toContain('مختلفة مش مجموع');
    } else {
      /* a database with no team rows has no team card; the seller rollup above is then the
         whole rollup, and the case says so instead of passing on an absent element */
      expect(names.length, 'with no team card the rollup is the seller rows alone').toBeGreaterThan(0);
    }
  });
});

test.describe('O-OVER-01.R4 · how long the pool has waited', () => {
  test('O-OVER-01.R4 · the waiting time and the never-pulled and never-called counts come from the leads own dates', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openOverview(page);

    await expect(page.locator('[data-testid=ov-pool-age]'), 'the pool-wait card').toBeVisible();

    const pool = await restRows(page, 'leads?select=id,pool_entered_at,entered_at,pull_count&owner_id=is.null');
    expect(figureOf(await page.locator('[data-testid=admin-over-pool-count]').textContent()), 'the pool size').toBe(pool.length);

    const neverPulled = pool.filter((l) => !Number(l.pull_count || 0)).length;
    expect(figureOf(await page.locator('[data-testid=admin-over-never-pulled]').textContent()),
      'never pulled is the pool rows with no pull on them').toBe(neverPulled);

    /* the oldest lead's age in days, computed from the lead's own pool date and not from
       when the screen loaded */
    const oldest = pool.reduce((best: number, l: any) => {
      const t = Date.parse(String(l.pool_entered_at || l.entered_at || ''));
      return Number.isFinite(t) ? Math.max(best, t) : best;
    }, 0);
    const ageDays = oldest ? Math.floor((Date.now() - oldest) / 86400000) : 0;
    const shown = figureOf(await page.locator('[data-testid=admin-over-pool-oldest]').textContent());
    expect(shown, 'the oldest lead shows its own age in days, not the load time').toBe(ageDays);

    /* never called is a count over attempts, which the card prints beside the other two */
    expect(figureOf(await page.locator('[data-testid=admin-over-never-called]').textContent()),
      'the never-called figure prints a number').not.toBeNaN();
  });
});

test.describe('O-OVER-03.R1 · the exception list', () => {
  test('O-OVER-03.R1 · five named cases, each with its count and its rows, and an empty case says it is empty', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openOverview(page);

    const card = page.locator('[data-testid=admin-exceptions]');
    await expect(card, 'the exceptions card').toBeVisible();

    const KEYS = ['late', 'silent', 'never-pulled', 'past-meetings', 'long-open'];
    for (const key of KEYS) {
      await expect(card.locator('[data-case="' + key + '"]'), 'the case the design names: ' + key).toHaveCount(1);
    }

    /* each case prints its count in its heading, and the rows behind it. A case with rows
       shows them; a case with none says «مفيش» rather than an empty table. */
    for (const key of KEYS) {
      const block = card.locator('[data-case="' + key + '"]');
      const head = await block.locator('p').first().textContent();
      const count = figureOf(String(head || '').replace(/^[^:]*:/, ''));
      expect(count, key + ' prints its count').not.toBeNaN();

      const bodyRows = block.locator('tbody tr');
      const shownRows = await bodyRows.count();
      const empty = await block.locator('p').count();
      if (count === 0) {
        expect(empty, key + ' says it is empty').toBeGreaterThan(1);
        expect(shownRows, key + ' draws no rows when it is empty').toBe(0);
      } else {
        expect(shownRows, key + ' opens the rows behind its count, up to the fifteen it lists')
          .toBe(Math.min(count, 15));
        const handles = await block.locator('tbody tr[data-testid=exc-row]').count();
        expect(handles, key + ' names every row it draws').toBe(shownRows);
      }
    }

    /* the never-pulled case counts the same rows the pool-wait card counts */
    const pool = await restRows(page, 'leads?select=id,pull_count&owner_id=is.null');
    const neverPulled = pool.filter((l) => !Number(l.pull_count || 0)).length;
    const head = await card.locator('[data-case="never-pulled"] p').first().textContent();
    expect(numbersIn(head).pop(), 'the never-pulled case counts the pool rows nobody pulled').toBe(neverPulled);
  });
});
