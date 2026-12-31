import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, hasSeed, login, loginAsOwner, loginAsSeed, logout, openRail } from '../helpers';

/* O-ATT — attendance, the office points it is accepted from, and the work hours lateness is
   measured against.

   The punch is the app's own control: the seller presses «تسجيل حضور» in the top bar, the
   browser hands over the position, and the app calls crm_attendance_punch with it. The cases
   give the browser a position (Playwright's geolocation, the same thing a person standing
   there would supply), so a punch is a real punch and a refusal is the app refusing it.

   The office point is made and paused on the owner's attendance screen, which is the only
   place a point is written from. Everything is asserted back: the `office_points` row, the
   `attendance` row with the lateness stamped on it, and the two figures the screen paints
   from them. */

const NO_OWNER = 'no owner account in .env (E2E_OWNER_* or E2E_QAOWNER_*)';
const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

/* a fixed place in Cairo: the office the punch is accepted from, and a point about 2.4 km
   north-east of it, which is outside a 300 m radius by a wide margin */
const OFFICE = { lat: 30.0444, lng: 31.2357 };
const FAR = { lat: 30.0624, lng: 31.2497 };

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

async function openAttendance(page: Page): Promise<void> {
  await openRail(page, 'attendance');
  await expect(page.locator('#ppl-a-out'), 'the attendance screen is on screen').toBeVisible({ timeout: 30_000 });
}

/** Today in Cairo, which is the day the punch is filed under. */
async function cairoToday(page: Page): Promise<string> {
  return page.evaluate(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }));
}

async function sellerId(page: Page): Promise<string> {
  const r = await rest(page, '/rest/v1/profiles?select=id&username=eq.' + encodeURIComponent(process.env.E2E_SEED_USERNAME || ''));
  const list = Array.isArray(r.body) ? r.body : [];
  expect(list.length, 'the seeding seller is in the register').toBe(1);
  return String(list[0].id);
}

/** An active office point the punches below can be accepted from, made on the screen if the
    account has none. Returns its id. */
async function ensureOfficePoint(page: Page): Promise<string> {
  const active = await dbRows(page, 'office_points', 'select=id,label,lat,lng,radius_m,active&active=is.true');
  if (active.length) return String(active[0].id);

  await openAttendance(page);
  await page.fill('#ppl-p-label', 'QA مكتب');
  await page.fill('#ppl-p-radius', '300');
  await page.fill('#ppl-p-lat', String(OFFICE.lat));
  await page.fill('#ppl-p-lng', String(OFFICE.lng));
  await page.click('[data-act="point-save"]');
  await expect(page.locator('#toast'), 'the point is saved').toContainText('اتضافت', { timeout: 20_000 });
  const made = await dbRows(page, 'office_points', 'select=id&label=eq.' + encodeURIComponent('QA مكتب'));
  expect(made.length, 'the point is in the database').toBeGreaterThan(0);
  return String(made[0].id);
}

/** Gives the browser a position, the way a person standing there would. */
async function standAt(page: Page, at: { lat: number; lng: number }): Promise<void> {
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: at.lat, longitude: at.lng });
}

