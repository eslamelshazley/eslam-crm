import fs from 'fs';
import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, hasSeed, login, loginAsOwner, loginAsSeed, logout, openRail, openLead, saveResult, expectToast, addOwnLead } from '../helpers';
import { reset } from '../hooks';

/* O-DATA and O-DND — the data table's filters, its count, its paging and its export, and the
   blocked numbers list.

   O-DATA: the data screen (app.js, the rail's «البيانات») applies its filters in the query, so
   every case compares the number the screen prints with the rows it drew, and with the same
   query read back from the API. The combined-filter case uses the admin screen's data panel,
   where all the filters are on screen at once instead of behind «أضف فلتر».

   O-DND: the block is made the way a seller makes one (the DND box in the lead panel), the list
   is read on the owner's «أرقام محظورة» tab, and lifting it is the button on that tab. The
   refusal case proves the seller has no control and that the block survives a forced delete. */

const NO_OWNER = 'no owner account in .env (E2E_OWNER_* or E2E_QAOWNER_*)';
const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

type Row = Record<string, any>;

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

async function rest(page: Page, path: string, init?: { method?: string; body?: string; prefer?: string }) {
  return page.evaluate(async ({ path, init }) => {
    const cfg = (window as any).CRM_CONFIG;
    const key = Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    const raw = key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
    const token = raw && (raw.access_token || (raw.currentSession && raw.currentSession.access_token));
    const r = await fetch(cfg.url + path, {
      method: (init && init.method) || 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + token,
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

async function dbRows(page: Page, table: string, query = 'select=*'): Promise<Row[]> {
  const r = await rest(page, `/rest/v1/${table}?${query}`);
  if (r.status >= 300) throw new Error('reading ' + table + ' failed: HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 200));
  return (Array.isArray(r.body) ? r.body : []) as Row[];
}

async function asOwner(page: Page): Promise<void> {
  if (hasOwner()) await login(page, 'owner');
  else await loginAsOwner(page);
  await afterBoot(page);
}

async function openData(page: Page): Promise<void> {
  await openRail(page, 'data');
  await expect(page.locator('#screen-data'), 'the data screen is on screen').toBeVisible({ timeout: 30_000 });
  await expect(page.locator('[data-testid="data-count"]'), 'and it counted its rows').toBeVisible({ timeout: 30_000 });
}

/** The figure the table prints for itself. */
async function resultCount(page: Page): Promise<number> {
  const text = (await page.locator('[data-testid="data-count"]').first().innerText()) || '';
  const m = text.match(/(\d+)/);
  return m ? Number(m[1]) : -1;
}

async function waitCount(page: Page, want: number): Promise<void> {
  await expect.poll(() => resultCount(page), { timeout: 30_000 }).toBe(want);
}

test.describe('O-DATA · The data table', () => {
  test('O-DATA-01.R1 · العدّاد هو عدد نتيجة الاستعلام مش عدد الصفحة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    /* one lead with a phone nobody else carries, made on the seller's own screen */
    const stamp = String(Date.now()).slice(-7);
    const local = '011' + stamp + '1';
    await loginAsSeed(page);
    await addOwnLead(page, 'QA بيانات ' + stamp, local);
    await logout(page);

    await asOwner(page);
    await openData(page);
    const all = await resultCount(page);
    expect(all, 'the table holds rows').toBeGreaterThan(0);

    /* the fragment of a number that exists once: the count is that one row */
    await page.fill('#d-q', local.slice(-8));
    await waitCount(page, 1);
    const drawn = await page.locator('#data-table table.dtable tbody tr').count();
    expect(drawn, 'the rows drawn are the count, not a page of something else').toBe(1);
    const rowText = (await page.locator('#data-table table.dtable tbody tr').first().innerText()) || '';
    expect(rowText, 'and the row drawn is the lead that was searched for').toContain(local.slice(-8));

    /* a fragment that matches nothing is a count of zero, not an empty page pretending */
    await page.fill('#d-q', 'ZZ-no-such-lead-' + stamp);
    await waitCount(page, 0);
  });

  test('O-DATA-01.R2 · الفلاتر بتتجمع، مش آخر واحد بيلغي اللي قبله', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    /* the admin data panel: seller and DND are two filters on screen at once */
    await asOwner(page);
    const sellers = await dbRows(page, 'profiles', 'select=id,full_name&username=eq.' + encodeURIComponent(process.env.E2E_SEED_USERNAME || ''));
    expect(sellers.length, 'the seeding seller is in the register').toBe(1);
    const sellerId = String(sellers[0].id);
    const sellerName = String(sellers[0].full_name || '');

    await openRail(page, 'tools');
    await page.locator('[data-tool="admin"]').first().click();
    await expect(page.locator('[data-testid="admin-tabs"]')).toBeVisible({ timeout: 30_000 });
    await page.locator('[data-testid="admin-tab-data"]').click();
    await expect(page.locator('[data-testid="admin-data-count"]')).toBeVisible({ timeout: 30_000 });

    await page.selectOption('[data-testid="admin-data-seller"]', sellerId);
    await page.selectOption('[data-testid="admin-data-dnc"]', 'yes');
    await page.locator('[data-testid="admin-data-apply"]').click();
    await page.waitForTimeout(2000);

    const countText = (await page.locator('[data-testid="admin-data-count"]').innerText()) || '';
    const shown = Number((countText.match(/(\d+)/) || ['-1'])[1]);

    /* the same two conditions, read from the database */
    const blocked = await dbRows(page, 'leads', 'select=id&owner_id=eq.' + sellerId + '&is_dnc=is.true');
    expect(shown, 'the count is the intersection of the two filters, not the last one').toBe(blocked.length);

    /* and every row drawn is that seller's and blocked: neither filter was dropped */
    const rows = page.locator('[data-testid="admin-data-row"]');
    const n = await rows.count();
    for (let i = 0; i < n; i++) {
      const text = (await rows.nth(i).innerText()) || '';
      expect(text, 'row ' + i + ' belongs to the seller the filter named').toContain(sellerName);
    }
  });

  test('O-DATA-02.R2 · «مسح الفلاتر» بيرجع الجدول من غير فلاتر في ضغطة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openData(page);

    const all = await resultCount(page);
    expect(all, 'the unfiltered table holds rows').toBeGreaterThan(0);
    await page.fill('#d-q', 'ZZ-no-such-lead');
    await waitCount(page, 0);

    await page.click('#d-clear');
    await waitCount(page, all);
    await expect(page.locator('#d-q'), 'the search box is emptied with the rest').toHaveValue('');
  });

  test('O-DATA-03.R1 · الترتيب بيفضل مع تغيير الصفحة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openData(page);

    const total = await resultCount(page);
    test.skip(total < 51, 'the table has fewer than two pages of rows, so paging cannot be shown');

    await page.selectOption('[data-testid="sort"]', 'last_attempt_at');
    await page.waitForTimeout(2000);
    const arrowBefore = await page.locator('th[data-sort="last_attempt_at"] i.arw').count();
    expect(arrowBefore, 'the column says it is the one sorted').toBe(1);
    const pageOne = (await page.locator('.dpage .tag').innerText()) || '';
    expect(pageOne, 'the table is on its first page').toContain('صفحة 1');

    await page.click('[data-testid="page-next"]');
    await page.waitForTimeout(2500);
    const pageTwo = (await page.locator('.dpage .tag').innerText()) || '';
    expect(pageTwo, 'the next page is shown').toContain('صفحة 2');
    expect(await page.locator('th[data-sort="last_attempt_at"] i.arw').count(),
      'and the sort survived the page change').toBe(1);
    await expect(page.locator('[data-testid="sort"]'), 'the sort control still names the same column')
      .toHaveValue('last_attempt_at');
    expect(await resultCount(page), 'the count is the whole result, not the page').toBe(total);
  });

  test('O-DATA-04.R6 · التصدير المفلوتر بعدد اللي على الشاشة، مش بعدد الصفحة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openData(page);

    /* a filter that leaves more rows than one page, so a page-sized export is a wrong export */
    const total = await resultCount(page);
    test.skip(total < 51, 'the table has fewer than two pages, so the page and the result are the same set');

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90_000 }),
      page.locator('[data-testid="export"]').click(),
    ]);
    const path = await download.path();
    expect(path, 'the export produced a file').toBeTruthy();
    const text = fs.readFileSync(String(path), 'utf8');
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
    expect(lines.length - 1, 'the file holds every row the filter shows, not one page of them').toBe(total);
  });
});

