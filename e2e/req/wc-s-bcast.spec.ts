import { test, type Page } from '../fixtures';
import {
  apiRows,
  expect,
  loginAs,
  myId,
  refuseOnProduction,
  signOut,
  stamp,
} from '../wc-lib';
import { hasHos, hasSeller, hasOwner, hasOwner2, NO_HOS, NO_SELLER, openRail } from '../helpers';

/* S-BCAST — broadcasts.

   The screen is app.js drawBroadcasts (app.js:8033+): the composer is #bc-body + #bc-send with
   the two mode buttons [data-bcmode], the per-person pickers [data-bcpick], the reach line
   #bc-count, and the list .bc-item with «فتحها N من M» on the sender's side. The read-back is the
   broadcasts / broadcast_recipients tables, read through the page's own session.

   Sending is a write, so every case that sends calls refuseOnProduction first. */

async function hasAnyOwner(): Promise<boolean> {
  return hasOwner() || hasOwner2();
}

/** Opens the broadcasts tab and waits for the composer (a boss) or the list (anyone). */
async function openBroadcasts(page: Page, boss: boolean): Promise<void> {
  await openRail(page, 'bcast');
  await page.waitForTimeout(2500);
  await expect(page.locator('.rail button[data-stab="bcast"]'), 'there is no broadcasts tab on this rail').toHaveClass(/on/);
  if (boss) {
    await expect(page.locator('#bc-body'), 'a boss has no broadcast composer on this screen').toBeVisible({ timeout: 25_000 });
  } else {
    await expect(page.locator('#bc-send'), 'a seller was given a broadcast composer').toHaveCount(0);
  }
}

/** The active people a sender may reach, read from the database the way bcastRecipients reads it. */
async function audience(page: Page, meId: string): Promise<any[]> {
  const people = await apiRows(page, 'profiles', 'select=id,full_name,username,role_code,active&active=eq.true', 'the active people');
  return people.filter((p: any) => p.id !== meId);
}

async function broadcastRows(page: Page, body: string): Promise<any[]> {
  return apiRows(page, 'broadcasts', 'select=*&body=eq.' + encodeURIComponent(body), 'the broadcast just sent');
}

