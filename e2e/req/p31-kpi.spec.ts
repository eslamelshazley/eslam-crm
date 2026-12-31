import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail } from '../helpers';
import { figureOf, numbersIn, rest, restRows } from '../rest';

/* O-KPI, written against the handles build 0021 paints: the funnel steps, the result-mix
   rows, and the target and actual cells of the targets table.

   Written and wired, not executed. The funnel and the mix are read as the screen prints
   them and checked for internal consistency against the numbers beside them and against the
   seller rows the same screen draws; the target case writes one target through the screen,
   reads it back from the targets table, and removes it again. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function openKpi(page: Page): Promise<void> {
  await login(page, 'owner');
  await openRail(page, 'kpi');
  await expect(page.locator('[data-testid=admin-kpi]'), 'the KPI screen').toBeVisible();
  await page.waitForTimeout(1500);
}

test.describe('O-KPI-03.R1 · the funnel', () => {
  test('O-KPI-03.R1 · six steps, and every rate is the two counts beside it divided', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openKpi(page);

    const steps = page.locator('[data-testid=funnel-step]');
    await expect(steps, 'the six steps from pulled lead to sale').toHaveCount(6);

    const rows = await steps.evaluateAll((trs) => trs.map((tr) => {
      const td = tr.querySelectorAll('td');
      return { stage: String(td[0]?.textContent || '').trim(), count: td[1] ? String(td[1].textContent || '') : '', rate: td[2] ? String(td[2].textContent || '') : '' };
    }));

    expect(rows[0].stage, 'the funnel starts at the pulled lead').toContain('سحب');
    expect(rows[5].stage, 'and ends at the sale').toContain('بيعة');

    /* M7: a rate is the step's count over the step above it, in one range. The first step has
       no step above it, so it carries a dash rather than a made-up rate. */
    expect(rows[0].rate.trim(), 'the first step has no rate above it').toMatch(/^[—–-]?$/);
    for (let i = 1; i < rows.length; i++) {
      const above = figureOf(rows[i - 1].count);
      const here = figureOf(rows[i].count);
      expect(Number.isNaN(above) || Number.isNaN(here), 'both counts are numbers at step ' + rows[i].stage).toBe(false);
      const expected = above ? Math.round((here / above) * 100) : 0;
      const shown = numbersIn(rows[i].rate)[0];
      expect(Number.isFinite(shown), 'step ' + rows[i].stage + ' prints a rate').toBe(true);
      expect(Math.abs(shown - expected), 'step ' + rows[i].stage + ' rate is its count over the step above, in the same range')
        .toBeLessThanOrEqual(1);
    }

    /* one range for the whole funnel: changing it re-reads every step, and the rates still
       divide the counts beside them. The counts themselves are data, so the case does not
       assert that they changed, only that the same rule holds in the other range. */
    const before = await page.locator('[data-testid=admin-kpi-window]').textContent();
    await page.click('[data-testid=admin-kpi-range-30]');
    await page.waitForTimeout(1800);
    const after = await page.locator('[data-testid=admin-kpi-window]').textContent();
    expect(after, 'the range the screen reads is printed above the figures').not.toBe(before);

    const rows30 = await page.locator('[data-testid=funnel-step]').evaluateAll((trs) => trs.map((tr) => {
      const td = tr.querySelectorAll('td');
      return { count: String(td[1]?.textContent || ''), rate: String(td[2]?.textContent || '') };
    }));
    for (let i = 1; i < rows30.length; i++) {
      const above = figureOf(rows30[i - 1].count);
      const here = figureOf(rows30[i].count);
      const expected = above ? Math.round((here / above) * 100) : 0;
      expect(Math.abs(numbersIn(rows30[i].rate)[0] - expected), 'the rate still divides the two counts in the 30-day range')
        .toBeLessThanOrEqual(1);
    }
  });
});

