import fs from 'fs';
import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, hasSeed, login, loginAsOwner, loginAsSeed, logout, openRail, openSubTab, openLead, saveResult, expectToast } from '../helpers';
import { seed } from '../hooks';

/* The remainder of O-OPS and O-DATA, and the lead's own trail.

   O-OPS-02: crm-ops.js is the fault writer and it is loaded in index.html; app.js hands it a
   real failure at three sites (a refused pull, a blocked lead in a pull, a refused close) and
   one login line. So a fault can be made for real: close a batch that still has a lead without
   a result, and read the row it leaves on the admin screen's «التشغيل» tab.

   O-DATA: the column set the user chose, a cell that must not run as a formula, and a label
   added from a data row.

   O-AUDIT-01.R3: the lead's own trail inside its panel, with the person and the date filters
   that read the same rows from the server. */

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

async function openAdmin(page: Page, tab: 'over' | 'kpi' | 'data' | 'audit' | 'ops'): Promise<void> {
  await openRail(page, 'tools');
  await page.locator('[data-tool="admin"]').first().click();
  await expect(page.locator('[data-testid="admin-tabs"]')).toBeVisible({ timeout: 30_000 });
  await page.locator('[data-testid="admin-tab-' + tab + '"]').click();
  await page.waitForTimeout(1500);
}

/** A refused batch close: an open batch with a lead that carries no result. */
async function refuseAClose(page: Page): Promise<{ sellerId: string; batchId: string }> {
  await loginAsSeed(page);
  const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
  await openRail(page, 'leads');
  await openSubTab(page, 'batch');
  const close = page.locator('#close');
  await expect(close, 'the close button is on screen with a batch open').toBeVisible({ timeout: 30_000 });
  await close.click();
  /* the refusal is the server's, and the app hands it to the fault writer */
  await expect(page.locator('#toast'), 'the close is refused').toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(2500);
  return { sellerId: s.seller_id, batchId: s.batch_id };
}

test.describe('O-OPS-02 · A failure reaches the managers without a complaint', () => {
  test('O-OPS-02.R1 · إغلاق باتش مرفوض بيتسجل في الأخطاء بوقته وباللي عمله وبخطورته', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    const { sellerId } = await refuseAClose(page);
    await logout(page);

    await asOwner(page);
    const faults = await dbRows(page, 'ops_faults', 'select=id,at,kind,message,severity,actor_id,build&order=at.desc&limit=10');
    const mine = faults.find((f) => String(f.actor_id) === sellerId && /close/i.test(String(f.kind)));
    expect(mine, 'the refused close left one ops_faults row for that seller').toBeTruthy();
    expect(String(mine!.severity), 'and it is a fault, not a log line').toBe('fault');
    expect(String(mine!.message || ''), 'with the failure’s own words').not.toBe('');
    expect(mine!.at, 'and its time').toBeTruthy();

    /* the management view shows it, with its time, its user and its severity */
    await openAdmin(page, 'ops');
    const table = page.locator('[data-testid="admin-fault-row"]');
    await expect(table, 'the faults table is on the running tab').toBeVisible({ timeout: 30_000 });
    const heads = (await table.locator('thead th').allInnerTexts()).join(' | ');
    for (const h of ['الوقت', 'النوع', 'الخطورة', 'الرسالة', 'الشخص']) {
      expect(heads, 'the table carries a column for ' + h).toContain(h);
    }
    const rowEl = table.locator('tbody tr', { hasText: String(mine!.message).slice(0, 20) }).first();
    await expect(rowEl, 'the row the seller never reported is on the screen').toBeVisible({ timeout: 30_000 });
    await expect(rowEl.locator('[data-severity]'), 'and its severity is on the row').toHaveAttribute('data-severity', 'fault');
  });

  test('O-OPS-02.R2 · الخطأ الواقف بيوصل للمالك والهيد، وسطر الدخول الغلط بيفضل سطر', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    /* a wrong password is a log line, not a fault */
    const stamp = String(Date.now()).slice(-6);
    await page.goto('/');
    await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
    await page.fill('#username', 'qa');
    await page.fill('#password', 'wrong-' + stamp);
    await page.click('#login-form button[type="submit"]');
    await expect(page.locator('#login-msg'), 'the sign-in is refused').toBeVisible({ timeout: 25_000 });
    await page.waitForTimeout(2500);

    const { sellerId } = await refuseAClose(page);
    await logout(page);
    await asOwner(page);

    const since = new Date(Date.now() - 10 * 60_000).toISOString();
    const faults = await dbRows(page, 'ops_faults', 'select=at,kind,severity,actor_id,message&at=gte.' + encodeURIComponent(since) + '&order=at.desc&limit=50');
    const close = faults.find((f) => /close/i.test(String(f.kind)) && String(f.actor_id) === sellerId);
    const loginLine = faults.find((f) => /login/i.test(String(f.kind)));
    expect(close, 'the refused close is recorded').toBeTruthy();
    expect(loginLine, 'and so is the wrong password').toBeTruthy();
    expect(String(loginLine!.severity), 'the wrong password is only a log line').toBe('info');
    expect(String(close!.severity), 'the refused close is a fault').toBe('fault');

    /* the fault reaches the owner and the head of sales at once; the log line reaches nobody */
    const wide = await dbRows(page, 'profiles', 'select=id,role_code&role_code=in.(owner,head_of_sales)');
    expect(wide.length, 'there is a wide role to notify').toBeGreaterThan(0);
    const ids = wide.map((p) => String(p.id)).join(',');
    const at = new Date(String(close!.at)).getTime();
    const near = async (row: Row) => {
      const t = new Date(String(row.at)).getTime();
      const from = new Date(t - 60_000).toISOString();
      const to = new Date(t + 60_000).toISOString();
      return dbRows(page, 'notifications', 'select=id,profile_id,created_at&profile_id=in.(' + ids + ')&created_at=gte.' + encodeURIComponent(from) + '&created_at=lte.' + encodeURIComponent(to));
    };
    const forFault = await near(close!);
    expect(forFault.length, 'a fault at once reaches an owner or the head of sales').toBeGreaterThan(0);
    const forLine = await near(loginLine!);
    expect(forLine.length, 'a single log line sits in the log with no alert').toBe(0);
    expect(at, 'the fault carries a real time').toBeGreaterThan(0);
  });
});

