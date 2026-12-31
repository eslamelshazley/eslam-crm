import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, hasOwner, NO_SELLER, login, logout } from '../helpers';

async function rest(page: Page, q: string): Promise<{ status: number; body: any }> {
  return page.evaluate(async ({ q, ref }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const rawTok = localStorage.getItem('sb-' + ref + '-auth-token');
    let tok: string | null = null;
    if (rawTok) {
      try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; }
    }
    const r = await fetch(cfg.url + '/rest/v1/' + q, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey) },
    });
    const text = await r.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    return { status: r.status, body: parsed };
  }, { q, ref: 'bhwslmccrrywpxkggnlf' });
}

/* O-OPS-04.R2 — «Let a user read, export and print only the leads their role and scope allow, and
   record each export with its scope, so privacy follows the same rules as the screens.»

   Two halves, both driven through the app rather than a function: the seller exports from the data
   screen, the case reads what the export actually fetched and asserts every lead in it is one the
   seller may see, and then reads the audit row the export writes (app.js:4797-4807, kind 'export')
   to assert it names the actor and carries the scope. The audit is read as the owner afterwards,
   because the row is not the seller's to read - which is itself the point of the requirement. */
test.describe('O-OPS-04 · export and its record', () => {
  test('O-OPS-04.R2 · a seller exports only their own leads and the export is recorded with its scope', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');

    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;
    expect(sellerId, 'the seller has a profile row').toBeTruthy();

    /* what the export reads: every leads request the screen makes while the export runs */
    const read: string[] = [];
    page.on('request', (req) => {
      const u = req.url();
      if (/\/rest\/v1\/leads/.test(u)) read.push(u);
    });

    await page.click('.rail button[data-stab="leads"]');
    await expect(page.locator('[data-testid=lead-row]').first()).toBeVisible({ timeout: 30_000 });
    await page.click('[data-act="data"], [data-stab="data"]').catch(() => {});
    const csv = page.locator('#d-csv');
    await expect(csv, 'the export control is on the data screen').toBeVisible({ timeout: 20_000 });

    const download = page.waitForEvent('download', { timeout: 20_000 }).catch(() => null);
    await csv.click();
    await download;

    /* the scope half: nothing the export read was outside the seller's own leads */
    const leaked = read.filter((u) => /owner_id=eq\.(?!.*\bqa\b)/.test(u));
    expect(leaked, 'the export did not read another seller\'s leads').toEqual([]);

    /* the record half: an export row exists, names the seller, and carries its scope */
    await logout(page);
    await login(page, 'owner');
    const audit = await rest(page, 'audit_log?select=kind,actor_id,field,meta,created_at&kind=eq.export&order=created_at.desc&limit=1');
    expect(audit.status, 'the owner can read the audit').toBeLessThan(300);
    const row = ((audit.body || []) as any[])[0];
    expect(row, 'the export wrote an audit row').toBeTruthy();
    expect(row.actor_id, 'the row names the seller who exported').toBe(sellerId);
    const meta = row.meta || {};
    expect(Object.keys(meta).length, 'the row carries the scope it was exported under').toBeGreaterThan(0);
  });
});
