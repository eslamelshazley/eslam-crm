import { test, type Page } from '../fixtures';
import {
  apiOne,
  apiRows,
  expect,
  loginAs,
  openRowByPhone,
  panelFor,
  railTabs,
  refuseOnProduction,
  saveResult,
  signOut,
  stamp,
  inHours,
  addClient,
} from '../wc-lib';
import { hasSeller, hasHos, hasOwner, hasOwner2, NO_HOS, NO_SELLER, openRail } from '../helpers';

/* S-RESALE — the resale inventory.

   Read off the build: the screen is app.js drawResale (app.js:6658+) — #screen-resale, the
   «حط وحدة جديدة» button #rl-new, the form #rl-title/#rl-price/#rl-size/#rl-beds/#rl-finish/
   #rl-pay/#rl-dpmin with the remaining amount computed into #rl-remain, the save #rl-save, the
   status filter #rl-filter with its figure [data-t=count], the cards .rl-item (code .rl-code,
   status chip, price and size/rooms/finishing tags), the status select [data-rl-status] and the
   owner-data request buttons [data-rl-req]/[data-rl-ok]/[data-rl-no].

   The seller's side is the lead panel's «ريسيل» result: #rlwrap → [data-rl-add] → #dlg-unit →
   #rlp-title/#rlp-price/#rlp-save. A seller has no resale tab of their own (SELLER_TABS has none).

   Every case here creates a unit, so refuseOnProduction runs first. */

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function hasAnyOwner(): Promise<boolean> {
  return hasOwner() || hasOwner2();
}

async function openResale(page: Page): Promise<void> {
  await openRail(page, 'resale');
  await expect(page.locator('#screen-resale'), 'the resale screen never painted').toBeVisible({ timeout: 30_000 });
}

export type UnitInput = {
  title: string;
  price?: number;
  size?: number;
  beds?: number;
  finish?: string;
  pay?: string;
  dpmin?: number;
  photo?: boolean;
};

/** Creates one unit through the manager's form and returns the row the database now holds. */
async function makeUnit(page: Page, input: UnitInput): Promise<any> {
  await page.locator('#rl-new').click();
  await expect(page.locator('#rl-title'), 'the unit form never opened').toBeVisible({ timeout: 20_000 });
  await page.fill('#rl-title', input.title);
  if (input.price !== undefined) await page.fill('#rl-price', String(input.price));
  if (input.size !== undefined) await page.fill('#rl-size', String(input.size));
  if (input.beds !== undefined) await page.fill('#rl-beds', String(input.beds));
  if (input.finish) await page.selectOption('#rl-finish', input.finish);
  if (input.pay) await page.selectOption('#rl-pay', input.pay);
  if (input.dpmin !== undefined) await page.fill('#rl-dpmin', String(input.dpmin));
  if (input.photo) {
    await page.locator('#rl-photos').setInputFiles({ name: 'qa.png', mimeType: 'image/png', buffer: PNG });
    await expect(page.locator('#toast'), 'the photo upload said nothing').toBeVisible({ timeout: 25_000 });
    const said = ((await page.locator('#toast').textContent()) || '').trim();
    if (!/اترفعت/.test(said)) throw new Error('the photo did not upload: ' + said);
  }
  await page.locator('#rl-save').click();
  await expect(page.locator('#toast'), 'saving the unit said nothing').toBeVisible({ timeout: 25_000 });
  const said = ((await page.locator('#toast').textContent()) || '').trim();
  if (!/الوحدة اتحطت/.test(said)) throw new Error('the unit was refused: ' + said);

  const unit = await apiOne(page, 'resale_units', 'select=*&title=eq.' + encodeURIComponent(input.title), 'the unit just saved');
  if (!unit) throw new Error('the app said the unit was saved and resale_units holds no row titled ' + input.title);
  return unit;
}

function cardOf(page: Page, unitId: string) {
  return page.locator('.rl-item').filter({ has: page.locator('.rl-head[data-rl-open="' + unitId + '"]') }).first();
}