test.describe('O-DATA · Columns, the export cell, and a label from the row', () => {
  test('O-DATA-03.R2 · الأعمدة اللي اختارها المستخدم بتفضل بعد إعادة التحميل', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openRail(page, 'data');
    await expect(page.locator('[data-testid="col-pick"]'), 'the columns control is on the data screen')
      .toBeVisible({ timeout: 30_000 });

    await page.click('[data-testid="col-pick"]');
    const overlay = page.locator('#colovl');
    await expect(overlay, 'the column picker opens').toBeVisible({ timeout: 20_000 });
    const boxes = overlay.locator('[data-colck]');
    expect(await boxes.count(), 'it lists the columns').toBeGreaterThan(2);

    /* the last switchable column is turned off, so the choice is this profile's and not a
       default that happens to match */
    let key = '';
    let label = '';
    for (let i = await boxes.count() - 1; i >= 0; i--) {
      const b = boxes.nth(i);
      if (await b.isDisabled()) continue;
      if (!(await b.isChecked())) continue;
      key = String((await b.getAttribute('data-colck')) || '');
      label = String((await overlay.locator('[data-col="' + key + '"] span').first().innerText()) || '').trim();
      await b.uncheck();
      break;
    }
    expect(key, 'a switchable column was found and turned off').not.toBe('');
    await page.click('#col-done');
    await page.waitForTimeout(2000);
    const headsNow = (await page.locator('#data-table table.dtable thead th').allInnerTexts()).join(' | ');
    expect(headsNow, 'the column is off in the table').not.toContain(label);

    await page.reload();
    await afterBoot(page);
    await openRail(page, 'data');
    await expect(page.locator('#data-table table.dtable thead th').first()).toBeVisible({ timeout: 30_000 });
    const headsAfter = (await page.locator('#data-table table.dtable thead th').allInnerTexts()).join(' | ');
    expect(headsAfter, 'and it is still off after a reload: the choice is remembered per user').not.toContain(label);

    /* put it back, so the profile the other cases read is the default one */
    await page.click('[data-testid="col-pick"]');
    await page.locator('#colovl [data-colck="' + key + '"]').check();
    await page.click('#col-done');
  });

  test('O-DATA-04.R2 · خلية بتبدأ بـ = مبتتنفذش كمعادلة في الملف', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    /* a lead whose name is a formula, made through the app's own add form */
    const stamp = String(Date.now()).slice(-7);
    const local = '0109' + stamp + '1';
    const name = '=1+1';
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await expect(page.locator('#lead-add-pop')).toBeVisible({ timeout: 30_000 });
    await page.fill('#la-name', name);
    await page.fill('#la-phone', local);
    await page.click('#la-go');
    await page.waitForTimeout(3000);
    if (await page.locator('#la-x').count()) await page.click('#la-x');

    const phone = '+20' + local.slice(1);
    const made = await dbRows(page, 'leads', 'select=id,full_name&phone_e164=eq.' + encodeURIComponent(phone));
    test.skip(!made.length, 'the lead with the formula name was not created, so there is no cell to check');

    await openRail(page, 'data');
    await expect(page.locator('[data-testid="export"]')).toBeVisible({ timeout: 30_000 });
    await page.fill('#d-q', local.slice(-8));
    await page.waitForTimeout(2500);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90_000 }),
      page.locator('[data-testid="export"]').click(),
    ]);
    const path = await download.path();
    const text = fs.readFileSync(String(path), 'utf8');
    /* the name cell is the first one, and it must not start with the formula character */
    const line = text.split(/\r?\n/).find((l) => l.includes(local)) || '';
    expect(line, 'the exported file holds the row').not.toBe('');
    const first = line.split(',')[0].replace(/^"|"$/g, '');
    expect(first.startsWith('='), 'the cell does not start with the formula character').toBe(false);
    expect(first, 'and the name is still readable, quoted with a leading apostrophe').toContain('=1+1');

    await rest(page, '/rest/v1/leads?id=eq.' + made[0].id, { method: 'DELETE' });
  });

  test('O-DATA-05.R1 · ليبل من صف في الجدول بيتحط على الليد والصف بيترسم', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openAdmin(page, 'data');

    const rowsEl = page.locator('[data-testid="admin-data-row"]');
    expect(await rowsEl.count(), 'the table has rows to label').toBeGreaterThan(0);
    const first = rowsEl.first();
    const leadId = String((await first.getAttribute('data-lead')) || '');
    expect(leadId, 'the row carries the lead it points at').not.toBe('');

    await first.locator('[data-testid="admin-data-label-btn"]').click();
    const picker = page.locator('#lblovl');
    await expect(picker, 'the label picker opens on the row').toBeVisible({ timeout: 20_000 });
    const labelBoxes = picker.locator('label.lbl-row input[type=checkbox]');
    expect(await labelBoxes.count(), 'the picker lists the labels').toBeGreaterThan(0);

    /* a label that is not on the lead yet */
    let labelId = '';
    let labelName = '';
    for (let i = 0; i < await labelBoxes.count(); i++) {
      const b = labelBoxes.nth(i);
      if (await b.isChecked()) continue;
      labelId = String((await b.getAttribute('value')) || '');
      labelName = String((await picker.locator('label.lbl-row').nth(i).locator('span').first().innerText()) || '').trim();
      await b.check();
      break;
    }
    test.skip(!labelId, 'every label is already on this lead, so there is nothing to add');
    await page.click('#lbl-save');
    await page.waitForTimeout(2500);

    const links = await dbRows(page, 'lead_labels', 'select=label_id&lead_id=eq.' + leadId);
    expect(links.map((l) => String(l.label_id)), 'the label was written on the lead').toContain(labelId);

    /* and the row it was added from shows it without a reload */
    await expect(rowsEl.first(), 'the row repaints with the label it was given')
      .toContainText(labelName, { timeout: 20_000 });
  });
});

