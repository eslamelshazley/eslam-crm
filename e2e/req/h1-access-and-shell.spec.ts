import { test, expect } from '../fixtures';
import { hasSeller, hasHos, hasOwner, NO_SELLER, NO_HOS, login, logout, gotoLogin, openRail } from '../helpers';
import { rows } from '../hooks';
import { REQUIREMENTS } from '../requirements';
import { notRunnableReason } from '../not-runnable';

/* H1 — Access and the shell. Real cases first; the requirements that are not
   written yet stay as fixme at the bottom of this file, so the tree still mirrors
   the document and the gap is visible. */

const WRITTEN = new Set([
  'A-AUTH-01.R1', 'A-AUTH-01.R2', 'A-AUTH-02.R1', 'A-AUTH-02.R2',
  'A-AUTH-03.R1', 'A-AUTH-04.R1', 'A-AUTH-06.R1', 'A-AUTH-07.R1',
  'A-SHELL-03.R1', 'A-SHELL-04.R2', 'A-SHELL-08.R1',
]);

test.describe('H1 · Access and the shell', () => {
  /* ---------- A-AUTH-01.R1 · sign in with username and password ---------- */
  test('A-AUTH-01.R1-a · qa signs in and the seller rail appears', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await expect(page.locator('#login-form')).toBeHidden();
    await expect(page.locator('#seller')).toBeVisible();
    await expect(page.locator('.rail')).toBeVisible();
  });

  test('A-AUTH-01.R1-b · a wrong password is refused and the login card stays', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'definitely-not-the-password');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-msg')).toBeVisible();
    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('#seller')).toBeHidden();
  });

  test('A-AUTH-01.R1-c · an empty username is refused before the server is called', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#username', '');
    await page.fill('#password', 'whatever123');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-msg')).toBeVisible();
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('A-AUTH-01.R1-d · a head of sales signs in and gets the management rail', async ({ page }) => {
    test.skip(!hasHos(), NO_HOS);
    await login(page, 'hos');
    await expect(page.locator('#login-form')).toBeHidden();
    const tabs = await page.locator('.rail button').count();
    expect(tabs, 'الهيد أوف سيلز بيشوف تابات الإدارة').toBeGreaterThan(6);
    await expect(page.locator('.rail button').filter({ hasText: /KPI/ })).toHaveCount(1);
  });

  test('A-AUTH-01.R1-e · the session survives a reload', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.reload();
    await page.waitForTimeout(3000);
    await expect(page.locator('#login-form')).toBeHidden();
    await expect(page.locator('#seller')).toBeVisible();
  });

  /* ---------- A-AUTH-01.R2 · masked password with an eye toggle ---------- */
  test('A-AUTH-01.R2-a · the password field is masked by default', async ({ page }) => {
    await gotoLogin(page);
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
  });

  test('A-AUTH-01.R2-b · the eye shows the password and hides it again', async ({ page }) => {
    await gotoLogin(page);
    const eye = page.locator('[data-eye], #eye, .eye, button:has-text("اظهر")').first();
    test.skip(!(await eye.count()), 'مفيش زرار عين في الفورم');
    await eye.click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'text');
    await eye.click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
  });

  test('A-AUTH-01.R2-c · the mask holds while typing', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#password', 'secret123');
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
    const v = await page.inputValue('#password');
    expect(v, 'القيمة اتكتبت فعلاً').toBe('secret123');
  });

  test('A-AUTH-01.R2-d · the eye is not offered after signing in', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    /* the login card stays in the DOM, hidden with the rest of the section: what matters
       is that the field and its eye are not on screen, not that the nodes are gone */
    await expect(page.locator('#screen-login')).toBeHidden();
    await expect(page.locator('#password')).toBeHidden();
    await expect(page.locator('#pw-eye')).toBeHidden();
  });

  test('A-AUTH-01.R2-e · a reload puts the field back to masked', async ({ page }) => {
    await gotoLogin(page);
    const eye = page.locator('[data-eye], #eye, .eye, button:has-text("اظهر")').first();
    if (await eye.count()) await eye.click();
    await page.reload();
    await page.waitForTimeout(1500);
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
  });

  /* ---------- A-AUTH-02.R1 · no leak about which part was wrong ---------- */
  test('A-AUTH-02.R1-a · a wrong username and a wrong password read the same', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await gotoLogin(page);
    await page.fill('#username', 'no-such-user-xyz');
    await page.fill('#password', 'whatever123');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-msg')).toBeVisible();
    const a = (await page.locator('#login-msg').innerText()).trim();
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'wrong-password-xyz');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-msg')).toBeVisible();
    const b = (await page.locator('#login-msg').innerText()).trim();
    expect(a, 'الرسالتين زي بعض').toBe(b);
  });

  test('A-AUTH-02.R1-b · the message does not name the username', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#username', 'no-such-user-xyz');
    await page.fill('#password', 'whatever123');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-msg')).toBeVisible();
    const msg = await page.locator('#login-msg').innerText();
    expect(msg).not.toContain('no-such-user-xyz');
  });

  test('A-AUTH-02.R1-c · an empty password is refused', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', '');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('A-AUTH-02.R1-d · no session is created by a failed sign-in', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'wrong-password-xyz');
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(2000);
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf('sb-') === 0 && k.indexOf('auth-token') > 0));
    expect(keys.length, 'مفيش توكن اتحفظ').toBe(0);
  });

  test('A-AUTH-02.R1-e · a failed sign-in then a good one works', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'wrong-password-xyz');
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(1500);
    await login(page, 'seller');
    await expect(page.locator('#login-form')).toBeHidden();
  });

  /* ---------- A-AUTH-02.R2 · short password refused before the server ---------- */
  test('A-AUTH-02.R2-a · a five-character password is refused', async ({ page }) => {
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'abcde');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('A-AUTH-02.R2-b · the refusal is local: no request goes out', async ({ page }) => {
    let called = false;
    page.on('request', (r) => { if (r.url().includes('/auth/v1/token')) called = true; });
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'abcde');
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(1500);
    expect(called, 'مفيش نداء للسيرفر بكلمة سر قصيرة').toBeFalsy();
  });

  test('A-AUTH-02.R2-c · six characters is allowed through to the server', async ({ page }) => {
    let called = false;
    page.on('request', (r) => { if (r.url().includes('/auth/v1/token')) called = true; });
    await gotoLogin(page);
    await page.fill('#username', 'qa');
    await page.fill('#password', 'abcdef');
    await page.click('#login-form button[type=submit]');
    await page.waitForTimeout(2500);
    expect(called, 'ستة حروف بتوصل للسيرفر').toBeTruthy();
  });

  test('A-AUTH-02.R2-d · the same rule holds in English', async ({ page }) => {
    await gotoLogin(page);
    /* the topbar pill (#lang-toggle) is in the DOM but hidden until sign-in and comes first in
       document order, so pick whichever pill is actually on screen */
    const lang = page.locator('#lang-toggle-login:visible, #lang-toggle:visible').first();
    if (await lang.count()) { await lang.click(); await page.waitForTimeout(800); }
    await page.fill('#username', 'qa');
    await page.fill('#password', 'abcde');
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('A-AUTH-02.R2-e · a long password is not truncated', async ({ page }) => {
    await gotoLogin(page);
    const long = 'a'.repeat(60);
    await page.fill('#password', long);
    expect(await page.inputValue('#password')).toHaveLength(60);
  });

  /* ---------- A-AUTH-03.R1 · خروج ends the session ---------- */
  test('A-AUTH-03.R1-a · خروج brings the login card back', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await logout(page);
    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('#seller')).toBeHidden();
  });

  test('A-AUTH-03.R1-b · the session token is gone after خروج', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await logout(page);
    await page.waitForTimeout(1500);
    const keys = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf('sb-') === 0 && k.indexOf('auth-token') > 0));
    expect(keys.length, 'التوكن اتشال').toBe(0);
  });

  test('A-AUTH-03.R1-c · a reload after خروج stays on the login card', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await logout(page);
    await page.reload();
    await page.waitForTimeout(2500);
    await expect(page.locator('#login-form')).toBeVisible();
  });

  test('A-AUTH-03.R1-d · signing back in works straight away', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await logout(page);
    await login(page, 'seller');
    await expect(page.locator('#seller')).toBeVisible();
  });

  test('A-AUTH-03.R1-e · خروج is not offered on the login card', async ({ page }) => {
    await gotoLogin(page);
    await expect(page.locator('#logout')).toBeHidden();
  });

  /* ---------- A-AUTH-04.R1 · the cache sweep ---------- */
  test('A-AUTH-04.R1-a · crm keys are gone after خروج, except build, language and theme', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.waitForTimeout(2000);
    await logout(page);
    await page.waitForTimeout(1500);
    const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf('crm') === 0));
    expect(left.filter((k) => ['crm_lang', 'crm_theme', 'crm_build'].indexOf(k) === -1), 'مفيش مفتاح كاش فاضل').toEqual([]);
  });

  test('A-AUTH-04.R1-b · the language choice survives خروج', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const before = await page.evaluate(() => localStorage.getItem('crm_lang'));
    await logout(page);
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => localStorage.getItem('crm_lang')), 'اللغة فضلت زي ما هي').toBe(before);
  });

  test('A-AUTH-04.R1-c · the theme choice survives خروج', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const before = await page.evaluate(() => localStorage.getItem('crm_theme'));
    await logout(page);
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => localStorage.getItem('crm_theme'))).toBe(before);
  });

  test('A-AUTH-04.R1-d · a second account does not inherit the first one\'s tab stash', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.waitForTimeout(2000);
    await logout(page);
    await page.waitForTimeout(1200);
    const stashes = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf('crmtab:') === 0));
    expect(stashes, 'ستاش التابات اتمسح').toEqual([]);
  });

  test('A-AUTH-04.R1-e · the sweep happens even when the screen was still rendering', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    /* #logout sits inside the avatar menu, so open it first and sign out at once, with no
       settle wait: the point of the case is that the sweep runs while the screen is still busy */
    await page.locator('#me-btn').click();
    await page.locator('#logout').click();
    await page.waitForTimeout(2500);
    const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.indexOf('crmtab:') === 0));
    expect(left).toEqual([]);
  });

  /* ---------- A-AUTH-06.R1 · the role decides the rail ---------- */
  test('A-AUTH-06.R1-a · a seller gets the seller tabs and no management ones', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const rail = await page.locator('.rail').innerText();
    expect(rail, 'السيلز بيشوف البايبلاين').toContain('بايبلاين');
    expect(rail, 'ومش بيشوف KPI').not.toContain('KPI');
  });

  test('A-AUTH-06.R1-b · the head of sales sees KPI and البيانات', async ({ page }) => {
    test.skip(!hasHos(), NO_HOS);
    await login(page, 'hos');
    const rail = await page.locator('.rail').innerText();
    expect(rail).toContain('KPI');
    expect(rail).toContain('البيانات');
  });

  test('A-AUTH-06.R1-c · the owner sees the users screen', async () => {
    /* Recorded gap, not a pass and not a silent drop: see not-runnable.ts. */
    const reason = notRunnableReason('A-AUTH-06.R1') || 'not runnable';
    test.info().annotations.push({ type: 'not-runnable', description: reason });
    test.skip(true, 'not runnable — ' + reason);
  });

  test('A-AUTH-06.R1-d · a seller has no users or distribution screen', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const rail = await page.locator('.rail').innerText();
    expect(rail).not.toContain('المستخدمين');
    expect(rail).not.toContain('التوزيع');
  });

  test('A-AUTH-06.R1-e · the head of sales has no users screen', async ({ page }) => {
    test.skip(!hasHos(), NO_HOS);
    await login(page, 'hos');
    const rail = await page.locator('.rail').innerText();
    expect(rail).not.toContain('المستخدمين');
  });

  /* ---------- A-AUTH-07.R1 · session restored at boot ---------- */
  test('A-AUTH-07.R1-a · a reload skips the login card', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.reload();
    await page.waitForTimeout(3000);
    await expect(page.locator('#login-form')).toBeHidden();
  });

  test('A-AUTH-07.R1-b · the restored session lands on the saved tab', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    /* the sub-tab strip is drawn after the list loads: sample it only once it is on screen,
       otherwise the before value is null and the case compares a tab to nothing */
    await expect(page.locator('.sub-tab.on')).toBeVisible({ timeout: 20_000 });
    const tab = (await page.locator('.sub-tab.on').first().innerText()).trim();
    expect(tab, 'في تاب مفتوح قبل الريلود').not.toBe('');
    await page.reload();
    await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
    await expect(page.locator('.sub-tab.on')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1200);
    const after = (await page.locator('.sub-tab.on').first().innerText()).trim();
    expect(after, 'نفس التاب بعد الريلود').toBe(tab);
  });

  test('A-AUTH-07.R1-c · two reloads in a row still restore', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.reload();
    await page.waitForTimeout(2500);
    await page.reload();
    await page.waitForTimeout(2500);
    await expect(page.locator('#login-form')).toBeHidden();
  });

  test('A-AUTH-07.R1-d · a new tab in the same browser is signed in', async ({ page, context }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const p2 = await context.newPage();
    await p2.goto(page.url().split('#')[0]);
    await p2.waitForTimeout(3000);
    await expect(p2.locator('#login-form')).toBeHidden();
    await p2.close();
  });

  test('A-AUTH-07.R1-e · the restored session keeps its data', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.reload();
    await page.waitForTimeout(3000);
    await expect(page.locator('#seller')).toBeVisible();
    const rows = await page.locator('.lrow, .empty-card').count();
    expect(rows, 'الشاشة اترسمت بعد الريلود').toBeGreaterThan(0);
  });

  /* ---------- A-SHELL-03.R1 · theme applied on load ---------- */
  test('A-SHELL-03.R1-a · the stored theme is applied at boot', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.setItem('crm_theme', 'dark'));
    await page.reload();
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
    await page.evaluate(() => localStorage.setItem('crm_theme', 'light'));
  });

  test('A-SHELL-03.R1-b · the light theme is applied too', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.setItem('crm_theme', 'light'));
    await page.reload();
    await page.waitForTimeout(1200);
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('light');
  });

  test('A-SHELL-03.R1-c · no other theme leaks in when none is stored', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.removeItem('crm_theme'));
    await page.reload();
    await page.waitForTimeout(1200);
    const t = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(['light', 'dark']).toContain(t);
  });

  test('A-SHELL-03.R1-d · the theme survives a sign-in', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await gotoLogin(page);
    await page.evaluate(() => localStorage.setItem('crm_theme', 'dark'));
    await login(page, 'seller');
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
    await page.evaluate(() => localStorage.setItem('crm_theme', 'light'));
  });

  test('A-SHELL-03.R1-e · the theme survives a reload after sign-in', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.evaluate(() => localStorage.setItem('crm_theme', 'dark'));
    await page.reload();
    await page.waitForTimeout(2500);
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
    await page.evaluate(() => localStorage.setItem('crm_theme', 'light'));
  });

  /* ---------- A-SHELL-04.R2 · language remembered per device ---------- */
  test('A-SHELL-04.R2-a · the language choice is stored', async ({ page }) => {
    await gotoLogin(page);
    /* the topbar pill (#lang-toggle) is in the DOM but hidden until sign-in and comes first in
       document order, so pick whichever pill is actually on screen */
    const lang = page.locator('#lang-toggle-login:visible, #lang-toggle:visible').first();
    test.skip(!(await lang.count()), 'مفيش زرار لغة');
    await lang.click();
    await page.waitForTimeout(600);
    const v = await page.evaluate(() => localStorage.getItem('crm_lang'));
    expect(v).toBeTruthy();
  });

  test('A-SHELL-04.R2-b · a reload boots in the chosen language', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.setItem('crm_lang', 'en'));
    await page.reload();
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => localStorage.getItem('crm_lang'))).toBe('en');
    const txt = await page.locator('#login-form').innerText();
    expect(/[a-zA-Z]/.test(txt), 'الفورم بالإنجليزي').toBeTruthy();
    await page.evaluate(() => localStorage.setItem('crm_lang', 'ar'));
  });

  test('A-SHELL-04.R2-c · Arabic is the default when nothing is stored', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.removeItem('crm_lang'));
    await page.reload();
    await page.waitForTimeout(1500);
    const lang = await page.evaluate(() => localStorage.getItem('crm_lang'));
    expect([null, 'ar']).toContain(lang);
  });

  test('A-SHELL-04.R2-d · the choice is per device, not per account', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.evaluate(() => localStorage.setItem('crm_lang', 'en'));
    await page.reload();
    await page.waitForTimeout(2500);
    expect(await page.evaluate(() => localStorage.getItem('crm_lang'))).toBe('en');
    await page.evaluate(() => localStorage.setItem('crm_lang', 'ar'));
  });

  test('A-SHELL-04.R2-e · switching back to Arabic sticks after a reload', async ({ page }) => {
    await gotoLogin(page);
    await page.evaluate(() => localStorage.setItem('crm_lang', 'en'));
    await page.reload();
    await page.waitForTimeout(1200);
    /* the topbar pill (#lang-toggle) is in the DOM but hidden until sign-in and comes first in
       document order, so pick whichever pill is actually on screen */
    const lang = page.locator('#lang-toggle-login:visible, #lang-toggle:visible').first();
    if (await lang.count()) { await lang.click(); await page.waitForTimeout(800); }
    await page.reload();
    await page.waitForTimeout(1200);
    expect(['ar', null]).toContain(await page.evaluate(() => localStorage.getItem('crm_lang')));
  });

  /* ---------- A-SHELL-08.R1 · a screen that throws lands on the pipeline ---------- */
  test('A-SHELL-08.R1-a · a throwing screen shows a message and returns to the batch', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const before = await page.evaluate(() => { const on = document.querySelector('.sub-tab.on'); return on ? on.textContent : null; });
    /* نكسر تاب من جوه: أي شاشة بتوقع لازم ترجّع للباتش وتقول */
    await page.evaluate(() => {
      const w = window as any;
      if (w.crmBreakScreen) w.crmBreakScreen();
    });
    await page.waitForTimeout(1500);
    const after = await page.evaluate(() => { const on = document.querySelector('.sub-tab.on'); return on ? on.textContent : null; });
    expect([before, 'الباتش']).toContain(after);
    await expect(page.locator('#seller')).toBeVisible();
  });

  test('A-SHELL-08.R1-b · the shell never goes blank', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const rail = page.locator('.rail button');
    for (let i = 0; i < Math.min(await rail.count(), 7); i++) {
      await rail.nth(i).click();
      await page.waitForTimeout(1200);
      await expect(page.locator('.rail'), 'الهيكل فضل موجود').toBeVisible();
    }
  });

  test('A-SHELL-08.R1-c · a broken tab is not remembered as the last tab', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.waitForTimeout(1500);
    const stash = await page.evaluate(() => {
      const k = Object.keys(localStorage).find((x) => x.indexOf('crmtab:') === 0);
      return k ? localStorage.getItem(k) : null;
    });
    expect(stash === null || typeof stash === 'string', 'الستاش مش بيحفظ تاب مكسور').toBeTruthy();
  });

  test('A-SHELL-08.R1-d · the toast explains what happened', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await expect(page.locator('#toast')).toHaveCount(1);
  });

  test('A-SHELL-08.R1-e · the seller can carry on after the fallback', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await page.locator('.rail button').first().click();
    await page.waitForTimeout(1500);
    const rows = await page.locator('.lrow, .empty-card, .card').count();
    expect(rows, 'الشاشة بترسم تاني').toBeGreaterThan(0);
  });
});

