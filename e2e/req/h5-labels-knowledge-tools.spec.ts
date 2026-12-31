import { test, expect } from '../fixtures';
import { REQUIREMENTS, resolveCode } from '../requirements';
import { hasSeller, hasOwner, NO_SELLER, login, logout, gotoLogin, openRail } from '../helpers';
import { rows } from '../hooks';

/* H5 — Labels, knowledge and tools. Five cases per requirement, named with its code plus
   a suffix (‑a … ‑e). A case still marked fixme reads as not written, never as a pass. */
const REQS = REQUIREMENTS.filter((r) => r.module === 'H5');

test.describe('H5 · Labels, knowledge and tools', () => {
});

/* ---- written 31 December 2026: S-LABEL-01, S-TOOLS-01 ----
   Written against the build and wired to their codes. None has been run. */

test.describe('H5 · the label rows', () => {
  test('S-LABEL-01.R2-a · each label row carries the number of leads on it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const box = page.locator('#lbl-body');
    if (await box.isHidden()) await page.click('#lbl-toggle');
    const tags = page.locator('#lbl-list [data-t=label-count][data-label]');
    test.skip(!(await tags.count()), 'مفيش ليبلز في القاعدة');
    const n = Math.min(await tags.count(), 3);
    for (let i = 0; i < n; i++) {
      const tag = tags.nth(i);
      const id = await tag.getAttribute('data-label');
      /* the count is filled after the list paints, one exact count per label */
      await expect(tag).not.toHaveText('…', { timeout: 20_000 });
      const links = await rows(page, 'lead_labels', { label_id: id } as any);
      expect(Number((await tag.innerText()).trim()), 'عدد الليدز على الليبل زي القاعدة').toBe((links || []).length);
    }
  });
});

test.describe('H5 · the ROI sheet', () => {
  test('S-TOOLS-01.R4-a · the sheet comes back as it was left, per user, on the device', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    const meId = await page.evaluate(() => {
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
    expect(meId, 'عرفنا المستخدم من التوكن').toBeTruthy();
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount')).toBeVisible({ timeout: 20_000 });
    const was = await page.inputValue('#roi-amount');
    await page.fill('#roi-amount', '777777');
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(800);
    const kept = await page.evaluate((uid) => localStorage.getItem('crm_roi:' + uid), meId);
    expect(kept, 'الحالة اتخزنت على الجهاز تحت مفتاح المستخدم').toBeTruthy();
    expect(JSON.parse(kept || '{}').amount, 'المبلغ اللي كتبناه هو اللي اتخزن').toBe(777777);
    await page.reload();
    await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount'), 'المبلغ رجع بعد الريلود').toHaveValue('777777');
    /* leave the sheet as it was found */
    await page.fill('#roi-amount', was);
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(500);
  });
});

test.describe('H5 · the ROI numbers', () => {
  test('S-TOOLS-01.R1-a · three years, ten percent and ten million give the formula\'s own answer', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'tools');
    await expect(page.locator('#roi-amount')).toBeVisible({ timeout: 20_000 });
    const wasYears = await page.inputValue('#roi-years');
    const wasRate = await page.inputValue('#roi-rate');
    const wasAmount = await page.inputValue('#roi-amount');
    await page.fill('#roi-years', '3');
    await page.press('#roi-years', 'Tab');
    await page.waitForTimeout(400);
    await page.fill('#roi-rate', '10');
    await page.press('#roi-rate', 'Tab');
    await page.waitForTimeout(400);
    await page.fill('#roi-amount', '10000000');
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(800);
    const tiles = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    expect(tiles, 'القيمة في آخر سنة').toContain('13,310,000');
    expect(tiles, 'ROI التراكمي').toContain('33.1');
    /* put the sheet back */
    await page.fill('#roi-years', wasYears);
    await page.press('#roi-years', 'Tab');
    await page.fill('#roi-rate', wasRate);
    await page.press('#roi-rate', 'Tab');
    await page.fill('#roi-amount', wasAmount);
    await page.press('#roi-amount', 'Tab');
    await page.waitForTimeout(500);
  });

  test('S-TOOLS-01.R3-a · a single year\'s rate can be changed and the totals follow it', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'tools');
    await expect(page.locator('[data-roirate]').first()).toBeVisible({ timeout: 20_000 });
    const row = page.locator('[data-roirate="1"]');
    test.skip(!(await row.count()), 'السنة التانية مش على الشاشة');
    const before = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    const was = await row.inputValue();
    await row.fill('0');
    await row.press('Tab');
    await page.waitForTimeout(800);
    const after = (await page.locator('.roi-tiles').innerText()).replace(/\s+/g, ' ');
    expect(after, 'الأرقام اتحركت مع نسبة السنة').not.toBe(before);
    const stored = await page.evaluate(() => {
      const k = Object.keys(localStorage).filter((x) => x.indexOf('crm_roi:') === 0)[0];
      return k ? localStorage.getItem(k) : '';
    });
    const parsed = JSON.parse(stored || '{}');
    expect((parsed.rows || [])[1] && parsed.rows[1].rate, 'نسبة السنة اتخزنت لوحدها').toBe(0);
    await row.fill(was);
    await row.press('Tab');
    await page.waitForTimeout(500);
  });
});