test.describe('O-AUDIT-01.R3 · The lead’s own trail', () => {
  test('O-AUDIT-01.R3 · سجل الليد بيعرض التغيير بالشخص والوقت، والفلاتر بتضيّقه', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);

    const stamp = String(Date.now()).slice(-7);
    await loginAsSeed(page);
    const s = (await seed(page, 'batch_open')) as { lead_id?: string; batch_id: string; seller_id: string };
    const me = (await dbRows(page, 'profiles', 'select=id,full_name,username&id=eq.' + s.seller_id))[0] || {};
    const myName = String(me.full_name || me.username || '');

    const opened = await openLead(page);
    await saveResult(page, opened.index, { status: 'new', note: 'QA trail ' + stamp });
    await expectToast(page, 'اتسجل');

    /* the trail is inside the open panel, read from lead_events newest first */
    const trail = page.locator('[data-testid="lead-audit"]').first();
    await expect(trail, 'the trail is in the panel').toBeVisible({ timeout: 20_000 });
    await expect.poll(async () => trail.locator('li.audit-row').count(), { timeout: 25_000 })
      .toBeGreaterThan(0);

    const first = trail.locator('li.audit-row').first();
    const text = (await first.innerText()) || '';
    expect(text, 'the row names the person who made the change').toContain(myName);
    expect(text, 'and carries its time').toMatch(/\d{1,2}:\d{2}|\d{1,2}[\/.]\d{1,2}/);

    /* the person filter narrows to that person, and keeps the row */
    const personSel = page.locator('[data-testid="lead-audit-person"]').first();
    await personSel.selectOption(String(s.seller_id));
    await page.waitForTimeout(2000);
    await expect.poll(async () => trail.locator('li.audit-row').count(), { timeout: 20_000 }).toBeGreaterThan(0);

    /* a date range in the future holds nothing, so the date filter is a filter and not a label */
    const tomorrow = new Date(Date.now() + 24 * 3600_000).toISOString().slice(0, 10);
    await page.locator('[data-testid="lead-audit-from"]').first().fill(tomorrow);
    await page.waitForTimeout(2500);
    await expect.poll(async () => trail.locator('li.audit-row').count(), { timeout: 20_000 }).toBe(0);
  });
});