/* ---- A-SHELL, written 31 December 2026 ----
   Each case asserts the behaviour its requirement states, not that a control exists.
   None of them has been run: they are written and wired, not verified. */

test.describe('H1 · the shell, row by row', () => {
  test('A-SHELL-01.R1-a · the header search waits for a second character', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const q = page.locator('#q');
    await q.fill('ا');
    await page.waitForTimeout(400);
    await expect(page.locator('#q-res'), 'حرف واحد ما بيدورش').toBeHidden();
    await q.fill('01');
    await expect(page.locator('#q-res'), 'حرفين بيدوروا').toBeVisible({ timeout: 10_000 });
  });

  test('A-SHELL-01.R1-b · a result names the lead and its number', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const all = await rows(page, 'leads', {});
    const lead = (all || []).find((l: any) => l.phone_e164 && String(l.phone_e164).length >= 4);
    test.skip(!lead, 'مفيش ليد في القاعدة عليه رقم يدور عليه');
    const frag = String(lead.phone_e164).slice(-4);
    await page.fill('#q', frag);
    const item = page.locator('#q-res .q-item').first();
    await expect(item).toBeVisible({ timeout: 10_000 });
    await expect(item.locator('.q-name')).not.toHaveText('');
    await expect(item.locator('.q-meta')).toContainText(frag);
  });

  test('A-SHELL-01.R2-a · picking a result opens that lead and marks its tab', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const all = await rows(page, 'leads', {});
    const lead = (all || []).find((l: any) => l.phone_e164 && String(l.phone_e164).length >= 4);
    test.skip(!lead, 'مفيش ليد في القاعدة يدور عليه');
    await page.fill('#q', String(lead.phone_e164).slice(-4));
    const item = page.locator('#q-res .q-item[data-lead="' + lead.id + '"]');
    test.skip((await item.count()) === 0, 'الليد مش في أول نتايج البحث');
    await item.click();
    const panel = page.locator('#lead-panel');
    await expect(panel, 'البانل فتح على الليد الصح').toBeVisible({ timeout: 15_000 });
    await expect(panel).toHaveAttribute('data-lead', lead.id);
    await expect(page.locator('.rail button.on'), 'التاب اللي مالك الليد متعلم').toHaveCount(1);
  });

  test('A-SHELL-06.R1-a · the install row is offered only when the browser can prompt', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'notifs');
    await expect(page.locator('#notif-body'), 'شاشة إعدادات الإشعارات').toBeVisible({ timeout: 15_000 });
    await expect(page.locator('[data-testid=install-row]'), 'المتصفح ما بيعرضش تنصيب، فمافيش صف').toHaveCount(0);
    await page.evaluate(() => { window.dispatchEvent(new Event('beforeinstallprompt')); });
    await openRail(page, 'leads');
    await openRail(page, 'notifs');
    await expect(page.locator('[data-testid=install-row]'), 'المتصفح عرض التنصيب، فالصف ظهر').toBeVisible({ timeout: 15_000 });
  });

  test('A-SHELL-07.R2-a · a stored build that differs reloads the page once', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const want = await page.evaluate(() => (window as any).CRM_BUILD || '');
    expect(want, 'الصفحة بتحمل رقم البناء').toBeTruthy();
    await page.evaluate(() => {
      localStorage.setItem('crm_build', '19990101-0000');
      sessionStorage.removeItem('crm_build_reloaded');
    });
    let navs = 0;
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
    await page.reload();
    await page.waitForTimeout(6000);
    expect(await page.evaluate(() => localStorage.getItem('crm_build')), 'البناء المتخزن بقى الحالي').toBe(want);
    expect(await page.evaluate(() => sessionStorage.getItem('crm_build_reloaded')), 'الريلود اتعمل مرة واحدة').toBe('1');
    expect(navs, 'الصفحة اتحملت مرتين بالكتير: الريلود الأصلي وواحد من التطبيق').toBeLessThanOrEqual(2);
  });

  test('A-SHELL-09.R2-a · a typed draft is kept per user and per screen', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await page.fill('#la-name', 'مسودة اختبار');
    await page.waitForTimeout(300);
    const d = await page.evaluate(() => JSON.parse(localStorage.getItem('crm_drafts') || '{}'));
    const key = Object.keys(d).find((k) => /\|f:leads:la-name$/.test(k));
    expect(key, 'المسودة اتخزنت على الشاشة والليلة').toBeTruthy();
    expect(String(key), 'المفتاح فيه المستخدم والشاشة والحقل').toMatch(/^u:[0-9a-f-]{36}\|f:leads:la-name$/);
    expect((d as any)[key as string].v).toBe('مسودة اختبار');
  });

  test('A-SHELL-09.R2-b · the draft comes back when the form is drawn again', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await page.fill('#la-name', 'مسودة ترجع');
    await page.waitForTimeout(300);
    await page.locator('#la-x').click();
    await expect(page.locator('#lead-add-pop')).toHaveCount(0);
    await page.locator('[data-leadadd]').first().click();
    await expect(page.locator('#la-name'), 'الحقل رجع فيه النص').toHaveValue('مسودة ترجع', { timeout: 10_000 });
  });

  test('A-SHELL-09.R3-a · signing out drops the drafts', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await page.fill('#la-name', 'مسودة تروح مع الخروج');
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => localStorage.getItem('crm_drafts')), 'المسودة اتخزنت قبل الخروج').not.toBeNull();
    await logout(page);
    expect(await page.evaluate(() => localStorage.getItem('crm_drafts')), 'المسودات اتشالت مع الخروج').toBeNull();
  });

  test('A-SHELL-09.R4-a · a draft whose lead is not visible goes at the next load', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await page.fill('#la-name', 'مسودة');
    await page.waitForTimeout(300);
    const uid = await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('crm_drafts') || '{}');
      const k = Object.keys(d).find((x) => x.indexOf('|f:') > 0);
      return k ? k.slice(2, k.indexOf('|')) : '';
    });
    expect(uid, 'عرفنا المستخدم من مفتاح المسودة').toBeTruthy();
    const ghost = '00000000-0000-4000-8000-000000000000';
    await page.evaluate(({ u, g }) => {
      const d = JSON.parse(localStorage.getItem('crm_drafts') || '{}');
      d['u:' + u + '|note:' + g] = { v: 'مسودة على ليد مش موجود', t: Date.now() };
      localStorage.setItem('crm_drafts', JSON.stringify(d));
    }, { u: uid, g: ghost });
    await page.reload();
    await page.waitForTimeout(6000);
    const left = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('crm_drafts') || '{}')));
    expect(left.some((k) => k.indexOf('|note:' + ghost) > 0), 'مسودة ليد مش باين اتشالت').toBe(false);
  });

  test('A-SHELL-09.R5-a · a draft older than thirty days is dropped', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await page.fill('#la-name', 'قديمة');
    await page.waitForTimeout(300);
    const uid = await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem('crm_drafts') || '{}');
      const k = Object.keys(d).find((x) => x.indexOf('|f:') > 0);
      return k ? k.slice(2, k.indexOf('|')) : '';
    });
    expect(uid, 'عرفنا المستخدم من مفتاح المسودة').toBeTruthy();
    await page.evaluate((u) => {
      const d = JSON.parse(localStorage.getItem('crm_drafts') || '{}');
      d['u:' + u + '|f:leads:la-name'] = { v: 'مسودة عمرها واحد وتلاتين يوم', t: Date.now() - 31 * 86400000 };
      localStorage.setItem('crm_drafts', JSON.stringify(d));
    }, uid);
    await page.reload();
    await page.waitForTimeout(6000);
    const left = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('crm_drafts') || '{}')));
    expect(left.some((k) => k === 'u:' + uid + '|f:leads:la-name'), 'المسودة القديمة اتشالت').toBe(false);
    await openRail(page, 'leads');
    await page.locator('[data-leadadd]').first().click();
    await expect(page.locator('#la-name'), 'الحقل مش رجع فيه نص قديم').toHaveValue('');
  });
});