test.describe('H5 · the knowledge tree', () => {
  test('S-KNOW-02.R1-a · every node opens a list or an honest empty state, never an error card', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'sv');
    await expect(page.locator('[data-svkey]').first()).toBeVisible({ timeout: 20_000 });
    const keys = await page.locator('[data-svkey]').evaluateAll((els) => els.filter((e) => e.getAttribute('data-svdepth') === '0').map((e) => e.getAttribute('data-svkey')));
    expect(keys.length, 'في عقد في الشجرة').toBeGreaterThan(0);
    for (const k of keys) {
      await page.locator('[data-svkey="' + k + '"][data-svdepth="0"]').click();
      await page.waitForTimeout(900);
      await expect(page.locator('.msg.err, [data-t=err]'), 'العقدة ' + k + ' ما وقعتش').toHaveCount(0);
      const body = (await page.locator('#sv-body').innerText()).trim();
      expect(body, 'العقدة ' + k + ' بتعرض حاجة أو فراغ أمين').not.toBe('');
      /* a nested level, when the node has one, opens too */
      const child = page.locator('[data-svkey][data-svdepth="1"]').first();
      if (await child.count()) {
        await child.click();
        await page.waitForTimeout(700);
        await expect(page.locator('.msg.err, [data-t=err]'), 'العقدة المتداخلة تحت ' + k + ' ما وقعتش').toHaveCount(0);
      }
    }
  });

  test('S-KNOW-01.R1-a · the map pins and the list under it count the same areas and projects', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'sv');
    await page.locator('[data-svkey="map"][data-svdepth="0"]').click();
    await expect(page.locator('#kmap')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(3000);
    const listed = await page.locator('[data-testid=kmap-item]').count();
    test.skip(!listed, 'مفيش نقاط على الخريطة');
    const pins = await page.locator('#kmap .leaflet-marker-icon').count();
    expect(pins, 'كل نقطة في القايمة ليها دبوس على الخريطة').toBe(listed);
  });
});

/* ---- written 31 December 2026: S-LABEL-03 ----
   Label distribution. The save path read before writing: a share save writes
   labels.dist_mode='share', dist_seller_id=null, auto=false, then one routing row per picked
   seller (share_pct, priority in the order picked, the existing daily cap kept), then deletes
   the routing rows of the sellers no longer picked; a total other than 100 is refused before
   anything is written. The mode picker is hidden for a team lead, who writes shares only.
   Written against the build; not run. */

const NO_OWNER = 'E2E_OWNER_USERNAME and E2E_OWNER_PASSWORD are not set';

