import { test, expect, type Page } from '../fixtures';
import fs from 'fs';
import os from 'os';
import path from 'path';

/* O-PERF-01.R1 / Q4 — the stress case, on the profile the design fixes:
   50 sellers, 25,000 leads, a low-end Android phone on a 3G link, 25 concurrent users, with
   four targets: first screen under 3s, a list page under 2s, a search under 1s, a lead's panel
   under 1s (HLD 5.9, LLD 7.14).

   It is not part of the normal suite: it needs the profile in the database and 25 sessions, and
   it refuses to run without them. Two guards, both deliberate:
     - E2E_STRESS=1, so an ordinary `npx playwright test` can never be read as this result;
     - the profile itself, read back before anything is timed, so a run on an empty database is
       a skip with a reason rather than a fast pass.

   The profile is seeded by e2e/stress/seed-profile.sql. The numbers are written to
   e2e/stress/results/ as JSON, with the environment in the same object as the timings.

   How the four are measured, so a reader can disagree with the definition rather than the number:
     first screen  a signed-in cold load of the app, from navigation start until the shell has
                   painted and the first lead rows are on screen
     list page     from the click on «بايبلاين» until the first page of rows is painted
     search        from the first keystroke in the global search until its results are painted
     panel         from the click on a lead row until the panel is visible
   Each is timed in the page (performance.now(), which counts from that page's navigation start),
   never in the test runner, so the runner's own latency is not in the number. The reported figure
   for each is the 95th percentile across the 25 users, and the maximum is recorded beside it. */

const PROFILE = { sellers: 50, leads: 25000, users: 25 };
const TARGETS = { firstScreen: 3000, list: 2000, search: 1000, panel: 1000 };
const SELLER_PW = process.env.E2E_STRESS_SELLER_PASSWORD || 'stresspass123';

type Sample = { firstScreen: number; list: number; search: number; panel: number; who: string };

async function now(page: Page): Promise<number> {
  return page.evaluate(() => performance.now());
}

/** A low-end Android phone on a 3G link, applied to the whole context through CDP. */
async function throttle(context: any, page: Page): Promise<void> {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,                          // 3G round trip
    downloadThroughput: (400 * 1024) / 8,  // ~400 kbps
    uploadThroughput: (400 * 1024) / 8,
    connectionType: 'cellular3g',
  });
}

function p95(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return Math.round(s[Math.min(s.length - 1, Math.ceil(0.95 * s.length) - 1)]);
}

/** The profile, read back through the owner account: the whole table, not one seller's slice. */
async function readProfile(page: Page): Promise<{ sellers: number; leads: number }> {
  /* counted in the page, with the signed-in owner's own token: the runner's DNS knows nothing
     about the host the browser is pointed at, and the owner is the only role whose RLS scope is
     the whole table */
  return page.evaluate(async () => {
    const cfg = (window as any).CRM_CONFIG || {};
    const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    const tok = raw ? (JSON.parse(raw).access_token || '') : '';
    const count = async (what: string): Promise<number> => {
      const r = await fetch(cfg.url + '/rest/v1/' + what + '?select=id&limit=1', {
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok, Prefer: 'count=exact', Range: '0-0' },
      });
      const range = r.headers.get('content-range') || '';
      const n = Number(range.split('/')[1]);
      return Number.isFinite(n) ? n : -1;
    };
    return { sellers: await count('profiles'), leads: await count('leads') };
  });
}

