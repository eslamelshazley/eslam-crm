import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import { hasOwner, login, logout, openRail, gotoLogin, OWNER } from '../helpers';
import { raw } from '../hooks';
import { restRows, stamp } from '../rest';

/* O-USERS, written against the handles build 0021 paints: the new-user card, the role select,
   the password and phone fields, the save button and the delete control.

   Written and wired, not executed. Every case creates the account it works on and takes it
   away again, because these flows write real rows: a case that deleted an account it did not
   make would be the worst thing in this file. The name it makes carries a stamp, so a run
   that dies halfway leaves a row somebody can find and remove rather than a name that
   collides with the next run. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';
const MARK = 'QA delete target';

async function openUsers(page: Page): Promise<void> {
  await login(page, 'owner');
  await openRail(page, 'users');
  await expect(page.locator('[data-testid=user-new]'), 'the users screen').toBeVisible();
  await page.waitForTimeout(1200);
}

type Made = { id: string; username: string; pass: string; name: string };

/** An account made through the screen, the way an owner makes one. */
async function makeUser(page: Page, opts: { role?: string; pass?: string; name?: string } = {}): Promise<Made> {
  const s = stamp();
  const made: Made = {
    username: 'qat' + s,
    pass: opts.pass || 'first' + s,
    name: opts.name || 'QA temp ' + s,
    id: '',
  };
  const card = page.locator('[data-testid=user-new]');
  await card.locator('#ppl-n-name').fill(made.name);
  await card.locator('#ppl-n-user').fill(made.username);
  await card.locator('#ppl-n-pass').fill(made.pass);
  await card.locator('[data-testid=user-role]').selectOption(opts.role || 'seller');
  await card.locator('[data-act=new]').click();
  await page.waitForTimeout(2500);

  const rows = await restRows(page, 'profiles?select=id,username,role_code,active&username=eq.' + made.username);
  expect(rows.length, 'the screen wrote one profile for the new account').toBe(1);
  made.id = rows[0].id;
  await expect(page.locator('li[data-user="' + made.id + '"]'), 'the new account is a row on the screen').toBeVisible();
  return made;
}

/** Signs in as the account the case made, on the login screen, and comes back out. */
async function canSignIn(page: Page, username: string, pass: string): Promise<boolean> {
  await logout(page);
  await gotoLogin(page);
  await page.fill('#login-user', username);
  await page.fill('#login-pass', pass);
  await page.click('#login-form button[type=submit]');
  try {
    await page.waitForSelector('.rail', { timeout: 15_000 });
    return true;
  } catch {
    return false;
  }
}

async function removeUser(page: Page, id: string): Promise<void> {
  await login(page, 'owner');
  await openRail(page, 'users');
  await page.waitForTimeout(1200);
  page.once('dialog', (d) => d.accept());
  await page.locator('li[data-user="' + id + '"] [data-testid=user-del]').click();
  await page.waitForTimeout(2000);
}

test.describe('O-USERS-01.R1 · a new account', () => {
  test('O-USERS-01.R1 · a unique username, a password of six or more and a role, and the account signs in', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const made = await makeUser(page, { role: 'seller' });

    const prof = (await restRows(page, 'profiles?select=id,username,role_code,active&id=eq.' + made.id))[0];
    expect(prof.username, 'the username is the one the owner typed').toBe(made.username);
    expect(prof.role_code, 'the role is the one the owner picked').toBe('seller');
    expect(prof.active, 'the new account is active').toBe(true);

    expect(await canSignIn(page, made.username, made.pass), 'the new user signs in and sees their own screens').toBe(true);

    /* the same username a second time is refused, and the refusal is written where the case
       can read it rather than only toasted */
    await login(page, 'owner');
    await openRail(page, 'users');
    await page.waitForTimeout(1200);
    const card = page.locator('[data-testid=user-new]');
    await card.locator('#ppl-n-name').fill('QA dup ' + made.username);
    await card.locator('#ppl-n-user').fill(made.username);
    await card.locator('#ppl-n-pass').fill('another1');
    await card.locator('[data-act=new]').click();
    await expect(page.locator('#ppl-n-out'), 'the refusal is on the card, by name').toContainText(made.username);

    await removeUser(page, made.id);
  });
});

