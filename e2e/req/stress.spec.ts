import { test, expect } from '../fixtures';
import type { Page } from '../fixtures';
import { login, hasSeller, NO_SELLER, ensureLeads } from '../helpers';

/* O-PERF-01 — the stress case. It is deliberately NOT part of the normal suite: it
   needs 50 sellers, 25,000 leads, a low-end Android profile on a 3G link and 25
   concurrent users, so it runs as its own command:

     E2E_STRESS=1 npm run test:stress

   The requirement is O-PERF-01.R1: the first screen in under 3 s, a list page in under
   2 s, a search in under 1 s and a lead's panel in under 1 s, measured on that profile,
   and "the normal suite is unchanged by it". So the case skips itself unless E2E_STRESS
   is 1: a run without the profile does not quietly measure a laptop on office wifi and
   report it as the stress result.

   What it measures, and from when to when. Each number is wall-clock on the page, from
   the action to the paint that proves the screen is there — the same thing a seller
   waits for, not a network timing that excludes the render:

     first screen   reload -> #screen-pipeline visible
     list page      the leads tab pressed -> the first row visible
     search         a term typed into #q -> a result item visible
     panel          a lead's name clicked -> its #det-<n> panel visible

   The numbers are printed and attached to the report as annotations, so a failure says
   which screen missed its budget and by how much. No threshold is asserted on a screen
   that could not be reached: the case fails first, with the reason. */

const RUN = process.env.E2E_STRESS === '1';
const PROFILE =
  process.env.E2E_STRESS_PROFILE ||
  '50 sellers, 25,000 leads, 25 concurrent users, a low-end Android phone on a 3G link';

const BUDGET = {
  first: 3000,
  list: 2000,
  search: 1000,
  panel: 1000
} as const;

type Name = keyof typeof BUDGET;

async function mark(page: Page, name: Name, ms: number): Promise<void> {
  const budget = BUDGET[name];
  test.info().annotations.push({
    type: 'perf',
    description: `${name}: ${ms} ms (budget ${budget} ms, ${ms <= budget ? 'inside' : 'OVER'})`
  });
  console.log(`O-PERF-01.R1 · ${name.padEnd(12)} ${String(ms).padStart(6)} ms · budget ${budget} ms`);
  expect(ms, `${name} took ${ms} ms on the stress profile; the requirement gives it ${budget} ms`).toBeLessThanOrEqual(budget);
}

test.describe('O-PERF-01 · the stress profile', () => {
  test.skip(!RUN, `the stress profile is not provisioned here (${PROFILE}); run with E2E_STRESS=1 against it`);
  test.skip(!hasSeller(), NO_SELLER);
  /* the profile is slow on purpose: a case that fails on the runner's own timeout would
     report "slow machine", not "over budget" */
  test.slow();

  test('O-PERF-01.R1 · the four numbers, on the profile the requirement names', async ({ page }) => {
    test.info().annotations.push({ type: 'profile', description: PROFILE });

    /* signing in is not one of the four numbers, so it is not measured */
    await login(page, 'seller');
    await expect(page.locator('#screen-pipeline, #seller')).toBeVisible();

    /* 1. the first screen */
    const tFirst = Date.now();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#screen-pipeline')).toBeVisible();
    await mark(page, 'first', Date.now() - tFirst);

    /* 2. a list page: the leads tab, painted with rows */
    await ensureLeads(page);
    const tList = Date.now();
    await page.locator('.rail button[data-stab="leads"]').click();
    await expect(page.locator('.lrow[data-lead]').first()).toBeVisible();
    await mark(page, 'list', Date.now() - tList);

    /* 3. a search: a term that exists, typed into the header box */
    const firstRow = page.locator('.lrow[data-lead]').first();
    const haystack = (await firstRow.getAttribute('data-search')) || '';
    const term = haystack.trim().split(/\s+/)[0] || '';
    expect(term, 'the first lead row carries nothing to search for').not.toBe('');
    const tSearch = Date.now();
    await page.fill('#q', term);
    await expect(page.locator('#q-res .q-item').first()).toBeVisible();
    await mark(page, 'search', Date.now() - tSearch);
    await page.fill('#q', '');
    await page.keyboard.press('Escape');

    /* 4. a lead's panel */
    await expect(firstRow).toBeVisible();
    const nameCell = firstRow.locator('.lname[data-open]').first();
    const tPanel = Date.now();
    await nameCell.click();
    await expect(page.locator('.ldetail:not([hidden])').first()).toBeVisible();
    await mark(page, 'panel', Date.now() - tPanel);
  });
});
