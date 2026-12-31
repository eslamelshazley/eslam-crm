import { test, expect, type Page } from '../fixtures';
import {
  hasSeed, hasOwner, SELLER, login, logout, loginAsSeed,
  pickResult, expectToast, field, clickSave, expectFieldSet,
  addOwnLead, openRail,
} from '../helpers';
import { seed, reset, row, rows, raw, scalar } from '../hooks';

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';
import { afterBoot, openPanelFor, openTab, restAs, freshPhone, later, firstLabel, labelLeadAsBoss } from './wa-lib';

/* S-LEAD — the lead panel: the result states, what a save writes, the buttons on the panel
   and the states a lead ends in (writer A).

   Two shapes are asserted, and they are different questions:
   - the panel's own markup, through helpers' expectFieldSet() (the approved sets live in
     expectations.ts) plus the titled boxes the panel shows (app.js applyResultVis);
   - the tables, through the qa hooks: a result that was saved, a meeting that was created,
     a number that was blocked.
   A panel is opened through #lead-panel, which is where LLD-1057 puts the open panel. */

const POOL = 'lead_private_pool';
const HELD = 'meeting_held';

async function onePoolLead(page: Page): Promise<{ leadId: string; sellerId: string }> {
  const s = (await seed(page, POOL)) as { lead_id: string; seller_id: string };
  await page.reload();
  await afterBoot(page);
  return { leadId: s.lead_id, sellerId: s.seller_id };
}

async function heldMeeting(page: Page): Promise<{ leadId: string; meetingId: string }> {
  const s = (await seed(page, HELD)) as { lead_id: string; meeting_id: string };
  await page.reload();
  await afterBoot(page);
  return { leadId: s.lead_id, meetingId: s.meeting_id };
}

async function leadOf(page: Page, id: string): Promise<any> {
  return (await restAs(page, 'leads?select=*&id=eq.' + id))[0];
}

/** The name a result is written with, read from the table that decides it (D4). */
async function statusName(page: Page, code: string): Promise<string> {
  const list = await rows(page, 'lead_status', {});
  const hit = list.filter((x: any) => x.code === code)[0];
  return String((hit && (hit.name_ar || hit.name_en)) || '');
}

function local(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
}

/** An hour ahead, but never across midnight: the calendar's day list opens on today. */
function soonToday(): Date {
  const now = new Date();
  const plus = new Date(now.getTime() + 3600_000);
  return plus.getDate() === now.getDate() ? plus : new Date(now.getTime() + 600_000);
}

