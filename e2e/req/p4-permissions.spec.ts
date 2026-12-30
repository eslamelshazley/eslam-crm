import { test, expect, type Page } from '../fixtures';
import { hasSeller, NO_SELLER, login } from '../helpers';
import { raw } from '../hooks';

/* Access enforced by the database, not the screen (A-AUTH-08.R2, R4, R5).

   These cases do not use a hidden control as evidence. They take the seller's own session
   token and ask the database directly: a read that would cross a row, and a function the
   seller's role may not call. A refusal from Postgres is the assertion; a 200 is a hole.

   test_force is not used here on purpose: it answers "run this cell with the role's own
   token" and executes nothing, so a case built on it would prove nothing. The seller's own
   token is the real force. */

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

/** One REST read with the signed-in session's own token. */
async function rest(page: Page, query: string): Promise<{ status: number; rows: any[]; me: string }> {
  return page.evaluate(async (q) => {
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const j = rawTok ? JSON.parse(rawTok) : {};
    const tok = j.access_token || '';
    const me = (j.user || {}).id || '';
    const cfg = (window as any).CRM_CONFIG || {};
    const r = await fetch(cfg.url + '/rest/v1/' + q, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok },
    });
    let rows: any = [];
    try { rows = await r.json(); } catch { rows = []; }
    return { status: r.status, rows: Array.isArray(rows) ? rows : [], me };
  }, query);
}

test.describe('A-AUTH-08 · The database decides, not the screen', () => {
  test('A-AUTH-08.R4-a · a seller\'s direct read never crosses into another seller\'s rows', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);

    const leads = await rest(page, 'leads?select=id,owner_id&limit=200');
    expect(leads.status, 'the read answers').toBeLessThan(300);
    expect(leads.me, 'the session carries its own user id').not.toBe('');
    const foreign = leads.rows.filter((r) => r.owner_id && r.owner_id !== leads.me);
    expect(foreign.map((r) => r.id), 'every lead the seller can read is theirs or unowned').toEqual([]);

    const attempts = await rest(page, 'attempts?select=id,seller_id&limit=200');
    expect(attempts.status, 'the attempts read answers').toBeLessThan(300);
    const foreignAttempts = attempts.rows.filter((r) => r.seller_id && r.seller_id !== attempts.me);
    expect(foreignAttempts.map((r) => r.id), 'every attempt the seller can read is theirs').toEqual([]);
  });

  test('A-AUTH-08.R5-a · a seller forcing a manager function is refused by the function', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    const me = await page.evaluate(() => {
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const j = rawTok ? JSON.parse(rawTok) : {};
      return (j.user || {}).id || '';
    });

    const cap = await raw(page, 'crm_set_load_cap', { p_seller: me, p_cap: 60 });
    expect(cap.status, 'a seller may not set a load cap, even their own').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(cap.body), 'the refusal comes from the function, in its own words').toMatch(/refused|not_allowed|مش مسموح/);
  });

  test('A-AUTH-08.R2-a · a seller\'s distribution and account deletion are refused by the database', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    const me = await page.evaluate(() => {
      const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const j = rawTok ? JSON.parse(rawTok) : {};
      return (j.user || {}).id || '';
    });
    const mine = await rest(page, 'leads?select=id&owner_id=eq.' + me + '&limit=1');
    const leadId = mine.rows[0] ? mine.rows[0].id : null;

    if (leadId) {
      const dist = await raw(page, 'crm_distribute', { p_lead_ids: [leadId], p_to_seller: me, p_reason: 'qa' });
      expect(dist.status, 'a seller may not distribute leads').toBeGreaterThanOrEqual(400);
    }
    const del = await raw(page, 'crm_account_delete', { p_target: me });
    expect(del.status, 'a seller may not delete an account, not even their own').toBeGreaterThanOrEqual(400);
  });
});
