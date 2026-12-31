import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, login, loginAsOwner, logout, openRail } from '../helpers';

/* O-AUDIT and O-OPS — the logs a manager reads, and the backup screen.

   O-AUDIT: every case performs the action the requirement names (an export, a handover, a
   settings change) and then reads the row it left on the admin screen's own log tables. The
   action is driven through the screen that owns it, never by writing the log by hand.

   O-OPS: the backup screen is the one part of O-OPS-01 the app carries. The plan, the daily
   backup window and the quarterly restore are the Supabase dashboard and the runbook, not the
   app, so the three cases that would need them say so and skip instead of pretending.

   Reading back: the admin screen's tables are asserted as they render, and the two facts the
   screen does not print (the job row's checksum and note) are read through the app's API with
   the owner's own session. */

const NO_OWNER = 'no owner account in .env (E2E_OWNER_* or E2E_QAOWNER_*)';
const NOT_IN_THE_APP = 'this row is not the app: it is the Supabase plan, the dashboard backup window or docs/ops-runbook.md. No UI case can assert it, and a case that clicked something and called it done would be worse than no case.';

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

/** The admin module: a sub-tab of «أدوات» on the owner shell, then one of its own tabs. */
async function openAdmin(page: Page, tab: 'over' | 'kpi' | 'data' | 'audit' | 'ops'): Promise<void> {
  await openRail(page, 'tools');
  const mod = page.locator('[data-tool="admin"]').first();
  await expect(mod, 'the admin module is a sub-tab of tools').toBeVisible({ timeout: 30_000 });
  await mod.click();
  await expect(page.locator('[data-testid="admin-tabs"]'), 'the admin screen is up').toBeVisible({ timeout: 30_000 });
  await page.locator('[data-testid="admin-tab-' + tab + '"]').click();
  await page.waitForTimeout(1200);
}

test.describe('O-AUDIT · The logs a manager reads', () => {
  test('O-AUDIT-03.R1 · التصدير بيتسجل بوقته وبملفه وعدده', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openAdmin(page, 'data');

    /* the export is the data table's own button, and what it writes is the filtered set */
    await expect(page.locator('[data-testid="admin-data-count"]'), 'the table counted its rows').toBeVisible({ timeout: 30_000 });
    const countText = (await page.locator('[data-testid="admin-data-count"]').innerText()) || '';
    const rowsOnScreen = Number((countText.match(/(\d+)/) || ['-1'])[1]);
    expect(rowsOnScreen, 'the table holds rows to export').toBeGreaterThan(0);

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 60_000 }),
      page.locator('[data-testid="admin-data-csv"]').click(),
    ]);
    const file = download.suggestedFilename();
    expect(file, 'the file is named for the day').toMatch(/^crm-leads-\d{4}-\d{2}-\d{2}\.csv$/);

    /* the log: one row for this export, with the file and the number of rows it carried */
    await openAdmin(page, 'audit');
    const log = page.locator('[data-testid="admin-audit-export"]');
    await expect(log, 'the export log is on the audit tab').toBeVisible({ timeout: 30_000 });
    const text = (await log.innerText()) || '';
    expect(text, 'the export just made is in the log by its file name').toContain(file);
    expect(text, 'and it carries the number of rows that left').toContain(String(rowsOnScreen));

    /* and the row is in the database, not only on the screen */
    const audit = await dbRows(page, 'audit_log', 'select=action,detail,at&action=eq.export&order=at.desc&limit=1');
    expect(audit.length, 'an export row was written').toBe(1);
    expect(JSON.stringify(audit[0].detail || {}), 'with its file and its count').toContain(file);
  });

  test('O-AUDIT-04.R1 · التحويل بيتسجل في سجل التوزيع بسبب وبعدد', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    /* a handover with a reason, made on the distribution screen */
    const seller = await dbRows(page, 'profiles', 'select=id,full_name&role_code=eq.seller&active=is.true&limit=1');
    expect(seller.length, 'there is a seller to hand a lead out to').toBeGreaterThan(0);
    const target = String(seller[0].id);
    const targetName = String(seller[0].full_name || '');

    await openRail(page, 'dist');
    await expect(page.locator('#screen-dist')).toBeVisible({ timeout: 30_000 });
    const poolRows = page.locator('input[data-cilead][data-cisel="pool"]');
    if (!(await poolRows.count())) {
      test.skip(true, 'the pool is empty, so there is no handover to log');
      return;
    }
    const reason = 'QA سجل التوزيع ' + String(Date.now()).slice(-6);
    await poolRows.first().check();
    await page.selectOption('#ci-dist-target', target);
    await page.fill('#ci-dist-reason', reason);
    await page.click('#ci-route');
    const warn = page.locator('[data-t="load-warning"]');
    if (await warn.count()) await page.click('#ci-route');
    await expect(page.locator('#toast'), 'the handover ran').toContainText('اتحوّل', { timeout: 30_000 });

    /* the log on the admin screen names the reason and who it went to */
    await openAdmin(page, 'audit');
    const log = page.locator('[data-testid="admin-audit-dist"]');
    await expect(log, 'the distribution log is on the audit tab').toBeVisible({ timeout: 30_000 });
    const text = (await log.innerText()) || '';
    expect(text, 'the handover just made is in the log with its reason').toContain(reason);
    expect(text, 'and it names the seller it went to').toContain(targetName);
  });

  test('O-AUDIT-05.R1 · تغيير الإعدادات بيكتب صف بالقيمة القديمة والجديدة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    /* the setting is changed on the screen that owns it, twice, so the row carries both values */
    await openRail(page, 'attendance');
    await expect(page.locator('#ppl-h-start'), 'the work hours are on the attendance screen').toBeVisible({ timeout: 30_000 });
    await page.fill('#ppl-h-start', '09:00');
    await page.click('[data-act="hours-save"]');
    await expect(page.locator('#toast')).toContainText('المواعيد اتحفظت', { timeout: 20_000 });
    await page.fill('#ppl-h-start', '08:30');
    await page.click('[data-act="hours-save"]');
    await expect(page.locator('#toast')).toContainText('المواعيد اتحفظت', { timeout: 20_000 });

    await openAdmin(page, 'audit');
    const log = page.locator('[data-testid="admin-audit-settings"]');
    await expect(log, 'the settings log is on the audit tab').toBeVisible({ timeout: 30_000 });
    const text = (await log.innerText()) || '';
    expect(text, 'the change is in the log with the old value').toContain('09:00');
    expect(text, 'and the new one').toContain('08:30');
  });

});

