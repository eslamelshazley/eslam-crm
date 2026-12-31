import { test, expect, type Page } from '../fixtures';
import { hasSeed, loginAsSeed, loginAsOwner, hasOwner, openRail, openSubTab } from '../helpers';
import { seed, reset } from '../hooks';

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

/* A-UI-04.R1 (LLD-995) and O-OPS-03.R1 (LLD-065).
   The first reads the panel's own markup at the phone viewport the rule names: the box that
   holds the callback date is <fieldset class="pbox" data-box="when"> and the save is
   <button data-act="save-result">, both painted by the panel, and the assertion is that both
   sit inside 390x844 without scrolling.
   The second reads the migration ledger, which is the record tools/apply-migration.sh gates
   on, and asserts the row's own claim: 0110 and 0114 are in it and 0076 and 0079 are not. */

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

async function openSeededLead(page: Page, scenario: 'lead_private_pool' | 'meeting_held'): Promise<string> {
  const s = (await seed(page, scenario)) as { lead_id: string };
  await page.reload();
  await afterBoot(page);
  await openRail(page, 'leads');
  for (const key of ['follow', 'meet', 'batch', 'longterm', 'campaign', 'done']) {
    await openSubTab(page, key);
    await page.waitForTimeout(800);
    const row = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    if (await row.count()) {
      const det = (await row.getAttribute('data-det')) || '';
      await row.locator('.lname[data-open]').first().click();
      const index = det.replace('det-', '');
      /* the open panel answers to #lead-panel and parks its own det-<i> in data-det (app.js
         LLD-1057); #det-<i> is the address it has while closed */
      await expect(page.locator('#lead-panel[data-det="det-' + index + '"], #det-' + index).first()).toBeVisible();
      return index;
    }
  }
  throw new Error('the seeded lead ' + s.lead_id + ' is on no lead tab');
}

test.describe('A-UI-04 · the required field and the save stay in the first viewport', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    for (const s of ['lead_private_pool', 'meeting_held']) {
      try { await reset(page, s); } catch { /* not signed in, or nothing seeded */ }
    }
  });

  for (const scenario of ['lead_private_pool', 'meeting_held'] as const) {
    test('A-UI-04.R1-a · the when box and the save sit inside 390x844 · ' + scenario, async ({ page }) => {
      test.skip(!hasSeed(), NO_SEED);
      await loginAsSeed(page);
      const index = await openSeededLead(page, scenario);

      const where = await page.evaluate((i) => {
        /* the id, not the bare attribute: the list row carries data-det="det-<i>" too */
        const panel = document.querySelector('#lead-panel[data-det="det-' + i + '"], #det-' + i) as HTMLElement | null;
        const box = (panel ? panel.querySelector('fieldset.pbox[data-box="when"]') : null) as HTMLElement | null;
        const save = (panel ? panel.querySelector('[data-act="save-result"]') : null) as HTMLElement | null;
        const inView = (el: HTMLElement | null) => {
          if (!el || el.hidden || el.offsetParent === null) return null;
          const r = el.getBoundingClientRect();
          return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: window.innerHeight };
        };
        return { box: inView(box), save: inView(save) };
      }, index);

      expect(where.box, 'the when box is on screen for ' + scenario).not.toBeNull();
      expect(where.save, 'the save button is on screen for ' + scenario).not.toBeNull();
      expect(where.box!.bottom, 'the when box ends inside the first viewport').toBeLessThanOrEqual(where.box!.height);
      expect(where.save!.bottom, 'the save ends inside the first viewport').toBeLessThanOrEqual(where.save!.height);
    });
  }
});

test.describe('O-OPS-03 · the migration ledger says what is live and what is pending', () => {
  test('O-OPS-03.R1-a · 0110 and 0114 are recorded and 0076 and 0079 are not', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsOwner(page);
    await afterBoot(page);

    const read = async (num: string) => page.evaluate(async (n) => {
      /* the app keeps its supabase client in module scope, so there is no window.sb; the
         ledger is read the way the app reads anything - REST, with this session's own token */
      const cfg = (window as any).CRM_CONFIG || {};
      const raw = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      const tok = raw ? (JSON.parse(raw).access_token || '') : '';
      const r = await fetch(cfg.url + '/rest/v1/migration_ledger?select=number,filename,md5&number=eq.' + n, {
        headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok },
      });
      const body = await r.json().catch(() => null);
      return { error: r.ok ? null : JSON.stringify(body), rows: Array.isArray(body) ? body : [] };
    }, num);

    for (const num of ['0110', '0114']) {
      const got = await read(num);
      expect(got.error, 'the ledger is readable by the owner: ' + num).toBeNull();
      expect(got.rows.length, num + ' is recorded in the ledger').toBe(1);
      expect(got.rows[0].md5, num + ' has its md5 recorded').toMatch(/^[0-9a-f]{32}$/);
    }
    for (const num of ['0076', '0079']) {
      const got = await read(num);
      expect(got.error, 'the ledger is readable by the owner: ' + num).toBeNull();
      expect(got.rows.length, num + ' is not recorded, which is what the row says').toBe(0);
    }
  });
});
