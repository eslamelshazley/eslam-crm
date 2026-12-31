import fs from 'fs';
import path from 'path';

/* Seeds the rows the oracle's table read-backs stand on, before any case runs, and removes
   them after.

   Why this exists: test_seed_oracle_rows() was written and never called. A table read-back
   asserts the table has rows, so map_points, knowledge_pages, saved_filters, lists,
   freelancers, freelancer_payouts, backup_jobs, ops_faults and profile_phone_history were
   empty in a clean database and every row pointed at them would have gone red on "the table
   has rows" - a product-looking failure that was entirely the harness's.

   The seed is idempotent (it removes its own marked rows first), so a pass that dies and is
   re-run does not double anything, and a reset that never ran leaves rows the next seed
   replaces rather than duplicates. */

function envFile(): void {
  for (const name of ['.env', '.env.hos']) {
    const f = path.join(__dirname, name);
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

/** The project's own url and anon key, from the app's config file when the env does not carry
    them: the same values the page boots with, so the seed talks to the database the cases
    will read. */
function projectConfig(): { url: string; anonKey: string } {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    return { url: process.env.SUPABASE_URL, anonKey: process.env.SUPABASE_ANON_KEY };
  }
  const root = path.join(__dirname, '..');
  for (const f of ['config.local.js', 'config.js', 'index.html']) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) continue;
    const s = fs.readFileSync(p, 'utf8');
    const url = /url:\s*["']([^"']+)["']/.exec(s);
    const key = /(?:anonKey|anon_key):\s*["']([^"']+)["']/.exec(s);
    if (url && key) return { url: url[1], anonKey: key[1] };
  }
  throw new Error('global-seed: no Supabase url and anon key. Set SUPABASE_URL and SUPABASE_ANON_KEY, or leave config.local.js in the repository root.');
}

async function token(cfg: { url: string; anonKey: string }): Promise<string> {
  const user = process.env.E2E_SEED_USERNAME || process.env.E2E_SELLER_USERNAME || '';
  const pass = process.env.E2E_SEED_PASSWORD || process.env.E2E_SELLER_PASSWORD || '';
  const email = process.env.E2E_SEED_EMAIL || (user ? user + '@crm.local' : '');
  if (!user || !pass) throw new Error('global-seed: E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set');
  const r = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: pass }),
  });
  const text = await r.text();
  if (r.status >= 300) throw new Error('global-seed: sign-in as ' + user + ' failed: HTTP ' + r.status + ' ' + text.slice(0, 200));
  const j = JSON.parse(text);
  if (!j.access_token) throw new Error('global-seed: sign-in as ' + user + ' returned no token');
  return j.access_token;
}

async function call(cfg: { url: string; anonKey: string }, tok: string, fn: string): Promise<any> {
  const r = await fetch(cfg.url + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
    body: '{}',
  });
  const text = await r.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (r.status >= 300) throw new Error('global-seed: ' + fn + ' failed: HTTP ' + r.status + ' ' + String(text).slice(0, 300));
  return body;
}

export default async function globalSetup(): Promise<void> {
  /* With more than one worker the oracle rows are seeded once, by the first worker, and every
     other worker joins it: the rows are shared, and a second seed would only race the first.
     E2E_SEED=0 says "another worker owns the seed". */
  if (process.env.E2E_SEED === '0') {
    /* eslint-disable-next-line no-console */
    console.log('global-seed: skipped, another worker owns the oracle rows');
    return;
  }
  envFile();
  const cfg = projectConfig();
  const tok = await token(cfg);
  const seeded = await call(cfg, tok, 'test_seed_oracle_rows');
  /* eslint-disable-next-line no-console */
  console.log('global-seed: oracle rows in place ' + JSON.stringify(seeded).slice(0, 200));
}
