import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, hasOwner, NO_SELLER, login, logout } from '../helpers';
import { raw, rows } from '../hooks';

/* The four O-PERF rows: what the product does under load and under a losing race, rather than
   which control exists. Written and wired, not executed - a case here is runnable, not verified,
   and the register keeps that distinction.

   One thing this file does not do, on purpose: it states no budget of its own. O-PERF-01.R1 carries
   the numbers (first screen under 3s, a list page under 2s, a search under 1s, a panel under 1s on
   50 sellers / 25,000 leads / a low-end Android on 3G) and those belong to the stress profile,
   which this environment cannot run. A case that invented a threshold and passed would be worse
   than no case, so the scale row here asserts the shape that makes the scale possible - a bounded
   page and a load-more - and says in the row that the 25,000-lead measurement is the stress run. */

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

test.describe('O-PERF · under load, and under a losing race', () => {
  /* O-PERF-01.R2 — «Keep no fixed ceiling on leads, sellers or lists in the design: page every
     list and test at 25,000 leads and 50 sellers.»

     What a case can hold here without inventing a number: the list asks the database for a bounded
     page rather than the whole table, and it offers the next page instead of a ceiling. LLD-1286
     puts the page at 300 rows and raises it through the load-more button. The 25,000-lead half of
     the sentence is the stress profile's job (e2e/stress/), not this environment's. */
  test('O-PERF-01.R2 · a list asks for a bounded page and offers the next one', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const ranges: string[] = [];
    page.on('request', (req) => {
      const u = req.url();
      if (!/\/rest\/v1\/leads/.test(u)) return;
      const r = req.headers()['range'] || req.headers()['Range'];
      if (r) ranges.push(String(r));
    });

    await page.click('.rail button[data-stab="leads"]');
    await expect(page.locator('[data-testid=lead-row]').first()).toBeVisible({ timeout: 30_000 });

    expect(ranges.length, 'the list asked the database for leads').toBeGreaterThan(0);
    /* a range header of the form 0-299, or an explicit limit: either way it is bounded, and the
       bound is what makes «no fixed ceiling» possible */
    const bounded = ranges.some((r) => /^\d+-\d+$/.test(r.trim()) || /limit=\d+/.test(r));
    expect(bounded, 'the request carries a bounded range, not the whole table').toBe(true);

    const rows = await page.locator('[data-testid=lead-row]').count();
    if (rows >= 300) {
      await expect(page.locator('[data-testid=load-more]'), 'a full page offers the next one').toBeVisible();
    }
  });

  /* O-PERF-02.R1 — «Never hand the same lead to two sellers, even when two pulls run at the same
     moment: the one assignment operation (D5) claims the lead inside one transaction.»

     The race is the assertion: two claims for the same lead, started together, must leave one
     owner. This drives crm_claim_leads, the set form of D5, rather than pull_batch, because a pull
     needs two sellers signed in at once and the suite is issued one seller login; the pull path
     itself is S-PIPE-01, which is not-testable for that reason and says so. */
  test('O-PERF-02.R1 · two claims started together leave the lead with one seller', async ({ page }) => {
    test.skip(!hasSeller() || !hasOwner(), NO_SELLER);
    await login(page, 'seller');
    const prof = await rows(page, 'profiles', {});
    const sellers = prof.filter((p: any) => p.role_code === 'seller' && p.username !== 'qa').slice(0, 2);
    test.skip(sellers.length < 2, 'the stack has fewer than two sellers other than the qa account to race');

    await logout(page);
    await login(page, 'owner');

    /* a lead nobody owns, so both claims are for the same prize */
    const freeRes = await rest(page, 'leads?select=id,owner_id&owner_id=is.null&limit=1');
    const free = (freeRes.body || [])[0];
    test.skip(!free, 'no unowned lead to race for');

    const [a, b] = await Promise.all([
      raw(page, 'crm_claim_leads', { p_lead_ids: [free.id], p_to_seller: sellers[0].id, p_kind: 'manual', p_reason: 'O-PERF-02.R1 race' }),
      raw(page, 'crm_claim_leads', { p_lead_ids: [free.id], p_to_seller: sellers[1].id, p_kind: 'manual', p_reason: 'O-PERF-02.R1 race' }),
    ]);

    /* the lead has one owner, and it is one of the two who asked for it */
    const after = ((await rest(page, 'leads?select=id,owner_id&id=eq.' + free.id)).body || [])[0];
    expect(after, 'the lead is still a row').toBeTruthy();
    expect([sellers[0].id, sellers[1].id], 'the lead went to one of the two claimants').toContain(after.owner_id);

    /* and the two answers do not both claim to have handed it over */
    const claimed = [a, b].filter((r) => r.status < 300 && JSON.stringify(r.body || {}).includes(free.id)).length;
    expect(claimed, 'at most one claim reports taking the same lead').toBeLessThanOrEqual(1);

    await raw(page, 'crm_release_lead', { p_lead_id: free.id, p_kind: 'manual', p_reason: 'O-PERF-02.R1 cleanup' });
  });

  /* O-PERF-03.R1 — «Refuse a save that would overwrite a newer change: a lead changed by someone
     else since the panel opened is reported and the newer value stands.»

     0149 (LLD-025, decision X6) is the mechanism: crm_save_result takes p_expected_updated_at and
     refuses with stale_save when lead_state.updated_at is newer, and app.js:3258 turns that into
     «حد تاني عدّل الليد ده». So the case writes one change, then saves again carrying the older
     timestamp, and asserts the refusal and that the newer value is still the one on the row. */
  test('O-PERF-03.R1 · a save carrying an older timestamp is refused and the newer value stands', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;

    const phone = '+2012' + String(Date.now()).slice(-8);
    const added = await raw(page, 'crm_add_lead', { p_full_name: 'QA perf R3', p_phone_e164: phone, p_project: 'QA seed', p_owner: sellerId });
    expect(added.status, 'the lead is added').toBeLessThan(300);
    const leadId = (added.body && (added.body.lead_id || added.body.id)) || null;

    const first = ((await rest(page, 'lead_state?select=updated_at&lead_id=eq.' + leadId)).body || [])[0];
    const openedAt = first && first.updated_at;
    expect(openedAt, 'the panel has a timestamp to open with').toBeTruthy();

    /* someone else's change, after the panel opened */
    const newer = await raw(page, 'crm_save_result', {
      p_lead_id: leadId,
      p_status: 'interested',
      p_callback_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      p_note: 'newer value',
    });
    expect(newer.status, 'the other change is saved').toBeLessThan(300);

    /* the stale save, carrying the timestamp the panel opened with */
    const stale = await raw(page, 'crm_save_result', {
      p_lead_id: leadId,
      p_status: 'meeting_set',
      p_expected_updated_at: openedAt,
      p_note: 'stale attempt',
    });
    expect(stale.status, 'the stale save is refused').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(stale.body), 'and the refusal is the product own token').toContain('stale_save');

    /* the newer value stands: neither the note nor the status was overwritten */
    const state = ((await rest(page, 'lead_state?select=status_code&lead_id=eq.' + leadId)).body || [])[0];
    expect(state.status_code, 'the newer status stands').toBe('interested');

    await raw(page, 'crm_release_lead', { p_lead_id: leadId, p_kind: 'manual', p_reason: 'O-PERF-03.R1 cleanup' });
  });

  /* O-PERF-04.R1 — «Keep the typed work when a save fails or the connection drops, say so plainly
     and write nothing half-way; a batch close that fails leaves the batch open.»

     The batch-close half already has a case (req/p13-batch-close-atomic.spec.ts). This is the other
     half, and it is a browser case: the save call is failed at the network, the note the seller
     typed must still be in the box, and the failure must be said out loud rather than swallowed. */
  test('O-PERF-04.R1 · a failed save keeps what was typed and says so', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    await page.click('.rail button[data-stab="leads"]');
    const row = page.locator('[data-testid=lead-row]').first();
    await expect(row).toBeVisible({ timeout: 30_000 });
    await row.locator('a,button').first().click();
    const panel = page.locator('#lead-panel');
    await expect(panel).toBeVisible({ timeout: 20_000 });
    const index = (await panel.getAttribute('data-det') || '').replace('det-', '');
    const note = page.locator('#f-note-' + index);
    await expect(note).toBeVisible();

    /* the save fails at the network: this is the «connection drops» half of the sentence */
    await page.route('**/rest/v1/rpc/crm_save_result', (route) => route.fulfill({ status: 503, body: '{}' }));
    const typed = 'كتبت ملاحظة والنت مش راضي يحفظ';
    await note.fill(typed);
    await page.locator('#save-' + index).click();

    /* what was typed is still there, and the failure was said out loud */
    await expect(note, 'the typed note is still in the box').toHaveValue(typed, { timeout: 15_000 });
    await expect(page.locator('#toast'), 'the failure is said out loud').toBeVisible({ timeout: 15_000 });

    await page.unroute('**/rest/v1/rpc/crm_save_result');
  });
});

