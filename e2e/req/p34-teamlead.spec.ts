import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { gotoLogin, logout } from '../helpers';
import { raw } from '../hooks';
import { restRows } from '../rest';

/* The four team-lead cells that were recorded as not testable for want of an account. The
   fixture makes the account - a team lead with one seller under them and leads with work on
   them - and the case signs in as it.

   Written and wired, not executed. R5 (a label change, a request decided and a reassignment
   inside the team) has no case here yet: the three actions live on three different screens and
   two of them need a request addressed to the team lead, which the fixture does not make. That
   is named in the report rather than covered by a case that would assert a screen it never
   drove. */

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

async function oracleTeam(page: Page, teamId: string): Promise<any[]> {
  const res = await raw(page, 'test_scalar', { p_key: 'team_leads', p_args: { team: teamId } });
  expect(res.status, 'the oracle answers for the team').toBeLessThan(300);
  return (res.body || []) as any[];
}

/** Every lead row the team lead can see, across the pipeline tabs that carry them. */
async function visibleLeads(page: Page): Promise<{ tab: string; id: string; text: string }[]> {
  const out: { tab: string; id: string; text: string }[] = [];
  for (const tab of ['batch', 'follow', 'meet', 'done', 'campaign', 'longterm']) {
    const t = page.locator('[data-leadtab="' + tab + '"]');
    if (!(await t.count())) continue;
    await t.click().catch(() => {});
    await page.waitForTimeout(1200);
    const rows = await page.locator('[data-testid=mp-lead-row]').evaluateAll((trs) => trs.map((tr) => ({
      id: String(tr.getAttribute('data-lead') || ''),
      text: String(tr.textContent || ''),
    })));
    for (const r of rows) out.push({ tab, ...r });
  }
  return out;
}

test.describe('O-PIPE-07.R2 · a team lead never sees another team', () => {
  test('O-PIPE-07.R2 · every row on the team lead screens is inside their scope', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');
    const expected = await oracleTeam(page, scope!.team_lead_id);
    test.skip(expected.length === 0, 'the team lead has no leads in scope to look at');

    const rows = await visibleLeads(page);
    expect(rows.length, 'the team lead sees their team rows').toBeGreaterThan(0);

    const inside = new Set(expected.map((l) => String(l.id)));
    const outside = rows.filter((r) => !inside.has(r.id));
    expect(outside.map((r) => r.id + ' on ' + r.tab), 'no row comes from outside the team').toEqual([]);
  });
});

test.describe('O-PIPE-07.R4 · the team rows carry their work', () => {
  test('O-PIPE-07.R4 · each visible row is the lead the oracle has, with its contact and its attempts', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');
    const expected = await oracleTeam(page, scope!.team_lead_id);
    test.skip(expected.length === 0, 'the team lead has no leads in scope to look at');

    const rows = await visibleLeads(page);
    expect(rows.length, 'the team lead sees their team rows').toBeGreaterThan(0);

    const byId = new Map(expected.map((l) => [String(l.id), l]));
    for (const row of rows) {
      const lead = byId.get(row.id);
      expect(lead, 'row ' + row.id + ' is a lead in the team scope').toBeTruthy();
      /* the contact data and the attempt count the requirement names are on the row */
      expect(row.text.replace(/\s/g, ''), 'row ' + row.id + ' shows the phone').toContain(String(lead.phone || '').replace(/\s/g, ''));
      if (Number(lead.attempts) > 0) {
        expect(row.text, 'row ' + row.id + ' shows its attempt count').toContain(String(lead.attempts));
      }
    }
  });
});

test.describe('O-PIPE-07.R6 · a team lead cannot change a result or a note', () => {
  test('O-PIPE-07.R6 · the control refuses, the note is unchanged, and the refusal carries its code', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');

    const rows = page.locator('[data-testid=mp-lead-row]');
    const tab = page.locator('[data-leadtab="longterm"]');
    if (await tab.count()) { await tab.click(); await page.waitForTimeout(1500); }
    test.skip((await rows.count()) === 0, 'the team lead future list is empty');

    const first = rows.first();
    const leadId = String(await first.getAttribute('data-lead'));
    const before = (await restRows(page, 'leads?select=future_note&id=eq.' + leadId))[0];
    const edit = first.locator('[data-testid=mp-future-edit]');
    test.skip((await edit.count()) === 0, 'no note control on the team lead row');

    const box = first.locator('[data-lt-note]');
    if (await box.count()) await box.fill('QA team lead refusal');
    await edit.click();
    await page.waitForTimeout(2000);

    const toast = page.locator('[data-testid=toast][data-code]');
    await expect(toast, 'the refusal carries a code on the toast').toHaveCount(1);
    expect(String(await toast.getAttribute('data-code')), 'and the code is a refusal').toContain('refused');

    const after = (await restRows(page, 'leads?select=future_note&id=eq.' + leadId))[0];
    expect(after && after.future_note, 'the note is exactly what it was').toEqual(before ? before.future_note : null);
  });
});
