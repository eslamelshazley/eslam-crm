import fs from 'fs';
import path from 'path';

/* Removes the oracle rows the setup seeded.

   It runs even when cases failed, because a pass that leaves its rows behind makes the next
   pass read rows it did not make. It does not fail the run on its own error: a teardown that
   throws hides the results it was supposed to leave behind. It says what happened instead, and
   the next setup replaces the rows anyway - the seed removes its own markers first. */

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

function projectConfig(): { url: string; anonKey: string } | null {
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
  return null;
}

export default async function globalTeardown(): Promise<void> {
  envFile();
  /* only the worker that seeded removes the rows: a worker that resets while another is still
     asserting would take the other's fixtures away and turn its greens red for no reason */
  if (process.env.E2E_SEED === '0') { console.log('global-reset: skipped, another worker owns the oracle rows'); return; }
  const cfg = projectConfig();
  if (!cfg) { console.warn('global-reset: no project config, nothing removed'); return; }
  const user = process.env.E2E_SEED_USERNAME || process.env.E2E_SELLER_USERNAME || '';
  const pass = process.env.E2E_SEED_PASSWORD || process.env.E2E_SELLER_PASSWORD || '';
  const email = process.env.E2E_SEED_EMAIL || (user ? user + '@crm.local' : '');
  try {
    const t = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: cfg.anonKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass }),
    });
    const tok = (JSON.parse(await t.text()) || {}).access_token;
    if (!tok) { console.warn('global-reset: no token, oracle rows left in place'); return; }
    const r = await fetch(cfg.url + '/rest/v1/rpc/test_reset_oracle_rows', {
      method: 'POST',
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (r.status >= 300) console.warn('global-reset: test_reset_oracle_rows answered HTTP ' + r.status + ': ' + (await r.text()).slice(0, 200));
    else console.log('global-reset: oracle rows removed');
  } catch (e) {
    console.warn('global-reset: ' + (e instanceof Error ? e.message : String(e)));
  }
}
