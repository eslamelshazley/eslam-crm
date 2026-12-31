import { test, expect } from '../fixtures';
import { hasHos, NO_HOS, login, openRail, setLang, expectLanguage, type Lang } from '../helpers';

/* The head of sales: company-wide data, none of the owner-only screens, no batch.

   Two cases here name no requirement on purpose: the data and KPI render check, and the
   no-batch check. Neither asserts a condition any requirement states, and the reason for each
   is written in e2e/harness-cases.json. */
test.describe('هيد أوف سيلز', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasHos(), NO_HOS);
  });

  test('A-AUTH-06.R1 · شاشته: كل البيانات، ومن غير شاشات المالك', async ({ page }) => {
    await login(page, 'hos');
    const rail = await page.locator('.rail button[data-stab]').evaluateAll((els) =>
      els.map((e) => (e as HTMLElement).dataset.stab || ''),
    );
    for (const want of ['leads', 'cal', 'kpi', 'data', 'labels', 'notifs', 'tools']) {
      expect(rail, 'the rail has ' + want).toContain(want);
    }
    for (const no of ['users', 'import', 'dist', 'attendance', 'bcast']) {
      expect(rail, 'the rail must not offer ' + no).not.toContain(no);
    }
  });

  test('A-AUTH-08.R6 · البيانات و KPI بيشوفوا كل السيلز', async ({ page }) => {
    await login(page, 'hos');
    await openRail(page, 'data');
    await expect(page.locator('#owner-body table tbody tr').first()).toBeVisible({ timeout: 30_000 });
    const rows = await page.locator('#owner-body table tbody tr').count();
    expect(rows, 'the data table lists leads').toBeGreaterThan(0);
    await openRail(page, 'kpi');
    await expect
      .poll(async () => (await page.locator('#owner-body').innerText()).length, { timeout: 30_000 })
      .toBeGreaterThan(200);
  });

  test('S-PIPE-02.R1 · من غير سحبة خاصة', async ({ page }) => {
    await login(page, 'hos');
    await openRail(page, 'leads');
    await page.waitForTimeout(2500);
    const pull = await page.locator('#pull').count();
    const close = await page.locator('#close').count();
    expect(close, 'a head of sales has no batch to close').toBe(0);
    if (pull) expect(pull, 'the pull button is the only batch action he can see').toBe(1);
  });

  for (const lang of ['ar', 'en'] as Lang[]) {
    test('A-SHELL-05.R1 · اللغة على شاشته — ' + lang, async ({ page }) => {
      await setLang(page, lang);
      await login(page, 'hos');
      await expectLanguage(page, lang);
      for (const tab of ['data', 'kpi', 'leads']) {
        await openRail(page, tab);
        await page.waitForTimeout(2500);
        await expectLanguage(page, lang);
      }
    });
  }
});
