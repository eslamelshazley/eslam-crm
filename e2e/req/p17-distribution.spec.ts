import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, hasSeed, login, loginAsOwner, loginAsSeed, logout, openRail, openSubTab, openLead, saveResult, expectToast, inHours } from '../helpers';
import { seed, reset, row } from '../hooks';

/* O-DIST — the distribution screen (crm-intake.js, the owner rail's «التوزيع»).

   The screen has three cards and each case drives one of them the way a manager does:

     · «ليدز من غير سيلز»   the pool, bucketed by the list the lead came from, with a count in
                            every bucket, «اختار الكل», a target seller and «حوّل»;
     · «إعادة توزيع ليدز سيلز» a chosen seller's own leads, with the reason field, the count of
                            what will move, «حوّل» and «رجّع للبول»;
     · «شغل السيلز قبل ما توزّع» each seller's owned leads, open batches, late follow-ups and cap
                            as separate figures, and the cap set one seller at a time.

   The count on screen is the screen's own promise, so the cases check it against the database
   after the press, not instead of it. The suite's hooks are gated to the seeding account, so a
   manager screen reads back through the app's API with its own session. */

const NO_OWNER = 'no owner account in .env (E2E_OWNER_* or E2E_QAOWNER_*)';
const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_TL = 'no team-lead account in .env (E2E_TL_USERNAME / E2E_TL_PASSWORD): the vault holds one as «CRM QA team lead (qateamlead)»';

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

async function openDist(page: Page): Promise<void> {
  await openRail(page, 'dist');
  await expect(page.locator('#screen-dist'), 'the distribution screen is on screen').toBeVisible({ timeout: 30_000 });
}

/** The seller id of the seeding account, read from the register the screen itself lists. */
async function seedSellerId(page: Page): Promise<string> {
  const r = await rest(page, '/rest/v1/profiles?select=id,username&username=eq.' + encodeURIComponent(process.env.E2E_SEED_USERNAME || ''));
  const list = Array.isArray(r.body) ? r.body : [];
  expect(list.length, 'the seeding seller is in the register').toBe(1);
  return String(list[0].id);
}

/** A lead in the pool, made the way a manager makes one: the import screen's hand-add with no
    seller chosen. Returns its phone in +20 form. */
async function poolLead(page: Page, stamp: string): Promise<string> {
  await openRail(page, 'import');
  await expect(page.locator('#ci-ac-name'), 'the hand-add form is on screen').toBeVisible({ timeout: 30_000 });
  const local = '010' + stamp + '4';
  await page.fill('#ci-ac-name', 'QA بول ' + stamp);
  await page.fill('#ci-ac-phone', local);
  const seller = page.locator('#ci-ac-seller');
  if (await seller.count()) await seller.selectOption('');
  await page.click('#ci-ac-go');
  await expect(page.locator('#ci-ac-out'), 'the client was added with no seller').toContainText('البول', { timeout: 30_000 });
  return '+20' + local.replace(/^0+/, '');
}

/** Presses «حوّل» and confirms the soft load warning if it is the first press. */
async function pressRoute(page: Page): Promise<void> {
  await page.click('#ci-route');
  const warn = page.locator('[data-t="load-warning"]');
  if (await warn.count()) {
    /* S-PIPE-21.R3: the first press paints the warning and moves nothing */
    await expect(warn, 'the warning is in front of the person pressing').toBeVisible({ timeout: 20_000 });
    await page.click('#ci-route');
  }
}

async function cleanUp(page: Page, phones: string[]): Promise<void> {
  for (const p of phones) {
    try { await rest(page, '/rest/v1/lead_labels?lead_id=in.(select%20id%20from%20leads%20where%20phone_e164%3Deq.' + encodeURIComponent(p) + ')', { method: 'DELETE' }); } catch { /* nothing */ }
    try { await rest(page, '/rest/v1/leads?phone_e164=eq.' + encodeURIComponent(p), { method: 'DELETE' }); } catch { /* nothing */ }
  }
}