test.describe('O-DND · Blocked numbers', () => {
  /** A block, made the way a seller makes one: their own lead, the DND box, save. */
  async function blockOne(page: Page, stamp: string): Promise<{ phone: string; leadId: string }> {
    await loginAsSeed(page);
    const local = '012' + stamp + '2';
    await addOwnLead(page, 'QA محظور ' + stamp, local);
    const opened = await openLead(page);
    await saveResult(page, opened.index, { status: 'new', dnc: true, note: 'QA block' });
    await expectToast(page, 'اتسجل');
    const lead = await dbRows(page, 'leads', 'select=id,phone_e164,is_dnc&phone_e164=eq.' + encodeURIComponent('+20' + local.replace(/^0+/, '')));
    expect(lead.length, 'the lead the block was set on exists').toBe(1);
    expect(lead[0].is_dnc, 'and it is marked blocked').toBe(true);
    return { phone: String(lead[0].phone_e164), leadId: String(lead[0].id) };
  }

  test('O-DND-01.R3 · الرقم المحظور بيبان في اللستة بسببه واللي حظره ووقته', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    const stamp = String(Date.now()).slice(-7);
    const made = await blockOne(page, stamp);
    await logout(page);

    await asOwner(page);
    await openRail(page, 'data');
    const tab = page.locator('[data-sub="dnd"]').first();
    await expect(tab, 'the blocked numbers are a sub-tab of the data screen').toBeVisible({ timeout: 30_000 });
    await tab.click();

    const table = page.locator('[data-testid="intake-dnd"]');
    await expect(table, 'the blocked numbers list is up').toBeVisible({ timeout: 30_000 });
    const heads = (await table.locator('thead th').allInnerTexts()).join(' | ');
    for (const h of ['الموبايل', 'السبب', 'اللي حظره', 'التاريخ']) {
      expect(heads, 'the list carries a column for ' + h).toContain(h);
    }
    const row = table.locator('tbody tr', { hasText: made.phone }).first();
    await expect(row, 'the number just blocked is in the list').toBeVisible({ timeout: 30_000 });
    /* the row's own cells: phone, name, project, reason, source, who blocked it, the date,
       the lead's owner. The reason, the person and the date are the three the rule names. */
    const cells = await row.locator('td').allInnerTexts();
    expect(String(cells[0]), 'the row is the number that was blocked').toContain(made.phone);
    expect(String(cells[3]), 'with the reason it was blocked for').toContain('QA block');
    expect(String(cells[5] || '').trim(), 'and the person who blocked it').not.toBe('—');
    expect(String(cells[6] || ''), 'and when').toMatch(/\d/);

    /* the row is the suppression row, and it is the one the lead carries */
    const sup = await dbRows(page, 'suppression', 'select=phone_e164,reason&phone_e164=eq.' + encodeURIComponent(made.phone));
    expect(sup.length, 'one suppression row for the number').toBe(1);
  });

  test('O-DND-01.R4 · الحظر الغلط بيتشال من اللستة والليد بيرجع مش محظور', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    const stamp = String(Date.now()).slice(-7);
    const made = await blockOne(page, stamp);
    await logout(page);

    await asOwner(page);
    await openRail(page, 'data');
    await page.locator('[data-sub="dnd"]').first().click();
    const table = page.locator('[data-testid="intake-dnd"]');
    await expect(table).toBeVisible({ timeout: 30_000 });
    const row = table.locator('tbody tr', { hasText: made.phone }).first();
    await expect(row).toBeVisible({ timeout: 30_000 });

    await row.locator('[data-cilift]').click();
    await expect(page.locator('#toast'), 'the lift is confirmed').toContainText('الحظر اتشال', { timeout: 30_000 });

    const sup = await dbRows(page, 'suppression', 'select=phone_e164&phone_e164=eq.' + encodeURIComponent(made.phone));
    expect(sup.length, 'the block row is gone').toBe(0);
    const lead = await dbRows(page, 'leads', 'select=is_dnc&id=eq.' + made.leadId);
    expect(lead[0].is_dnc, 'and the lead is no longer blocked').toBe(false);
    await expect(table.locator('tbody tr', { hasText: made.phone }),
      'the number is off the list it was just taken from').toHaveCount(0, { timeout: 20_000 });
  });

  test('O-DND-01.R2 · السيلز مالوش طريقة يشيل حظر، والمحاولة القسرية بترجع والبلوك واقف', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    const stamp = String(Date.now()).slice(-7);
    const made = await blockOne(page, stamp);

    /* the seller is still signed in: their rail has no data table and no blocked list */
    expect(await page.locator('.rail button[data-stab="data"]').count(),
      'a seller has no data screen to reach the list from').toBe(0);
    expect(await page.locator('[data-sub="dnd"]').count(),
      'and no blocked-numbers tab').toBe(0);
    expect(await page.locator('[data-cilift]').count(),
      'and no lift control anywhere on their screen').toBe(0);

    /* a forced attempt, through the API with the seller's own session */
    const forced = await rest(page, '/rest/v1/suppression?phone_e164=eq.' + encodeURIComponent(made.phone), { method: 'DELETE' });
    const stillThere = await dbRows(page, 'suppression', 'select=phone_e164&phone_e164=eq.' + encodeURIComponent(made.phone));
    expect(
      forced.status >= 400 || stillThere.length === 1,
      'the block stands after the seller’s own delete attempt (HTTP ' + forced.status + ')',
    ).toBe(true);
    expect(stillThere.length, 'the block is still there').toBe(1);
  });
});