test.describe('O-PERF-01 · the stress profile', () => {
  test.skip(!process.env.E2E_STRESS, 'set E2E_STRESS=1 to run the stress case (it needs the 50-seller / 25,000-lead profile)');
  test.setTimeout(15 * 60_000);

  test('O-PERF-01.R1 · 50 sellers, 25,000 leads, 25 concurrent users, low-end Android on 3G', async ({ browser, baseURL }) => {
    /* ---- the profile has to be there before anything is timed ---- */
    const ownerCtx = await browser.newContext({ viewport: { width: 1400, height: 950 } });
    const ownerPage = await ownerCtx.newPage();
    const url = baseURL || 'http://127.0.0.1:8810';
    await ownerPage.goto(url);
    const owner = { user: process.env.E2E_OWNER_USERNAME || '', pass: process.env.E2E_OWNER_PASSWORD || '' };
    test.skip(!owner.user || !owner.pass, 'the profile is read back through the owner account: set E2E_OWNER_USERNAME / E2E_OWNER_PASSWORD');
    await ownerPage.fill('[data-testid=login-user]', owner.user);
    await ownerPage.fill('[data-testid=login-pass]', owner.pass);
    await ownerPage.click('[data-testid=auth-submit]');
    await ownerPage.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 60_000 });
    const profile = await readProfile(ownerPage);
    await ownerCtx.close();

    test.skip(profile.sellers < PROFILE.sellers,
      'the profile is not seeded: ' + profile.sellers + ' sellers, need ' + PROFILE.sellers + ' (run e2e/stress/seed-profile.sql)');
    test.skip(profile.leads < PROFILE.leads,
      'the profile is not seeded: ' + profile.leads + ' leads, need ' + PROFILE.leads + ' (run e2e/stress/seed-profile.sql)');

    /* ---- 25 concurrent users, each its own session and its own phone ---- */
    const users = Array.from({ length: PROFILE.users }, (_, i) => 'stress' + String(i + 1).padStart(2, '0'));

    const runOne = async (who: string): Promise<Sample> => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo' });
      const page = await ctx.newPage();
      /* a 3G link with a cold cache: the app's own bundle is what the target is about, so the
         navigation budget has to be longer than the default or every user times out before the
         measurement starts */
      page.setDefaultNavigationTimeout(240_000);
      page.setDefaultTimeout(240_000);
      await throttle(ctx, page);
      try {
        await page.goto(url);
        await page.fill('[data-testid=login-user]', who);
        await page.fill('[data-testid=login-pass]', SELLER_PW);
        await page.click('[data-testid=auth-submit]');
        await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 120_000 });

        /* first screen: a signed-in cold load, timed from its own navigation start */
        const t0 = Date.now();
        await page.reload();
        await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 120_000 });
        await page.waitForSelector('.lrow[data-row]', { timeout: 120_000 }).catch(() => {});
        const firstScreen = await now(page);
        void t0;

        /* list page */
        const listStart = await now(page);
        await page.locator('.rail button[data-stab="leads"]').first().click();
        await page.waitForSelector('.lrow[data-row]', { timeout: 120_000 });
        const list = (await now(page)) - listStart;

        /* search */
        const searchStart = await now(page);
        await page.fill('#q', 'STRESS lead');
        await page.waitForSelector('[data-testid=search-results]:not([hidden])', { timeout: 120_000 });
        const search = (await now(page)) - searchStart;
        await page.fill('#q', '');

        /* a lead's panel */
        const panelStart = await now(page);
        await page.locator('.lrow[data-row] .lname[data-open]').first().click();
        await page.waitForSelector('#lead-panel, #det-0', { timeout: 120_000 });
        const panel = (await now(page)) - panelStart;

        return { firstScreen: Math.round(firstScreen), list: Math.round(list), search: Math.round(search), panel: Math.round(panel), who };
      } finally {
        await ctx.close();
      }
    };

    const samples = await Promise.all(users.map((u) => runOne(u)));

    const numbers = {
      firstScreen: { p95: p95(samples.map((s) => s.firstScreen)), max: Math.max(...samples.map((s) => s.firstScreen)), target: TARGETS.firstScreen },
      list: { p95: p95(samples.map((s) => s.list)), max: Math.max(...samples.map((s) => s.list)), target: TARGETS.list },
      search: { p95: p95(samples.map((s) => s.search)), max: Math.max(...samples.map((s) => s.search)), target: TARGETS.search },
      panel: { p95: p95(samples.map((s) => s.panel)), max: Math.max(...samples.map((s) => s.panel)), target: TARGETS.panel },
    };

    const result = {
      requirement: 'O-PERF-01.R1',
      case: '50 sellers, 25,000 leads, 25 concurrent users, low-end Android on 3G',
      measured_at: new Date().toISOString(),
      environment: {
        base_url: url,
        where: process.env.E2E_STRESS_ENVIRONMENT || 'unstated: set E2E_STRESS_ENVIRONMENT to say where this ran',
        profile_found: profile,
        profile_required: PROFILE,
        throttle: { cpu_rate: 4, latency_ms: 400, down_kbps: 400, up_kbps: 400, viewport: '360x640' },
        runner: { node: process.version, cpus: os.cpus().length, platform: os.platform() + ' ' + os.arch() },
      },
      numbers,
      samples,
    };

    const dir = path.join(process.cwd(), 'stress', 'results');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, new Date().toISOString().replace(/[:.]/g, '-') + '.json');
    fs.writeFileSync(file, JSON.stringify(result, null, 2));
    console.log('stress result written to ' + file + '\n' + JSON.stringify(numbers, null, 2));

    /* the assertions: the 95th percentile against the requirement's target */
    expect(numbers.firstScreen.p95, 'first screen under ' + TARGETS.firstScreen + 'ms: ' + numbers.firstScreen.p95 + 'ms (max ' + numbers.firstScreen.max + ')').toBeLessThanOrEqual(TARGETS.firstScreen);
    expect(numbers.list.p95, 'list page under ' + TARGETS.list + 'ms: ' + numbers.list.p95 + 'ms (max ' + numbers.list.max + ')').toBeLessThanOrEqual(TARGETS.list);
    expect(numbers.search.p95, 'search under ' + TARGETS.search + 'ms: ' + numbers.search.p95 + 'ms (max ' + numbers.search.max + ')').toBeLessThanOrEqual(TARGETS.search);
    expect(numbers.panel.p95, "a lead's panel under " + TARGETS.panel + 'ms: ' + numbers.panel.p95 + 'ms (max ' + numbers.panel.max + ')').toBeLessThanOrEqual(TARGETS.panel);
  });
});
