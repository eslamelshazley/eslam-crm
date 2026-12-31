/* Thin wrappers over the test hooks in the database (migrations 82/83).

   They run through the page's own session: the hooks refuse any account but qa, so the
   caller must be signed in as the test seller first. A hook call that fails is a test
   failure, never a silent pass, so every wrapper throws on a non-2xx answer. */
import type { Page } from '@playwright/test';

const PROJECT_REF = 'bhwslmccrrywpxkggnlf';

export type HookResult = { status: number; body: any };

/* The hook layer answers one account by name (test._guard: the username 'qa'). A case read by
   the owner's or a team lead's screen is still read back by that account, because the oracle
   is the suite's, not the screen's: the alternative is either a case that proves the seller's
   numbers while the owner is looking, or a guard widened so real accounts can call the seeds.
   The token comes from a password grant with the seed account's own credentials, cached on the
   page so a case asks for it once. */
async function hookToken(page: Page): Promise<string | null> {
  const cached = (page as any).__hookTok as string | null | undefined;
  if (cached !== undefined) return cached;
  const user = process.env.E2E_SEED_USERNAME || process.env.E2E_SELLER_USERNAME || '';
  const pass = process.env.E2E_SEED_PASSWORD || process.env.E2E_SELLER_PASSWORD || '';
  const email = process.env.E2E_SEED_EMAIL || (user ? user + '@crm.local' : '');
  if (!user || !pass || !email) { (page as any).__hookTok = null; return null; }
  const tok = await page.evaluate(async ({ email, pass }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    try {
      const r = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const t = await r.text();
      try { const j = JSON.parse(t); return j.access_token || null; } catch { return null; }
    } catch { return null; }
  }, { email, pass });
  (page as any).__hookTok = tok || null;
  return tok || null;
}

export async function rpc(page: Page, fn: string, body: Record<string, unknown> = {}): Promise<HookResult> {
  const qaTok = await hookToken(page);
  return page.evaluate(async ({ fn, body, ref, qaTok }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const raw = localStorage.getItem('sb-' + ref + '-auth-token');
    let tok: string | null = null;
    if (raw) {
      try {
        const j = JSON.parse(raw);
        tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null;
      } catch { tok = null; }
    }
    const r = await fetch(cfg.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + (qaTok || tok || cfg.anonKey),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const text = await r.text();
    let parsed: any = null;
    try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
    return { status: r.status, body: parsed };
  }, { fn, body, ref: PROJECT_REF, qaTok });
}

function must(res: HookResult, what: string): any {
  if (res.status >= 300) {
    throw new Error(what + ' failed: HTTP ' + res.status + ' ' + JSON.stringify(res.body).slice(0, 300));
  }
  return res.body;
}

/** Seed a scenario and return its ids. */
export async function seed(page: Page, scenario: string, args: Record<string, unknown> = {}): Promise<any> {
  return must(await rpc(page, 'test_seed', { p_scenario: scenario, p_args: args }), 'test_seed(' + scenario + ')');
}

/** Undo a scenario: QA seed leads, attempts, meetings and an open batch all go. */
export async function reset(page: Page, scenario: string): Promise<void> {
  must(await rpc(page, 'test_reset', { p_scenario: scenario }), 'test_reset(' + scenario + ')');
}

export async function row(page: Page, tbl: string, id: string): Promise<any> {
  return must(await rpc(page, 'test_row', { p_tbl: tbl, p_id: id }), 'test_row(' + tbl + ')');
}

export async function rows(page: Page, tbl: string, where: Record<string, unknown> = {}): Promise<any[]> {
  return must(await rpc(page, 'test_rows', { p_tbl: tbl, p_where: where }), 'test_rows(' + tbl + ')') || [];
}

export async function scalar(page: Page, key: string, args: Record<string, unknown> = {}): Promise<any> {
  return must(await rpc(page, 'test_scalar', { p_key: key, p_args: args }), 'test_scalar(' + key + ')');
}

/** Raw answer, for cases that expect the hook or the RPC to refuse. */
export async function raw(page: Page, fn: string, body: Record<string, unknown> = {}): Promise<HookResult> {
  return rpc(page, fn, body);
}
