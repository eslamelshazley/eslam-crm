import { test, expect } from '../fixtures';
import { gotoLogin, setLang } from '../helpers';

/* The login card alone: no account needed, so these run on every build, signed in or not.
   They exist because three requirements the registry listed as covered were not asserted
   anywhere: the password reveal toggle (A-AUTH-01.R2), the short-password refusal
   (A-AUTH-02.R2), and the language choice surviving a reload (A-SHELL-04.R2). */

test.describe('كارت الدخول', () => {
  test('A-AUTH-01.R2 — الباسورد مستخبي وزرار العين بيوريه ويرجّعه', async ({ page }) => {
    await gotoLogin(page);
    const pass = page.locator('#password');
    await pass.fill('secret-123456');

    /* masked by default */
    await expect(pass).toHaveAttribute('type', 'password');

    /* the reveal control exists on the card and flips the field to text, then back */
    const eye = page.locator('#login-form [data-eye], #login-form .eye, #login-form button[aria-label*="باسورد"], #login-form [title*="باسورد"]').first();
    await expect(eye, 'the card carries a reveal control').toBeVisible();
    await eye.click();
    await expect(pass, 'the reveal shows the text').toHaveAttribute('type', 'text');
    await expect(pass).toHaveValue('secret-123456');
    await eye.click();
    await expect(pass, 'and switches back to dots').toHaveAttribute('type', 'password');
  });

  test('A-AUTH-02.R2 — باسورد أقل من ٦ حروف بيترفض قبل ما يتبعت للسيرفر', async ({ page }) => {
    await gotoLogin(page);
    const calls: string[] = [];
    page.on('request', (r) => { if (r.url().includes('/auth/v1/token')) calls.push(r.url()); });

    await page.fill('#username', 'qa');
    await page.fill('#password', '12345');
    await page.click('#login-form button[type=submit]');

    const msg = page.locator('#login-msg');
    await expect(msg).toBeVisible();
    await expect(msg).toHaveText(/اكتب اسم المستخدم وباسورد 6 حروف على الأقل/);
    await expect(page.locator('#login-form'), 'the card stays').toBeVisible();
    expect(calls, 'no sign-in request was sent for a too-short password').toHaveLength(0);
  });

  test('A-SHELL-04.R2 — اللغة المختارة بتفضل بعد الريلود', async ({ page }) => {
    await setLang(page, 'en');
    await page.goto('/');
    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.reload();
    await expect(page.locator('#login-form')).toBeVisible();
    await expect(page.locator('html'), 'the reload keeps EN').toHaveAttribute('dir', 'ltr');
    expect(await page.evaluate(() => localStorage.getItem('crm_lang')), 'the choice is stored per device').toBe('en');

    await setLang(page, 'ar');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.reload();
    await expect(page.locator('html'), 'the reload keeps AR').toHaveAttribute('dir', 'rtl');
  });
});
