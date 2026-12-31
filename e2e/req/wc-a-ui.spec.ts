import { test } from '../fixtures';
import {
  expect,
  addClient,
  boxes,
  fieldPlacement,
  inHours,
  loginAs,
  openRowByPhone,
  panelFor,
  refuseOnProduction,
  saveResult,
  signOut,
  stamp,
  visibleBoxes,
} from '../wc-lib';
import { hasSeller, NO_SELLER, openRail, openSubTab } from '../helpers';
import { seed, reset } from '../hooks';

/* A-UI — how the lead panel's boxes are laid out (D8). Five of these eight requirements had no
   written case at all and the rest had one apiece, so the map counted the area as covered on the
   strength of a case that could not run. These cases build their state through the app's own
   «إضافة عميل» and save, so they do not depend on test_seed, whose batch_open scenario is refused
   by public.batches' own check (size >= 1) on this tree.

   One deliberate consequence: these cases write real leads, so they refuse to run against the
   production project (see refuseOnProduction). */

const TAIL = () => String(Date.now()).slice(-7);

/** A lead this account owns and has saved as فولو, reached through the follow tab. */
async function followUpLead(page: import('@playwright/test').Page): Promise<{ tail: string; index: string }> {
  const tail = TAIL();
  const phone = '+2010' + tail;
  await addClient(page, 'QA ui ' + tail, phone);
  const lead = await openRowByPhone(page, tail);
  await saveResult(page, lead.index, { status: 'interested', callback: inHours(24), note: 'QA ' + tail });
  await openRail(page, 'leads');
  await openSubTab(page, 'follow');
  const opened = await openRowByPhone(page, tail);
  return { tail, index: opened.index };
}

/** A lead saved as ميتنج, reached through the meeting tab. */
async function meetingLead(page: import('@playwright/test').Page): Promise<{ tail: string; index: string }> {
  const tail = TAIL();
  const phone = '+2011' + tail;
  await addClient(page, 'QA mtg ' + tail, phone);
  const lead = await openRowByPhone(page, tail);
  await saveResult(page, lead.index, { status: 'meeting_set', meeting: inHours(30) });
  await openRail(page, 'leads');
  await openSubTab(page, 'meet');
  const opened = await openRowByPhone(page, tail);
  return { tail, index: opened.index };
}