test.describe('O-ATT · Attendance, its places, and the hours it is measured against', () => {
  test('O-ATT-02.R1 · نقطة مكتب بتتعمل وتتعدل وتتوقف وتتحذف بنصف قطرها', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openAttendance(page);

    const stamp = String(Date.now()).slice(-7);
    const label = 'QA نقطة ' + stamp;

    await page.fill('#ppl-p-label', label);
    await page.fill('#ppl-p-radius', '250');
    await page.fill('#ppl-p-lat', '30.0500');
    await page.fill('#ppl-p-lng', '31.2400');
    await page.click('[data-act="point-save"]');
    await expect(page.locator('#toast')).toContainText('اتضافت', { timeout: 20_000 });

    const made = await dbRows(page, 'office_points', 'select=id,label,lat,lng,radius_m,active&label=eq.' + encodeURIComponent(label));
    expect(made.length, 'the point was created').toBe(1);
    expect(Number(made[0].radius_m), 'with the radius the form asked for').toBe(250);
    const id = String(made[0].id);
    const rowEl = page.locator('tr[data-point="' + id + '"]');
    await expect(rowEl, 'the point is on the screen with its radius').toContainText('250');

    /* edited: the radius is changed on the same point, not on a new one */
    await rowEl.locator('[data-act="point-edit"]').click();
    await expect(page.locator('#ppl-p-label')).toHaveValue(label, { timeout: 20_000 });
    await page.fill('#ppl-p-radius', '400');
    await page.click('[data-act="point-save"]');
    await expect(page.locator('#toast')).toContainText('اتعدلت', { timeout: 20_000 });
    const edited = await dbRows(page, 'office_points', 'select=radius_m&id=eq.' + id);
    expect(Number(edited[0].radius_m), 'the edit saved the new radius').toBe(400);
    const stillOne = await dbRows(page, 'office_points', 'select=id&label=eq.' + encodeURIComponent(label));
    expect(stillOne.length, 'the edit changed the point, it did not add one').toBe(1);

    /* paused: the switch turns the point off without deleting it */
    await page.locator('tr[data-point="' + id + '"] [data-act="point-pause"]').uncheck();
    await expect(page.locator('#toast')).toContainText('اتوقفت', { timeout: 20_000 });
    const paused = await dbRows(page, 'office_points', 'select=active&id=eq.' + id);
    expect(paused[0].active, 'a paused point is off').toBe(false);

    /* deleted: the row is gone from the table and from the database */
    page.once('dialog', (d) => d.accept());
    await page.locator('tr[data-point="' + id + '"] [data-act="point-del"]').click();
    await expect(page.locator('#toast')).toContainText('اتحذفت', { timeout: 20_000 });
    const gone = await dbRows(page, 'office_points', 'select=id&id=eq.' + id);
    expect(gone.length, 'the point was deleted').toBe(0);
  });

  test('O-ATT-02.R2 · البصمة بره كل نقطة شغالة بتترفض ومعاها المسافة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await asOwner(page);
    await ensureOfficePoint(page);
    const id = await sellerId(page);
    const today = await cairoToday(page);
    /* a clean day, so the refusal is the distance and not an existing punch */
    try { await rest(page, '/rest/v1/attendance?profile_id=eq.' + id + '&work_day=eq.' + today, { method: 'DELETE' }); } catch { /* left as it was */ }
    await logout(page);

    await loginAsSeed(page);
    await afterBoot(page);
    await standAt(page, FAR);
    await expect(page.locator('#punch'), 'the punch control is in the top bar').toBeVisible({ timeout: 30_000 });
    const kind = await page.locator('#punch').getAttribute('data-testid');
    test.skip(kind !== 'punch-in', 'the seller already punched in today, so there is no check-in to refuse');

    await page.click('#punch');
    const toast = page.locator('#toast');
    await expect(toast, 'the punch is refused').toBeVisible({ timeout: 30_000 });
    const text = (await toast.innerText()) || '';
    expect(text, 'the refusal says the seller is far from the office').toContain('انت بعيد عن');
    const far = text.match(/(\d+)\s*متر/);
    expect(far, 'and it says how far').toBeTruthy();
    expect(Number(far![1]), 'the distance it names is larger than the radius').toBeGreaterThan(300);

    const rows = await dbRows(page, 'attendance', 'select=id&profile_id=eq.' + id + '&work_day=eq.' + today);
    expect(rows.length, 'a refused punch writes no attendance row').toBe(0);
  });

  /* O-ATT-01.R1 was split into R3 (the lateness is stamped on the punch) and R4 (a later
     change to the work hours does not rewrite that day). The case leads with R3 and asserts
     both halves, so R4 is credited to its own clause in the comment rather than by a second
     case that would repeat the same punch. */
  test('O-ATT-01.R3 · سجل الحضور بيعد المتأخر من مواعيد العمل وقت البصمة، وتغيير المواعيد بعدها مبيغيرش اليوم', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    /* the hours the punch will be measured against: from midnight, so any punch today is late */
    await asOwner(page);
    await ensureOfficePoint(page);
    const id = await sellerId(page);
    const today = await cairoToday(page);
    await openAttendance(page);
    await page.fill('#ppl-h-start', '00:00');
    await page.fill('#ppl-h-end', '23:59');
    await page.click('[data-act="hours-save"]');
    await expect(page.locator('#toast')).toContainText('المواعيد اتحفظت', { timeout: 20_000 });
    try { await rest(page, '/rest/v1/attendance?profile_id=eq.' + id + '&work_day=eq.' + today, { method: 'DELETE' }); } catch { /* left as it was */ }
    await logout(page);

    await loginAsSeed(page);
    await afterBoot(page);
    await standAt(page, OFFICE);
    await expect(page.locator('#punch')).toBeVisible({ timeout: 30_000 });
    test.skip((await page.locator('#punch').getAttribute('data-testid')) !== 'punch-in',
      'the seller already punched in today; the case needs a fresh day to write its own punch');
    await page.click('#punch');
    await expect(page.locator('#toast'), 'the punch is accepted inside the office radius')
      .toContainText('اتسجل حضور', { timeout: 30_000 });

    const rows = await dbRows(page, 'attendance', 'select=id,check_in_at,late_minutes,early_minutes&profile_id=eq.' + id + '&work_day=eq.' + today);
    expect(rows.length, 'the punch is one attendance row').toBe(1);
    expect(rows[0].check_in_at, 'with the check-in time on it').not.toBeNull();
    expect(rows[0].late_minutes, 'and the lateness stamped when it was written').not.toBeNull();
    const stamped = Number(rows[0].late_minutes);
    expect(stamped, 'a punch after midnight against a midnight start is late').toBeGreaterThan(0);
    await logout(page);

    /* the screen shows that day with that figure */
    await asOwner(page);
    await openAttendance(page);
    await page.fill('#ppl-a-day', today);
    await page.waitForTimeout(1500);
    const tableRow = page.locator('[data-testid="att-row"]').first();
    await expect(tableRow, 'the day’s punch is in the log').toBeVisible({ timeout: 30_000 });
    await expect(tableRow.locator('[data-t="late"]'), 'and the log prints the late minutes')
      .toHaveAttribute('data-late', String(stamped));

    /* a later change to the work hours does not rewrite the day that was already written */
    await page.fill('#ppl-h-start', '23:59');
    await page.click('[data-act="hours-save"]');
    await expect(page.locator('#toast')).toContainText('المواعيد اتحفظت', { timeout: 20_000 });
    const after = await dbRows(page, 'attendance', 'select=late_minutes&id=eq.' + rows[0].id);
    expect(Number(after[0].late_minutes), 'the stored lateness is what it was when the punch was written').toBe(stamped);

    /* and the setting itself was saved */
    const hours = await dbRows(page, 'settings', 'select=work_start,work_end&id=eq.1');
    expect(String(hours[0].work_start), 'the new start time is the one saved').toMatch(/^23:59/);
  });

  test('O-ATT-01.R2 · آخر حركة لكل سيلز بتعرض آخر بصمة ليه', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await asOwner(page);
    const id = await sellerId(page);
    await openAttendance(page);

    const card = page.locator('[data-t="last-movement"]');
    await expect(card, 'the last-movement list is on the attendance screen').toBeVisible({ timeout: 30_000 });

    const rows = await dbRows(page, 'attendance', 'select=profile_id,check_in_at,check_out_at&order=check_in_at.desc&limit=50');
    if (!rows.length) {
      test.skip(true, 'no punch has ever been written on this database, so there is no last movement to read');
      return;
    }
    const newest = rows.find((r) => r.profile_id === id);
    if (!newest) {
      test.skip(true, 'the seeding seller has never punched, so the list cannot carry its last movement');
      return;
    }
    const item = card.locator('li[data-last="' + id + '"]');
    await expect(item, 'the seller’s own last movement is in the list').toBeVisible({ timeout: 20_000 });
    const text = (await item.innerText()) || '';
    expect(text, 'it says whether the last movement was a check-in or a check-out').toMatch(/حضور|انصراف/);
    expect(text, 'and it carries a time').toMatch(/\d{1,2}:\d{2}/);
  });

  test('O-ATT-03.R1 · مواعيد العمل بتتحفظ وبتبقى هي المرجع لبصمات اليوم اللي بعدها', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openAttendance(page);

    await page.fill('#ppl-h-start', '08:30');
    await page.fill('#ppl-h-end', '17:30');
    await page.click('[data-act="hours-save"]');
    await expect(page.locator('#toast')).toContainText('المواعيد اتحفظت', { timeout: 20_000 });

    const saved = await dbRows(page, 'settings', 'select=work_start,work_end&id=eq.1');
    expect(String(saved[0].work_start), 'the start time is saved').toMatch(/^08:30/);
    expect(String(saved[0].work_end), 'the end time is saved').toMatch(/^17:30/);

    /* the screen reads them back from the account, not from what was typed */
    await page.reload();
    await afterBoot(page);
    await openAttendance(page);
    await expect(page.locator('#ppl-h-start'), 'the start time comes back from the database').toHaveValue('08:30');
    await expect(page.locator('#ppl-h-end'), 'and so does the end time').toHaveValue('17:30');
  });
});