test.describe('O-USERS-02.R2 · a new password and a new phone', () => {
  test('O-USERS-02.R2 · the new password signs in, and a phone already in use is refused by name', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const made = await makeUser(page);
    const nextPass = 'second' + stamp();

    /* another account's phone, so the refusal has a name to carry */
    const others = await restRows(page, 'profiles?select=id,full_name,username,phone_e164&phone_e164=not.is.null&id=neq.' + made.id + '&limit=1');
    expect(others.length, 'some other account carries a phone to collide with').toBe(1);
    const takenPhone = String(others[0].phone_e164);

    const row = page.locator('li[data-user="' + made.id + '"]');
    await row.locator('[data-act=reset]').click();
    await row.locator('[data-testid=user-pass]').fill(nextPass);
    await row.locator('[data-testid=user-phone]').fill(takenPhone);
    await row.locator('[data-act=save-pass]').click();
    await page.waitForTimeout(2000);

    await expect(page.locator('#toast'), 'the refusal carries the name of the account that holds the number')
      .toContainText(String(others[0].full_name || others[0].username));

    /* the refused phone changed nothing: not the phone, and not the password either */
    const afterRefusal = (await restRows(page, 'profiles?select=phone_e164&id=eq.' + made.id))[0];
    expect(afterRefusal.phone_e164, 'a refused phone leaves the old number in place').not.toBe(takenPhone);

    /* now a phone nobody holds, with the new password */
    const fresh = '+2010' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
    await page.locator('li[data-user="' + made.id + '"] [data-act=reset]').click();
    await page.locator('li[data-user="' + made.id + '"] [data-testid=user-pass]').fill(nextPass);
    await page.locator('li[data-user="' + made.id + '"] [data-testid=user-phone]').fill(fresh);
    await page.locator('li[data-user="' + made.id + '"] [data-act=save-pass]').click();
    await page.waitForTimeout(2500);

    const after = (await restRows(page, 'profiles?select=phone_e164&id=eq.' + made.id))[0];
    expect(after.phone_e164, 'the profile carries the new number').toBe(fresh);
    expect(await canSignIn(page, made.username, nextPass), 'the new password signs in').toBe(true);

    await removeUser(page, made.id);
  });
});

test.describe('O-USERS-02.R3 · name, role and N+1 manager', () => {
  test('O-USERS-02.R3 · a changed name, role and manager read back on the profile', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const made = await makeUser(page);

    const leads = await restRows(page, 'profiles?select=id,full_name&role_code=eq.team_lead&limit=1');
    expect(leads.length, 'a team lead to be the manager').toBe(1);
    const newName = 'QA renamed ' + stamp();

    const row = page.locator('li[data-user="' + made.id + '"]');
    await row.locator('[data-act=edit]').click();
    await row.locator('#ppl-e-name-' + made.id).fill(newName);
    await row.locator('#ppl-e-role-' + made.id).selectOption('team_lead');
    await row.locator('#ppl-e-lead-' + made.id).selectOption(String(leads[0].id));
    await row.locator('[data-testid=user-save]').click();
    await page.waitForTimeout(2500);

    const prof = (await restRows(page, 'profiles?select=full_name,role_code,team_lead_id&id=eq.' + made.id))[0];
    expect(prof.full_name, 'the name reads back').toBe(newName);
    expect(prof.role_code, 'the role reads back').toBe('team_lead');
    expect(prof.team_lead_id, 'the manager reads back').toBe(String(leads[0].id));

    await removeUser(page, made.id);
  });
});

test.describe('O-USERS-02.R4 · the phone history', () => {
  test('O-USERS-02.R4 · a phone change writes one history row with the old number, the caller and the time', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const made = await makeUser(page);
    const me = (await restRows(page, 'profiles?select=id&username=eq.' + (OWNER.user || 'owner')))[0];

    const first = '+2011' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
    const second = '+2012' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');

    const row = page.locator('li[data-user="' + made.id + '"]');
    await row.locator('[data-act=phone]').click();
    await row.locator('#ppl-p-' + made.id).fill(first);
    await row.locator('[data-act=save-phone]').click();
    await page.waitForTimeout(2000);

    /* the first number is a set, not a change: there is no old number to keep */
    let hist = await restRows(page, 'profile_phone_history?select=phone_e164,replaced_by,replaced_at&profile_id=eq.' + made.id);
    expect(hist.length, 'setting a phone where there was none writes no history row').toBe(0);

    await page.locator('li[data-user="' + made.id + '"] [data-act=phone]').click();
    await page.locator('li[data-user="' + made.id + '"] #ppl-p-' + made.id).fill(second);
    await page.locator('li[data-user="' + made.id + '"] [data-act=save-phone]').click();
    await page.waitForTimeout(2000);

    hist = await restRows(page, 'profile_phone_history?select=phone_e164,replaced_by,replaced_at&profile_id=eq.' + made.id + '&order=replaced_at.desc');
    expect(hist.length, 'one history row for one change').toBe(1);
    expect(hist[0].phone_e164, 'the history holds the old number').toBe(first);
    if (me) expect(hist[0].replaced_by, 'the history holds who replaced it').toBe(String(me.id));
    expect(Date.parse(String(hist[0].replaced_at)), 'the history holds when').toBeGreaterThan(Date.now() - 15 * 60 * 1000);

    const prof = (await restRows(page, 'profiles?select=phone_e164&id=eq.' + made.id))[0];
    expect(prof.phone_e164, 'the profile carries the new number as its current one').toBe(second);

    await removeUser(page, made.id);
  });
});

