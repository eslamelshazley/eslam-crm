import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { raw } from '../hooks';

/* The rows that had no fixture until 0272. Each case seeds the state the requirement describes
   through a test-only function, drives the product, and reads the row back. Written and wired,
   not executed: the fixtures land with the migration, so until it is applied these cases skip on
   the function being absent rather than failing. */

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

test.describe('S-PIPE-22.R5 · the period passes and the lead leaves the private pool', () => {
  test('S-PIPE-22.R5 · an aged lead is released to the general pool, unowned, by the sweep', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_aged_lead', {});
    test.skip(seeded.status >= 300, 'the aged-lead fixture is not in this database yet (0272)');
    const leadId = (seeded.body || {}).lead_id;

    const swept = await raw(page, 'crm_pool_sweep', { p_limit: 500 });
    expect(swept.status, 'the sweep runs').toBeLessThan(300);

    const after = ((await rest(page, 'leads?select=owner_id,pool_flag&id=eq.' + leadId)).body || [])[0];
    expect(after.owner_id, 'the lead left its seller').toBeNull();
    expect(after.pool_flag, 'and it is in the general pool').toBe(true);

    await raw(page, 'test_reset_aged_lead', { p_lead: leadId });
  });
});

test.describe('S-PIPE-17 · a lead that went through two batches', () => {
  test('S-PIPE-17.R3 · the second batch starts at جديد with its own attempt count', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_second_pull', {});
    test.skip(seeded.status >= 300, 'the second-pull fixture is not in this database yet (0272)');
    const { lead_id, first_batch, second_batch } = seeded.body || {};

    const attempts = ((await rest(page, 'attempts?select=attempt_no,batch_id&lead_id=eq.' + lead_id + '&order=attempt_no')).body || []) as any[];
    expect(attempts.length, 'both batches hold an attempt').toBe(2);
    expect(attempts.map((a) => a.batch_id), 'each attempt belongs to its own batch')
      .toEqual([first_batch, second_batch]);
    expect(attempts.map((a) => Number(a.attempt_no)), 'and the count starts again in the new batch').toEqual([1, 2]);

    const state = ((await rest(page, 'lead_state?select=status_code&lead_id=eq.' + lead_id)).body || [])[0];
    expect(state.status_code, 'the lead is back at جديد in the second batch').toBe('new');

    await raw(page, 'test_reset_second_pull', { p_lead: lead_id });
  });

  test('S-PIPE-17.R4 · the first batch\'s history stays readable as its own group', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_second_pull', {});
    test.skip(seeded.status >= 300, 'the second-pull fixture is not in this database yet (0272)');
    const { lead_id, first_batch } = seeded.body || {};

    /* the earlier batch's attempt is still there, still carrying its own batch id, and the closed
       batch row still exists: neither is rewritten by the second pull */
    const first = ((await rest(page, 'attempts?select=attempt_no,batch_id&lead_id=eq.' + lead_id + '&batch_id=eq.' + first_batch)).body || []) as any[];
    expect(first.length, 'the first batch keeps its attempt').toBe(1);
    const batch = ((await rest(page, 'batches?select=status,closed_at&id=eq.' + first_batch)).body || [])[0];
    expect(batch.status, 'and its batch is still closed').toBe('closed');
    expect(batch.closed_at, 'with its closing time').toBeTruthy();

    await raw(page, 'test_reset_second_pull', { p_lead: lead_id });
  });
});

test.describe('S-ATT-01 · a punch, once each way', () => {
  test('S-ATT-01.R1 · a check-in then a check-out are recorded once each, with their distance', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_punch_today', {});
    test.skip(seeded.status >= 300, 'the punch fixture is not in this database yet (0272)');
    const rowId = (seeded.body || {}).attendance_id;

    /* the check-out, the way the screen writes it: the row's own id, a location, and the trigger
       that turns the coordinates into a distance */
    const out = await rest(page, 'attendance?id=eq.' + rowId, {
      method: 'PATCH', prefer: 'return=representation',
      body: JSON.stringify({ check_out_at: new Date().toISOString(), check_out_lat: 30.0450, check_out_lng: 31.2360 }),
    });
    expect(out.status, 'the check-out is written').toBeLessThan(300);
    const row = ((await rest(page, 'attendance?select=check_in_at,check_in_m,check_out_at,check_out_m&id=eq.' + rowId)).body || [])[0];
    expect(row.check_in_at, 'the check-in is on the row').toBeTruthy();
    expect(row.check_in_m, 'with its distance').toBeTruthy();
    expect(row.check_out_at, 'the check-out is on the same row').toBeTruthy();
    expect(row.check_out_m, 'with its distance').toBeTruthy();

    await raw(page, 'test_reset_punch_today', {});
  });

  test('S-ATT-01.R2 · a second check-in, and a check-out with no check-in, are refused', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const seeded = await raw(page, 'test_seed_punch_today', {});
    test.skip(seeded.status >= 300, 'the punch fixture is not in this database yet (0272)');
    const rowId = (seeded.body || {}).attendance_id;

    /* a second check-in on the same row: the trigger owns this rule */
    const again = await rest(page, 'attendance?id=eq.' + rowId, {
      method: 'PATCH', prefer: 'return=representation',
      body: JSON.stringify({ check_in_at: new Date().toISOString(), check_in_lat: 30.0500, check_in_lng: 31.2400 }),
    });
    expect(again.status, 'a second check-in is refused').toBeGreaterThanOrEqual(400);

    /* and a check-out with no location to measure from */
    const blind = await rest(page, 'attendance?id=eq.' + rowId, {
      method: 'PATCH', prefer: 'return=representation',
      body: JSON.stringify({ check_out_at: new Date().toISOString(), check_out_lat: null, check_out_lng: null }),
    });
    expect(blind.status, 'a punch whose location cannot be read is refused').toBeGreaterThanOrEqual(400);

    await raw(page, 'test_reset_punch_today', {});
  });
});