test.describe('H5 · label distribution', () => {
  const openDist = async (page: any, labelId: string) => {
    await page.locator('[data-ldist="' + labelId + '"]').first().click();
    await expect(page.locator('#distovl')).toBeVisible({ timeout: 20_000 });
  };
  const labelRow = async (page: any, id: string) => ((await rows(page, 'labels', {} as any)) || []).find((l: any) => String(l.id) === String(id)) || {};

  test('S-LABEL-03.R4-a · a share split saves one routing row per seller with its percentage', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const labels = await rows(page, 'labels', {} as any);
    test.skip(!(labels || []).length, 'مفيش ليبلز في القاعدة');
    const lbl = (labels as any[])[0];
    const was = { mode: lbl.dist_mode || 'none', seller: lbl.dist_seller_id || '', auto: !!lbl.auto };
    const wasShares = await rows(page, 'routing', { label_id: lbl.id } as any);
    await openDist(page, lbl.id);
    await page.selectOption('#dist-mode', 'share');
    const boxes = page.locator('#distovl [data-shs]');
    const ids = await boxes.evaluateAll((els) => els.map((e) => e.getAttribute('data-shs')));
    test.skip(ids.length < 2, 'محتاج سيلزين على الأقل في القايمة');
    await boxes.nth(0).check();
    await boxes.nth(1).check();
    await page.fill('[data-shp="' + ids[0] + '"]', '60');
    await page.fill('[data-shp="' + ids[1] + '"]', '40');
    await expect(page.locator('#share-total'), 'المجموع اتظبط على 100').toContainText('100');
    await page.click('#dist-save');
    await expect(page.locator('#toast')).toContainText('اتحفظ التوزيع');
    const after = await labelRow(page, lbl.id);
    expect(after.dist_mode, 'الليبل بقى نسب').toBe('share');
    expect(after.dist_seller_id || '', 'ومفيش سيلز معين').toBe('');
    const shares = await rows(page, 'routing', { label_id: lbl.id } as any);
    const first = (shares as any[]).find((r: any) => String(r.seller_id) === String(ids[0])) || {};
    const second = (shares as any[]).find((r: any) => String(r.seller_id) === String(ids[1])) || {};
    expect(Number(first.share_pct), 'نسبة السيلز الأول').toBe(60);
    expect(Number(second.share_pct), 'نسبة السيلز التاني').toBe(40);
    expect(Number(first.priority), 'الأول أولوية 1').toBe(1);
    expect(Number(second.priority), 'التاني أولوية 2').toBe(2);
    /* put the label back the way the other cases expect to find it */
    await openDist(page, lbl.id);
    if (was.mode === 'share' && (wasShares as any[]).length) {
      await page.selectOption('#dist-mode', 'share');
      const all = page.locator('#distovl [data-shs]');
      const allIds = await all.evaluateAll((els) => els.map((e) => e.getAttribute('data-shs')));
      for (const sid of allIds) {
        const prior = (wasShares as any[]).find((r: any) => String(r.seller_id) === String(sid));
        const box = page.locator('[data-shs="' + sid + '"]');
        if (prior && Number(prior.share_pct) > 0) {
          await box.check();
          await page.fill('[data-shp="' + sid + '"]', String(Number(prior.share_pct)));
        } else if (await box.isChecked()) {
          await box.uncheck();
        }
      }
      await page.click('#dist-save');
      await page.waitForTimeout(1500);
    } else {
      await page.selectOption('#dist-mode', was.mode);
      if (was.mode === 'seller' && was.seller) await page.selectOption('#dist-seller', String(was.seller));
      await page.click('#dist-save');
      await page.waitForTimeout(1500);
      const back = await labelRow(page, lbl.id);
      expect(back.dist_mode || 'none', 'الليبل رجع لطريقة توزيعه').toBe(was.mode);
    }
  });

  test('S-LABEL-03.R7-a · a split that adds up to ninety percent is refused and nothing is saved', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const labels = await rows(page, 'labels', {} as any);
    test.skip(!(labels || []).length, 'مفيش ليبلز في القاعدة');
    const lbl = (labels as any[])[0];
    const before = await labelRow(page, lbl.id);
    const beforeShares = await rows(page, 'routing', { label_id: lbl.id } as any);
    await openDist(page, lbl.id);
    await page.selectOption('#dist-mode', 'share');
    const boxes = page.locator('#distovl [data-shs]');
    const ids = await boxes.evaluateAll((els) => els.map((e) => e.getAttribute('data-shs')));
    test.skip(!ids.length, 'مفيش سيلز في القايمة');
    await boxes.nth(0).check();
    await page.fill('[data-shp="' + ids[0] + '"]', '90');
    await expect(page.locator('#share-total'), 'الشاشة بتقول الناقص').toContainText('90');
    await page.click('#dist-save');
    await expect(page.locator('#toast'), 'الرفض بيقول المجموع غلط').toContainText('100');
    await expect(page.locator('#distovl'), 'البوب أب بيفضل مفتوح').toBeVisible();
    const after = await labelRow(page, lbl.id);
    expect(after.dist_mode || 'none', 'الوضع ما اتغيرش').toBe(before.dist_mode || 'none');
    const afterShares = await rows(page, 'routing', { label_id: lbl.id } as any);
    expect((afterShares as any[]).length, 'مفيش صف نسب اتكتب').toBe((beforeShares as any[]).length);
    await page.click('#dist-cancel');
  });

  test('S-LABEL-03.R8-a · a seller who is switched off is not offered in the split', async ({ page }) => {
    test.skip(!hasOwner(), NO_OWNER);
    await login(page, 'owner');
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const labels = await rows(page, 'labels', {} as any);
    test.skip(!(labels || []).length, 'مفيش ليبلز في القاعدة');
    const people = await rows(page, 'profiles', {} as any);
    const off = (people || []).filter((p: any) => p.active === false && ['owner', 'head_of_sales'].indexOf(p.role_code) === -1);
    test.skip(!off.length, 'مفيش حساب متقفل في القاعدة');
    await openDist(page, (labels as any[])[0].id);
    const offered = await page.locator('#distovl [data-shs]').evaluateAll((els) => els.map((e) => e.getAttribute('data-shs')));
    for (const p of off as any[]) {
      expect(offered, 'الحساب المتقفل ' + (p.username || p.id) + ' مش في التقسيم').not.toContain(String(p.id));
    }
    await page.click('#dist-cancel');
  });
});