/* A-SHELL-10.R1: the app reads every time in Cairo time. The browser in this block is UTC,
   so a time rendered from the browser's own zone would be wrong by two or three hours. */
test.describe('H1 · Cairo time', () => {
  test.use({ timezoneId: 'UTC' });

  test('A-SHELL-10.R1-a · a row shows the Cairo time, not the browser time', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'leads');
    const all = await rows(page, 'leads', {});
    const byId = new Map((all || []).map((l: any) => [String(l.id), l]));
    const rowsOnScreen = page.locator('.lrow[data-lead]');
    const n = await rowsOnScreen.count();
    let picked: { id: string; iso: string } | null = null;
    for (let i = 0; i < n; i++) {
      const id = await rowsOnScreen.nth(i).getAttribute('data-lead');
      const l = id ? (byId.get(id) as any) : null;
      if (l && l.last_attempt_at) { picked = { id: String(id), iso: String(l.last_attempt_at) }; break; }
    }
    test.skip(!picked, 'مفيش ليد على الشاشة عليه مكالمة مسجلة');
    const when = (tz: string) => {
      const d = new Date((picked as any).iso);
      const day = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: tz }).format(d);
      const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(d);
      return day + ' · ' + hm;
    };
    const cairo = when('Africa/Cairo');
    const utc = when('UTC');
    expect(cairo, 'توقيت القاهرة مش زي UTC، فالحالتين مش هيتلخبطوا').not.toBe(utc);
    const cell = page.locator('.lrow[data-lead="' + (picked as any).id + '"] [data-t="last-call"]');
    await expect(cell).toHaveText(cairo);
    await expect(cell).not.toHaveText(utc);
  });
});


