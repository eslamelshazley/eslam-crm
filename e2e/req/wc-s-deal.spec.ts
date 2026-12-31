import { test, type Page } from '../fixtures';
import {
  api,
  apiOne,
  apiRows,
  myId,
  expect,
  loginAs,
  openRowByPhone,
  panelFor,
  railTabs,
  refuseOnProduction,
  rpcOk,
  rpcRaw,
  signOut,
  stamp,
} from '../wc-lib';
import { hasHos, hasSeller, hasOwner, hasOwner2, NO_SELLER, openRail, openSubTab } from '../helpers';
import { seed } from '../hooks';

/* S-DEAL — sales, commission and the closed-deals surface.

   Where the pieces live, read off the build rather than assumed:
     · the sale is recorded from the lead's own panel, «اعرض أو سجّل البيعة» → data-saleload →
       #sale-amount-<i> → data-salesave, which calls crm_create_sale (app.js:2485-2580);
     · the read-only list a seller sees is the «مقفولة» sub-tab of the pipeline
       (app.js drawClosedDeals: [data-testid=closed-table], [data-testid=closed-row]);
     · the correcting surface with the split is the crm-deals-resale module, which registers with
       rail:false and therefore lives as a sub-tab inside «أدوات» ([data-tool="deals-resale"]).

   A sale can only be recorded on a lead whose meeting is marked held, so each case seeds
   meeting_held through the test hooks (the seed writes a held meeting, which 0156's
   lead_state_callback_required does not touch) and signs in as the account the hooks accept. */

const money = (v: number): string => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(v);

async function hasAnyOwner(): Promise<boolean> {
  return hasOwner() || hasOwner2();
}

/** Records one sale on a freshly seeded held meeting and returns what the database now holds. */
async function recordSale(page: Page, amount = 1_000_000): Promise<{ leadId: string; sale: any; sellerId: string }> {
  const made = await seed(page, 'meeting_held');
  await openRail(page, 'leads');
  await openSubTab(page, 'done');
  const row = page.locator('.lrow[data-lead="' + made.lead_id + '"]').first();
  await expect(row, 'the seeded held meeting is not on the «ميتنج تم» tab').toBeVisible({ timeout: 25_000 });
  const det = await row.getAttribute('data-det');
  const index = (det || 'det-0').replace('det-', '');
  await row.locator('.lname[data-open]').first().click();
  await expect(panelFor(page, index)).toBeVisible({ timeout: 20_000 });

  const saleBox = page.locator('#salebox-' + index);
  await expect(saleBox, 'a lead whose meeting is held offers no sale box').toBeVisible();
  await page.locator('[data-saleload="' + index + '"]').click();
  await expect(page.locator('#sale-amount-' + index), 'the sale form never opened').toBeVisible({ timeout: 20_000 });
  await page.fill('#sale-amount-' + index, String(amount));
  await page.locator('[data-salesave="' + index + '"]').click();
  await expect(page.locator('#toast'), 'recording the sale said nothing').toBeVisible({ timeout: 25_000 });
  const said = ((await page.locator('#toast').textContent()) || '').trim();
  if (!/البيعة اتسجلت/.test(said)) throw new Error('the sale was refused: ' + said);

  const sale = await apiOne(page, 'sales', 'select=*&lead_id=eq.' + made.lead_id, 'the sale just recorded');
  if (!sale) throw new Error('the app said the sale was recorded and the sales table holds no row for lead ' + made.lead_id);
  const seller = await apiOne(page, 'profiles', 'select=id,username&id=eq.' + sale.closing_seller_id, 'the closer');
  return { leadId: made.lead_id, sale, sellerId: (seller && seller.id) || '' };
}

