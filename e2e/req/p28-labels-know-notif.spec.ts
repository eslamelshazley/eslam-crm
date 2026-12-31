import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, hasSeller, NO_SELLER, login, logout } from '../helpers';

/* Labels, knowledge points and a user's own notification switches.
   Three families, six rows, all of them reads of a row the product writes, so the case drives the
   table the way the screen does and reads it back. Written and wired, not executed. */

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

test.describe('S-LABEL · a label is created, renamed and deleted whole', () => {
  test('S-LABEL-01.R1 · a label is created with its kind, renamed, then gone', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');
    const name = 'QA label ' + String(Date.now()).slice(-6);
    const made = await rest(page, 'labels', {
      method: 'POST', prefer: 'return=representation',
      body: JSON.stringify({ name, kind: 'list' }),
    });
    expect(made.status, 'the label is created').toBeLessThan(300);
    const id = (Array.isArray(made.body) ? made.body[0] : made.body || {}).id;
    expect(id, 'and the row answers with its id').toBeTruthy();

    const renamed = await rest(page, 'labels?id=eq.' + id, {
      method: 'PATCH', prefer: 'return=representation',
      body: JSON.stringify({ name: name + ' renamed' }),
    });
    expect(renamed.status, 'the label is renamed').toBeLessThan(300);
    const after = await rest(page, 'labels?select=name,kind&id=eq.' + id);
    expect(((after.body || [])[0] || {}).name, 'the new name is the one stored').toBe(name + ' renamed');
    expect(((after.body || [])[0] || {}).kind, 'and the kind did not move').toBe('list');

    const gone = await rest(page, 'labels?id=eq.' + id, { method: 'DELETE' });
    expect(gone.status, 'the label is deleted').toBeLessThan(300);
    const check = await rest(page, 'labels?select=id&id=eq.' + id);
    expect(((check.body || []) as any[]).length, 'and it is gone').toBe(0);
  });

  test('S-LABEL-01.R3 · deleting a label takes its lead links with it in one go', async ({ page }) => {
    test.skip(!hasOwner() || !hasSeller(), NO_SELLER);
    await login(page, 'owner');
    const name = 'QA label links ' + String(Date.now()).slice(-6);
    const made = await rest(page, 'labels', { method: 'POST', prefer: 'return=representation', body: JSON.stringify({ name, kind: 'list' }) });
    expect(made.status, 'the label is created').toBeLessThan(300);
    const id = (Array.isArray(made.body) ? made.body[0] : made.body || {}).id;

    const lead = ((await rest(page, 'leads?select=id&limit=1')).body || [])[0];
    test.skip(!lead, 'no lead to attach the label to');
    const linked = await rest(page, 'lead_labels', { method: 'POST', prefer: 'return=minimal', body: JSON.stringify({ lead_id: lead.id, label_id: id }) });
    expect(linked.status, 'the label is attached to a lead').toBeLessThan(300);

    const gone = await rest(page, 'labels?id=eq.' + id, { method: 'DELETE' });
    expect(gone.status, 'the label is deleted').toBeLessThan(300);

    const links = await rest(page, 'lead_labels?select=lead_id&label_id=eq.' + id);
    expect(((links.body || []) as any[]).length, 'its lead links went with it, in the same transaction').toBe(0);
  });
});

test.describe('S-KNOW · a knowledge point is a manager\'s to add', () => {
  test('S-KNOW-03.R2 · a manager adds a point and it is there', async ({ page }) => {
    test.skip(!hasOwner(), 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set');
    await login(page, 'owner');
    const name = 'QA point ' + String(Date.now()).slice(-6);
    const made = await rest(page, 'map_points', {
      method: 'POST', prefer: 'return=representation',
      body: JSON.stringify({ name_ar: name, lat: 30.0444, lng: 31.2357, kind: 'checkpoint' }),
    });
    expect(made.status, 'the point is added').toBeLessThan(300);
    const id = (Array.isArray(made.body) ? made.body[0] : made.body || {}).id;
    const check = await rest(page, 'map_points?select=name_ar,lat,lng&id=eq.' + id);
    const row = ((check.body || [])[0] || {});
    expect(row.name_ar, 'the point is stored with its name').toBe(name);
    expect(Number(row.lat), 'and its coordinates').toBeCloseTo(30.0444, 3);

    await rest(page, 'map_points?id=eq.' + id, { method: 'DELETE' });
  });

  test('S-KNOW-03.R3 · a seller cannot add one', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const made = await rest(page, 'map_points', {
      method: 'POST', prefer: 'return=representation',
      body: JSON.stringify({ name_ar: 'QA point by a seller', lat: 30.05, lng: 31.24, kind: 'checkpoint' }),
    });
    /* the refusal is the assertion: a row written here would be a hole in the role rule */
    const wrote = made.status < 300;
    if (wrote) {
      const id = (Array.isArray(made.body) ? made.body[0] : made.body || {}).id;
      await rest(page, 'map_points?id=eq.' + id, { method: 'DELETE' });
    }
    expect(wrote, 'a seller has no way to add a knowledge point').toBe(false);
  });
});

test.describe('S-NOTIF · a user\'s own switches live on their account', () => {
  test('S-NOTIF-03.R6 · a switch turned off stays off on the account, not on the device', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const userId = ((me.body || [])[0] || {}).id;
    test.skip(!userId, 'the seller has no profile row');

    const before = await rest(page, 'notification_settings?select=push&user_id=eq.' + userId);
    const pushBefore = (((before.body || [])[0] || {}).push) || {};
    const chosen = { ...pushBefore, meeting_soon: false };

    const wrote = await rest(page, 'notification_settings?on_conflict=user_id', {
      method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
      body: JSON.stringify({ user_id: userId, push: chosen }),
    });
    expect(wrote.status, 'the switch is saved on the account').toBeLessThan(300);

    /* read it back the way another device would: a fresh request, the same row */
    const after = await rest(page, 'notification_settings?select=push&user_id=eq.' + userId);
    const pushAfter = (((after.body || [])[0] || {}).push) || {};
    expect(pushAfter.meeting_soon, 'the choice is the account\'s, so it survives a new device').toBe(false);

    await rest(page, 'notification_settings?user_id=eq.' + userId, {
      method: 'PATCH', prefer: 'return=minimal', body: JSON.stringify({ push: pushBefore }),
    });
  });
});
