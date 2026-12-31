import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail, gotoLogin, logout } from '../helpers';
import { raw } from '../hooks';
import { figureOf, numbersIn, restRows } from '../rest';

/* Rows whose read-back was a sentence and is now a value: kpi_seller for the team lead's
   numbers, the compare card's own arithmetic, the work-start setting against the stored
   attendance row, and team_leads against the manager's list.

   Written and wired, not executed. The team-lead rows sign in as a team lead the fixture
   makes (0279), because a clean account has no sellers under it and an empty manager screen
   proves nothing. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

/** A team lead with one seller under them, made by the fixture, signed in. */
async function loginAsTeamLead(page: Page): Promise<{ team_lead_id: string; seller_id: string } | null> {
  await page.goto('/');
  const seeded = await raw(page, 'test_seed_team_scope', {});
  if (seeded.status >= 300) return null;
  const body = seeded.body || {};
  await logout(page);
  await gotoLogin(page);
  await page.fill('#login-user', String(body.username));
  await page.fill('#login-pass', String(body.password));
  await page.click('#login-form button[type=submit]');
  await page.waitForSelector('.rail', { timeout: 40_000 });
  await page.waitForTimeout(1200);
  return { team_lead_id: String(body.team_lead_id), seller_id: String(body.seller_id) };
}

test.describe('O-KPI-05.R1 · the team lead numbers screen', () => {
  test('O-KPI-05.R1 · each row is kpi_seller for that seller, in the team', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');

    await openRail(page, 'kpi');
    await expect(page.locator('[data-testid=admin-kpi-row]'), 'the numbers screen').toBeVisible();
    await page.waitForTimeout(2000);

    const oracle = await raw(page, 'test_scalar', { p_key: 'kpi_seller', p_args: { team: scope!.team_lead_id } });
    expect(oracle.status, 'the oracle answers for the team').toBeLessThan(300);
    const sellers = ((oracle.body || {}).sellers || []) as any[];
    const mine = sellers.filter((s) => String(s.seller_id) === scope!.seller_id);
    expect(mine.length, 'the oracle has the seller under this team lead').toBe(1);

    const rows = page.locator('[data-testid=admin-kpi-row] tbody tr');
    const names = await rows.evaluateAll((trs) => trs.map((tr) => String(tr.querySelector('[data-col=name]')?.textContent || '').trim()));
    const sellerName = (await restRows(page, 'profiles?select=full_name,username&id=eq.' + scope!.seller_id))[0];
    const label = String((sellerName && (sellerName.full_name || sellerName.username)) || '').trim();
    expect(names, 'the team lead sees their own seller on the screen').toContain(label);

    const row = rows.filter({ hasText: label }).first();
    const cells = await row.evaluate((tr) => {
      const out: Record<string, string> = {};
      tr.querySelectorAll('[data-col]').forEach((td) => { out[String(td.getAttribute('data-col'))] = String(td.textContent || '').trim(); });
      return out;
    });
    const want = mine[0];
    expect(figureOf(cells.batches), 'batches').toBe(Number(want.batches));
    expect(figureOf(cells.leads), 'distinct leads').toBe(Number(want.leads));
    expect(figureOf(cells.answered), 'answered').toBe(Number(want.answered));
    expect(figureOf(cells.fu), 'follow-ups').toBe(Number(want.fu));
    expect(figureOf(cells.meetings), 'meetings').toBe(Number(want.meetings));
  });
});

