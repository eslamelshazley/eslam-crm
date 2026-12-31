import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail, gotoLogin, logout } from '../helpers';
import { raw } from '../hooks';
import { rest, restRows } from '../rest';

/* The campaign routing mode and the future-interest note: the mode is the owner's and the
   head of sales' and a team lead neither sees the control nor gets the write through; the
   note is the head of sales' and the owner's, and a team lead's attempt is refused with a code
   on the toast.

   Written and wired, not executed. The refusal is driven through the app on purpose: a bare
   RPC shows no toast, so a refusal read off the toast has to come from the control. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function openCampaign(page: Page): Promise<boolean> {
  await openRail(page, 'leads');
  const tab = page.locator('[data-leadtab="campaign"]');
  if (!(await tab.count())) return false;
  await tab.click();
  await page.waitForTimeout(2000);
  return (await page.locator('#camp-label').count()) > 0;
}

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

test.describe('O-PIPE-05.R6 · the campaign routing mode', () => {
  test('O-PIPE-05.R6 · the mode the card saves is the label mode, and it reads back', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    const campaigns = await restRows(page, 'labels?select=id,name,dist_mode,kind&kind=eq.campaign&limit=5');
    test.skip(campaigns.length === 0, 'no campaign label in this database to set a mode on');

    test.skip(!(await openCampaign(page)), 'the campaign card is not on this screen for this account');
    const label = campaigns[0];
    const was = label.dist_mode;

    await page.selectOption('#camp-label', String(label.id));
    await page.waitForTimeout(2000);
    const mode = page.locator('[data-testid=camp-mode]');
    await expect(mode, 'the routing mode control, on the campaign the card has selected').toHaveCount(1);

    /* round robin in priority order is the mode the item's accept names */
    await mode.selectOption('route');
    await page.click('#camp-mode-save');
    await page.waitForTimeout(2500);

    const after = (await restRows(page, 'labels?select=dist_mode&id=eq.' + label.id))[0];
    expect(after.dist_mode, 'the label carries the mode the card saved').toBe('route');

    /* the case changed a real campaign's routing, so it puts the old mode back */
    const restored = await rest(page, 'labels?id=eq.' + label.id, {
      method: 'PATCH',
      body: JSON.stringify({ dist_mode: was || 'none' }),
      prefer: 'return=minimal',
    });
    expect(restored.status, 'the mode the case changed was put back').toBeLessThan(300);
  });
});

test.describe('O-PIPE-05.R7 · the mode stays with the head of sales and the owner', () => {
  test('O-PIPE-05.R7 · a team lead sees no mode control, and the write is refused', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');

    const campaigns = await restRows(page, 'labels?select=id,dist_mode&kind=eq.campaign&limit=1');
    test.skip(campaigns.length === 0, 'no campaign label in this database');
    const was = campaigns[0].dist_mode;

    const opened = await openCampaign(page);
    if (opened) {
      /* the card is the team lead's own: the mode, the priority and the cap controls are not
         in it, and the per-lead distribution controls are */
      await expect(page.locator('[data-testid=camp-mode]'), 'a team lead has no routing mode control').toHaveCount(0);
      await expect(page.locator('#camp-mode-save'), 'and no way to save one').toHaveCount(0);
    }

    /* forcing it: the write the owner's card makes, attempted on the team lead's session */
    const forced = await rest(page, 'labels?id=eq.' + campaigns[0].id, {
      method: 'PATCH',
      body: JSON.stringify({ dist_mode: 'share' }),
      prefer: 'return=minimal',
    });
    expect(forced.status, 'a team lead cannot write the mode').toBeGreaterThanOrEqual(300);

    const after = (await restRows(page, 'labels?select=dist_mode&id=eq.' + campaigns[0].id))[0];
    expect(after.dist_mode, 'and the mode is unchanged').toBe(was);
  });
});

test.describe('O-PIPE-06.R3 · the future-interest note', () => {
  test('O-PIPE-06.R3 · the owner writes it and it reads back; a team lead is refused with a code', async ({ page }) => {
    const scope = await loginAsTeamLead(page);
    test.skip(!scope, 'the team-scope fixture is not in this database yet (0279)');

    await openRail(page, 'leads');
    const tab = page.locator('[data-leadtab="longterm"]');
    await expect(tab, 'the future-interest tab').toBeVisible();
    await tab.click();
    await page.waitForTimeout(2000);

    const rows = page.locator('[data-testid=mp-lead-row]');
    test.skip((await rows.count()) === 0, 'the team lead future list is empty');

    /* the team lead tries the control: the refusal has to come from the app, because a bare
       RPC shows no toast */
    const first = rows.first();
    const noteBox = first.locator('[data-lt-note]');
    const edit = first.locator('[data-testid=mp-future-edit]');
    test.skip((await edit.count()) === 0, 'no note control on the team lead future row');
    if (await noteBox.count()) await noteBox.fill('QA team lead attempt');
    await edit.click();
    await page.waitForTimeout(2000);

    const toast = page.locator('[data-testid=toast][data-code]');
    await expect(toast, 'the refusal carries a code').toHaveCount(1);
    expect(String(await toast.getAttribute('data-code')), 'and the code is the refusal').toContain('refused');

    const leadId = await first.getAttribute('data-lead');
    const kept = (await restRows(page, 'leads?select=future_note&id=eq.' + leadId))[0];
    expect(String(kept && kept.future_note || ''), 'nothing was written by the team lead').not.toBe('QA team lead attempt');

    /* the owner writes it, and it reads back on the lead */
    await login(page, 'owner');
    await openRail(page, 'leads');
    await page.locator('[data-leadtab="longterm"]').click();
    await page.waitForTimeout(2000);
    const ownerRow = page.locator('[data-testid=mp-lead-row][data-lead="' + leadId + '"]');
    test.skip((await ownerRow.count()) === 0, 'the owner future list does not carry that lead');
    const ownerNote = ownerRow.locator('[data-lt-note]');
    await ownerNote.fill('QA owner note ' + Date.now());
    const written = await ownerNote.inputValue();
    await ownerRow.locator('[data-testid=mp-future-edit]').click();
    await page.waitForTimeout(2500);

    const after = (await restRows(page, 'leads?select=future_note&id=eq.' + leadId))[0];
    expect(after.future_note, 'the owner note is the lead note').toBe(written);

    /* and the case put a real lead's note back to nothing, which is where it found it */
    await rest(page, 'leads?id=eq.' + leadId, { method: 'PATCH', body: JSON.stringify({ future_note: kept ? kept.future_note : null }), prefer: 'return=minimal' });
  });
});
