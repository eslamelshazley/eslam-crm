import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, hasSeller, NO_SELLER, login, logout } from '../helpers';
import { raw } from '../hooks';

/* S-REQ-02.R3 and R4: the decision and who may make it.
   A request is a `contact_requests` row; the decision goes through crm_decide_request, which writes
   the author and the time, and the role rule is the function's own. Written and wired, not run. */

async function rest(page: Page, path: string, init?: { method?: string; body?: string; prefer?: string }) {
  return page.evaluate(async ({ path, init }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    let tok: string | null = null;
    if (rawTok) { try { const j = JSON.parse(rawTok); tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null; } catch { tok = null; } }
    const r = await fetch(cfg.url + '/rest/v1/' + path, {
      method: (init && init.method) || 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + (tok || cfg.anonKey),
        'Content-Type': 'application/json',
        ...(init && init.prefer ? { Prefer: init.prefer } : {}),
      },
      body: init && init.body ? init.body : undefined,
    });
    const text = await r.text();
    let body: any = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    return { status: r.status, body };
  }, { path, init });
}

async function pendingRequest(page: Page): Promise<any> {
  return ((await rest(page, 'contact_requests?select=id,status,lister_id,requester_id&status=eq.pending&limit=1')).body || [])[0] || null;
}

test.describe('S-REQ-02 · the decision and its author', () => {
  test('S-REQ-02.R3 · a decided request carries who decided it and when', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');
    const req = await pendingRequest(page);
    test.skip(!req, 'no pending request on the stack to decide');

    const decided = await raw(page, 'crm_decide_request', { p_request_id: req.id, p_approve: true });
    expect(decided.status, 'the decision is recorded').toBeLessThan(300);

    const after = ((await rest(page, 'contact_requests?select=status,decided_by,decided_at&id=eq.' + req.id)).body || [])[0];
    expect(after.status, 'the request is no longer pending').not.toBe('pending');
    expect(after.decided_by, 'it carries the author of the decision').toBeTruthy();
    expect(after.decided_at, 'and the time').toBeTruthy();
  });

  test('S-REQ-02.R4 · a seller who is neither the lister nor a manager cannot decide', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const meId = ((me.body || [])[0] || {}).id;
    const req = await pendingRequest(page);
    test.skip(!req, 'no pending request on the stack');
    /* a request put to someone else is the one this row is about; the qa seller's own would be
       decidable and would prove the opposite */
    test.skip(req.lister_id === meId || req.requester_id === meId, 'the pending request belongs to this seller, so it is not the refusal case');

    const refused = await raw(page, 'crm_decide_request', { p_request_id: req.id, p_approve: true });
    expect(refused.status, 'a seller who is neither cannot decide it').toBeGreaterThanOrEqual(400);
    const after = ((await rest(page, 'contact_requests?select=status&id=eq.' + req.id)).body || [])[0];
    expect(after.status, 'and the request is still pending').toBe('pending');
  });
});