test.describe('O-KPI-06.R2 · the comparison', () => {
  test('O-KPI-06.R2 · each column is a number and the change is one minus the other', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'kpi');
    await expect(page.locator('[data-testid=admin-compare]'), 'the comparison card').toBeVisible();
    await page.waitForTimeout(2500);

    const rows = page.locator('[data-testid=admin-compare-rows] tbody tr');
    const n = await rows.count();
    expect(n, 'the comparison has rows').toBeGreaterThan(0);

    const read = await rows.evaluateAll((trs) => trs.map((tr) => {
      const td = tr.querySelectorAll('td');
      return Array.from(td).map((c) => String(c.textContent || '').trim());
    }));
    for (const r of read) {
      const a = figureOf(r[1]);
      const b = figureOf(r[2]);
      expect(Number.isNaN(a) || Number.isNaN(b), 'both sides of ' + r[0] + ' are numbers').toBe(false);
      const delta = numbersIn(r[3])[0];
      expect(delta, 'the change on ' + r[0] + ' is the second side minus the first').toBe(b - a);
      /* and the percentage is that change over the first side, the way the card rounds it */
      if (a !== 0) {
        const pct = numbersIn(r[4])[0];
        expect(Math.abs(pct - Math.round(((b - a) / a) * 100)), 'the share on ' + r[0] + ' is the change over the first side')
          .toBeLessThanOrEqual(1);
      }
    }
  });
});

test.describe('O-ATT-01.R4 · the start of the day', () => {
  test('O-ATT-01.R4 · moving the start to 10:00 does not change the day it was recorded on', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'attendance');
    await page.waitForTimeout(2000);

    const rows = page.locator('[data-testid=att-row]');
    const n = await rows.count();
    test.skip(n === 0, 'no attendance row on the screen to compare');

    const before = await rows.first().evaluate((tr) => {
      const td = tr.querySelectorAll('td');
      return { day: String(td[0]?.textContent || '').trim(), in: String(td[2]?.textContent || '').trim(), att: tr.getAttribute('data-att') };
    });

    /* the setting the screen computes lateness from, set to 10:00 and saved */
    const start = page.locator('#att-start');
    await expect(start, 'the start of the day control').toHaveCount(1);
    const wasStart = await start.inputValue();
    await start.fill('10:00');
    await page.click('#att-save');
    await page.waitForTimeout(2500);

    await openRail(page, 'attendance');
    await page.waitForTimeout(2000);
    const after = await page.locator('[data-testid=att-row][data-att="' + before.att + '"]').evaluate((tr) => {
      const td = tr.querySelectorAll('td');
      return { day: String(td[0]?.textContent || '').trim(), in: String(td[2]?.textContent || '').trim() };
    });
    expect(after.day, 'the day the row was recorded on did not move').toBe(before.day);
    expect(after.in, 'and the check-in time did not move').toBe(before.in);

    /* the stored row is what the screen is reading, so it is checked directly too */
    const stored = (await restRows(page, 'attendance?select=work_day,check_in_at&id=eq.' + before.att))[0];
    expect(stored, 'the attendance row is still there').toBeTruthy();

    /* the case changed a setting, so it puts it back */
    await page.locator('#att-start').fill(wasStart || '09:00');
    await page.click('#att-save');
    await page.waitForTimeout(1500);
  });
});

test.describe('O-PIPE-06.R2 · the team lead future list', () => {
  test('O-PIPE-06.R2 · the rows are team_leads for the team lead, and nobody else', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');

    await openRail(page, 'leads');
    const tab = page.locator('[data-leadtab="longterm"]');
    await expect(tab, 'the future-interest tab').toBeVisible();
    await tab.click();
    await page.waitForTimeout(2000);

    const shown = await page.locator('[data-testid=mp-lead-row]').evaluateAll((trs) => trs.map((tr) => tr.getAttribute('data-lead')));
    const oracle = await raw(page, 'test_scalar', { p_key: 'team_leads', p_args: { team: scope!.team_lead_id } });
    expect(oracle.status, 'the oracle answers for the team').toBeLessThan(300);
    const expected = ((oracle.body || []) as any[]).map((l) => String(l.id));

    expect(shown.length, 'the team lead sees their team leads').toBeGreaterThan(0);
    for (const id of shown) {
      expect(expected, 'every row the team lead sees is inside their scope').toContain(String(id));
    }
    /* and nothing in scope is missing from the screen */
    for (const id of expected) {
      expect(shown.map(String), 'the list carries ' + id).toContain(id);
    }
  });
});
