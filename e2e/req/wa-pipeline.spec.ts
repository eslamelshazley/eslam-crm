import { test, expect, type Page } from '../fixtures';
import {
  hasSeed, hasOwner, login, logout, loginAsSeed,
  pickResult, expectToast, field, clickSave,
  addOwnLead, openLeadByPhone,
} from '../helpers';
import { seed, reset, row, rows, raw } from '../hooks';

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';
const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';
import { afterBoot, openPanelFor, openTab, restAs, settings, freshPhone, later, firstLabel, labelLeadAsBoss } from './wa-lib';

/* S-PIPE — the seller's pipeline: the batch, the rows, the private pool and what a save
   does to the lead it saved (writer A).

   Three rules this file keeps:
   - every case seeds its own state through the qa hooks and reads the state back from the
     tables, so a case never depends on what the live pool happens to hold and never draws a
     real lead out of it;
   - a panel is opened through #lead-panel (LLD-1057: the open panel's id is not det-<i>),
     which is what openPanelFor() does;
   - a setting this file changes is put back in a finally, and the case fails loudly if the
     restore did not take. */

const BATCH = 'batch_open';
const POOL = 'lead_private_pool';

async function batchWithRows(page: Page): Promise<{ batchId: string; sellerId: string; leadIds: string[] }> {
  const s = (await seed(page, BATCH)) as { batch_id: string; seller_id: string };
  await page.reload();
  await afterBoot(page);
  await openTab(page, 'batch');
  const leadIds = (await rows(page, 'batch_leads', { batch_id: s.batch_id }))
    .filter((x: any) => !x.closed_at)
    .map((x: any) => x.lead_id);
  return { batchId: s.batch_id, sellerId: s.seller_id, leadIds };
}

async function onePoolLead(page: Page): Promise<{ leadId: string; sellerId: string }> {
  const s = (await seed(page, POOL)) as { lead_id: string; seller_id: string };
  await page.reload();
  await afterBoot(page);
  return { leadId: s.lead_id, sellerId: s.seller_id };
}

/** The lead's row as the table holds it, read with the session that is signed in. */
async function leadOf(page: Page, id: string): Promise<any> {
  return (await restAs(page, 'leads?select=*&id=eq.' + id))[0];
}