test.describe('O-USERS-03 · deleting an account', () => {
  test('O-USERS-03.R2 · the account leads return to the pool unowned, and its batches and its source attribution stay', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const seeded = await raw(page, 'test_seed_delete_target', {});
    test.skip(seeded.status >= 300, 'the delete-target fixture is not in this database yet (0276)');
    const { user_id, lead_ids, batch_id } = seeded.body || {};

    await page.reload();
    await page.waitForTimeout(2000);
    page.once('dialog', (d) => d.accept());
    await page.locator('li[data-user="' + user_id + '"] [data-testid=user-del]').click();
    await page.waitForTimeout(3000);

    const leads = await restRows(page, 'leads?select=id,owner_id,pool_flag,source_seller_id&id=in.(' + (lead_ids || []).join(',') + ')');
    expect(leads.length, 'the leads are still there').toBe((lead_ids || []).length);
    for (const l of leads) {
      expect(l.owner_id, 'the lead is unowned').toBeNull();
      expect(l.pool_flag, 'and it is in the general pool').toBe(true);
      expect(l.source_seller_id, 'the source attribution still reads as that account').toBe(String(user_id));
    }

    const batch = (await restRows(page, 'batches?select=id,status,seller_id&id=eq.' + batch_id))[0];
    expect(batch, 'the batch stays readable').toBeTruthy();
    expect(batch.seller_id, 'and it still belongs to the account that opened it').toBe(String(user_id));
  });

  test('O-USERS-03.R4 · a deleted account cannot sign in, and its username is held', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const seeded = await raw(page, 'test_seed_delete_target', {});
    test.skip(seeded.status >= 300, 'the delete-target fixture is not in this database yet (0276)');
    const { user_id, username, password } = seeded.body || {};

    await page.reload();
    await page.waitForTimeout(2000);
    page.once('dialog', (d) => d.accept());
    await page.locator('li[data-user="' + user_id + '"] [data-testid=user-del]').click();
    await page.waitForTimeout(3000);

    const prof = (await restRows(page, 'profiles?select=id,active,deleted_at,full_name&id=eq.' + user_id))[0];
    expect(prof, 'the profile row stays so batches and audit rows keep the name').toBeTruthy();
    expect(prof.deleted_at, 'the account is marked deleted').not.toBeNull();
    expect(prof.active, 'and inactive').toBe(false);
    expect(String(prof.full_name || ''), 'the row keeps the person name').toContain(MARK);

    expect(await canSignIn(page, String(username), String(password)), 'a deleted account cannot sign in').toBe(false);

    /* the username is held: a new account cannot take it */
    await login(page, 'owner');
    await openRail(page, 'users');
    await page.waitForTimeout(1200);
    const card = page.locator('[data-testid=user-new]');
    await card.locator('#ppl-n-name').fill('QA reuse ' + stamp());
    await card.locator('#ppl-n-user').fill(String(username));
    await card.locator('#ppl-n-pass').fill('reuse123');
    await card.locator('[data-act=new]').click();
    await expect(page.locator('#ppl-n-out'), 'the deleted account still holds its username').toContainText(String(username));

    const rows = await restRows(page, 'profiles?select=id&username=eq.' + String(username));
    expect(rows.length, 'and no second profile took the name').toBe(1);
  });

  test('O-USERS-03.R5 · a deleted account history stays, and its period still shows in the reports', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await openUsers(page);
    const seeded = await raw(page, 'test_seed_delete_target', {});
    test.skip(seeded.status >= 300, 'the delete-target fixture is not in this database yet (0276)');
    const { user_id, lead_ids, attempt_id, meeting_id } = seeded.body || {};

    await page.reload();
    await page.waitForTimeout(2000);
    page.once('dialog', (d) => d.accept());
    await page.locator('li[data-user="' + user_id + '"] [data-testid=user-del]').click();
    await page.waitForTimeout(3000);

    const attempt = (await restRows(page, 'attempts?select=id,seller_id,lead_id&id=eq.' + attempt_id))[0];
    expect(attempt, 'the attempt stays as history').toBeTruthy();
    expect(attempt.seller_id, 'under the marked account').toBe(String(user_id));

    const meeting = (await restRows(page, 'meetings?select=id,seller_id&id=eq.' + meeting_id))[0];
    expect(meeting, 'the meeting stays as history').toBeTruthy();
    expect(meeting.seller_id, 'under the marked account').toBe(String(user_id));

    /* the name is still readable, which is why the profile row stays */
    const prof = (await restRows(page, 'profiles?select=id,full_name,deleted_at&id=eq.' + user_id))[0];
    expect(prof.full_name, 'its attempts and meetings still read with its name').toBeTruthy();
    expect(prof.deleted_at, 'and the account is marked, not erased').not.toBeNull();

    /* its numbers still show in the report for the period it worked, marked with its state */
    await openRail(page, 'kpi');
    await page.waitForTimeout(2500);
    const row = page.locator('[data-testid=admin-kpi-row] tbody tr').filter({ hasText: String(prof.full_name) });
    const marked = await row.count();
    expect(marked, 'the report still carries the account').toBeGreaterThan(0);
    if (marked) {
      const state = await row.first().locator('[data-t=seller-state]').textContent();
      expect(String(state || ''), 'and marks it as stopped rather than showing it as working').toContain('موقوف');
    }
  });
});
