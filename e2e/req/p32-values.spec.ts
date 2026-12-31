import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, openRail, gotoLogin, logout } from '../helpers';
import { restRows, restCount, figureOf } from '../rest';

/* Two rows whose read-back was a sentence and is now a value the product already holds:
   the requests badge counts contact_requests at 'pending', and the org chart is drawn from
   profiles.team_lead_id - each node carries data-org, so the chart's own attributes say who
   sits under whom.

   Written and wired, not executed. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

async function openRequests(page: Page): Promise<void> {
  await login(page, 'owner');
  await openRail(page, 'requests');
  await page.waitForTimeout(1500);
}

test.describe('S-REQ-03.R2 · the badge on the requests rail', () => {
  test('S-REQ-03.R2 · the badge number is the pending requests and nothing else', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openRequests(page);

    const pending = await restCount(page, 'contact_requests?select=id&status=eq.pending');
    const badge = page.locator('.rail button[data-stab="requests"] .rail-badge');

    if (pending === 0) {
      /* no badge rather than a zero: an empty count is not shown, which is what the screen
         does for every other badge */
      await expect(badge, 'no pending request means no badge').toHaveCount(0);
      return;
    }
    await expect(badge, 'a pending request puts a badge on the rail').toHaveCount(1);
    expect(figureOf(await badge.first().textContent()), 'the badge is the pending count').toBe(pending);
  });
});

test.describe('S-REQ-03.R3 · the popup does not repeat after a dismissal', () => {
  test('S-REQ-03.R3 · dismissed once, and still gone after a reload', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openRequests(page);

    const pending = await restCount(page, 'contact_requests?select=id&status=eq.pending');
    test.skip(pending === 0, 'no pending request, so there is no popup to dismiss');

    /* the popup opens from the rail button; if it is already open, close it and reopen */
    await page.click('.rail button[data-stab="requests"]');
    await page.waitForTimeout(1200);
    const pop = page.locator('#rq-pop');
    test.skip((await pop.count()) === 0, 'the requests screen did not open the popup for this account');
    await expect(pop, 'the popup is open').toBeVisible();

    await page.click('#rqp-close');
    await expect(pop, 'dismissed').toHaveCount(0);

    await page.reload();
    await page.waitForTimeout(2500);
    await expect(page.locator('#rq-pop'), 'and it does not come back on its own after a reload').toHaveCount(0);
  });
});

test.describe('O-USERS-04.R2 · every user under their manager', () => {
  test('O-USERS-04.R2 · the chart nesting is profiles.team_lead_id, node for node', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'users');
    await expect(page.locator('[data-testid=org-node]').first(), 'the chart').toBeVisible();
    await page.waitForTimeout(1200);

    const chart = await page.locator('[data-testid=org-node]').evaluateAll((nodes) => nodes.map((n) => {
      const id = n.getAttribute('data-org') || '';
      const parent = n.parentElement ? n.parentElement.closest('[data-org]') : null;
      return { id, under: parent ? parent.getAttribute('data-org') : null };
    }));
    expect(chart.length, 'the chart draws somebody').toBeGreaterThan(0);

    const people = await restRows(page, 'profiles?select=id,team_lead_id,full_name,active&order=full_name');
    const byId = new Map(people.map((p) => [String(p.id), p]));

    for (const node of chart) {
      const person = byId.get(node.id);
      expect(person, 'every node on the chart is a profile').toBeTruthy();
      /* the chart may hide an inactive manager's branch, so an active user whose manager is
         missing from the chart is a finding, not a pass */
      const mgr = person && person.team_lead_id ? String(person.team_lead_id) : null;
      if (mgr && !chart.some((n) => n.id === mgr)) {
        expect(person.active === false, 'a user under a manager the chart does not draw must be inactive').toBe(true);
        continue;
      }
      expect(node.under, 'user ' + (person && person.full_name) + ' sits under their N+1').toBe(mgr);
    }
  });
});

test.describe('O-USERS-04.R3 · a manager change made on the chart', () => {
  test('O-USERS-04.R3 · a user dropped on a new manager reads back on the profile after a reload', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'users');
    await expect(page.locator('[data-testid=org-node]').first(), 'the chart').toBeVisible();
    await page.waitForTimeout(1200);

    const people = await restRows(page, 'profiles?select=id,team_lead_id,full_name,role_code,active&order=full_name');
    const active = people.filter((p) => p.active !== false && p.role_code !== 'owner');
    /* a mover with a manager to restore afterwards, and a new manager that is not already
       their manager and not inside their own branch (the chart refuses a loop) */
    const mover = active.find((p) => p.team_lead_id) || active[0];
    const target = active.find((p) => p.id !== mover.id && p.id !== mover.team_lead_id && p.team_lead_id !== mover.id);
    test.skip(!mover || !target, 'the chart has no pair to move');

    const before = mover.team_lead_id ? String(mover.team_lead_id) : null;

    /* the chart's own handlers, fired with a real DataTransfer: a synthesised mouse drag does
       not raise the HTML5 drag events this screen listens to */
    await page.evaluate(({ src, dst }) => {
      const s = document.querySelector('[data-org="' + src + '"]') as HTMLElement | null;
      const d = document.querySelector('[data-org="' + dst + '"]') as HTMLElement | null;
      if (!s || !d) throw new Error('chart nodes missing');
      const dt = new DataTransfer();
      s.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: dt }));
      d.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      d.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      s.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: dt }));
    }, { src: String(mover.id), dst: String(target.id) });
    await page.waitForTimeout(2500);

    await page.reload();
    await page.waitForTimeout(2500);
    const after = (await restRows(page, 'profiles?select=team_lead_id&id=eq.' + mover.id))[0];
    expect(after && after.team_lead_id, 'the profile carries the new manager').toBe(String(target.id));

    /* and the chart draws it there after the reload, which is what the row asks */
    const under = await page.locator('[data-testid=org-node][data-org="' + mover.id + '"]').evaluate((n) => {
      const p = n.parentElement ? n.parentElement.closest('[data-org]') : null;
      return p ? p.getAttribute('data-org') : null;
    });
    expect(under, 'the node sits under the new manager on the chart').toBe(String(target.id));

    /* the case moved a real person, so it puts them back */
    const restored = await page.evaluate(async ({ id, mgr }) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (raw) { try { const j = JSON.parse(raw); tok = j.access_token || null; } catch { tok = null; } }
      const r = await fetch(cfg.url + '/rest/v1/profiles?id=eq.' + id, {
        method: 'PATCH',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ team_lead_id: mgr }),
      });
      return r.status;
    }, { id: String(mover.id), mgr: before });
    expect(restored, 'the manager the case changed was put back').toBeLessThan(300);
  });
});