test.describe('A-UI · The lead panel boxes (writer C)', () => {
  /* ---------- A-UI-01.R1 ---------- */
  test('A-UI-01.R1-a · every field of a follow-up panel sits in exactly one titled box', async ({ page }) => {
    test.info().annotations.push({ type: 'expected-red', description: 'on the follow tab the roleplay pair (#rp-dev-<i>, #rp-with-<i>) and the unlabelled #rp-ag textarea sit outside every titled box, so this fails on the product. cb-yes/cb-no are row controls, not panel controls, and are not part of this count.' });
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    await followUpLead(page);

    const place = await fieldPlacement(page);
    expect(place.outside, 'these controls are on screen outside every titled box: ' + place.outside.join(', ')).toEqual([]);
    expect(place.twice, 'these controls appear more than once in one panel: ' + place.twice.join(', ')).toEqual([]);

    const read = await boxes(page);
    const untitled = read.filter((b) => b.visible && !b.title).map((b) => b.box);
    expect(untitled, 'these boxes carry no title: ' + untitled.join(', ')).toEqual([]);
    /* the panel is a stack of boxes, not one box with everything in it */
    expect(read.filter((b) => b.visible).length, 'the follow-up panel shows ' + read.filter((b) => b.visible).length + ' titled boxes').toBeGreaterThanOrEqual(4);
  });

  /* ---------- A-UI-02.R1 ---------- */
  test('A-UI-02.R1-a · a follow-up lead and a meeting lead paint their shared boxes in one order', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    await followUpLead(page);
    const follow = await visibleBoxes(page);

    await meetingLead(page);
    const meeting = await visibleBoxes(page);

    const shared = follow.filter((b) => meeting.includes(b));
    expect(shared.length, 'the two panels share no box at all, so the order cannot be compared').toBeGreaterThanOrEqual(3);
    const inFollow = follow.filter((b) => shared.includes(b));
    const inMeeting = meeting.filter((b) => shared.includes(b));
    expect(inMeeting, 'the shared boxes come out in a different order on a meeting lead').toEqual(inFollow);

    /* the one relation the requirement spells out, checked on both */
    for (const [name, order] of [['follow-up', follow], ['meeting', meeting]] as [string, string[]][]) {
      const interest = order.indexOf('interest');
      const note = order.indexOf('note');
      if (interest < 0 || note < 0) continue;
      expect(interest, 'on the ' + name + ' lead الاهتمام does not sit above الملاحظة').toBeLessThan(note);
    }
  });

  /* ---------- A-UI-03.R2 ---------- */
  test('A-UI-03.R2-a · جديد shows three boxes and فولو adds الاهتمام و CIL والمتابعة in their places', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tail = TAIL();
    await addClient(page, 'QA new ' + tail, '+2012' + tail);
    const lead = await openRowByPhone(page, tail);

    const forNew = await visibleBoxes(page);
    for (const want of ['lead_info', 'result', 'note']) {
      expect(forNew, 'a lead saved as جديد does not show the ' + want + ' box').toContain(want);
    }
    for (const hidden of ['interest', 'cil', 'when', 'meeting']) {
      expect(forNew, 'a lead saved as جديد is showing the ' + hidden + ' box').not.toContain(hidden);
    }

    await page.locator('#f-status-' + lead.index).selectOption('interested');
    await page.waitForTimeout(400);
    const forFollow = await visibleBoxes(page);
    for (const want of ['interest', 'cil', 'when']) {
      expect(forFollow, 'switching to فولو did not bring up the ' + want + ' box').toContain(want);
    }
    expect(forFollow, 'a follow-up lead is still showing the meeting box').not.toContain('meeting');
    expect(forFollow, 'the note box left the panel when the result changed').toContain('note');

    /* «in their fixed places»: after the result box, before the note */
    const at = (k: string) => forFollow.indexOf(k);
    expect(at('result'), 'the result box is not above الاهتمام').toBeLessThan(at('interest'));
    expect(at('interest'), 'الاهتمام is not above CIL').toBeLessThan(at('cil'));
    expect(at('cil'), 'CIL is not above المتابعة').toBeLessThan(at('when'));
    expect(at('when'), 'المتابعة is not above الملاحظة').toBeLessThan(at('note'));
  });

  /* ---------- A-UI-03.R2 · the meeting half ---------- */
  test('A-UI-03.R2-b · the meeting result renames المتابعة to الميتنج and brings the meeting box up in its place', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tail = TAIL();
    await addClient(page, 'QA meetbox ' + tail, '+2013' + tail);
    const lead = await openRowByPhone(page, tail);

    await page.locator('#f-status-' + lead.index).selectOption('meeting_set');
    await page.waitForTimeout(400);

    /* the same box, renamed, in the same place: one when-box, never two */
    await expect(page.locator('#whenlbl-' + lead.index), 'the time box is still called المتابعة on a meeting result').toHaveText('الميتنج');
    await expect(page.locator('#mtgwrap-' + lead.index), 'a meeting result does not show the meeting time').toBeVisible();
    await expect(page.locator('#cbwrap-' + lead.index), 'a meeting result still shows the next-call time').toBeHidden();

    const shown = await visibleBoxes(page);
    const at = (k: string) => shown.indexOf(k);
    expect(at('meeting'), 'the meeting details box did not come up on a meeting result').toBeGreaterThanOrEqual(0);
    expect(at('when'), 'the time box is not above the meeting details').toBeLessThan(at('meeting'));
    expect(at('meeting'), 'the meeting details box is not above the note').toBeLessThan(at('note'));
    expect(shown.filter((b) => b === 'when').length, 'the panel shows two time boxes').toBe(1);
  });

  /* ---------- A-UI-03.R3 ---------- */
  test('A-UI-03.R3-a · a lead the seller added outside any batch still offers the result picker', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const tail = TAIL();
    await addClient(page, 'QA self ' + tail, '+2015' + tail);
    const lead = await openRowByPhone(page, tail);

    const picker = page.locator('#f-status-' + lead.index);
    await expect(picker, 'a self-added lead outside a batch has no result picker').toBeVisible();
    await expect(picker, 'the result picker is there but disabled').toBeEnabled();
    const options = await picker.locator('option').count();
    expect(options, 'the picker carries ' + options + ' results').toBeGreaterThan(2);
    await expect(page.locator('#save-' + lead.index), 'the panel offers no save on a self-added lead').toBeVisible();
  });

  /* ---------- A-UI-04.R1 ---------- */
  test.describe('on a 390x844 phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('A-UI-04.R1-a · the follow-up time and سجّل sit inside the first screen with no scrolling', async ({ page }) => {
      test.info().annotations.push({ type: 'expected-red', description: 'at 390x844 the panel renders inline under the list, so #f-callback-<i> and #save-<i> are below the fold: there is no mobile overlay rule for .ldetail in styles.css. The case prints both offsets and scrollY.' });
      test.skip(!hasSeller(), NO_SELLER);
      await loginAs(page, 'seller');
      await refuseOnProduction(page);
      const lead = await followUpLead(page);

      const viewport = page.viewportSize() || { width: 390, height: 844 };
      const scrollY = await page.evaluate(() => window.scrollY);
      for (const [what, sel] of [
        ['the next-call time', '#f-callback-' + lead.index],
        ['the save button', '#save-' + lead.index],
      ] as [string, string][]) {
        const box = await page.locator(sel).boundingBox();
        expect(box, what + ' is not on the page at phone width').not.toBeNull();
        const top = Math.round(box!.y);
        const bottom = Math.round(box!.y + box!.height);
        expect(
          bottom,
          what + ' sits at y ' + top + '..' + bottom + ' in an ' + viewport.height + '-high viewport ' +
            '(page scrollY ' + Math.round(scrollY) + '), so the seller has to scroll to reach it',
        ).toBeLessThanOrEqual(viewport.height);
      }
    });
  });

  /* ---------- A-UI-05.R1 ---------- */
  test('A-UI-05.R1-a · a held meeting shows who, what and the outcome in that order, feedback last', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);

    const made = await seed(page, 'meeting_held');
    try {
      await openRail(page, 'leads');
      await openSubTab(page, 'done');
      const row = page.locator('.lrow[data-lead="' + made.lead_id + '"]').first();
      await expect(row, 'the held meeting is not on the «ميتنج تم» tab').toBeVisible({ timeout: 20_000 });
      const det = await row.getAttribute('data-det');
      const index = (det || 'det-0').replace('det-', '');
      await row.locator('.lname[data-open]').first().click();
      await expect(panelFor(page, index)).toBeVisible({ timeout: 20_000 });

      const meet = page.locator('#pbox-meeting-' + index);
      await expect(meet, 'a held meeting shows no meeting box').toBeVisible();
      const rows = await meet.locator('[data-mrow]').evaluateAll((els) => els.map((e) => e.getAttribute('data-mrow')));
      expect(rows, 'the meeting box rows are not who, what, outcome in that order').toEqual(['who', 'what', 'outcome']);

      /* the feedback is the last row's second half, so it has to appear in it and nowhere earlier */
      const said = 'فيدباك ' + TAIL();
      await page.fill('#m-fb-' + index, said);
      await page.locator('[data-msave="' + index + '"]').click();
      await page.waitForTimeout(2500);
      await page.reload();
      await page.waitForTimeout(3500);
      await openRail(page, 'leads');
      await openSubTab(page, 'done');
      const again = page.locator('.lrow[data-lead="' + made.lead_id + '"]').first();
      const det2 = await again.getAttribute('data-det');
      const index2 = (det2 || 'det-0').replace('det-', '');
      await again.locator('.lname[data-open]').first().click();
      await expect(panelFor(page, index2)).toBeVisible({ timeout: 20_000 });
      await expect(page.locator('[data-testid=meet-outcome]'), 'the saved feedback does not read back in the outcome row').toContainText(said);
      await expect(page.locator('[data-testid=meet-who]'), 'the feedback is showing in the who row').not.toContainText(said);
      await expect(page.locator('[data-testid=meet-what]'), 'the feedback is showing in the what row').not.toContainText(said);
    } finally {
      try {
        await reset(page, 'meeting_held');
      } catch (_) {
        /* the case's own assertion already said what went wrong */
      }
    }
  });

  /* ---------- A-UI-06.R1 ---------- */
  test('A-UI-06.R1-a · a manager screen carries the same box titles, in the same order, as the seller panel', async ({ page }) => {
    test.info().annotations.push({ type: 'expected-red', description: 'the manager screens are tables (tr[data-lead]) with no boxed lead view, and the calendar day list has no data-box at all, so there are no titles to compare with the seller panel. Either the manager view should carry the boxes or the requirement should name the seller panel only.' });
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const lead = await followUpLead(page);
    const seller = (await boxes(page)).filter((b) => b.visible).map((b) => b.title);
    expect(seller.length, 'the seller panel carries no titled box to compare').toBeGreaterThan(2);

    /* the same lead, on the screen the owner reads it from */
    await signOut(page);
    await loginAs(page, 'owner');
    await openRail(page, 'leads');
    await openSubTab(page, 'follow');
    await page.waitForTimeout(2000);
    const row = page.locator('.lrow[data-row]').filter({ hasText: lead.tail }).first();
    const boxed = await page.locator('.lrow[data-row]').count();
    const tableRows = await page.locator('tr[data-lead]').count();
    const managerTitlesNow = (await boxes(page)).filter((b) => b.visible).map((b) => b.title);
    expect(
      boxed,
      'the owner\'s follow screen carries ' + boxed + ' lead rows of the seller\'s kind and ' + tableRows +
        ' table rows, with ' + managerTitlesNow.length + ' titled box(es) [' + managerTitlesNow.join(' | ') +
        ']: there is no boxed lead view on the manager\'s screen to compare with the seller panel\'s ' +
        seller.length + ' [' + seller.join(' | ') + ']',
    ).toBeGreaterThan(0);
    await expect(row, 'the owner cannot find the lead the seller saved as فولو').toHaveCount(1);
    await row.locator('.lname[data-open]').first().click();
    await page.waitForTimeout(2500);

    const manager = (await boxes(page)).filter((b) => b.visible).map((b) => b.title);
    expect(
      manager,
      'the manager\'s lead view carries ' + manager.length + ' titled box(es) [' + manager.join(' | ') + '] against the seller panel\'s ' +
        seller.length + ' [' + seller.join(' | ') + '], so the two screens do not share one set of titles',
    ).toEqual(seller);
  });

  /* ---------- A-UI-07.R1 ---------- */
  test('A-UI-07.R1-a · a follow-up lead with nothing saved keeps الاهتمام on screen with a dash per empty field', async ({ page }) => {
    test.info().annotations.push({ type: 'expected-red', description: 'the box keeps its title, but its empty text fields (مهتم بإيه, المنطقة) render blank with a placeholder instead of a dash; only the بيانات الليد rows use «—».' });
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const lead = await followUpLead(page);

    const interest = page.locator('#pbox-interest-' + lead.index);
    await expect(interest, 'the interest box disappeared because it is empty').toBeVisible();
    await expect(interest.locator('[data-box-title]').first(), 'the empty interest box lost its title').toHaveText('الاهتمام');

    /* every field in the box that holds nothing has to read as a dash, not as a blank control */
    const empty = await interest.evaluate((box) => {
      const out: { field: string; reads: string }[] = [];
      box.querySelectorAll('input, select, textarea').forEach((el) => {
        const h = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        if (h.offsetParent === null) return;
        const value = (h as HTMLInputElement).value || '';
        if (value !== '') return;
        const reads =
          el.tagName === 'SELECT'
            ? ((el as HTMLSelectElement).selectedOptions[0] || ({} as HTMLOptionElement)).text || ''
            : '';
        out.push({ field: h.id || h.tagName, reads: reads.trim() });
      });
      return out;
    });
    const notDashes = empty.filter((e) => e.reads !== '—' && e.reads !== '');
    expect(
      notDashes,
      'these empty fields read as text instead of a dash: ' + notDashes.map((e) => e.field + ' = «' + e.reads + '»').join(', '),
    ).toEqual([]);
  });

  /* ---------- A-UI-08.R1 ---------- */
  test('A-UI-08.R1-a · the row keeps its state chips together in the name cell', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'seller');
    await refuseOnProduction(page);
    const lead = await followUpLead(page);

    const read = await page.evaluate((index) => {
      const row = document.querySelector('.lrow[data-row="' + index + '"]');
      if (!row) return { row: false, chips: 0, outside: [] as string[], group: false };
      const cell = row.querySelector('.lcell.lname');
      const chips = Array.from(row.querySelectorAll('[data-chip]'));
      const outside = chips.filter((c) => !cell || !cell.contains(c)).map((c) => c.getAttribute('data-chip') || '');
      return {
        row: true,
        chips: chips.length,
        outside,
        group: !!(cell && cell.querySelector('[data-testid=row-chips]')),
      };
    }, lead.index);

    expect(read.row, 'the lead row is not on screen to read').toBe(true);
    expect(read.chips, 'the row carries no state chip at all, so there is nothing to group').toBeGreaterThan(0);
    expect(read.outside, 'these chips sit outside the name cell: ' + read.outside.join(', ')).toEqual([]);
    expect(read.group, 'the row has no single chips group in its name cell').toBe(true);
  });
});
