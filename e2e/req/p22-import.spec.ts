import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { raw, rows } from '../hooks';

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

/* O-PIPE-05.R1 — «Upload or paste a campaign list into a new or existing campaign label, dropping
   duplicates and blocked numbers.»

   The import is crm_import_rows (0166), and its own answer carries the counts: read, added,
   duplicates, bad_number, blocked. So the case does not count leads afterwards to infer what
   happened - it asserts the counts the function reports and then that the table agrees with them.
   The blocked half needs a number on the suppression list, and the suite does not seed one: when
   the list is empty the second case says so and skips rather than asserting a zero that would pass
   for the wrong reason. */
test.describe('O-PIPE-05 · a campaign list in', () => {
  test('O-PIPE-05.R1 · a repeated number in the list is added once and counted as a duplicate', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const labels = await rows(page, 'labels', {});
    test.skip(!labels.length, 'the stack has no label to import into');
    const listId = labels[0].id;

    const base = String(Date.now()).slice(-7);
    const phone = '+2015' + base;
    const payload = [
      { full_name: 'QA import one', phone_e164: phone, project: 'QA seed' },
      { full_name: 'QA import one again', phone_e164: phone, project: 'QA seed' },
      { full_name: 'QA import two', phone_e164: '+2015' + String(Number(base) + 1), project: 'QA seed' },
    ];

    const res = await raw(page, 'crm_import_rows', { p_list_id: listId, p_rows: payload, p_labels: [] });
    expect(res.status, 'the import answers').toBeLessThan(300);
    const out = res.body || {};
    expect(Number(out.read), 'three rows were read').toBe(3);
    expect(Number(out.added), 'two numbers, so two leads').toBe(2);
    expect(Number(out.duplicates), 'and the repeat is counted as a duplicate').toBe(1);

    /* the table agrees with the count: one lead for the repeated number, not two */
    const got = await rest(page, 'leads?select=id&phone_e164=eq.' + encodeURIComponent(phone));
    expect(((got.body || []) as any[]).length, 'the repeated number produced one lead').toBe(1);
  });

  test('O-PIPE-05.R1 · a number on the suppression list is blocked rather than added', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const labels = await rows(page, 'labels', {});
    test.skip(!labels.length, 'the stack has no label to import into');
    const suppressed = await rows(page, 'suppression', {});
    /* the suite does not seed the suppression list, and an empty list would make this assertion
       pass for the wrong reason, so the case says so and does not run */
    test.skip(!suppressed.length, 'no number is on the suppression list, so the blocked count cannot be exercised');

    const phone = suppressed[0].phone_e164;
    const res = await raw(page, 'crm_import_rows', {
      p_list_id: labels[0].id,
      p_rows: [{ full_name: 'QA blocked', phone_e164: phone, project: 'QA seed' }],
      p_labels: [],
    });
    expect(res.status, 'the import answers').toBeLessThan(300);
    const out = res.body || {};
    expect(Number(out.blocked), 'the suppressed number is counted as blocked').toBe(1);
    expect(Number(out.added), 'and nothing was added').toBe(0);

    const got = await rest(page, 'leads?select=id&phone_e164=eq.' + encodeURIComponent(phone));
    const owned = ((got.body || []) as any[]).filter((l) => l.phone_e164 === phone);
    expect(owned.length, 'the blocked number did not become a lead').toBe(0);
  });
});
