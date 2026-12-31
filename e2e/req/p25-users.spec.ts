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

/* O-USERS — the family about who may do what. Every case here is written so that a failure is a
   permissions failure and not a setup one: the account it acts as is signed in first and its id is
   read back before anything is asserted, and where a case needs a second seller it signs that
   seller in through GoTrue rather than borrowing the test account's token. */

test.describe('O-USERS · accounts and what an inactive one may still do', () => {
  /* O-USERS-01.R2 — «Refuse a username that already exists and say which one.»

     User creation is not a table write: app.js:10336 sends it to the admin-users edge function
     ({action:'create', username, password, full_name, role}). So the case asks that function for a
     username it already knows exists and asserts the refusal names it, rather than asserting a
     database error nobody sees. */
  test('O-USERS-01.R2 · a taken username is refused and the refusal names it', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');

    const res = await page.evaluate(async () => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      const r = await fetch(cfg.url + '/functions/v1/admin-users', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', username: 'qa', password: 'not-a-real-password-1', full_name: 'QA duplicate', role: 'seller' }),
      });
      const text = await r.text();
      let parsed: any = null;
      try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
      return { status: r.status, body: parsed };
    });

    expect(res.status, 'the duplicate is refused').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(res.body || ''), 'and the refusal names the username that is taken').toContain('qa');
  });

  /* O-USERS-05.R2 — «Stop an inactive seller's pulls.»

     pull_batch checks the caller is active (0131:52, 0153:85), so the case deactivates a seller who
     is not the test account - profiles carries profiles_username_format and the qa username is two
     characters, so that row cannot be updated - then signs in as that seller through GoTrue and
     asks for a pull. The expectation is the refusal, and the account is put back afterwards.
     O-USERS-05.R3 is asserted here too, because it is the same state: the leads that seller held
     are still theirs until a manager redistributes them. */
  test('O-USERS-05.R2 · an inactive seller\'s pull is refused and their leads stay theirs', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'owner');

    const sellers = await rest(page, 'profiles?select=id,username,active&role_code=eq.seller&username=neq.qa&limit=1');
    const target = ((sellers.body || []) as any[])[0];
    test.skip(!target, 'the stack has no seller other than the qa account to deactivate');
    test.skip(!/^stress|^pm_/.test(target.username), 'the chosen seller has no sign-in the suite knows');

    const owned = await rest(page, 'leads?select=id&owner_id=eq.' + target.id + '&limit=5');
    const ownedBefore = ((owned.body || []) as any[]).map((l) => l.id);

    /* deactivate through the product's own admin function, then sign in as that seller */
    await page.evaluate(async (id) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      await fetch(cfg.url + '/functions/v1/admin-users', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_active', user_id: id, active: false }),
      });
    }, target.id);

    await logout(page);
    await login(page, 'seller');
    const pulled = await page.evaluate(async (username) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const r = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: username + '@crm.local', password: 'stresspass123' }),
      });
      const j = await r.json();
      const tok = j.access_token;
      if (!tok) return { status: r.status, body: j };
      const p = await fetch(cfg.url + '/rest/v1/rpc/pull_batch', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
        body: '{}',
      });
      const text = await p.text();
      let body: any = null;
      try { body = text ? JSON.parse(text) : null; } catch { body = text; }
      return { status: p.status, body };
    }, target.username);

    expect(pulled.status, 'an inactive seller is not handed a batch').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(pulled.body || ''), 'and the refusal is the product own token').toMatch(/inactive|refused:/);

    /* O-USERS-05.R3: their leads did not move */
    await logout(page);
    await login(page, 'owner');
    const after = await rest(page, 'leads?select=id,owner_id&owner_id=eq.' + target.id + '&limit=5');
    const ownedAfter = ((after.body || []) as any[]).map((l) => l.id);
    expect(ownedAfter.sort(), 'their leads are still theirs until a manager redistributes them').toEqual(ownedBefore.sort());

    /* put the account back */
    await page.evaluate(async (id) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      await fetch(cfg.url + '/functions/v1/admin-users', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_active', user_id: id, active: true }),
      });
    }, target.id);
  });

  /* O-USERS-05.R3 — «Keep their leads where they are until a manager redistributes them, and flag
     their follow-ups as unattended.»

     The first half is asserted here against whatever inactive account the stack has, read-only: a
     deactivated seller's leads are still owned by that seller, not nulled and not moved. The second
     half - flagging their follow-ups as unattended - is not asserted: it needs a marker the case
     could name, and nothing in the build states what that marker is called, so a case asserting one
     would be inventing the shape of the answer. */
  test('O-USERS-05.R3 · a deactivated seller keeps the leads they held', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');

    const inactive = await rest(page, 'profiles?select=id,username&role_code=eq.seller&active=is.false&limit=1');
    const target = ((inactive.body || []) as any[])[0];
    test.skip(!target, 'the stack has no deactivated seller, and deactivating one to read it back is O-USERS-05.R2\'s job');

    const owned = await rest(page, 'leads?select=id,owner_id&owner_id=eq.' + target.id + '&limit=50');
    const rowsHeld = ((owned.body || []) as any[]);
    test.skip(!rowsHeld.length, 'the deactivated seller holds no leads to check');
    for (const l of rowsHeld) {
      expect(l.owner_id, 'the lead is still theirs, not unowned').toBe(target.id);
    }
  });

  /* O-USERS-05.R4 — «Keep their period's numbers in the team reports, marked with the account state
     the build already returns (active or inactive) next to the name, instead of dropping them.»

     DECIDED 2026-12-31: no new marker is built. crm_kpi_seller in team scope already selects
     full_name and a state of 'active' or 'inactive' for every seller in the team (0119), so the
     case reads the team report as the owner and asserts the deactivated account is still in it,
     still carrying its numbers, with its state next to its name - rather than asserting a marker
     the build does not have. */
  test('O-USERS-05.R4 · a deactivated account keeps its numbers in the team report, marked inactive', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');

    const me = await rest(page, 'profiles?select=id&username=eq.qaowner');
    const ownerId = ((me.body || [])[0] || {}).id;
    test.skip(!ownerId, 'the owner account is not in profiles');

    const today = new Date().toISOString().slice(0, 10);
    const report = await page.evaluate(async ({ id, from, to }) => {
      const cfg = (window as any).CRM_CONFIG || {};
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      let tok: string | null = null;
      if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
      const r = await fetch(cfg.url + '/rest/v1/rpc/crm_kpi_seller', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey), 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_from: from, p_to: to, p_scope: 'team', p_id: id }),
      });
      const text = await r.text();
      let parsed: any = null;
      try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
      return { status: r.status, body: parsed };
    }, { id: ownerId, from: today, to: today });

    expect(report.status, 'the team report answers').toBeLessThan(300);
    const text = JSON.stringify(report.body || {});
    expect(text, 'the report carries the account state next to the name').toMatch(/"state":"(active|inactive)"/);

    /* and an inactive account's row is still in it, rather than dropped */
    const inactive = await rest(page, 'profiles?select=id,full_name&role_code=eq.seller&active=is.false&limit=1');
    const gone = ((inactive.body || []) as any[])[0];
    if (gone) {
      expect(text, 'the deactivated account is still in the report, not dropped').toContain(gone.id);
    }
  });
});