test.describe('S-PIPE · The pipeline the seller works', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    for (const s of [BATCH, POOL]) {
      try { await reset(page, s); } catch { /* not signed in, or nothing seeded */ }
    }
  });

  test('S-PIPE-05.R2 · the CIL chip sits unmarked before the CIL is sent and marked after', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];
    expect(leadId, 'the batch has a lead to work').toBeTruthy();
    const { index } = await openPanelFor(page, leadId);

    /* the CIL box is one of the boxes a follow-up result asks for */
    await pickResult(page, index, 'interested');
    await expect(page.locator('#pbox-cil-' + index), 'CIL box shows for a follow-up').toBeVisible();
    await expect(page.locator('#pbox-cil-' + index + ' [data-chip="cil"]'),
      'nothing is marked before the question is answered').toHaveCount(0);

    /* «آه» writes the answer, and the row carries the chip unmarked */
    await page.locator('#pbox-cil-' + index + ' [data-cil-need="yes"]').click();
    await expect.poll(async () => {
      const c = (await rows(page, 'lead_cil', { lead_id: leadId }))[0];
      return !!(c && c.needs_cil);
    }, { timeout: 20_000 }).toBe(true);

    await openTab(page, 'batch');
    const chip = page.locator('.lrow[data-lead="' + leadId + '"] [data-chip="cil"]');
    await expect(chip, 'the row carries the CIL chip once the question is answered').toBeVisible({ timeout: 20_000 });
    expect(String(await chip.getAttribute('class')), 'and it is unmarked while nothing is sent').not.toContain('ok');

    /* «CIL اتبعت» with the photo the requirement asks for marks it */
    const { index: i2 } = await openPanelFor(page, leadId);
    await page.locator('#cil-file-' + i2).setInputFiles({
      name: 'cil.png',
      mimeType: 'image/png',
      buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'),
    });
    await page.locator('#pbox-cil-' + i2 + ' [data-cil-sent]').click();
    await expect.poll(async () => {
      const c = (await rows(page, 'lead_cil', { lead_id: leadId }))[0];
      return !!(c && c.sent_at);
    }, { timeout: 30_000 }).toBe(true);

    await openTab(page, 'batch');
    const marked = page.locator('.lrow[data-lead="' + leadId + '"] [data-chip="cil"]');
    await expect(marked, 'the chip is still there').toBeVisible({ timeout: 20_000 });
    await expect(marked, 'and it carries the sent state, not the bare question').toHaveClass(/ok/);
  });

  test('S-PIPE-06.R2 · a second «مردش» in the same batch is refused and writes nothing', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { batchId, leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];
    const box = page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first();

    await box.check();
    await expect(page.locator('#undo-toast'), 'the first no-answer is recorded').toBeVisible({ timeout: 15_000 });
    await expect.poll(async () => (await rows(page, 'attempts', { lead_id: leadId }))
      .filter((a: any) => !a.voided_at).length, { timeout: 15_000 }).toBe(1);

    /* the same lead, the same batch: the per-batch rule, not the cap */
    await box.uncheck();
    await box.check();
    await expect(box, 'the refused tick goes back to unticked').not.toBeChecked({ timeout: 20_000 });

    const after = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(after.length, 'no second no-answer was written').toBe(1);

    const refused = await raw(page, 'crm_mark_no_answer', { p_lead_id: leadId, p_batch_id: batchId });
    expect(refused.status, 'the function refuses the second one too').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(refused.body), 'and names the rule it refused on').toContain('second_no_answer');
  });

  test('S-PIPE-06.R3 · the undo belongs to the seller whose attempt it is', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];
    await page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first().check();
    await expect(page.locator('#undo-toast')).toBeVisible({ timeout: 15_000 });

    const mine = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(mine.length, 'the attempt exists').toBe(1);
    const attemptId = mine[0].id;

    /* another seller, holding the attempt's id, cannot undo it */
    await logout(page);
    await login(page, 'seller');
    await afterBoot(page);
    const foreign = await raw(page, 'crm_void_attempt', { p_attempt_id: attemptId, p_prev_status: 'new' });
    expect(foreign.status, 'another seller is refused').toBeGreaterThanOrEqual(400);
    expect(JSON.stringify(foreign.body), 'with the token the app shows').toContain('not_yours');

    /* and the attempt is still there for the seller who made it */
    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    const still = (await rows(page, 'attempts', { lead_id: leadId })).filter((a: any) => !a.voided_at);
    expect(still.length, 'the refusal left the attempt in place').toBe(1);

    /* the two-minute half of the rule cannot be reached from here: nothing the suite can
       call writes an attempt with an older timestamp, and test_advance_clock is a per-session
       hint that the app does not read. It is reported, not asserted. */
  });

  test('S-PIPE-10.R2 · a note on a future-interest lead is still there when the tab is reopened', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);
    const note = 'QA note ' + String(Date.now()).slice(-6);

    await pickResult(page, index, 'future_potential');
    await field(page, index, 'f-callback').fill(local(new Date(Date.now() + 5 * 86400_000)));
    await field(page, index, 'f-note').fill(note);
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const state = await row(page, 'lead_state', leadId);
    expect(state.note, 'the note is on the lead').toBe(note);

    await page.reload();
    await afterBoot(page);
    await openTab(page, 'longterm');
    const again = await openPanelFor(page, leadId);
    await expect(field(page, again.index, 'f-note'), 'the note comes back with the lead').toHaveValue(note);
  });

  test('S-PIPE-14.R5 · the add-client popup takes a result in the same action (measures a gap)', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await openTab(page, 'batch');
    await page.locator('[data-leadadd]').first().click();
    await expect(page.locator('#dlg-add-lead'), 'the add-client popup is open').toBeVisible();

    /* the requirement: a result can be set in the same action, which puts the lead in that
       seller's private pool with the clock running. The popup offers name, phone, project,
       a label and a seller, and crm_add_lead takes no status parameter either, so this is
       expected to be red until the control exists. */
    const pickers = await page.evaluate(() => {
      const codes = ['new', 'interested', 'meeting_set', 'future_potential'];
      return Array.from(document.querySelectorAll('#la-body select'))
        .filter((s) => Array.from((s as HTMLSelectElement).options).some((o) => codes.indexOf(o.value) >= 0)).length;
    });
    expect(pickers, 'the popup offers a result in the same action (S-PIPE-14.R5)').toBeGreaterThan(0);
  });

  test('S-PIPE-14.R6 · the source is a field the user fills, and an empty one is accepted (measures a gap)', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await openTab(page, 'batch');
    await page.locator('[data-leadadd]').first().click();
    await expect(page.locator('#dlg-add-lead')).toBeVisible();

    const sourceInputs = await page.locator('#la-body input').evaluateAll((els) =>
      els.map((e) => (e.id || '') + '|' + ((e as HTMLElement).dataset.f || '')));
    expect(sourceInputs.filter((x) => /source/i.test(x)).length,
      'the popup carries a source field the user fills (S-PIPE-14.R6)').toBe(1);

    /* what the build actually stores today, stated so the case reports the fact and not only
       the missing control: the source is the same words for every hand-added lead */
    const phone = freshPhone();
    await page.locator('#la-name').fill('QA source ' + phone.slice(-4));
    await page.locator('#la-phone').fill(phone);
    await page.locator('#la-go').click();
    await expect.poll(async () => (await rows(page, 'leads', { phone_e164: phone })).length,
      { timeout: 20_000 }).toBe(1);
    const made = (await rows(page, 'leads', { phone_e164: phone }))[0];
    expect(made.source_text, 'the lead records the source the user typed').toBe('إدخال يدوي');
  });

  test('S-PIPE-15.R6 · any result outside the three that keep a lead releases it at the save', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const a = await onePoolLead(page);
    const b = await onePoolLead(page);

    const pa = await openPanelFor(page, a.leadId);
    await pickResult(page, pa.index, 'new');
    await field(page, pa.index, 'f-note').fill('QA change ' + String(Date.now()).slice(-5));
    await clickSave(page, pa.index);
    await expectToast(page, 'اتسجل');

    const pb = await openPanelFor(page, b.leadId);
    await pickResult(page, pb.index, 'not_interested');
    await clickSave(page, pb.index);
    await expectToast(page, 'اتسجل');

    for (const [what, id] of [['جديد', a.leadId], ['مش مهتم', b.leadId]] as const) {
      const lead = await leadOf(page, id);
      expect(lead.owner_id, 'a lead saved as ' + what + ' leaves the seller').toBe(null);
      expect(lead.pool_flag, 'and is flagged back into the general pool').toBe(true);
    }
    /* «مش مهتم» also blocks the number, which S-LEAD-03.R3 asserts on its own */
    expect((await leadOf(page, b.leadId)).is_dnc, 'مش مهتم blocks the number on the way out').toBe(true);
  });

  test('S-PIPE-15.R3 · a released lead comes back at «جديد» for the next holder', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadId } = await onePoolLead(page);
    const { index } = await openPanelFor(page, leadId);

    await pickResult(page, index, 'interested');
    await field(page, index, 'f-callback').fill(local(later(2)));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');
    expect((await row(page, 'lead_state', leadId)).status_code, 'the follow-up result is stored').toBe('interested');

    const again = await openPanelFor(page, leadId);
    await pickResult(page, again.index, 'not_interested');
    await clickSave(page, again.index);
    await expectToast(page, 'اتسجل');

    const state = await row(page, 'lead_state', leadId);
    expect(state.status_code, 'the released lead reads جديد, not the result that released it').toBe('new');
    const lead = await leadOf(page, leadId);
    expect(lead.owner_id, 'and it has no owner').toBe(null);

    /* the second half of the rule - the resale unit it was attached to still lists it - is
       not asserted: it needs a resale unit on the lead, and the suite has no unit seed. */
  });

  test('S-PIPE-16.R6 · a batch already open keeps the size it opened with', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { batchId, leadIds } = await batchWithRows(page);

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const before = await settings(page);
    const original = Number(before.batch_size);
    try {
      const set = await raw(page, 'crm_settings_update', { p_patch: { batch_size: 8 } });
      expect(set.status, 'the owner can change the batch size').toBeLessThan(300);
      expect(Number((await settings(page)).batch_size), 'the setting is 8 now').toBe(8);

      await logout(page);
      await loginAsSeed(page);
      await afterBoot(page);
      await openTab(page, 'batch');
      const batch = await row(page, 'batches', batchId);
      expect(Number(batch.size), 'the open batch still says how many it opened with').toBe(leadIds.length);
      await expect(page.locator('[data-t="batch-count"]'), 'and the header reads the same figure')
        .toHaveText(String(leadIds.length), { timeout: 20_000 });
    } finally {
      let restored = false;
      try {
        await logout(page);
        await login(page, 'owner');
        await afterBoot(page);
        const back = await raw(page, 'crm_settings_update', { p_patch: { batch_size: original } });
        restored = back.status < 300 && Number((await settings(page)).batch_size) === original;
      } catch { restored = false; }
      expect(restored, 'the batch size was put back exactly as it was found (was ' + original + ')').toBe(true);
    }
  });

  test('S-PIPE-16.R7 · the change is in the settings log with who made it and when', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await afterBoot(page);
    const original = Number((await settings(page)).batch_size);
    const wanted = original === 9 ? 7 : 9;
    try {
      const set = await raw(page, 'crm_settings_update', { p_patch: { batch_size: wanted } });
      expect(set.status, 'the change is accepted').toBeLessThan(300);

      /* the same call the log screen makes (crm-settings-log.js renderLog) */
      const log = await raw(page, 'crm_settings_log', { p_limit: 100 });
      expect(log.status, 'the log answers the owner').toBeLessThan(300);
      const list = ((log.body || {}).rows || []) as any[];
      const hit = list.filter((x) => String(x.field) === 'batch_size' && String(x.new_value) === String(wanted))[0];
      expect(hit, 'the change has its own row in the log').toBeTruthy();
      expect(String(hit.actor_name || '').trim().length, 'the row names who made the change').toBeGreaterThan(0);
      expect(String(hit.at || '').trim().length, 'and carries its time').toBeGreaterThan(0);
    } finally {
      const back = await raw(page, 'crm_settings_update', { p_patch: { batch_size: original } });
      expect(back.status < 300 && Number((await settings(page)).batch_size) === original,
        'the batch size was put back exactly as it was found (was ' + original + ')').toBe(true);
    }
  });

  test('S-PIPE-18.R5 · a no-answer sets the cooling clock that keeps the lead out of pulls', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];

    await page.locator('.lrow[data-lead="' + leadId + '"] .cb-no').first().check();
    await expect(page.locator('#undo-toast')).toBeVisible({ timeout: 15_000 });
    await expect.poll(async () => (await row(page, 'leads', leadId)).owner_id, { timeout: 20_000 }).toBe(null);

    const lead = await row(page, 'leads', leadId);
    expect(lead.pool_flag, 'the lead is flagged into the general pool').toBe(true);
    expect(String(lead.pool_clock_at || ''), 'the cooling clock is set, which is what a pull reads').not.toBe('');
    expect(new Date(lead.pool_clock_at).getTime(),
      'and it is still in the future, so no seller can take the lead yet').toBeGreaterThan(Date.now() + 3600_000);
    /* the other half of the rule - that any seller can take it once the clock passes - needs a
       pull, and a pull draws real leads out of the live pool. It is reported, not asserted. */
  });

  test('S-PIPE-19.R2 · the pull count shows on the row and agrees with the table', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadId, sellerId } = await onePoolLead(page);

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const gave = await raw(page, 'crm_assign_lead', {
      p_lead_id: leadId, p_to_seller: sellerId, p_kind: 'dist', p_reason: 'QA pull-count case',
    });
    expect(gave.status, 'the lead is handed over through the one assignment operation').toBeLessThan(300);
    expect(Number(gave.body && gave.body.pull_count), 'and the hand-over counts as one pull').toBe(1);

    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    await openTab(page, 'batch');
    const chip = page.locator('.lrow[data-lead="' + leadId + '"] [data-testid="pull-count"]');
    await expect(chip, 'the row carries the pull count').toBeVisible({ timeout: 20_000 });
    await expect(chip, 'and the number is the table\'s number').toContainText('1');
    expect(Number((await row(page, 'leads', leadId)).pull_count), 'the table agrees').toBe(1);
    /* the other lists the rule names (campaign, future interest, follow-up, meeting, held,
       the data table, the distribution screen, the export) are not walked here; the row chip
       is the same element in all of them. */
  });

  test('S-PIPE-22.R4 · the private-pool clock starts when the lead enters the pool and restarts on activity', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadId, sellerId } = await onePoolLead(page);

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const gave = await raw(page, 'crm_assign_lead', {
      p_lead_id: leadId, p_to_seller: sellerId, p_kind: 'dist', p_reason: 'QA pool clock case',
    });
    expect(gave.status, 'the lead is handed to the seller').toBeLessThan(300);

    const entered = (await leadOf(page, leadId)).private_pool_until;
    expect(String(entered || ''), 'the clock starts when the lead enters the private pool').not.toBe('');
    expect(new Date(entered).getTime(), 'and it is ahead of now').toBeGreaterThan(Date.now());

    /* a recorded attempt is activity, and the rule says the clock restarts on it. Nothing in
       the SQL of this tree writes private_pool_until outside the assignment paths, so this
       assertion is expected to be red until the save path restarts the clock. */
    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    const { index } = await openPanelFor(page, leadId);
    await pickResult(page, index, 'new');
    await field(page, index, 'f-note').fill('QA activity ' + String(Date.now()).slice(-5));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const afterSave = (await leadOf(page, leadId)).private_pool_until;
    expect(new Date(afterSave).getTime(),
      'a recorded attempt restarts the private-pool clock (S-PIPE-22.R4)').toBeGreaterThan(new Date(entered).getTime());
  });

  test('S-PIPE-22.R6 · the period resolves to 14 days and follows the setting', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { sellerId } = await onePoolLead(page);

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const original = (await settings(page)).pool_days;
    try {
      const at = await raw(page, 'crm_resolve_pool_days', { p_seller: sellerId });
      expect(at.status, 'the period is readable for one seller').toBeLessThan(300);
      expect(Number(at.body), 'a fresh install resolves to 14 days').toBe(14);

      const set = await raw(page, 'crm_settings_update', { p_patch: { pool_days: 21 } });
      expect(set.status, 'the owner can move the period').toBeLessThan(300);
      const after = await raw(page, 'crm_resolve_pool_days', { p_seller: sellerId });
      expect(Number(after.body), 'and the resolution follows the setting').toBe(21);
    } finally {
      const back = await raw(page, 'crm_settings_update', { p_patch: { pool_days: Number(original) } });
      const check = await raw(page, 'crm_resolve_pool_days', { p_seller: sellerId });
      expect(back.status < 300 && Number(check.body) === Number(original),
        'the period was put back exactly as it was found (was ' + original + ')').toBe(true);
    }
  });

  test('S-PIPE-22.R7 · the lead that leaves is one row, its history names the seller it left, its source is untouched', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadId, sellerId } = await onePoolLead(page);
    const before = await row(page, 'leads', leadId);
    const phone = String(before.phone_e164);
    const sourceBefore = before.source_text;
    const rowsBefore = (await rows(page, 'leads', { phone_e164: phone })).length;

    /* the seller lets the lead go - the same release the pool sweep makes */
    const released = await raw(page, 'crm_release_lead', { p_lead_id: leadId, p_kind: 'pool', p_reason: 'QA history case' });
    expect(released.status, 'the seller can release the lead').toBeLessThan(300);
    const gone = await row(page, 'leads', leadId);
    expect(gone.owner_id, 'it is unowned').toBe(null);
    expect(String(gone.source_text || ''), 'and its source field was not written by the release').toBe(String(sourceBefore || ''));

    /* it is handed on: the previous seller is in its history, not in its source */
    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const prof = await restAs(page, 'profiles?select=id&username=eq.' + encodeURIComponent(String(process.env.E2E_SELLER_USERNAME || '')));
    const other = Array.isArray(prof) && prof[0] ? prof[0].id : null;
    test.skip(!other, 'the second seller account is not in .env, so the hand-on cannot be driven');
    const gave = await raw(page, 'crm_assign_lead', {
      p_lead_id: leadId, p_to_seller: other, p_kind: 'dist', p_reason: 'QA history case',
    });
    expect(gave.status, 'the lead is handed to another seller').toBeLessThan(300);

    const events = await rows(page, 'lead_events', { lead_id: leadId });
    const move = events.filter((e: any) => e.event_type === 'owner_change' && String((e.meta || {}).from) === sellerId)[0];
    expect(move, 'the history keeps the seller it left, with who it went to').toBeTruthy();
    expect(String((move.meta || {}).to), 'and names the seller who took it').toBe(String(other));

    const after = await row(page, 'leads', leadId);
    expect(String(after.source_text || ''), 'the source field is still what it was').toBe(String(sourceBefore || ''));
    expect((await rows(page, 'leads', { phone_e164: phone })).length,
      'one lead, never a second copy').toBe(rowsBefore);
  });

  test('S-PIPE-22.R9 · a lead the seller adds himself enters his own list with the follow-up result', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await openTab(page, 'batch');
    const phone = freshPhone();
    await addOwnLead(page, 'QA own ' + phone.slice(-4), phone);
    await afterBoot(page);

    const { index } = await openLeadByPhone(page, phone);
    await pickResult(page, index, 'interested');
    await field(page, index, 'f-callback').fill(local(later(3)));
    await clickSave(page, index);
    await expectToast(page, 'اتسجل');

    const made = (await rows(page, 'leads', { phone_e164: phone }))[0];
    expect(made.owner_id, 'the lead stays with the seller who added it').toBeTruthy();

    await openTab(page, 'follow');
    await expect(page.locator('.lrow[data-lead="' + made.id + '"]').first(),
      'and it is in his follow-up tab at once').toBeVisible({ timeout: 20_000 });

    /* the clock half of the rule: a self-added lead enters the private pool with the clock
       running. Nothing in this tree writes private_pool_until outside the assignment paths,
       so this is expected to be red until the save path starts it. */
    expect(String(made.private_pool_until || ''),
      'the private-pool clock is running on a lead the seller added himself (S-PIPE-22.R9)').not.toBe('');
  });

  test('S-PIPE-22.R10 · the source is whatever was typed, and an empty one is accepted', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    await afterBoot(page);

    const typed = freshPhone();
    const mine = await page.evaluate(() => {
      const r = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
      return r ? ((JSON.parse(r).user || {}).id || '') : '';
    });
    const a = await raw(page, 'crm_add_lead', {
      p_full_name: 'QA source typed', p_phone: typed, p_project: null,
      p_source_text: 'معرض سيتي ستارز', p_source_campaign: null, p_assign_to: mine || null,
    });
    expect(a.status, 'a lead with a source of the user\'s own is accepted').toBeLessThan(300);
    const first = (await rows(page, 'leads', { phone_e164: typed }))[0];
    expect(first, 'the lead was created').toBeTruthy();
    expect(first.source_text, 'and it carries exactly what was typed').toBe('معرض سيتي ستارز');

    const empty = freshPhone();
    const b = await raw(page, 'crm_add_lead', {
      p_full_name: 'QA source empty', p_phone: empty, p_project: null,
      p_source_text: '', p_source_campaign: null, p_assign_to: mine || null,
    });
    expect(b.status, 'an empty source is accepted rather than refused').toBeLessThan(300);
    const second = (await rows(page, 'leads', { phone_e164: empty }))[0];
    expect(second, 'the lead was created').toBeTruthy();
    expect(String(second.source_text || ''), 'and nothing was invented for it').toBe('');
  });
  test('S-PIPE-08.R2 · the label picker shows only when the list carries a label', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    const leadId = leadIds[0];

    /* first half, on a list that carries no label: no picker. Read as an invariant of the
       list rather than as a bare absence, so a leftover labeled lead on the account does not
       turn the case red for a reason that has nothing to do with the rule. */
    const counts = async (): Promise<{ labeled: number; picker: number }> => ({
      labeled: await page.evaluate(() => Array.from(document.querySelectorAll('.lrow[data-row]'))
        .filter((r) => String((r as HTMLElement).dataset.lbls || '').trim()).length),
      picker: await page.locator('#lead-search-lbl').count(),
    });
    const before = await counts();
    expect(before.picker > 0, 'the picker is on screen only when the list has a label')
      .toBe(before.labeled > 0);

    /* second half needs a label that already exists: the case names it and does not create one */
    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const label = await firstLabel(page);
    test.skip(!label, 'needs one label in the labels table: this case does not create a company label, and the table holds none');
    await labelLeadAsBoss(page, leadId, label!.id);

    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    await openTab(page, 'batch');
    await expect(page.locator('#lead-search-lbl'), 'the list carries the label now, so the picker is there')
      .toBeVisible({ timeout: 20_000 });
    await expect(page.locator('#lead-search-lbl option[value="' + label!.id + '"]'),
      'and it offers the label by its own name').toHaveText(label!.name);
  });

  test('S-PIPE-08.R3 · the picker narrows the list to one label, and «كل الليبلز» brings every row back', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    test.skip(!hasOwner(), NO_OWNER);
    await loginAsSeed(page);
    const { leadIds } = await batchWithRows(page);
    expect(leadIds.length, 'the batch has rows to filter').toBeGreaterThanOrEqual(2);
    const labeled = leadIds[0];

    await logout(page);
    await login(page, 'owner');
    await afterBoot(page);
    const label = await firstLabel(page);
    test.skip(!label, 'needs one label in the labels table: this case does not create a company label, and the table holds none');
    await labelLeadAsBoss(page, labeled, label!.id);

    await logout(page);
    await loginAsSeed(page);
    await afterBoot(page);
    await openTab(page, 'batch');

    const visible = (): Promise<string[]> => page.evaluate(() => Array.from(document.querySelectorAll('.lrow[data-row]'))
      .filter((r) => (r as HTMLElement).style.display !== 'none')
      .map((r) => (r as HTMLElement).dataset.lead || ''));
    const all = await visible();
    expect(all.length, 'every row is on screen before a label is chosen').toBeGreaterThanOrEqual(2);

    await page.locator('#lead-search-lbl').selectOption(label!.id);
    await page.waitForTimeout(600);
    const narrowed = await visible();
    expect(narrowed, 'only the lead carrying the label is left').toEqual([labeled]);

    await page.locator('#lead-search-lbl').selectOption('');
    await page.waitForTimeout(600);
    expect((await visible()).sort(), '«كل الليبلز» restores every row').toEqual(all.sort());
  });

});

/** The value a datetime-local input accepts. */
function local(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
}