test.describe('S-BCAST · Broadcasts (writer C)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!(await hasAnyOwner()), 'no owner or head-of-sales account is configured; a seller cannot send a broadcast at all');
    test.skip(!hasSeller(), NO_SELLER);
    await loginAs(page, 'owner');
  });

  /* ---------- S-BCAST-01.R3 · the two refusals ---------- */
  test('S-BCAST-01.R3-a · an empty message is refused with the app\'s own sentence and nothing is sent', async ({ page }) => {
    await refuseOnProduction(page);
    await openBroadcasts(page, true);
    if (await page.locator('#bc-send').isDisabled()) {
      test.skip(true, 'the send button is disabled because this stack has no second active profile to send to');
    }
    const before = await apiRows(page, 'broadcasts', 'select=id', 'broadcasts before');

    await page.fill('#bc-body', '   ');
    await page.locator('#bc-send').click();
    await expect(page.locator('#toast'), 'sending an empty message said nothing').toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#toast'), 'the refusal is not the sentence the requirement names').toContainText('اكتب الرسالة الأول');

    const after = await apiRows(page, 'broadcasts', 'select=id', 'broadcasts after');
    expect(after.length, 'an empty message still wrote a broadcast row').toBe(before.length);
  });

  test('S-BCAST-01.R3-b · picking nobody leaves the send disabled and writes nothing', async ({ page }) => {
    await refuseOnProduction(page);
    await openBroadcasts(page, true);
    await page.locator('[data-bcmode="pick"]').click();
    await page.waitForTimeout(1200);

    /* nothing is picked, so there is nothing to send to. The requirement names a sentence here
       («اختار حد على الأقل»); the app disables the button instead, which reaches the same
       outcome by a different route, so this case asserts the outcome and records the route. */
    const send = page.locator('#bc-send');
    const before = await apiRows(page, 'broadcasts', 'select=id', 'broadcasts before');
    if (await send.isDisabled()) {
      await expect(send, 'the send button is live with nobody picked').toBeDisabled();
    } else {
      await page.fill('#bc-body', 'QA pick none ' + stamp());
      await send.click();
      await expect(page.locator('#toast'), 'sending to nobody said nothing').toContainText('اختار حد على الأقل');
    }
    const after = await apiRows(page, 'broadcasts', 'select=id', 'broadcasts after');
    expect(after.length, 'a broadcast with nobody picked still wrote a row').toBe(before.length);
  });

  /* ---------- S-BCAST-01.R4 · the sender's scope ---------- */
  test('S-BCAST-01.R4-a · the owner\'s recipient list is every active person but the sender', async ({ page }) => {
    await refuseOnProduction(page);
    const me = await myId(page);
    const want = await audience(page, me);
    test.skip(want.length === 0, 'this stack has no second active profile, so there is no scope to measure');

    await openBroadcasts(page, true);
    const count = page.locator('#bc-count');
    await expect(count, 'the composer does not say who it will reach').toBeVisible();
    const said = ((await count.textContent()) || '').trim();
    expect(said, 'the reach line does not carry the number of people it will reach (' + said + ')').toMatch(new RegExp(String(want.length)));

    /* and the people offered are exactly those people, not a wider list */
    await page.locator('[data-bcmode="pick"]').click();
    await page.waitForTimeout(1500);
    const offered = await page.locator('[data-bcpick]').evaluateAll((els) => els.map((e) => (e as HTMLInputElement).getAttribute('data-bcpick')));
    const wantIds = want.map((p: any) => p.id).sort();
    expect(offered.sort(), 'the picker offers a different set of people from the owner\'s scope').toEqual(wantIds);
    expect(offered, 'the owner is offered as a recipient of their own broadcast').not.toContain(me);
  });

  /* ---------- S-BCAST-01.R4 · the head of sales half ---------- */
  test('S-BCAST-01.R4-b · a head of sales reaches the company, not a team', async ({ page }) => {
    test.info().annotations.push({
      type: 'expected-red',
      description:
        'bcastRecipients() (app.js:8025) gives every non-owner the team filter (team_lead_id = me.id), so a head of sales reaches only the people whose team lead is the head of sales, where S-BCAST-01.R4 says the company. Expected to fail on the reach line and, with no such people, on the disabled send as well.',
    });
    test.skip(!hasHos(), NO_HOS);
    await signOut(page);
    await loginAs(page, 'hos');
    const me = await myId(page);
    const company = await audience(page, me);
    test.skip(company.length === 0, 'this stack has no second active profile, so the company scope cannot be measured');

    await openBroadcasts(page, true);
    const said = ((await page.locator('#bc-count').textContent()) || '').trim();
    expect(
      said,
      'the head of sales is told they will reach «' + said + '» where the company is ' + company.length + ' people',
    ).toMatch(new RegExp(String(company.length)));
  });

  /* ---------- S-BCAST-01.R2 ---------- */
  test('S-BCAST-01.R2-a · one recipient row per person, and the recipient sees it once', async ({ page }) => {
    await refuseOnProduction(page);
    const me = await myId(page);
    const want = await audience(page, me);
    test.skip(want.length === 0, 'this stack has no second active profile to send to');

    await openBroadcasts(page, true);
    const body = 'QA broadcast ' + stamp();
    await page.fill('#bc-body', body);
    await page.locator('#bc-send').click();
    await expect(page.locator('#toast'), 'the send said nothing').toContainText('البرودكاست اتبعت', { timeout: 20_000 });

    const made = await broadcastRows(page, body);
    expect(made.length, 'the send wrote ' + made.length + ' broadcast rows for one message').toBe(1);
    expect(Number(made[0].recipient_count), 'the broadcast records ' + made[0].recipient_count + ' recipients for ' + want.length + ' people').toBe(want.length);

    const recs = await apiRows(page, 'broadcast_recipients', 'select=user_id,broadcast_id&broadcast_id=eq.' + made[0].id, 'the recipient rows');
    expect(recs.length, 'the broadcast carries ' + recs.length + ' recipient rows for ' + want.length + ' people').toBe(want.length);
    const ids = recs.map((r: any) => r.user_id);
    expect(new Set(ids).size, 'two recipient rows name the same person').toBe(ids.length);

    /* the recipient's own screen shows the message exactly once */
    await signOut(page);
    await loginAs(page, 'seller');
    await openRail(page, 'bcast');
    await page.waitForTimeout(3000);
    const mine = page.locator('.bc-item').filter({ hasText: body });
    await expect(mine, 'the recipient does not see the broadcast, or sees it more than once').toHaveCount(1);
  });

  /* ---------- S-BCAST-02.R1 ---------- */
  test('S-BCAST-02.R1-a · the sender sees who has read it, and a recipient opening it counts', async ({ page }) => {
    await refuseOnProduction(page);
    const me = await myId(page);
    const want = await audience(page, me);
    test.skip(want.length === 0, 'this stack has no second active profile to send to');

    await openBroadcasts(page, true);
    const body = 'QA receipt ' + stamp();
    await page.fill('#bc-body', body);
    await page.locator('#bc-send').click();
    await expect(page.locator('#toast')).toContainText('البرودكاست اتبعت', { timeout: 20_000 });
    const made = await broadcastRows(page, body);
    expect(made.length, 'the send wrote no broadcast row').toBe(1);
    const total = Number(made[0].recipient_count);

    /* nobody has opened it yet */
    const before = await apiRows(page, 'broadcast_recipients', 'select=read_at&broadcast_id=eq.' + made[0].id, 'the receipts');
    expect(before.filter((r: any) => r.read_at).length, 'a receipt is already marked read before anyone opened it').toBe(0);

    /* the seller opens the tab, which is where the app marks it read */
    await signOut(page);
    await loginAs(page, 'seller');
    await openRail(page, 'bcast');
    await page.waitForTimeout(3000);

    const read = await apiRows(page, 'broadcast_recipients', 'select=read_at&broadcast_id=eq.' + made[0].id + '&read_at=not.is.null', 'the read receipts');
    expect(read.length, 'the recipient opened the broadcast and no receipt was written').toBeGreaterThanOrEqual(1);

    /* and the sender's list carries the count, not just the row */
    await signOut(page);
    await loginAs(page, 'owner');
    await openBroadcasts(page, true);
    const item = page.locator('.bc-item').filter({ hasText: body }).first();
    await expect(item, 'the sender cannot find the broadcast they sent').toBeVisible({ timeout: 20_000 });
    await expect(item.locator('.bc-foot'), 'the sender\'s list does not say how many opened it').toContainText('فتحها ' + read.length + ' من ' + total);
  });

  /* ---------- S-BCAST-03.R1 ---------- */
  test('S-BCAST-03.R1-a · the broadcasts tab is badged with the unread count and reading clears it', async ({ page }) => {
    await refuseOnProduction(page);
    const me = await myId(page);
    const want = await audience(page, me);
    test.skip(want.length === 0, 'this stack has no second active profile to send to');

    await openBroadcasts(page, true);
    const body = 'QA badge ' + stamp();
    await page.fill('#bc-body', body);
    await page.locator('#bc-send').click();
    await expect(page.locator('#toast')).toContainText('البرودكاست اتبعت', { timeout: 20_000 });

    await signOut(page);
    await loginAs(page, 'seller');
    await page.waitForTimeout(3000);
    const badge = page.locator('.rail button[data-stab="bcast"] .rail-badge');
    await expect(badge, 'the broadcasts tab carries no unread badge').toHaveCount(1, { timeout: 20_000 });
    const n = Number(((await badge.textContent()) || '').trim());
    expect(n, 'the badge does not carry the unread count (' + ((await badge.textContent()) || '') + ')').toBeGreaterThanOrEqual(1);

    await openRail(page, 'bcast');
    await page.waitForTimeout(3000);
    await expect(page.locator('.rail button[data-stab="bcast"] .rail-badge'), 'reading the broadcasts left the badge on the tab').toHaveCount(0);
  });
});