test.describe('O-KPI-03.R2 · the result mix per seller', () => {
  test('O-KPI-03.R2 · a seller row shows the count of each result it recorded, without opening a lead', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openKpi(page);

    const rows = page.locator('[data-testid=admin-kpi-row] tbody tr');
    const n = await rows.count();
    expect(n, 'the screen has a row per seller').toBeGreaterThan(0);

    const read = await rows.evaluateAll((trs) => trs.map((tr) => {
      const name = String(tr.querySelector('[data-col=name]')?.textContent || '').trim();
      const leads = String(tr.querySelector('[data-col=leads]')?.textContent || '');
      const mix = String(tr.querySelector('[data-col=mix]')?.textContent || '');
      return { name, leads, mix };
    }));

    let sellersWithLeads = 0;
    for (const r of read) {
      const leads = figureOf(r.leads);
      if (leads > 0) sellersWithLeads++;
      expect(r.mix.trim(), 'seller ' + r.name + ' carries a result mix in its own row').not.toBe('');
      /* the mix is a set of counts over the leads in the range, so its numbers add up to the
         seller's own lead count: a seller burning leads on two results shows both, and the
         row can be read without opening a lead */
      const parts = numbersIn(r.mix);
      expect(parts.length, 'seller ' + r.name + ' names at least one result with its count').toBeGreaterThan(0);
      if (leads > 0) {
        expect(parts.reduce((a, b) => a + b, 0), 'seller ' + r.name + ' result counts add up to their leads in the range').toBe(leads);
      }
    }
    expect(sellersWithLeads, 'at least one seller worked leads in the range the screen reads').toBeGreaterThan(0);
  });
});

test.describe('O-KPI-06.R1 · a target against its actual', () => {
  test('O-KPI-06.R1 · a saved target reads back with its actual and the share met', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openKpi(page);

    const month = await page.inputValue('[data-testid=admin-targets-month]');
    const period = month + '-01';

    /* a seller-scoped meetings target, saved through the control the screen offers */
    const scope = page.locator('[data-testid=admin-targets-scope]');
    const options = await scope.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
    const sellerId = options.find((v) => v && v !== 'company');
    expect(sellerId, 'the scope offers a seller to set a target for').toBeTruthy();
    await scope.selectOption(String(sellerId));
    await page.selectOption('[data-testid=admin-targets-metric]', 'meetings');
    await page.fill('[data-testid=admin-targets-value]', '40');
    await page.click('[data-testid=admin-targets-save]');
    await page.waitForTimeout(1800);

    /* the row the save wrote, read from the table the design names */
    const saved = await restRows(page,
      'targets?select=id,scope,seller_id,period_month,metric,target_value&scope=eq.seller&seller_id=eq.' +
      encodeURIComponent(String(sellerId)) + '&metric=eq.meetings&period_month=eq.' + period);
    expect(saved.length, 'one target row for the seller, the month and the metric').toBe(1);
    expect(Number(saved[0].target_value), 'the row holds the value the screen took').toBe(40);

    /* the table shows the target and the actual beside it, and the share is the one divided
       by the other, rounded the way the screen rounds it */
    const row = page.locator('[data-testid=admin-targets-row] tbody tr').filter({ has: page.locator('[data-testid=kpi-target]') }).first();
    await expect(row, 'the saved target is a row in the table').toBeVisible();
    const target = figureOf(await row.locator('[data-testid=kpi-target]').textContent());
    const actual = figureOf(await row.locator('[data-testid=kpi-actual]').textContent());
    expect(target, 'the row shows the target it holds').toBe(40);
    expect(Number.isNaN(actual), 'the row shows the actual for the month').toBe(false);

    const share = await row.locator('[data-t=target]').textContent();
    const expectedShare = Math.round((actual / 40) * 1000) / 10;
    expect(numbersIn(share)[0], 'the share met is the actual over the target, as the screen rounds it')
      .toBeCloseTo(expectedShare, 1);

    /* the case put the row there, so it takes it out again: a target left behind would change
       the next run's figures */
    const del = await rest(page, 'targets?id=eq.' + saved[0].id, { method: 'DELETE' });
    if (del.status >= 300) {
      test.info().annotations.push({ type: 'left-behind', description: 'the target row ' + saved[0].id + ' could not be removed: HTTP ' + del.status });
    }
  });
});