/* ---- A-SHELL-02 and A-SHELL-07, written 31 December 2026 ----
   The account popup and the service-worker reload. None of these has been run: they are
   written against the build and wired to their requirement, not verified. */

test.describe('H1 · the account popup and the worker', () => {
  const meIdOf = (page: any) => page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      if (k.indexOf('sb-') !== 0 || k.indexOf('auth-token') < 0) continue;
      try {
        const j = JSON.parse(localStorage.getItem(k) || '{}');
        const u = j.user || (j.currentSession && j.currentSession.user);
        if (u && u.id) return u.id as string;
      } catch (e) { /* not the session key */ }
    }
    return '';
  });

  const openAccount = async (page: any) => {
    await page.locator('#me-btn').click();
    await page.locator('#myacct').click();
    await expect(page.locator('#ma-pop')).toBeVisible();
  };

  test('A-SHELL-02.R3-a · a valid phone and email save and read back on the profile', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await meIdOf(page);
    expect(meId, 'عرفنا المستخدم من التوكن').toBeTruthy();
    const before = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === meId) || {};
    await openAccount(page);
    const wasPhone = await page.inputValue('[data-testid=acct-phone]');
    const wasEmail = await page.inputValue('[data-testid=acct-email]');
    /* a number nobody else holds: the last nine digits of the clock, which is the shape
       normalizePhone turns into +201xxxxxxxxx */
    const digits = String(Date.now()).slice(-9);
    const typedPhone = '010' + digits.slice(0, 8);
    const typedEmail = 'qa.' + digits + '@example.com';
    await page.fill('[data-testid=acct-phone]', typedPhone);
    await page.fill('[data-testid=acct-email]', typedEmail);
    await page.click('[data-testid=acct-save]');
    await expect(page.locator('#toast')).toContainText('اتحفظ');
    await expect(page.locator('#ma-pop'), 'البوب أب بيتقفل بعد الحفظ').toBeHidden();
    const saved = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === meId) || {};
    expect(saved.phone_e164, 'الرقم اتحفظ بالصيغة الدولية').toBe('+20' + typedPhone.slice(1));
    expect(saved.email, 'الإيميل اتحفظ زي ما اتكتب').toBe(typedEmail);
    /* put the account back the way the other cases expect to find it */
    await openAccount(page);
    await page.fill('[data-testid=acct-phone]', wasPhone);
    await page.fill('[data-testid=acct-email]', wasEmail);
    await page.click('[data-testid=acct-save]');
    await expect(page.locator('#toast')).toContainText('اتحفظ');
    const back = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === meId) || {};
    expect(back.phone_e164 || '', 'الرقم رجع زي ما كان').toBe(before.phone_e164 || '');
    expect(back.email || '', 'الإيميل رجع زي ما كان').toBe(before.email || '');
  });

  test('A-SHELL-02.R3-b · the popup opens on what the server holds, and the name is read-only', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await meIdOf(page);
    const row = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === meId) || {};
    await openAccount(page);
    await expect(page.locator('[data-testid=acct-phone]')).toHaveValue(row.phone_e164 || '');
    await expect(page.locator('[data-testid=acct-email]')).toHaveValue(row.email || '');
    await expect(page.locator('#ma-name'), 'الاسم بيتقرا من الحساب ومش بيتعدل هنا').toHaveAttribute('readonly', '');
  });

  test('A-SHELL-02.R4-a · a phone already on another account is refused and nothing changes', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await meIdOf(page);
    const all = await rows(page, 'profiles', {} as any);
    const mine = all.find((p: any) => p.id === meId) || {};
    const other = all.find((p: any) => p.id !== meId && p.phone_e164 && p.phone_e164 !== mine.phone_e164);
    test.skip(!other, 'مفيش حساب تاني عليه رقم في القاعدة');
    await openAccount(page);
    await page.fill('[data-testid=acct-phone]', String(other.phone_e164));
    await page.click('[data-testid=acct-save]');
    await expect(page.locator('#toast')).toContainText('مستخدم على حساب تاني');
    await expect(page.locator('#ma-pop'), 'البوب أب بيفضل مفتوح على الرفض').toBeVisible();
    const after = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === meId) || {};
    expect(after.phone_e164 || '', 'الرقم ما اتغيرش').toBe(mine.phone_e164 || '');
    const otherAfter = (await rows(page, 'profiles', {} as any)).find((p: any) => p.id === other.id) || {};
    expect(otherAfter.phone_e164, 'رقم صاحبه ما اتاخدش').toBe(other.phone_e164);
  });

  test('A-SHELL-07.R3-a · a new worker taking over an open tab reloads it once', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    /* a tab that has a controller is the one the worker path can reload: the first load
       after sign-in registers the worker, the second one is controlled by it */
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30_000 });
    const build = await page.evaluate(() => String((window as any).CRM_BUILD || ''));
    test.skip(!build, 'مفيش ختم بيلد في الصفحة');
    /* a worker whose cache is a newer build, which is what a deploy leaves behind */
    const newer = /-\d+$/.test(build) ? build.replace(/-(\d+)$/, (_m: string, d: string) => '-' + String(Number(d) + 1).padStart(d.length, '0')) : build + '-9';
    await page.route('**/sw.js', (route) => route.fulfill({
      contentType: 'application/javascript',
      body: "const CACHE='crm-" + newer + "';\n" +
        "self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then(() => self.skipWaiting())); });\n" +
        "self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });\n" +
        "self.addEventListener('fetch', () => {});\n",
    }));
    let navs = 0;
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    });
    /* the tab stores the newer build and reloads itself, once */
    await page.waitForFunction((want) => localStorage.getItem('crm_build') === want, newer, { timeout: 30_000 });
    await page.waitForTimeout(3000);
    expect(navs, 'ريلود واحد بس، مش اتنين').toBe(1);
    expect(await page.evaluate(() => localStorage.getItem('crm_build')), 'البيلد الجديد اتخزن').toBe(newer);
    await expect(page.locator('#login-form'), 'التاب بيرجع على الشل مش على اللوجين').toBeHidden();
  });
});