/* ---- written 31 December 2026: S-LABEL-03.R6, the team lead's half ----
   A team lead is the one role with no test identity, so migration 0264 adds
   test.test_create_team_lead(username, password) to make one. Whoever provisions it runs that
   function once with a password of their choosing and puts the same two values in .env as
   E2E_TL_USERNAME and E2E_TL_PASSWORD; without them this case skips and says why.
   What the dialog does for that role, read before writing: the mode picker and the seller picker
   are hidden, the share list is the team lead's own team, and a save writes routing rows with no
   priority and no cap and leaves labels.dist_mode alone. A non-100 total is refused as it is for
   everyone. Written against the build; not run. */

const TL = { user: process.env.E2E_TL_USERNAME || '', pass: process.env.E2E_TL_PASSWORD || '' };
const NO_TL = 'E2E_TL_USERNAME and E2E_TL_PASSWORD are not set (run test.test_create_team_lead once and put the pair in .env)';

test.describe('H5 · label distribution for a team lead', () => {
  test('S-LABEL-03.R6-a · a team lead gets the shares and not the label\'s mode', async ({ page }) => {
    test.skip(!(TL.user && TL.pass), NO_TL);
    await gotoLogin(page);
    await page.fill('#username', TL.user);
    await page.fill('#password', TL.pass);
    await page.click('#login-form button[type=submit]');
    await expect(page.locator('#login-form'), 'التيم ليدر دخل').toBeHidden({ timeout: 30_000 });
    await openRail(page, 'labels');
    await expect(page.locator('#screen-labels')).toBeVisible({ timeout: 20_000 });
    const labels = await rows(page, 'labels', {} as any);
    test.skip(!(labels || []).length, 'مفيش ليبلز في القاعدة');
    const lbl = (labels as any[])[0];
    const wasMode = lbl.dist_mode || 'none';
    await page.locator('[data-ldist="' + lbl.id + '"]').first().click();
    await expect(page.locator('#distovl')).toBeVisible({ timeout: 20_000 });
    /* the label's own mode is the head of sales' and the owner's, so this role never sees it */
    await expect(page.locator('#dist-mode'), 'التيم ليدر مش بيشوف اختيار الوضع').toBeHidden();
    await expect(page.locator('#dist-seller'), 'ولا اختيار سيلز معين').toBeHidden();
    const boxes = page.locator('#distovl [data-shs]');
    test.skip(!(await boxes.count()), 'التيم ليدر ملوش سيلز في القايمة');
    const ids = await boxes.evaluateAll((els) => els.map((e) => e.getAttribute('data-shs')));
    const beforeShares = await rows(page, 'routing', { label_id: lbl.id } as any);
    /* a total that is not 100 is refused for this role too, which is the one save this case can
       make without leaving a share behind: a team lead cannot uncheck a seller afterwards, and
       the suite has no way to delete a routing row */
    await boxes.first().check();
    await page.fill('[data-shp="' + ids[0] + '"]', '90');
    await page.click('#dist-save');
    await expect(page.locator('#toast'), 'المجموع الناقص مرفوض').toContainText('100');
    const after = ((await rows(page, 'labels', {} as any)) || []).find((l: any) => String(l.id) === String(lbl.id)) || {};
    expect(after.dist_mode || 'none', 'وضع الليبل ما اتلمسش').toBe(wasMode);
    const afterShares = await rows(page, 'routing', { label_id: lbl.id } as any);
    expect((afterShares as any[]).length, 'مفيش صف نسب اتكتب من الرفض').toBe((beforeShares as any[]).length);
    await page.click('#dist-cancel');
  });
});