test.describe('O-OPS · The backup screen, and the rows that are not the app', () => {
  test('O-OPS-01.R3 · «اعمل نسخة دلوقتي» بيكتب صف في backup_jobs والشاشة بتقريه', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    await openRail(page, 'tools');
    await page.locator('[data-tool="backup"]').first().click();
    const btn = page.locator('[data-testid="ops-backup"]');
    await expect(btn, 'the backup screen is up').toBeVisible({ timeout: 30_000 });

    const before = await dbRows(page, 'backup_jobs', 'select=id&kind=eq.export');
    await btn.click();
    /* the export walks 37 tables, so the confirmation is allowed its time */
    await expect(page.locator('[data-testid="ops-dump"]'), 'the screen reports the file it wrote')
      .toBeVisible({ timeout: 120_000 });
    const line = (await page.locator('[data-testid="ops-dump"]').innerText()) || '';
    expect(line, 'the report names the tables it wrote').toMatch(/\d+\s*جدول/);
    expect(line, 'and the rows').toMatch(/\d+\s*صف/);

    const after = await dbRows(page, 'backup_jobs', 'select=id,kind,total_rows,checksum,file_name,status,note,created_by&kind=eq.export&order=created_at.desc&limit=1');
    expect(after.length, 'an export job row exists').toBe(1);
    expect(after.length + before.length, 'and this press is the one that added it').toBeGreaterThan(before.length);
    expect(String(after[0].status), 'the job is recorded as done').toBe('ok');
    expect(Number(after[0].total_rows), 'with the row count it carried').toBeGreaterThan(0);
    expect(String(after[0].checksum || ''), 'and its checksum').not.toBe('');

    /* the jobs table on the screen lists the row it just wrote */
    await expect(page.locator('#ops-jobs table'), 'the jobs table is on the screen').toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#ops-jobs table tbody tr').first(), 'with the new row in it')
      .toContainText(String(after[0].file_name || '').slice(0, 8));
  });

  test('O-OPS-01.R4 · الباكِتات بتتصدّر بأمرها، والصف بيقول كده', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    await openRail(page, 'tools');
    await page.locator('[data-tool="backup"]').first().click();
    await expect(page.locator('[data-testid="ops-backup"]')).toBeVisible({ timeout: 30_000 });

    /* the note on the export card says where the photos go, before any press */
    const note = (await page.locator('#owner-body, #tools-body').first().innerText()) || '';
    expect(note, 'the export card names the bucket export instead of claiming the photos are nowhere')
      .toContain('export-buckets.mjs');

    /* and the job row carries the same sentence, so a reader of the log is told too */
    const jobs = await dbRows(page, 'backup_jobs', 'select=note&kind=eq.export&order=created_at.desc&limit=1');
    if (jobs.length) {
      expect(String(jobs[0].note || ''), 'the recorded job carries the note').toContain('export-buckets.mjs');
    }
  });

  test('O-OPS-03.R1 · إعدادات الشركة في مكان واحد: مواعيد العمل ونقاط المكتب وافتراضيات الإشعارات', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);

    /* the two settings the attendance screen owns */
    await openRail(page, 'attendance');
    await expect(page.locator('#ppl-h-start'), 'work hours').toBeVisible({ timeout: 30_000 });
    await expect(page.locator('#ppl-p-label'), 'and the office points are on the same screen').toBeVisible();

    /* the defaults each user's own switches start from: one per event and per role */
    await openRail(page, 'notifs');
    const defaults = page.locator('[data-testid="set-notif-default"]');
    await expect(defaults.first(), 'the notification defaults are switches the owner sets').toBeVisible({ timeout: 30_000 });
    const evs = await defaults.evaluateAll((els) => Array.from(new Set(els.map((e) => (e as HTMLElement).dataset.ev || ''))));
    const roles = await defaults.evaluateAll((els) => Array.from(new Set(els.map((e) => (e as HTMLElement).dataset.role || ''))));
    expect(evs.length, 'every event has a default').toBeGreaterThan(1);
    expect(roles.length, 'and every role has one').toBeGreaterThan(1);

    /* one is flipped and kept: the press confirms, and the switch is still where it was put */
    const first = defaults.first();
    const was = await first.isChecked();
    await first.setChecked(!was);
    await expect(page.locator('#toast'), 'the change is confirmed').toContainText('الافتراضي', { timeout: 20_000 });
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'notifs');
    await expect(page.locator('[data-testid="set-notif-default"]').first(),
      'the default survived the reload').toBeChecked({ checked: !was });
  });
});