test.describe('S-RESALE · Resale (writer C)', () => {
  /* ---------- S-RESALE-01.R1 ---------- */
  test('S-RESALE-01.R1-a · the list carries code, price, size, rooms, finishing and status, newest first, and the count matches the rows', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    const first = await makeUnit(page, { title: 'QA unit A ' + stamp(), price: 1_500_000, size: 120, beds: 3, finish: 'semi' });
    const second = await makeUnit(page, { title: 'QA unit B ' + stamp(), price: 2_250_000, size: 150, beds: 4, finish: 'full' });

    /* newest first: the one saved last is the first card */
    const order = await page.locator('.rl-item .rl-head b').evaluateAll((els) => els.map((e) => (e.textContent || '').trim()));
    const atSecond = order.indexOf(second.title);
    const atFirst = order.indexOf(first.title);
    expect(atSecond, 'the unit saved last is not in the list').toBeGreaterThanOrEqual(0);
    expect(atFirst, 'the unit saved first is not in the list').toBeGreaterThanOrEqual(0);
    expect(atSecond, 'the list is not newest first: «' + second.title + '» sits below «' + first.title + '»').toBeLessThan(atFirst);

    const card = cardOf(page, second.id);
    await expect(card, 'the newest unit has no card').toBeVisible();
    await expect(card.locator('.rl-code'), 'the card carries no unit code').toContainText(/RS-\d{3,}/);
    await expect(card, 'the card does not show the price').toContainText('2,250,000');
    await expect(card, 'the card does not show the size').toContainText('150 م');
    await expect(card, 'the card does not show the rooms').toContainText('4 غرف');
    await expect(card, 'the card does not show the finishing').toContainText('تشطيب كامل');
    await expect(card.locator('.chip.mini'), 'the card does not show the status').toContainText('متاح');

    /* the header figure is the inventory, and with no filter it is the rows */
    const shown = await page.locator('.rl-item').count();
    const figure = ((await page.locator('[data-t="count"]').first().textContent()) || '').replace(/[^\d]/g, '');
    expect(Number(figure), 'the header says ' + figure + ' units and the list shows ' + shown).toBe(shown);
  });

  /* ---------- S-RESALE-01.R2 ---------- */
  test('S-RESALE-01.R2-a · choosing متاح shows only available units and the inventory figure stays', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    const available = await makeUnit(page, { title: 'QA avail ' + stamp(), price: 1_000_000 });
    const gone = await makeUnit(page, { title: 'QA sold ' + stamp(), price: 1_100_000 });
    /* set one to متباع through the card's own control */
    await cardOf(page, gone.id).locator('.rl-head').click();
    const status = page.locator('[data-rl-status="' + gone.id + '"]');
    await expect(status, 'the card does not offer a status control').toBeVisible({ timeout: 20_000 });
    await status.selectOption('sold');
    await expect(page.locator('#toast'), 'changing the status said nothing').toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2000);

    const inventory = ((await page.locator('[data-t="count"]').first().textContent()) || '').replace(/[^\d]/g, '');
    await page.selectOption('#rl-filter', 'available');
    await page.waitForTimeout(2500);

    await expect(page.locator('.rl-item').filter({ hasText: gone.title }), 'a sold unit is still listed under متاح').toHaveCount(0);
    await expect(page.locator('.rl-item').filter({ hasText: available.title }), 'the available unit disappeared from the متاح filter').toHaveCount(1);

    const filtered = ((await page.locator('[data-t="count"]').first().textContent()) || '').replace(/[^\d]/g, '');
    expect(filtered, 'the inventory figure moved when the filter narrowed (was ' + inventory + ', now ' + filtered + ')').toBe(inventory);
  });

  /* ---------- S-RESALE-02.R4 ---------- */
  test('S-RESALE-02.R4-a · a unit saved from the resale screen appears at the top of the list with its code', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    const title = 'QA top ' + stamp();
    const unit = await makeUnit(page, { title, price: 3_000_000, size: 200, beds: 5, finish: 'furnished' });
    expect(String(unit.code || ''), 'the unit carries no code').toMatch(/^RS-\d{3,}$/);

    const top = page.locator('.rl-item').first();
    await expect(top, 'the unit just saved is not at the top of the list').toContainText(title);
    await expect(top.locator('.rl-code'), 'the top card does not carry the code the server wrote').toContainText(String(unit.code));
    /* no approval step sits in front of it: the row is there, available, straight away */
    expect(String(unit.status || ''), 'the unit was saved in a state that is not for sale').toBe('available');
  });

  /* ---------- S-RESALE-02.R5 ---------- */
  test('S-RESALE-02.R5-a · a seller saves the same form from the lead\'s ريسيل result and has no resale tab', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tabs = await railTabs(page);
    expect(tabs, 'the seller rail carries a resale tab; a seller saves a unit from inside the lead').not.toContain('resale');

    const tail = String(Date.now()).slice(-7);
    await addClient(page, 'QA resale ' + tail, '+2017' + tail);
    const lead = await openRowByPhone(page, tail);
    await saveResult(page, lead.index, { status: 'has_resale', note: 'QA resale ' + tail });

    /* the result brings up the unit button in the panel */
    await openRail(page, 'leads');
    await page.waitForTimeout(1500);
    const again = await openRowByPhone(page, tail, 'batch');
    await expect(page.locator('#rlwrap-' + again.index), 'the ريسيل result does not offer the unit button').toBeVisible({ timeout: 20_000 });
    await page.locator('[data-rl-add="' + again.index + '"]').click();
    await expect(page.locator('#dlg-unit'), 'the seller\'s unit form did not open').toBeVisible({ timeout: 20_000 });

    const title = 'QA seller unit ' + tail;
    await page.fill('#rlp-title', title);
    await page.fill('#rlp-price', '1800000');
    await page.fill('#rlp-size', '110');
    await page.fill('#rlp-beds', '2');
    await page.locator('#rlp-save').click();
    await expect(page.locator('#toast'), 'the seller\'s save said nothing').toBeVisible({ timeout: 25_000 });
    const said = ((await page.locator('#toast').textContent()) || '').trim();
    if (!/الوحدة اتحطت/.test(said)) throw new Error('the seller\'s unit was refused: ' + said);

    const unit = await apiOne(page, 'resale_units', 'select=*&title=eq.' + encodeURIComponent(title), 'the unit the seller saved');
    expect(unit, 'the seller\'s save wrote no unit').not.toBeNull();
    expect(String(unit.code || ''), 'the seller\'s unit carries no server code').toMatch(/^RS-\d{3,}$/);
    expect(String(unit.status || ''), 'the seller\'s unit is waiting for an approval that the rule says does not exist').toBe('available');
  });

  /* ---------- S-RESALE-02.R3 ---------- */
  test('S-RESALE-02.R3-a · two units saved at the same moment get two different codes from the server', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tag = stamp();
    const codes = await page.evaluate(async (tag) => {
      const cfg = (window as any).CRM_CONFIG || {};
      let tok = '';
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('sb-') !== 0 || k.indexOf('-auth-token') <= 0) continue;
        try {
          const j = JSON.parse(localStorage.getItem(k) || '{}');
          tok = j.access_token || '';
        } catch (_) {
          tok = '';
        }
        if (tok) break;
      }
      const headers = { apikey: cfg.anonKey, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'return=representation' };
      const one = (title: string) =>
        fetch(cfg.url + '/rest/v1/resale_units', {
          method: 'POST',
          headers,
          body: JSON.stringify({ title, price: 1000000, status: 'available' }),
        }).then(async (r) => ({ status: r.status, body: await r.text() }));
      const [a, b] = await Promise.all([one('QA race A ' + tag), one('QA race B ' + tag)]);
      return { a, b };
    }, tag);

    for (const [name, res] of [['A', codes.a], ['B', codes.b]] as [string, any][]) {
      expect(res.status, 'saving unit ' + name + ' was refused: ' + String(res.body).slice(0, 200)).toBeLessThan(300);
    }
    const rowA = await apiOne(page, 'resale_units', 'select=id,code&title=eq.' + encodeURIComponent('QA race A ' + tag), 'race A');
    const rowB = await apiOne(page, 'resale_units', 'select=id,code&title=eq.' + encodeURIComponent('QA race B ' + tag), 'race B');
    expect(rowA && rowA.code, 'unit A carries no code').toBeTruthy();
    expect(rowB && rowB.code, 'unit B carries no code').toBeTruthy();
    expect(String(rowA.code), 'the code is not in the RS-000n shape: ' + rowA.code).toMatch(/^RS-\d{3,}$/);
    expect(String(rowB.code), 'two units saved together share the code ' + rowA.code).not.toBe(String(rowA.code));
  });

  /* ---------- S-RESALE-02.R2 ---------- */
  test('S-RESALE-02.R2-a · a photo uploaded with the unit shows on its card', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    const title = 'QA photo ' + stamp();
    const unit = await makeUnit(page, { title, price: 900_000, photo: true });
    const stored = Array.isArray(unit.photos) ? unit.photos : [];
    expect(stored.length, 'the photo did not reach the unit record').toBe(1);

    const card = cardOf(page, unit.id);
    await expect(card.locator('.rl-photos img'), 'the card shows no photo for a unit that carries one').toHaveCount(1);
    const src = await card.locator('.rl-photos img').first().getAttribute('src');
    expect(String(src || ''), 'the card photo has no address').toMatch(/^https?:/);
  });

  /* ---------- S-RESALE-03.R1 ---------- */
  test('S-RESALE-03.R1-a · a unit saved from a lead shows that lead on its card', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tail = String(Date.now()).slice(-7);
    const name = 'QA linked ' + tail;
    await addClient(page, name, '+2018' + tail);
    const lead = await openRowByPhone(page, tail);
    await saveResult(page, lead.index, { status: 'has_resale', note: 'QA linked' });
    await openRail(page, 'leads');
    await page.waitForTimeout(1500);
    const again = await openRowByPhone(page, tail, 'batch');
    await page.locator('[data-rl-add="' + again.index + '"]').click();
    await expect(page.locator('#dlg-unit')).toBeVisible({ timeout: 20_000 });
    const title = 'QA linked unit ' + tail;
    await page.fill('#rlp-title', title);
    await page.fill('#rlp-price', '1200000');
    await page.locator('#rlp-save').click();
    await expect(page.locator('#toast')).toContainText('الوحدة اتحطت', { timeout: 25_000 });

    const unit = await apiOne(page, 'resale_units', 'select=*&title=eq.' + encodeURIComponent(title), 'the linked unit');
    expect(unit, 'the unit saved from the lead is not in resale_units').not.toBeNull();

    const links = await apiRows(page, 'resale_interests', 'select=*&unit_id=eq.' + unit.id, 'the unit\'s clients');
    expect(links.length, 'the unit saved from a lead carries no link back to it').toBe(1);
    expect(links[0].lead_id, 'the link points at a different lead').toBe(await apiOne(page, 'leads', 'select=id&phone_e164=like.*' + tail, 'the lead').then((l) => l && l.id));
    expect(String(links[0].client_name || ''), 'the card will show a client that is not this lead').toContain(name);
  });

  /* ---------- S-RESALE-04.R1 ---------- */
  test('S-RESALE-04.R1-a · a decided request leaves the pending list carrying who decided it and when', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    test.skip(!hasHos(), NO_HOS);

    /* the owner lists a unit */
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);
    const unit = await makeUnit(page, { title: 'QA request ' + stamp(), price: 1_700_000 });

    /* somebody who did not list it asks for the owner's number. The head of sales is that person:
       a seller has no resale rail at all (S-RESALE-03.R1), so a seller cannot reach a unit card. */
    await signOut(page);
    await loginAs(page, 'hos');
    await openResale(page);
    await cardOf(page, unit.id).locator('.rl-head').click();
    const ask = page.locator('[data-rl-req="' + unit.id + '"]');
    await expect(ask, 'the unit card offers no way to ask for the owner\'s number').toBeVisible({ timeout: 20_000 });
    await ask.click();
    await page.waitForTimeout(3000);
    const made = await apiOne(page, 'contact_requests', 'select=*&unit_id=eq.' + unit.id + '&status=eq.pending', 'the pending request');
    expect(made, 'asking for the number wrote no pending request').not.toBeNull();
    await expect(
      cardOf(page, unit.id).locator('.rl-owner'),
      'the requester can already see the owner\'s details before anyone decided',
    ).toHaveCount(0);

    /* the lister decides it */
    await signOut(page);
    await loginAs(page, 'owner');
    await openResale(page);
    await expect(page.locator('.rl-wait'), 'the request is not in «مستنية ردك» for the person who must decide it').toBeVisible({ timeout: 25_000 });
    await page.locator('[data-rl-ok="' + made.id + '"]').first().click();
    await page.waitForTimeout(3000);

    const decided = await apiOne(page, 'contact_requests', 'select=*&id=eq.' + made.id, 'the decided request');
    expect(decided.status, 'the request is still ' + decided.status + ' after approving it').toBe('approved');
    expect(decided.decided_by, 'the decision carries no author').toBeTruthy();
    expect(decided.decided_at, 'the decision carries no time').toBeTruthy();
    await expect(page.locator('[data-rl-ok="' + made.id + '"]'), 'a decided request is still offered for a decision').toHaveCount(0);

    /* and the requester sees the answer they were approved for */
    await signOut(page);
    await loginAs(page, 'hos');
    await openResale(page);
    await cardOf(page, unit.id).locator('.rl-head').click();
    await expect(
      cardOf(page, unit.id).locator('.rl-owner'),
      'the requester is not shown the answer on the unit they were approved for',
    ).toBeVisible({ timeout: 20_000 });
  });

  /* ---------- S-RESALE-05.R1 ---------- */
  test('S-RESALE-05.R1-a · a unit set to متباع leaves the متاح filter', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    const unit = await makeUnit(page, { title: 'QA status ' + stamp(), price: 800_000 });
    await page.selectOption('#rl-filter', 'available');
    await page.waitForTimeout(2000);
    await expect(page.locator('.rl-item').filter({ hasText: unit.title }), 'a new available unit is not under متاح').toHaveCount(1);

    await cardOf(page, unit.id).locator('.rl-head').click();
    const status = page.locator('[data-rl-status="' + unit.id + '"]');
    await expect(status, 'the card offers no status control').toBeVisible({ timeout: 20_000 });
    await status.selectOption('sold');
    await page.waitForTimeout(3000);

    const after = await apiOne(page, 'resale_units', 'select=status&id=eq.' + unit.id, 'the unit');
    expect(after.status, 'the unit status did not change').toBe('sold');
    await page.selectOption('#rl-filter', 'available');
    await page.waitForTimeout(2500);
    await expect(page.locator('.rl-item').filter({ hasText: unit.title }), 'a unit set to متباع is still under متاح').toHaveCount(0);
  });

  /* ---------- S-RESALE-06.R1 ---------- */
  test('S-RESALE-06.R1-a · the remaining amount follows the price with no manual edit', async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; the resale screen is theirs');
    await loginAs(page, 'owner');
    await refuseOnProduction(page);
    await openResale(page);

    await page.locator('#rl-new').click();
    await expect(page.locator('#rl-title')).toBeVisible({ timeout: 20_000 });
    const title = 'QA remain ' + stamp();
    await page.fill('#rl-title', title);
    await page.fill('#rl-price', '2000000');
    await page.selectOption('#rl-pay', 'installment');
    await page.waitForTimeout(500);
    await page.fill('#rl-dpmin', '500000');
    await page.waitForTimeout(500);
    await expect(page.locator('#rl-remain'), 'the remaining amount is not derived from price and down payment').toHaveValue('1500000');

    /* changing the price moves it, with nobody typing into it */
    await page.fill('#rl-price', '2500000');
    await page.waitForTimeout(500);
    await expect(page.locator('#rl-remain'), 'the remaining amount did not follow the price').toHaveValue('2000000');
    await expect(page.locator('#rl-remain'), 'the remaining amount is editable, so it can drift from the price').toHaveAttribute('readonly', '');

    await page.locator('#rl-save').click();
    await expect(page.locator('#toast')).toContainText('الوحدة اتحطت', { timeout: 25_000 });
    const unit = await apiOne(page, 'resale_units', 'select=*&title=eq.' + encodeURIComponent(title), 'the unit');
    expect(Number(unit.remaining_amount), 'the stored remaining amount is not price minus down payment').toBe(2_000_000);
    const card = cardOf(page, unit.id);
    await expect(card, 'the card does not show the remaining amount').toContainText('2,000,000');
  });
});