test.describe('S-DEAL · Sales and commission (writer C)', () => {
  /* ---------- S-DEAL-01.R1 ---------- */
  test('S-DEAL-01.R1-a · a held-meeting lead records exactly one sale and a second one is refused', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { leadId, sale } = await recordSale(page);

    expect(Number(sale.amount), 'the sale did not keep the amount that was typed').toBe(1_000_000);
    expect(sale.sale_date, 'the sale carries no date').toBeTruthy();
    expect(sale.closing_seller_id, 'the sale carries no closing seller').toBeTruthy();

    const again = await rpcRaw(page, 'crm_create_sale', { p_lead_id: leadId, p_amount: 900_000, p_freelancer_id: null });
    expect(
      again.status,
      'a second sale on the same lead was accepted (HTTP ' + again.status + '): ' + JSON.stringify(again.body).slice(0, 200),
    ).toBeGreaterThanOrEqual(400);
    const rows = await apiRows(page, 'sales', 'select=id&lead_id=eq.' + leadId, 'sales for one lead');
    expect(rows.length, 'the lead holds ' + rows.length + ' sales; the rule is exactly one').toBe(1);
  });

  /* ---------- S-DEAL-01.R1 · the other half: only the function writes a sale ---------- */
  test('S-DEAL-01.R1-b · the sales table cannot be written straight from a client, only through its function', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { leadId } = await recordSale(page);
    const me = await myId(page);

    /* the same shape 43-free tries: a hand-made sale row with the commission typed in */
    const direct = await api(page, 'sales', {
      method: 'POST',
      body: {
        lead_id: leadId,
        amount: 1000,
        commission_closing: 1000,
        commission_source: 0,
        closing_seller_id: me,
        created_by: me,
      },
      prefer: 'return=representation',
    });
    expect(
      direct.status,
      'a client wrote a sale straight into the table (HTTP ' + direct.status + '): ' + JSON.stringify(direct.body).slice(0, 200),
    ).toBeGreaterThanOrEqual(400);

    const rows = await apiRows(page, 'sales', 'select=id&lead_id=eq.' + leadId, 'sales for one lead');
    expect(rows.length, 'the direct insert added a row: the lead now holds ' + rows.length + ' sales').toBe(1);
  });

  /* ---------- S-DEAL-01.R3 ---------- */
  test('S-DEAL-01.R3-a · the commission on a sale is its amount times the share stored on that sale', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale } = await recordSale(page, 2_000_000);

    const amount = Number(sale.amount);
    const pct = Number(sale.split_pct_closing);
    const commission = Number(sale.commission_closing);
    expect(Number.isFinite(pct), 'the sale carries no closing share to check the commission against').toBe(true);
    const want = (amount * pct) / 100;
    expect(
      Math.abs(commission - want),
      'the stored commission is ' + commission + ' but ' + pct + '% of ' + amount + ' is ' + want,
    ).toBeLessThanOrEqual(0.01);

    /* and the same figure is what the closed-deals table shows, not a second calculation */
    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen'), 'the closed-deals module never painted').toBeVisible({ timeout: 25_000 });
    const row = page.locator('tr[data-sale="' + sale.id + '"]');
    await expect(row, 'the sale is missing from the closed-deals table').toHaveCount(1);
    await expect(row.locator('[data-t="commission-closing"]'), 'the table shows a different closing commission from the stored one').toContainText(money(commission));
  });

  /* ---------- S-DEAL-01.R4 ---------- */
  test('S-DEAL-01.R4-a · the owner sets a split alone, it takes effect, and a seller is refused', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale } = await recordSale(page);

    /* a seller may not set it, whatever the screen shows */
    const bySeller = await rpcRaw(page, 'crm_set_sale_split', { p_sale_id: sale.id, p_split_pct_closing: 9, p_split_pct_tl: 1 });
    expect(
      bySeller.status,
      'a seller changed a sale split (HTTP ' + bySeller.status + '): ' + JSON.stringify(bySeller.body).slice(0, 200),
    ).toBeGreaterThanOrEqual(400);

    if (!(await hasAnyOwner())) {
      test.skip(true, 'no owner account is configured, so the half that proves the owner may set it alone cannot run');
    }
    await signOut(page);
    await loginAs(page, 'owner');
    const ok = await rpcOk(page, 'crm_set_sale_split', { p_sale_id: sale.id, p_split_pct_closing: 7.5, p_split_pct_tl: 2.5 }, 'the owner setting a split');

    const after = await apiOne(page, 'sales', 'select=split_pct_closing,split_pct_tl&id=eq.' + sale.id, 'the sale after the split');
    expect(Number(after.split_pct_closing), 'the split the owner set did not take effect').toBe(7.5);
    expect(Number(after.split_pct_tl), 'the team lead share the owner set did not take effect').toBe(2.5);

    const hist = await apiRows(page, 'sale_split_history', 'select=*&sale_id=eq.' + sale.id + '&order=created_at.desc', 'the split history');
    expect(hist.length, 'changing the split left no audit row').toBeGreaterThanOrEqual(1);
    expect(Number(hist[0].split_pct_closing), 'the audit row does not carry the new share').toBe(7.5);
    expect(ok, 'the split call returned nothing').toBeTruthy();
  });

  /* ---------- S-DEAL-02.R2 ---------- */
  test('S-DEAL-02.R2-a · a seller sees the split and cannot change it, a head of sales can', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale } = await recordSale(page);

    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen'), 'the closed-deals module never painted').toBeVisible({ timeout: 25_000 });

    /* seen: the row carries both shares as text, whatever the role */
    const row = page.locator('tr[data-sale="' + sale.id + '"]');
    await expect(row, 'the sale is not in the closed-deals table').toHaveCount(1);
    await expect(row.locator('[data-sale-split][data-side="closing"]'), 'a seller cannot even see the closing share').toHaveValue(String(sale.split_pct_closing));

    /* not changeable: the inputs are disabled and there is no button to save them */
    await expect(row.locator('[data-sale-split][data-side="closing"]'), 'a seller can type a closing share').toBeDisabled();
    await expect(row.locator('[data-sale-split][data-side="tl"]'), 'a seller can type a team lead share').toBeDisabled();
    await expect(row.locator('[data-act="save-split"]'), 'a seller is offered a save for the split').toHaveCount(0);
    const refused = await rpcRaw(page, 'crm_set_sale_split', { p_sale_id: sale.id, p_split_pct_closing: 55, p_split_pct_tl: 5 });
    expect(refused.status, 'a seller set the split by calling the function directly').toBeGreaterThanOrEqual(400);

    if (!hasHos()) {
      test.skip(true, 'E2E_HOS_USERNAME and E2E_HOS_PASSWORD are not set, so the half that proves the head of sales may change it cannot run');
    }
    await signOut(page);
    await loginAs(page, 'hos');
    const ok = await rpcOk(page, 'crm_set_sale_split', { p_sale_id: sale.id, p_split_pct_closing: 55, p_split_pct_tl: 5 }, 'the head of sales setting a split');
    expect(ok, 'the head of sales call returned nothing').toBeTruthy();
    const after = await apiOne(page, 'sales', 'select=split_pct_closing,split_pct_tl&id=eq.' + sale.id, 'the sale');
    expect(Number(after.split_pct_closing), 'the head of sales change did not take effect').toBe(55);
    const hist = await apiRows(page, 'sale_split_history', 'select=id&sale_id=eq.' + sale.id, 'the split history');
    expect(hist.length, 'the head of sales change left no audit row').toBeGreaterThanOrEqual(1);
  });

  /* ---------- S-DEAL-02.R4 ---------- */
  test('S-DEAL-02.R4-a · the closed-deals table lists a sale once and a correction changes that same record', async ({ page }) => {
    test.info().annotations.push({ type: 'expected-red', description: 'the correction form cannot correct the closing seller: crm_update_sale has no p_closing_seller, and the form says so itself (data-t="closing-seller-pending"). The date half of the case should pass.' });
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale, leadId } = await recordSale(page);

    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen')).toBeVisible({ timeout: 25_000 });

    const rows = page.locator('tr[data-sale="' + sale.id + '"]');
    await expect(rows, 'the sale the lead recorded is not in the closed-deals table exactly once').toHaveCount(1);

    /* correct the date, which is the fact crm_update_sale does carry */
    await rows.locator('[data-act="correct"]').click();
    const dateInput = page.locator('[data-cf="date"][data-sale="' + sale.id + '"]');
    await expect(dateInput, 'the correction form never opened').toBeVisible({ timeout: 20_000 });
    await dateInput.fill('2026-01-15');
    await page.locator('[data-act="save-correct"][data-sale="' + sale.id + '"]').click();
    await page.waitForTimeout(3000);

    const after = await apiOne(page, 'sales', 'select=id,sale_date,lead_id&lead_id=eq.' + leadId, 'the corrected sale');
    expect(after, 'the sale disappeared after the correction').not.toBeNull();
    expect(after.id, 'the correction wrote a different record instead of changing the same one').toBe(sale.id);
    expect(String(after.sale_date).slice(0, 10), 'the corrected date did not reach the record').toBe('2026-01-15');

    /* the requirement also says the closing seller can be corrected. The form says, in its own
       words, that the server does not carry that parameter yet. */
    await page.locator('tr[data-sale="' + sale.id + '"] [data-act="correct"]').click();
    const form = page.locator('tr[data-sale-form="' + sale.id + '"]');
    await expect(form, 'the correction form did not open again').toBeVisible({ timeout: 20_000 });
    const closerControl = form.locator('[data-cf="closing_seller"], [data-f="closing_seller"], select[name="closing_seller"]');
    const pending = form.locator('[data-t="closing-seller-pending"]');
    const said = (await pending.count()) ? ((await pending.first().textContent()) || '').trim() : '';
    expect(
      await closerControl.count(),
      'the correction form offers no way to correct the closing seller' + (said ? ', and says so itself: «' + said + '»' : ''),
    ).toBeGreaterThan(0);
  });

  /* ---------- S-DEAL-02.R5 ---------- */
  test('S-DEAL-02.R5-a · the source seller is shown on the sale and cannot be changed from the tab', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale } = await recordSale(page);

    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen')).toBeVisible({ timeout: 25_000 });
    await page.locator('tr[data-sale="' + sale.id + '"] [data-act="correct"]').click();
    const form = page.locator('tr[data-sale-form="' + sale.id + '"]');
    await expect(form, 'the correction form never opened').toBeVisible({ timeout: 20_000 });

    /* shown: the form names the source seller in its own line */
    const shown = form.locator('p', { hasText: 'مصدر الليد' });
    await expect(shown, 'the correction form does not show the lead source').toHaveCount(1);

    /* never edited: nothing in the form writes it */
    const writes = await form.evaluate((el) => {
      const out: string[] = [];
      el.querySelectorAll('input, select, textarea').forEach((c) => {
        const h = c as HTMLInputElement;
        const marks = [h.id, h.getAttribute('data-cf') || '', h.getAttribute('data-f') || '', h.getAttribute('name') || ''].join(' ');
        if (/source|مصدر/i.test(marks)) out.push(marks.trim());
      });
      return out;
    });
    expect(writes, 'the correction form offers a control that writes the source seller: ' + writes.join(' | ')).toEqual([]);

    /* and the row the seller reads carries the source as text, not as a field */
    const readOnly = await apiOne(page, 'sales', 'select=source_seller_id,closing_seller_id&id=eq.' + sale.id, 'the sale');
    expect(readOnly.closing_seller_id, 'the sale lost its closing seller').toBeTruthy();
  });

  /* ---------- S-DEAL-02.R6 ---------- */
  test('S-DEAL-02.R6-a · the split is editable by the owner and read-only for a seller, and a change is recorded', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const { sale } = await recordSale(page);

    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen')).toBeVisible({ timeout: 25_000 });

    /* as a seller: the two rate inputs are disabled and there is no save button for them */
    const sellerRow = page.locator('tr[data-sale="' + sale.id + '"]');
    await expect(sellerRow, 'the sale is not in the closed-deals table').toHaveCount(1);
    await expect(sellerRow.locator('[data-sale-split="' + sale.id + '"][data-side="closing"]'), 'a seller can type a closing share').toBeDisabled();
    await expect(sellerRow.locator('[data-act="save-split"]'), 'a seller is offered a button that saves a split').toHaveCount(0);

    if (!(await hasAnyOwner())) {
      test.skip(true, 'no owner account is configured, so the half that proves the owner may change it cannot run');
    }
    await signOut(page);
    await loginAs(page, 'owner');
    await openRail(page, 'tools');
    await page.waitForTimeout(1500);
    await page.locator('[data-tool="deals-resale"]').click();
    await expect(page.locator('#crmdr-screen')).toBeVisible({ timeout: 25_000 });

    const ownerRow = page.locator('tr[data-sale="' + sale.id + '"]');
    const closing = ownerRow.locator('[data-sale-split="' + sale.id + '"][data-side="closing"]');
    await expect(closing, 'the owner cannot type a closing share').toBeEnabled();
    await closing.fill('6');
    await ownerRow.locator('[data-sale-split="' + sale.id + '"][data-side="tl"]').fill('2');
    await ownerRow.locator('[data-act="save-split"]').click();
    await expect(page.locator('#toast'), 'saving the split said nothing').toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(2000);

    const after = await apiOne(page, 'sales', 'select=split_pct_closing,split_pct_tl&id=eq.' + sale.id, 'the sale');
    expect(Number(after.split_pct_closing), 'the share the owner typed in the table did not reach the sale').toBe(6);
    const hist = await apiRows(page, 'sale_split_history', 'select=id&sale_id=eq.' + sale.id, 'the split history');
    expect(hist.length, 'changing the split from the table left no audit row').toBeGreaterThanOrEqual(1);
  });
});
