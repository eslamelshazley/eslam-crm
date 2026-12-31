import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login } from '../helpers';
import { raw } from '../hooks';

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

/* O-OPS-04.R1 — «Keep each data type for the period D7 gives it, and purge what is past it: the lead
   and its personal data 36 months after the last activity, with the attempts, meetings, details and
   audit rows that hang off it purged in the same pass.»

   crm_purge_retention takes p_dry_run, so the safe half of this is exact: a dry run reports what it
   would purge and writes nothing. That is asserted here, and the assertion is that the table is
   unchanged after it - a dry run that quietly deleted would be the worst possible bug in a function
   with this name.
   What this case cannot reach, and says so rather than narrowing: the 36-month boundary itself.
   Nothing in the suite can age a row, so there is no lead old enough to be in the purge set and none
   young enough to prove it was spared. The boundary is checked by hand on a copy of the data until
   a way to age a row exists. */
test.describe('O-OPS-04 · retention', () => {
  test('O-OPS-04.R1 · a dry run reports what it would purge and deletes nothing', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');

    const before = await rest(page, 'leads?select=id&limit=1');
    const countBefore = Number((await page.evaluate(async () => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      const r = await fetch(cfg.url + '/rest/v1/leads?select=id', { headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), Prefer: 'count=exact', Range: '0-0' } });
      const cr = r.headers.get('content-range') || '';
      const m = cr.match(/\/(\d+)/);
      return m ? m[1] : '';
    })) || -1);
    expect(before.status, 'the owner can read the leads').toBeLessThan(300);
    expect(countBefore, 'the lead count is readable before the dry run').toBeGreaterThanOrEqual(0);

    const dry = await raw(page, 'crm_purge_retention', { p_dry_run: true });
    expect(dry.status, 'the dry run answers').toBeLessThan(300);
    expect(dry.body, 'and it answers with a report').toBeTruthy();

    /* nothing was deleted by a dry run */
    const countAfter = Number(await page.evaluate(async () => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      const r = await fetch(cfg.url + '/rest/v1/leads?select=id', { headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), Prefer: 'count=exact', Range: '0-0' } });
      const cr = r.headers.get('content-range') || '';
      const m = cr.match(/\/(\d+)/);
      return m ? m[1] : '';
    }));
    expect(countAfter, 'a dry run deleted nothing').toBe(countBefore);
  });
});