test.describe('S-LEAD · The lead panel and the states a lead ends in', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    for (const s of [POOL, HELD]) {
      try { await reset(page, s); } catch { /* not signed in, or nothing seeded */ }
    }
  });

  test('S-LEAD-02.R1 · «جديد» shows the note box alone', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'new');
    await expectFieldSet(page, index, 'new');
    for (const box of ['interest', 'cil', 'when', 'meeting']) {
      await expect(page.locator('#pbox-' + box + '-' + index), 'the ' + box + ' box is not on a جديد lead').toBeHidden();
    }
    await expect(page.locator('#pbox-note-' + index), 'the note box is').toBeVisible();
    await expect(page.locator('#pbox-history-' + index), 'and the call history is not').toBeHidden();
  });

  test('S-LEAD-03.R2 · «مش مهتم» shows the note box only', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'not_interested');
    await expectFieldSet(page, index, 'not_interested');
    for (const box of ['interest', 'cil', 'when', 'meeting']) {
      await expect(page.locator('#pbox-' + box + '-' + index), 'the ' + box + ' box stays out of مش مهتم').toBeHidden();
    }
    await expect(page.locator('#pbox-note-' + index), 'the note box is there').toBeVisible();
  });

  test('S-LEAD-03.R3 · saving «مش مهتم» blocks the number with the result as its reason', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const name = await statusName(page, 'not_interested');

    await pickResult(page, index, 'not_interested');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const lead = await row(page, 'leads', leadId);
    expect(lead.is_dnc, 'the number is blocked').toBe(true);
    expect(String(lead.dnc_reason || ''), 'and the reason is the result it was blocked with').toBe(name);
  });

  test('S-LEAD-04.R1 · a follow-up shows the budget, payment, type, area, CIL, note and next call', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'interested');
    await expectFieldSet(page, index, 'interested');
    for (const box of ['interest', 'cil', 'when', 'note']) {
      await expect(page.locator('#pbox-' + box + '-' + index), 'the ' + box + ' box belongs to a follow-up').toBeVisible();
    }
    await expect(page.locator('#pbox-meeting-' + index), 'and the meeting box does not').toBeHidden();
  });

  test('S-LEAD-05.R5 · the meeting row is created by the same save as the result', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const when = soonToday();

    await pickResult(page, index, 'meeting_set');
    await field(page, index, 'f-mtg').fill(local(when));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const meetings = await rows(page, 'meetings', { lead_id: leadId });
    expect(meetings.length, 'one meeting was created with the result').toBe(1);
    const at = new Date(meetings[0].scheduled_at).getTime();
    expect(Math.abs(at - when.getTime()), 'and it carries the time that was typed').toBeLessThan(120_000);
    expect((await row(page, 'lead_state', leadId)).status_code, 'the result is stored').toBe('meeting_set');

    /* the lead is in the meeting tab, and the calendar paints the same meeting */
    await openTab(page, 'meet');
    await expect(page.locator('.lrow[data-lead="' + leadId + '"]').first(),
      'the lead is in the meeting tab').toBeVisible({ timeout: 20_000 });
    await openRail(page, 'cal');
    await page.waitForTimeout(2500);
    await expect(page.locator('[data-cal-lead="' + leadId + '"]').first(),
      'and the calendar day list carries the meeting').toBeVisible({ timeout: 20_000 });
  });

  test('S-LEAD-05.R2 · a held meeting keeps its details box and unlocks its fields', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await heldMeeting(page);
    const { index } = await openPanelFor(page, leadId);

    await expect(page.locator('#pbox-meeting-' + index), 'the meeting box is on a held meeting').toBeVisible();
    await expect(page.locator('#m-done-' + index), 'the held tick is set').toBeChecked();
    await expect(page.locator('#mlock-' + index), 'the locked message is gone').toBeHidden();
    await expect(page.locator('#mfields-' + index), 'and the fields are open').toBeVisible();
    await expect(page.locator('#m-fb-' + index), 'the feedback field is editable').toBeEditable();
  });

  test('S-LEAD-05.R3 · a new meeting time updates the one meeting instead of making a second', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await heldMeeting(page);
    expect((await rows(page, 'meetings', { lead_id: leadId })).length, 'the lead starts with one meeting').toBe(1);

    const { index } = await openPanelFor(page, leadId);
    const when = later(48);
    await pickResult(page, index, 'meeting_set');
    await field(page, index, 'f-mtg').fill(local(when));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const meetings = await rows(page, 'meetings', { lead_id: leadId });
    expect(meetings.length, 'there is still one meeting for this lead').toBe(1);
    expect(Math.abs(new Date(meetings[0].scheduled_at).getTime() - when.getTime()),
      'and it carries the new time').toBeLessThan(120_000);
  });

  test('S-LEAD-06.R1 · «اهتمام مستقبلي» shows the note box and keeps the lead reachable with no batch', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'future_potential');
    await expectFieldSet(page, index, 'future_potential');
    await expect(page.locator('#pbox-interest-' + index), 'no interest box for a future lead').toBeHidden();
    await field(page, index, 'f-callback').fill(local(new Date(Date.now() + 10 * 86400_000)));
    await field(page, index, 'f-note').fill('مهتم بعدين');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    await openTab(page, 'longterm');
    await expect(page.locator('.lrow[data-lead="' + leadId + '"]').first(),
      'the lead is in اهتمام مستقبلي with no batch open').toBeVisible({ timeout: 20_000 });
    expect((await row(page, 'leads', leadId)).owner_id, 'and it is still the seller\'s').toBeTruthy();
  });

  test('S-LEAD-07.R1 · «ريسيل» offers the new-unit button and opens the unit form with the lead attached', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const lead = await row(page, 'leads', leadId);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'has_resale');
    await expect(page.locator('#rlwrap-' + index), 'the new-unit button belongs to ريسيل').toBeVisible();
    await page.locator('#rlwrap-' + index + ' [data-rl-add]').click();

    const form = page.locator('#dlg-unit');
    await expect(form, 'the unit form opens').toBeVisible({ timeout: 20_000 });
    await expect(form, 'and it names the client it will be attached to').toContainText(String(lead.full_name || ''));
    /* the save half of the rule - the unit lands in the units list with its code - is not
       driven here: it needs the whole unit form filled, and a unit is real business data. */
    await page.locator('#rlp-cancel').click();
  });

  test('S-LEAD-08.R1 · «رقم غلط» shows the note box only', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'wrong_number');
    await expectFieldSet(page, index, 'wrong_number');
    await expect(page.locator('#pbox-interest-' + index), 'no rich box for a wrong number').toBeHidden();
    await expect(page.locator('#cbwrap-' + index), 'no callback').toBeHidden();
    await expect(page.locator('#mtgwrap-' + index), 'no meeting time').toBeHidden();
  });

  test('S-LEAD-09.R2 · «بروكر» is offered in the picker and its chip shows on the row', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadId, sellerId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const name = await statusName(page, 'broker');
    expect(name.length, 'the status carries a name the chip can show').toBeGreaterThan(0);

    await expect(page.locator('#f-status-' + index + ' option[value="broker"]'),
      'the picker offers بروكر').toHaveCount(1);
    await pickResult(page, index, 'broker');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    /* بروكر returns the lead to the pool, so the row that carries the chip is only visible
       once the lead is somebody's again: it is handed back to the same seller, and the chip
       is read from the row the seller sees. */
    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const back = await raw(page, 'crm_assign_lead', {
      p_lead_id: leadId, p_to_seller: sellerId, p_kind: 'dist', p_reason: 'QA broker chip case',
    });
    expect(back.status, 'the lead is handed back so its row can be read').toBeLessThan(300);

    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    await openTab(page, 'batch');
    const chip = page.locator('.lrow[data-lead="' + leadId + '"] [data-chip="result"]');
    await expect(chip, 'the row carries the result chip').toBeVisible({ timeout: 20_000 });
    await expect(chip, 'and it reads the بروكر result').toContainText(name);
  });

  test('S-LEAD-09.R3 · saving «بروكر» blocks the number and returns the lead to the general pool', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const name = await statusName(page, 'broker');

    await pickResult(page, index, 'broker');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const lead = await row(page, 'leads', leadId);
    expect(lead.owner_id, 'the lead is nobody\'s').toBe(null);
    expect(lead.is_dnc, 'and it is on the blocked list').toBe(true);
    expect(String(lead.dnc_reason || ''), 'with the result as the reason').toBe(name);
  });

  test('S-LEAD-10.R1 · a save the server refuses writes nothing', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const before = await row(page, 'lead_state', leadId);
    const attemptsBefore = Number(await scalar(page, 'attempts_count', { lead_id: leadId }));

    /* the panel refuses this one on the client first (S-LEAD-04.R2); the atomicity the
       requirement is about lives in the function the panel calls, so the case calls it with
       the field it needs missing and asks what was written. */
    const refused = await raw(page, 'crm_save_result', {
      p_lead_id: leadId,
      p_status: 'interested',
      p_callback_at: null,
      p_batch_id: null,
      p_channel: 'call',
    });
    expect(refused.status, 'a follow-up with no next call is refused by the server').toBeGreaterThanOrEqual(400);

    const after = await row(page, 'lead_state', leadId);
    expect(after.status_code, 'the result did not move').toBe(before.status_code);
    expect(Number(await scalar(page, 'attempts_count', { lead_id: leadId })),
      'and no attempt was written').toBe(attemptsBefore);
    expect((await row(page, 'leads', leadId)).owner_id, 'the lead stayed with its seller').toBeTruthy();
  });

  test('S-LEAD-11.R1 · the down-payment picker belongs to تقسيط, and its detail box to «أخرى»', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'interested');

    const pay = page.locator('#f-pay-' + index);
    await pay.selectOption('cash');
    await expect(page.locator('#dpwrap-' + index), 'cash shows no down payment').toBeHidden();
    await expect(page.locator('#dpotherwrap-' + index), 'and no detail box').toBeHidden();

    await pay.selectOption('installment');
    await expect(page.locator('#dpwrap-' + index), 'تقسيط shows the down payment').toBeVisible();
    await expect(page.locator('#dpotherwrap-' + index), 'but not the detail box yet').toBeHidden();

    await page.locator('#f-dp-' + index).selectOption('other');
    await expect(page.locator('#dpotherwrap-' + index), '«أخرى» shows the detail box').toBeVisible();

    /* switching back to cash hides it, and the save carries no down payment for cash */
    await pay.selectOption('cash');
    await expect(page.locator('#dpwrap-' + index), 'cash hides it again').toBeHidden();
    await field(page, index, 'f-callback').fill(local(later(2)));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');
    const state = await row(page, 'lead_state', leadId);
    expect(String(state.payment_type || ''), 'cash is what was saved').toBe('cash');
    expect(state.down_payment_code === null || state.down_payment_code === '',
      'and no down payment rode along with it').toBe(true);
  });

  test('S-LEAD-11.R2 · the band, the payment and the down payment come back on the lead', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'interested');

    await page.locator('#f-budget-' + index).selectOption('8_11');
    await page.locator('#f-pay-' + index).selectOption('installment');
    await page.locator('#f-dp-' + index).selectOption('20');
    await field(page, index, 'f-type').fill('شقة');
    await field(page, index, 'f-area').fill('الشيخ زايد');
    await field(page, index, 'f-callback').fill(local(later(3)));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const state = await row(page, 'lead_state', leadId);
    expect(state.budget_band, 'the band is stored').toBe('8_11');
    expect(state.payment_type, 'the payment is stored').toBe('installment');
    expect(String(state.down_payment_code), 'the down payment is stored').toBe('20');

    const again = await openPanelFor(page, leadId);
    await expect(page.locator('#f-budget-' + again.index), 'and the band is painted back').toHaveValue('8_11');
    await expect(page.locator('#f-pay-' + again.index), 'with the payment').toHaveValue('installment');
    await expect(page.locator('#f-dp-' + again.index), 'and the down payment').toHaveValue('20');
    await expect(field(page, again.index, 'f-type')).toHaveValue('شقة');
  });

  test('S-LEAD-12.R1 · the CIL answer is recorded per lead and comes back after a reload', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'interested');

    await page.locator('#pbox-cil-' + index + ' [data-cil-need="yes"]').click();
    await expect.poll(async () => {
      const c = (await rows(page, 'lead_cil', { lead_id: leadId }))[0];
      return !!(c && c.needs_cil);
    }, { timeout: 20_000 }).toBe(true);

    await page.reload();
    await afterBoot(page);
    const again = await openPanelFor(page, leadId);
    await expect(page.locator('#pbox-cil-' + again.index + ' [data-cil-need="yes"]'),
      'the yes answer is still the one selected').toHaveClass(/on/);

    /* and the no answer is recorded too, on the same lead */
    await page.locator('#pbox-cil-' + again.index + ' [data-cil-need="no"]').click();
    await expect.poll(async () => {
      const c = (await rows(page, 'lead_cil', { lead_id: leadId }))[0];
      return !!c && c.needs_cil === false;
    }, { timeout: 20_000 }).toBe(true);
  });

  test('S-LEAD-12.R3 · a yes answer offers the prefilled mail, the photo control and the sent button', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const lead = await row(page, 'leads', leadId);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'interested');

    await page.locator('#pbox-cil-' + index + ' [data-cil-need="yes"]').click();
    const text = page.locator('#cil-txt-' + index);
    await expect(text, 'the mail text is there').toBeVisible({ timeout: 20_000 });
    await expect(text, 'and it is the lead\'s own text')
      .toHaveValue(new RegExp(String(lead.full_name || '').slice(0, 6)));
    await expect(text, 'written the way the CIL mail is written').toHaveValue(/Handled by: Aya Ragab/);
    await expect(page.locator('#cil-file-' + index), 'the photo control is there').toHaveCount(1);
    await expect(page.locator('#pbox-cil-' + index + ' [data-cil-sent]'), 'and so is «CIL اتبعت»').toBeVisible();
  });

  test('S-LEAD-12.R4 · «CIL اتبعت» marks the row chip', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'interested');
    await page.locator('#pbox-cil-' + index + ' [data-cil-need="yes"]').click();
    await expect(page.locator('#cil-file-' + index)).toHaveCount(1, { timeout: 20_000 });

    await page.locator('#cil-file-' + index).setInputFiles({
      name: 'cil.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'),
    });
    await page.locator('#pbox-cil-' + index + ' [data-cil-sent]').click();
    await expect.poll(async () => {
      const c = (await rows(page, 'lead_cil', { lead_id: leadId }))[0];
      return !!(c && c.sent_at);
    }, { timeout: 30_000 }).toBe(true);

    await openTab(page, 'follow');
    const chip = page.locator('.lrow[data-lead="' + leadId + '"] [data-chip="cil"]');
    await expect(chip, 'the row carries the marked CIL chip').toBeVisible({ timeout: 20_000 });
    await expect(chip).toHaveClass(/ok/);
  });

  test('S-LEAD-13.R1 · the call history is newest first and leaves out a voided attempt', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);

    const first = await openPanelFor(page, leadId);
    await pickResult(page, first.index, 'interested');
    await field(page, first.index, 'f-callback').fill(local(later(2)));
    await field(page, first.index, 'f-note').fill('أول مكالمة');
    await clickSave(page, first.index);
    await expectToast(page, 'اتسجل');

    const second = await openPanelFor(page, leadId);
    await field(page, second.index, 'f-note').fill('تاني مكالمة');
    await clickSave(page, second.index);
    await expectToast(page, 'اتسجل');

    /* the save closes the panel, so the history is read from a panel opened again */
    const third = await openPanelFor(page, leadId);
    await page.locator('[data-hist="' + third.index + '"]').click();
    const items = page.locator('#hist-' + third.index + ' .hist-row');
    await expect(items, 'both attempts are listed').toHaveCount(2);
    await expect(items.first(), 'newest first').toContainText('تاني مكالمة');

    /* the undo takes the newer attempt out of the list and out of the count */
    const mine = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(mine.length, 'two attempts are in the table').toBe(2);
    const newest = mine.sort((a: any, b: any) => String(b.attempted_at).localeCompare(String(a.attempted_at)))[0];
    const voided = await raw(page, 'crm_void_attempt', { p_attempt_id: newest.id, p_prev_status: 'interested' });
    expect(voided.status, 'the seller can void their own attempt').toBeLessThan(300);

    await page.reload();
    await afterBoot(page);
    const fourth = await openPanelFor(page, leadId);
    await page.locator('[data-hist="' + fourth.index + '"]').click();
    const left = page.locator('#hist-' + fourth.index + ' .hist-row');
    await expect(left, 'the voided attempt is gone from the list').toHaveCount(1);
    await expect(left.first(), 'and the one that is left is the older one').toContainText('أول مكالمة');
  });

  test('S-LEAD-14.R2 · a blocked lead is not in the pool a pull reads', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await page.locator('#dnc-' + index).check();
    await expect(page.locator('#toast'), 'the block is saved on the press itself')
      .toContainText('اتسجل: DND', { timeout: 20_000 });
    await expect.poll(async () => (await row(page, 'leads', leadId)).is_dnc, { timeout: 20_000 }).toBe(true);

    const pool = await restAs(page, 'lead_pool?select=id&id=eq.' + leadId);
    expect(Array.isArray(pool) && pool.length, 'the pool the pull reads does not hold it').toBe(0);
  });

  test('S-LEAD-15.R1 · the call button carries the lead\'s +20 number', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const lead = await row(page, 'leads', leadId);
    const digits = String(lead.phone_e164 || '').replace(/[^\d]/g, '');
    const { index } = await openPanelFor(page, leadId);

    expect(digits.slice(0, 2), 'the lead carries a +20 number').toBe('20');
    await expect(page.locator('#call-' + index), 'the call control is a tel: link for it')
      .toHaveAttribute('href', 'tel:+' + digits);
  });

  test('S-LEAD-15.R4 · pressing اتصال or واتساب writes nothing', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const before = await row(page, 'lead_state', leadId);
    const { index } = await openPanelFor(page, leadId);

    /* dispatched rather than clicked: a tel: link would leave the app, and the rule is about
       what the press writes, not about the phone dialler */
    await page.locator('#call-' + index).dispatchEvent('click');
    await page.locator('[data-testid="wa-' + index + '"]').dispatchEvent('click');
    await page.waitForTimeout(1500);

    expect(Number(await scalar(page, 'attempts_count', { lead_id: leadId })),
      'neither button wrote an attempt').toBe(0);
    expect((await row(page, 'lead_state', leadId)).status_code, 'and neither moved the result')
      .toBe(before.status_code);
    expect((await row(page, 'leads', leadId)).owner_id, 'the lead is still the seller\'s').toBeTruthy();
  });

  test('S-LEAD-15.R5 · the attempt carries the channel of the last button pressed', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);

    const first = await openPanelFor(page, leadId);
    await page.locator('[data-testid="wa-' + first.index + '"]').dispatchEvent('click');
    await pickResult(page, first.index, 'interested');
    await field(page, first.index, 'f-callback').fill(local(later(2)));
    await field(page, first.index, 'f-note').fill('من واتساب');
    await clickSave(page, first.index);
    await expectToast(page, 'اتسجل');

    const byWa = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(byWa.length, 'one attempt after the WhatsApp press').toBe(1);
    expect(byWa[0].channel, 'recorded as a WhatsApp attempt').toBe('whatsapp');

    const second = await openPanelFor(page, leadId);
    await page.locator('#call-' + second.index).dispatchEvent('click');
    await field(page, second.index, 'f-note').fill('من الاتصال');
    await clickSave(page, second.index);
    await expectToast(page, 'اتسجل');

    const all = (await rows(page, 'attempts', { lead_id: leadId }))
      .filter((a: any) => !a.voided_at)
      .sort((a: any, b: any) => String(a.attempted_at).localeCompare(String(b.attempted_at)));
    expect(all.length, 'two attempts now').toBe(2);
    expect(all[1].channel, 'the second one is recorded as a call').toBe('call');
  });

  test('S-LEAD-16.R1 · WhatsApp opens wa.me for the lead\'s number in a new tab', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const lead = await row(page, 'leads', leadId);
    const digits = String(lead.phone_e164 || '').replace(/[^\d]/g, '');
    const { index } = await openPanelFor(page, leadId);

    const link = page.locator('[data-testid="wa-' + index + '"]');
    await expect(link, 'the link is wa.me for this number').toHaveAttribute('href', 'https://wa.me/' + digits);
    await expect(link, 'and it opens in its own tab').toHaveAttribute('target', '_blank');

    const popupP = page.waitForEvent('popup', { timeout: 8000 }).catch(() => null);
    await link.click();
    const popup = await popupP;
    if (popup) {
      expect(popup.url(), 'the tab that opens is WhatsApp').toContain('wa.me');
      await popup.close();
    }
  });

  test('S-LEAD-18.R3 · a developer roleplay is saved per lead and reads back under its author', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId, sellerId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    await expect(page.locator('#rp-dev-' + index), 'the roleplay box is on the follow-up panel').toBeVisible();

    const text = 'رول بلاي ' + String(Date.now()).slice(-5);
    await page.locator('#rp-dev-' + index).fill(text);
    await page.locator('[data-rpdev="' + index + '"]').click();
    await expect(page.locator('#toast'), 'the save is confirmed').toContainText('اتحفظت', { timeout: 20_000 });

    const saved = await rows(page, 'roleplays', { lead_id: leadId });
    expect(saved.length, 'one roleplay on the lead').toBe(1);
    expect(saved[0].result, 'carrying what was written').toBe(text);
    expect(saved[0].author_id, 'and written by the seller who wrote it').toBe(sellerId);
    expect(saved[0].kind, 'as the developer roleplay').toBe('developer');

    await expect(page.locator('#lead-panel .rplist'), 'it is listed on the panel').toContainText(text);
  });

  test('S-LEAD-18.R4 · a shared roleplay is seen by the agent it was shared with', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!SELLER.user, 'E2E_SELLER_USERNAME is not set, so the second agent cannot be signed in');
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    /* the other seller's id, read from the directory the picker itself reads */
    const other = await restAs(page, 'profiles?select=id,username&username=eq.' + encodeURIComponent(SELLER.user));
    test.skip(!Array.isArray(other) || !other.length, 'the second seller is not a profile in this database');
    const otherId = other[0].id;

    const text = 'رول مشترك ' + String(Date.now()).slice(-5);
    await page.locator('#rp-with-' + index).selectOption(otherId);
    await page.locator('#rp-ag-' + index).fill(text);
    await page.locator('[data-rpagent="' + index + '"]').click();
    await expect(page.locator('#toast'), 'the share is confirmed').toContainText('اتحفظت', { timeout: 20_000 });

    const shared = (await rows(page, 'roleplays', { lead_id: leadId })).filter((r: any) => r.with_id === otherId);
    expect(shared.length, 'the roleplay names the agent it was shared with').toBe(1);

    /* the other agent sees it, in the card the panel paints above the follow-up list */
    await logout(page);
    await login(page, 'seller');
    await afterBoot(page);
    await openTab(page, 'batch');
    await addOwnLead(page, 'QA shared ' + String(Date.now()).slice(-4), freshPhone());
    await afterBoot(page);
    await openTab(page, 'follow');
    const pane = page.locator('#seller');
    await expect(pane, 'the shared card names it as shared with them')
      .toContainText('رول بلاي مشترك معاك', { timeout: 20_000 });
    await expect(pane, 'and carries what was written').toContainText(text);
  });

  test('S-LEAD-20.R1 · «رقم غلط» blocks the number so it is never handed out again', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const name = await statusName(page, 'wrong_number');

    await pickResult(page, index, 'wrong_number');
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const lead = await row(page, 'leads', leadId);
    expect(lead.is_dnc, 'the number is on the blocked list').toBe(true);
    expect(String(lead.dnc_reason || ''), 'with the result as the reason').toBe(name);
    const pool = await restAs(page, 'lead_pool?select=id&id=eq.' + leadId);
    expect(Array.isArray(pool) && pool.length, 'and it is not in the pool a pull reads').toBe(0);
  });

  test('S-LEAD-21.R1 · each result produces the state the final-states table names', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.setTimeout(300_000);
    await loginAsSeed(page);

    /* D4: these three keep the lead with its seller; everything else returns it; and the
       three the table marks block also put the number on the DND list. The save is the
       function the panel calls, driven directly so one case can walk the whole table. */
    const KEEP = ['interested', 'meeting_set', 'future_potential'];
    const BLOCK = ['not_interested', 'broker', 'wrong_number'];
    const all = ['new', 'interested', 'meeting_set', 'future_potential', 'not_interested', 'broker', 'wrong_number', 'has_resale'];

    for (const code of all) {
      const { leadId } = await onePoolLead(page);
      const cb = (code === 'interested' || code === 'future_potential')
        ? new Date(Date.now() + 86400_000).toISOString() : null;
      const mtg = code === 'meeting_set' ? new Date(Date.now() + 86400_000).toISOString() : null;
      const saved = await raw(page, 'crm_save_result', {
        p_lead_id: leadId, p_status: code, p_callback_at: cb, p_mtg_at: mtg,
        p_batch_id: null, p_channel: 'call',
      });
      expect(saved.status, '«' + code + '» saves').toBeLessThan(300);

      const lead = await row(page, 'leads', leadId);
      if (KEEP.indexOf(code) >= 0) {
        expect(lead.owner_id, '«' + code + '» keeps the lead with its seller').toBeTruthy();
        expect(!!lead.is_dnc, '«' + code + '» does not block the number').toBe(false);
      } else {
        expect(lead.owner_id, '«' + code + '» returns the lead to the pool').toBe(null);
        expect(!!lead.is_dnc, '«' + code + '» ' + (BLOCK.indexOf(code) >= 0 ? 'blocks the number' : 'leaves the number callable'))
          .toBe(BLOCK.indexOf(code) >= 0);
      }
      await reset(page, POOL);
    }
  });
  test('S-LEAD-19.R1 · a boss labels a lead from the data table and the chips repaint without a reload', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const label = await firstLabel(page);
    test.skip(!label, 'needs one label in the labels table: this case does not create a company label, and the table holds none');

    const links = async (): Promise<any[]> => {
      const got = await restAs(page, 'lead_labels?select=label_id&lead_id=eq.' + leadId);
      return Array.isArray(got) ? got : [];
    };
    expect((await links()).length, 'the lead carries no label to begin with').toBe(0);

    /* add: the control is dataCell's [data-lbladmin] in the label column of the data table */
    await labelLeadAsBoss(page, leadId, label!.id);
    await expect(page.locator('[data-rowlbls="' + leadId + '"]'), 'the row repaints its chips in place')
      .toContainText(label!.name, { timeout: 20_000 });
    expect((await links()).length, 'and the link is in the table').toBe(1);

    /* remove: the same control, the same overlay, one box unticked */
    await page.locator('[data-lbladmin="' + leadId + '"]').first().click();
    await expect(page.locator('#lblovl')).toBeVisible({ timeout: 20_000 });
    await page.locator('#lblovl .lbl-list input[value="' + label!.id + '"]').uncheck();
    await page.locator('#lbl-save').click();
    await expect(page.locator('#toast')).toContainText('اتحفظت الليبلز', { timeout: 20_000 });

    await expect(page.locator('[data-rowlbls="' + leadId + '"]'), 'the chip is gone from the row').toHaveText('', { timeout: 20_000 });
    expect((await links()).length, 'and the link is gone from the table').toBe(0);
  });

});
