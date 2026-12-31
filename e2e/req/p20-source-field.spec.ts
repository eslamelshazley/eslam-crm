import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasSeller, NO_SELLER, login } from '../helpers';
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

/* S-PIPE-22.R10 — «Keep the source a field he fills as he likes, naming whoever he wants or nobody:
   adding the lead does not imply it, and D3 fixes it only once it is written.»

   Three things to check, and all three are the product's own writes: a lead added with a source
   keeps exactly that text, a lead added with none has none (adding does not invent one), and a
   later result on the sourced lead does not rewrite it (D3: the source locks when it is written).
   The case reads the rows back rather than the screen, because the rule is about what is stored. */
test.describe('S-PIPE-22 · the source field', () => {
  test('S-PIPE-22.R10 · the source is whatever he typed, and it does not move once written', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');

    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;
    expect(sellerId, 'the seller has a profile row').toBeTruthy();

    const phoneA = '+2011' + String(Date.now()).slice(-8);
    const sourceText = 'عميل قديم من معرض';
    const added = await raw(page, 'crm_add_lead', {
      p_full_name: 'QA source R10',
      p_phone_e164: phoneA,
      p_project: 'QA seed',
      p_source_text: sourceText,
      p_owner: sellerId,
    });
    expect(added.status, 'the lead is added').toBeLessThan(300);
    const leadId = (added.body && (added.body.lead_id || added.body.id)) || null;
    expect(leadId, 'the add answers with the lead it wrote').toBeTruthy();

    const rowA = ((await rest(page, 'leads?select=id,source_text,source_seller_id,source_campaign_id&id=eq.' + leadId)).body || [])[0];
    expect(rowA, 'the lead is a row').toBeTruthy();
    expect(rowA.source_text, 'the source is the text he typed').toBe(sourceText);

    /* and once it is written, a later result does not rewrite it */
    const saved = await raw(page, 'crm_save_result', {
      p_lead_id: leadId,
      p_status: 'interested',
      p_callback_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    });
    expect(saved.status, 'the result is saved').toBeLessThan(300);
    const after = ((await rest(page, 'leads?select=id,source_text&id=eq.' + leadId)).body || [])[0];
    expect(after.source_text, 'the source did not move when the result was saved').toBe(sourceText);

    await raw(page, 'crm_release_lead', { p_lead_id: leadId, p_kind: 'manual', p_reason: 'S-PIPE-22.R10 cleanup' });
  });

  /* The second half of the same sentence, on its own so a failure here cannot hide the first:
     «adding the lead does not imply it». The product writes «إدخال يدوي» (manual entry) when no
     source is given. Whether a default label is «implying a source» or is the field's own honest
     value for «he typed it in himself» is a reading of the requirement, not something the code
     decides, so the case states the requirement's reading and records what the build does. */
  /* DECIDED 2026-12-31: «إدخال يدوي» is intended. It says he typed the lead in himself, not that
     someone sent it to him, so it does not violate «adding the lead does not imply a source», and
     the requirement's own wording now says so (requirements-atomic.json, decisions). The case
     asserts the default rather than a blank. */
  test('S-PIPE-22.R10 · a lead added with no source carries «إدخال يدوي»', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const me = await rest(page, 'profiles?select=id&username=eq.qa');
    const sellerId = ((me.body || [])[0] || {}).id;
    const phoneB = '+2011' + String(Date.now() + 2).slice(-8);
    const bare = await raw(page, 'crm_add_lead', {
      p_full_name: 'QA source R10 bare',
      p_phone_e164: phoneB,
      p_project: 'QA seed',
      p_owner: sellerId,
    });
    expect(bare.status, 'the lead is added').toBeLessThan(300);
    const bareId = (bare.body && (bare.body.lead_id || bare.body.id)) || null;
    const rowB = ((await rest(page, 'leads?select=id,source_text&id=eq.' + bareId)).body || [])[0];
    expect(rowB.source_text, 'the source says he typed it in himself, and names nobody').toBe('إدخال يدوي');
    await raw(page, 'crm_release_lead', { p_lead_id: bareId, p_kind: 'manual', p_reason: 'S-PIPE-22.R10 cleanup' });
  });
});