test.describe('O-DIST · Handing leads out, taking them back, and the load behind it', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* a case that released a lead emptied the seeding account: put its fixture back */
    try {
      await logout(page);
      await loginAsSeed(page);
      for (const s of ['batch_open', 'lead_private_pool']) {
        try { await reset(page, s); } catch { /* nothing seeded */ }
      }
    } catch { /* the case may have failed before signing in */ }
  });

  test('O-DIST-01.R1 · البول معروض في باكِتات، كل باكِت بعدده، و«اختار الكل» بيعلّم المعروض', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openDist(page);

    const buckets = page.locator('[data-testid="dist-bucket"]');
    expect(await buckets.count(), 'the pool is cut into buckets, not one flat list').toBeGreaterThan(1);

    /* every bucket carries its own count, and the counts are the rows that bucket holds */
    const counts: number[] = [];
    for (let i = 0; i < await buckets.count(); i++) {
      const text = (await buckets.nth(i).innerText()) || '';
      const m = text.match(/(\d+)/);
      expect(m, 'bucket ' + i + ' prints a count').toBeTruthy();
      counts.push(Number(m![1]));
    }
    const all = counts[0];
    expect(all, 'the first bucket is «الكل» and holds at least the other buckets').toBeGreaterThanOrEqual(Math.max(...counts));

    /* the visible rows are the count on the bucket, and «اختار الكل» ticks exactly them */
    await buckets.first().click();
    await page.waitForTimeout(1200);
    const rows = page.locator('input[data-cilead][data-cisel="pool"]');
    const shown = await rows.count();
    await page.locator('#ci-all').check();
    const selected = Number((((await page.locator('#ci-selcount').innerText()) || '').match(/\d+/) || ['-1'])[0]);
    expect(selected, 'the selected count equals the ticks').toBe(shown);
    expect(selected, 'and «الكل» is the whole pool').toBe(all);

    /* one tick off is one fewer selected: the count follows the ticks, not the button */
    if (shown > 0) {
      await rows.first().uncheck();
      const after = Number((((await page.locator('#ci-selcount').innerText()) || '').match(/\d+/) || ['-1'])[0]);
      expect(after, 'unticking one leaves one fewer selected').toBe(selected - 1);
    }
  });

  test('O-DIST-02.R1 · تحويل ليدز من البول لسيلز في خطوة واحدة، وعدّاد البول بينقص', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    const stamp = String(Date.now()).slice(-7);
    await asOwner(page);
    const phone = await poolLead(page, stamp);
    const sellerId = await seedSellerId(page);

    await openDist(page);
    const before = Number((((await page.locator('[data-testid="dist-bucket"]').first().innerText()) || '').match(/\d+/) || ['-1'])[0]);

    /* the pool row for the lead just added, ticked by its phone */
    const row = page.locator('.dist-row', { hasText: phone }).first();
    await expect(row, 'the lead added with no seller is in the pool list').toBeVisible({ timeout: 30_000 });
    await row.locator('input[data-cilead]').check();
    await page.selectOption('#ci-dist-target', sellerId);
    await pressRoute(page);
    await expectToast(page, 'اتحوّل');
    expect((await page.locator('#toast').innerText()), 'the move names a count, not a failure')
      .toMatch(/اتحوّل\s+\d+/);

    const leads = await dbRows(page, 'leads', 'select=id,owner_id&phone_e164=eq.' + encodeURIComponent(phone));
    expect(leads.length).toBe(1);
    expect(leads[0].owner_id, 'the lead belongs to the chosen seller').toBe(sellerId);

    await page.waitForTimeout(1500);
    const after = Number((((await page.locator('[data-testid="dist-bucket"]').first().innerText()) || '').match(/\d+/) || ['-1'])[0]);
    expect(after, 'the pool count dropped by the lead that left it').toBe(before - 1);

    await cleanUp(page, [phone]);
  });

  test('O-DIST-02.R2 · الرجوع للبول بيفضي المالك والحالة والمتابعة ويقفل صف الباتش', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    /* a lead the seller is really working: a batch lead, answered, with a follow-up date */
    await loginAsSeed(page);
    const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
    const batchLeads = await dbRows(page, 'batch_leads', 'select=lead_id&batch_id=eq.' + s.batch_id + '&closed_at=is.null');
    expect(batchLeads.length, 'the seeded batch has leads in it').toBeGreaterThan(0);
    const target = String(batchLeads[0].lead_id);
    const lead = await row(page, 'leads', target);
    const phone = String(lead.phone_e164 || '');
    const opened = await openLead(page);
    await saveResult(page, opened.index, { status: 'interested', callback: inHours(2), note: 'QA dist return' });
    await expectToast(page, 'اتسجل');
    await logout(page);

    const before = (await dbRows(page, 'lead_state', 'select=status_code,callback_at&lead_id=eq.' + target))[0] || {};
    expect(String(before.status_code), 'the lead is being worked before the return').toBe('interested');
    expect(before.callback_at, 'and it carries a follow-up date').not.toBeNull();

    await asOwner(page);
    await openDist(page);
    await page.selectOption('#ci-dist-seller', s.seller_id);
    await page.waitForTimeout(1500);
    const rowEl = page.locator('.dist-row', { hasText: phone }).first();
    await expect(rowEl, 'the seller’s own lead is in the reassign list').toBeVisible({ timeout: 30_000 });
    await rowEl.locator('input[data-cilead]').check();
    await page.fill('#ci-dist-reason', 'QA return');
    await page.click('#ci-pool');
    await expectToast(page, 'رجع للبول');

    const after = await dbRows(page, 'leads', 'select=id,owner_id&id=eq.' + target);
    expect(after[0].owner_id, 'the returned lead has no owner').toBeNull();
    const state = (await dbRows(page, 'lead_state', 'select=status_code,callback_at&lead_id=eq.' + target))[0] || {};
    expect(String(state.status_code), 'its result is back to جديد').toBe('new');
    expect(state.callback_at, 'and its follow-up date is cleared').toBeNull();
    const links = await dbRows(page, 'batch_leads', 'select=closed_at&batch_id=eq.' + s.batch_id + '&lead_id=eq.' + target);
    expect(links.length).toBe(1);
    expect(links[0].closed_at, 'its row in the open batch is closed').not.toBeNull();
  });

  test('O-DIST-03.R4 · التحويل بين السيلز بينقل الليد وبيزود سحبة', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await loginAsSeed(page);
    const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
    const links = await dbRows(page, 'batch_leads', 'select=lead_id&batch_id=eq.' + s.batch_id + '&closed_at=is.null');
    const target = String(links[0].lead_id);
    const lead = await row(page, 'leads', target);
    const phone = String(lead.phone_e164 || '');
    const pullsBefore = Number(lead.pull_count || 0);
    await logout(page);

    await asOwner(page);
    const sellerId = await seedSellerId(page);
    const others = await dbRows(page, 'profiles', 'select=id,role_code,active&role_code=eq.seller&active=is.true&id=neq.' + sellerId);
    expect(others.length, 'there is a second seller to move the lead to').toBeGreaterThan(0);
    const to = String(others[0].id);

    await openDist(page);
    await page.selectOption('#ci-dist-seller', sellerId);
    await page.waitForTimeout(1500);
    const rowEl = page.locator('.dist-row', { hasText: phone }).first();
    await expect(rowEl).toBeVisible({ timeout: 30_000 });
    await rowEl.locator('input[data-cilead]').check();
    await page.fill('#ci-dist-reason', 'QA move');
    await page.selectOption('#ci-dist-target', to);
    await pressRoute(page);
    await expectToast(page, 'اتحوّل');

    const after = (await dbRows(page, 'leads', 'select=owner_id,pull_count&id=eq.' + target))[0];
    expect(after.owner_id, 'the lead moved to the target seller').toBe(to);
    expect(Number(after.pull_count), 'and the move added one pull').toBe(pullsBefore + 1);
  });

  test('O-DIST-03.R6 · العدد بيظهر قبل الحركة والسبب مطلوب ومتسجل', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await loginAsSeed(page);
    const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
    const links = await dbRows(page, 'batch_leads', 'select=lead_id&batch_id=eq.' + s.batch_id + '&closed_at=is.null');
    expect(links.length, 'the seeded batch has at least one open lead').toBeGreaterThan(0);
    await logout(page);

    await asOwner(page);
    await openDist(page);
    await page.selectOption('#ci-dist-seller', s.seller_id);
    await page.waitForTimeout(1500);
    const rows = page.locator('input[data-cilead][data-cisel="seller"]');
    expect(await rows.count(), 'the seller’s leads are listed').toBeGreaterThan(0);
    await rows.first().check();
    await expect(page.locator('#ci-move-preview'), 'the screen says how many leads will move')
      .toContainText('1 ليد هيتحرك');

    /* no reason: the press is refused and nothing moves */
    await page.fill('#ci-dist-reason', '');
    await page.click('#ci-route');
    await expectToast(page, 'اكتب سبب التحويل الأول');
    const first = String(links[0].lead_id);
    const before = (await dbRows(page, 'leads', 'select=owner_id&id=eq.' + first))[0];
    expect(before.owner_id, 'a move without a reason moved nothing').toBe(s.seller_id);

    /* with the reason: it runs, and the confirmation does not carry the "the reason was not
       recorded" clause the screen appends when noteMove fails */
    await page.fill('#ci-dist-reason', 'QA سبب مكتوب');
    await pressRoute(page);
    await expectToast(page, 'اتحوّل');
    const toast = (await page.locator('#toast').innerText()) || '';
    expect(toast, 'the reason was recorded with the move').not.toContain('السبب مش اتسجل');

    /* and the reason is on the move: lead_events is where the screen writes it */
    const ev = await dbRows(page, 'lead_events', 'select=event_type,note&lead_id=eq.' + first + '&order=at.desc');
    const note = ev.map((e) => String(e.note || '')).join(' | ');
    expect(note, 'the reason is recorded on the lead’s own log').toContain('QA سبب مكتوب');
  });

  test('O-DIST-03.R7 · مفيش ليد بينتهي بمالكين', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await loginAsSeed(page);
    const s = (await seed(page, 'batch_open')) as { batch_id: string; seller_id: string };
    const links = await dbRows(page, 'batch_leads', 'select=lead_id&batch_id=eq.' + s.batch_id + '&closed_at=is.null');
    const target = String(links[0].lead_id);
    await logout(page);

    await asOwner(page);
    const sellerId = await seedSellerId(page);
    const others = await dbRows(page, 'profiles', 'select=id&role_code=eq.seller&active=is.true&id=neq.' + sellerId);
    const to = String(others[0].id);

    await openDist(page);
    await page.selectOption('#ci-dist-seller', sellerId);
    await page.waitForTimeout(1500);
    const rows = page.locator('input[data-cilead][data-cisel="seller"]');
    await rows.first().check();
    await page.fill('#ci-dist-reason', 'QA مالك واحد');
    await page.selectOption('#ci-dist-target', to);
    await pressRoute(page);
    await expectToast(page, 'اتحوّل');

    /* owner_id is one column, so "two owners" can only mean the lead is left in two places:
       the source seller's list and the target's. Both are read, and the lead is in exactly one */
    const moved = (await dbRows(page, 'leads', 'select=id,owner_id&id=eq.' + target))[0];
    expect(moved.owner_id, 'the lead has one owner after the move').toBe(to);
    const fromSource = await dbRows(page, 'leads', 'select=id&owner_id=eq.' + sellerId + '&id=eq.' + target);
    expect(fromSource.length, 'and it is not still the source seller’s lead').toBe(0);
    const fromTarget = await dbRows(page, 'leads', 'select=id&owner_id=eq.' + to + '&id=eq.' + target);
    expect(fromTarget.length, 'it is the target seller’s lead, once').toBe(1);
  });

  test('O-DIST-05.R1 · شغل كل سيلز معروض بتلات أرقام منفصلة، مش رقم واحد', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await loginAsSeed(page);
    await seed(page, 'batch_open');
    await logout(page);

    await asOwner(page);
    const sellerId = await seedSellerId(page);
    await openDist(page);

    const table = page.locator('[data-testid="intake-workload"]');
    await expect(table, 'the workload table is on the distribution screen').toBeVisible({ timeout: 30_000 });
    const heads = (await table.locator('thead th').allInnerTexts()).join(' | ');
    for (const h of ['ليدز معاه', 'باتشات مفتوحة', 'متابعات متأخرة', 'السقف']) {
      expect(heads, 'the table carries a separate column for ' + h).toContain(h);
    }

    const rowEl = page.locator('tr[data-ci-work="' + sellerId + '"]');
    await expect(rowEl, 'the seeding seller has a row of its own').toBeVisible({ timeout: 20_000 });
    const cells = await rowEl.locator('td').allInnerTexts();
    const owned = Number((cells[1] || '').replace(/\D/g, ''));
    const batches = Number((cells[2] || '').replace(/\D/g, ''));
    const late = Number((cells[3] || '').replace(/\D/g, ''));

    const dbOwned = await dbRows(page, 'leads', 'select=id&owner_id=eq.' + sellerId);
    expect(owned, 'the owned figure is the leads this seller owns').toBe(dbOwned.length);
    const dbBatches = await dbRows(page, 'batches', 'select=id&seller_id=eq.' + sellerId + '&status=eq.open');
    expect(batches, 'the open-batch figure is this seller’s open batches').toBe(dbBatches.length);
    expect(late, 'the late figure is its own number, not the owned one').toBeLessThanOrEqual(owned);
  });

  test('O-DIST-06.R3 · السقف بيتحدد لكل سيلز لوحده، والرقم المعروض هو سقفه', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await asOwner(page);
    const sellerId = await seedSellerId(page);
    await openDist(page);

    const rowEl = page.locator('tr[data-ci-work="' + sellerId + '"]');
    await expect(rowEl).toBeVisible({ timeout: 30_000 });
    const capInput = rowEl.locator('[data-cicap="' + sellerId + '"]');
    const defaultCap = Number(await capInput.inputValue());
    expect(defaultCap, 'a seller starts on the company default of 50').toBe(50);

    /* one seller is raised, and only that one */
    await capInput.fill('7');
    await rowEl.locator('[data-cicapsave="' + sellerId + '"]').click();
    await expectToast(page, 'السقف اتحفظ');

    const prof = (await dbRows(page, 'profiles', 'select=load_cap&id=eq.' + sellerId))[0];
    expect(Number(prof.load_cap), 'the cap saved on that seller, not on the company').toBe(7);
    const other = await dbRows(page, 'profiles', 'select=id,load_cap&role_code=eq.seller&id=neq.' + sellerId + '&load_cap=neq.7');
    expect(other.length, 'the other sellers kept their own cap').toBeGreaterThan(0);

    await page.reload();
    await afterBoot(page);
    await openDist(page);
    await expect(page.locator('tr[data-ci-work="' + sellerId + '"] [data-cicap="' + sellerId + '"]'),
      'the screen shows the seller’s own cap after a reload').toHaveValue('7');
  });

  test('O-DIST-06.R4 · سيلز على السقف مبياخدش ليدز من التحويل', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    test.skip(!hasSeed(), NO_SEED);

    await loginAsSeed(page);
    await seed(page, 'batch_open');
    await logout(page);

    const stamp = String(Date.now()).slice(-7);
    await asOwner(page);
    const sellerId = await seedSellerId(page);
    const phone = await poolLead(page, stamp);

    await openDist(page);
    /* the cap is set to exactly what the seller owns, so the next lead is one too many */
    const owned = await dbRows(page, 'leads', 'select=id&owner_id=eq.' + sellerId);
    const cap = Math.max(1, owned.length);
    const rowEl = page.locator('tr[data-ci-work="' + sellerId + '"]');
    await rowEl.locator('[data-cicap="' + sellerId + '"]').fill(String(cap));
    await rowEl.locator('[data-cicapsave="' + sellerId + '"]').click();
    await expectToast(page, 'السقف اتحفظ');

    const poolRow = page.locator('.dist-row', { hasText: phone }).first();
    await expect(poolRow, 'the pool lead is on the screen').toBeVisible({ timeout: 30_000 });
    await poolRow.locator('input[data-cilead]').check();
    await page.selectOption('#ci-dist-target', sellerId);
    await pressRoute(page);
    await expectToast(page, 'على السقف');

    const after = (await dbRows(page, 'leads', 'select=owner_id&phone_e164=eq.' + encodeURIComponent(phone)))[0];
    expect(after.owner_id, 'the lead at the cap went nowhere').toBeNull();

    await cleanUp(page, [phone]);
    try { await rest(page, '/rest/v1/profiles?id=eq.' + sellerId, { method: 'PATCH', body: JSON.stringify({ load_cap: 50 }) }); } catch { /* reset by hand */ }
  });
});
