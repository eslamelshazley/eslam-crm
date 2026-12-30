import { test, expect, type Page } from '../fixtures';
import fs from 'fs';
import path from 'path';
import { hasSeller, hasSeed, NO_SELLER, login, loginAsSeed, gotoLogin, openRail, openSubTab } from '../helpers';
import { seed, reset } from '../hooks';

/* Screen protection (A-UI-09.R1, A-UI-09.R2).

   What the app promises, and therefore what these cases assert: a white cover (#wout) is
   raised while the signed-in window is away, on PrintScreen, on Ctrl/Cmd+P and during a
   print; copy, cut, the context menu and a drag are refused inside #app and outside any
   field; the cover carries no text and announces nothing.

   What no case here asserts, and must never assert: that a screenshot is prevented. No
   browser can cancel a capture, and on a phone there is no event to intercept at all. The
   protection shortens the window in which a capture is possible; it is not a boundary. The
   last case in this file fails if any case in the suite ever claims otherwise. */

const NO_SEED = 'E2E_SEED_USERNAME and E2E_SEED_PASSWORD are not set';

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

const cover = (page: Page) => page.locator('#wout');

/** Raises the cover the way the app does when the window loses focus. */
async function loseFocus(page: Page): Promise<void> {
  await page.evaluate(() => { window.dispatchEvent(new Event('blur')); });
}

async function gainFocus(page: Page): Promise<void> {
  await page.evaluate(() => { window.dispatchEvent(new Event('focus')); });
}

test.describe('A-UI-09 · Screen protection is a cover, not a boundary', () => {
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    try { await reset(page, 'lead_private_pool'); } catch { /* not signed in, or nothing seeded */ }
  });

  test('A-UI-09.R1-a · a signed-in screen covers itself when the window is away, and clears on return', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    await expect(cover(page), 'the cover exists and is down while the window is in front').toBeHidden();

    await loseFocus(page);
    await expect(cover(page), 'the cover is up while the window is away').toBeVisible();

    await gainFocus(page);
    await expect(cover(page), 'the cover clears at once on return, with no linger').toBeHidden();
  });

  test('A-UI-09.R1-b · the cover carries no message, no spinner and announces nothing', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    await loseFocus(page);
    await expect(cover(page)).toBeVisible();

    const facts = await page.evaluate(() => {
      const el = document.getElementById('wout') as HTMLElement;
      return {
        text: (el.textContent || '').trim(),
        ariaHidden: el.getAttribute('aria-hidden'),
        role: el.getAttribute('role'),
        live: el.querySelectorAll('[aria-live], [role=alert], [role=status]').length,
        children: el.children.length,
      };
    });
    expect(facts.text, 'the cover says nothing').toBe('');
    expect(facts.ariaHidden, 'the cover is hidden from assistive technology').toBe('true');
    expect(facts.live, 'nothing inside the cover announces that the app hid itself').toBe(0);
    expect(facts.children, 'the cover is a plain white layer, not a panel').toBe(0);
  });

  test('A-UI-09.R1-c · copy inside the app and outside a field is refused and the clipboard is emptied', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);
    await openRail(page, 'leads');

    const res = await page.evaluate(() => {
      const app = document.getElementById('app') as HTMLElement;
      const target = app.querySelector('.lname, .lcell, h1, p') as HTMLElement | null;
      const node = (target && (target.firstChild || target)) as Node;
      const sel = window.getSelection();
      if (sel && node) {
        const r = document.createRange();
        r.selectNodeContents(node.nodeType === 3 ? node.parentNode as Node : node);
        sel.removeAllRanges();
        sel.addRange(r);
      }
      const dt = new DataTransfer();
      const ev = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true });
      document.dispatchEvent(ev);
      return { prevented: ev.defaultPrevented, copied: dt.getData('text/plain') };
    });

    expect(res.prevented, 'the copy is refused').toBe(true);
    expect(res.copied, 'the clipboard is written with empty text').toBe('');
    await expect(page.locator('#toast'), 'the refusal is said once, in words').toContainText('النسخ مقفول');
  });

  test('A-UI-09.R1-d · copy inside a field the seller is typing in is not refused', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'leads');
    for (const key of ['follow', 'batch', 'longterm', 'campaign', 'meet', 'done']) {
      await openSubTab(page, key);
      await page.waitForTimeout(600);
      if (await page.locator('.lrow[data-lead="' + s.lead_id + '"]').count()) break;
    }
    const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    await rowEl.locator('.lname[data-open]').first().click();
    const index = ((await rowEl.getAttribute('data-det')) || '').replace('det-', '');
    const note = page.locator('#f-note-' + index);
    await expect(note).toBeVisible();
    await note.fill('سطر بيتكتب في الخانة');

    const res = await page.evaluate((i) => {
      const el = document.getElementById('f-note-' + i) as HTMLTextAreaElement;
      el.focus();
      el.setSelectionRange(0, el.value.length);
      const dt = new DataTransfer();
      const ev = new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true });
      document.dispatchEvent(ev);
      return { prevented: ev.defaultPrevented };
    }, index);

    expect(res.prevented, 'a copy from inside a field is left to the browser').toBe(false);
  });

  test('A-UI-09.R1-e · PrintScreen raises the cover, and the keystroke itself is not prevented', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);

    const res = await page.evaluate(() => {
      const ev = new KeyboardEvent('keydown', { key: 'PrintScreen', code: 'PrintScreen', bubbles: true, cancelable: true });
      window.dispatchEvent(ev);
      return { prevented: ev.defaultPrevented };
    });
    /* this is the honest half: the cover goes up, and the key is never cancelled, because no
       browser lets a page cancel a capture */
    await expect(cover(page), 'the cover goes up on PrintScreen').toBeVisible();
    expect(res.prevented, 'the keystroke is not cancelled').toBe(false);
  });

  test('A-UI-09.R1-f · Ctrl+P is refused and covers the screen for the life of the print', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await afterBoot(page);

    const res = await page.evaluate(() => {
      const ev = new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true, cancelable: true });
      window.dispatchEvent(ev);
      return { prevented: ev.defaultPrevented };
    });
    expect(res.prevented, 'the print dialog is not allowed to render lead data').toBe(true);
    await expect(cover(page), 'the cover is up for the print').toBeVisible();
  });

  test('A-UI-09.R1-g · the context menu is refused inside the app and left alone in a field', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };
    await page.reload();
    await afterBoot(page);
    await openRail(page, 'leads');
    for (const key of ['follow', 'batch', 'longterm', 'campaign', 'meet', 'done']) {
      await openSubTab(page, key);
      await page.waitForTimeout(600);
      if (await page.locator('.lrow[data-lead="' + s.lead_id + '"]').count()) break;
    }
    const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    await rowEl.locator('.lname[data-open]').first().click();
    const index = ((await rowEl.getAttribute('data-det')) || '').replace('det-', '');

    const res = await page.evaluate((i) => {
      const onRow = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      document.querySelector('.lrow[data-lead] .lname')!.dispatchEvent(onRow);
      const inField = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
      document.getElementById('f-note-' + i)!.dispatchEvent(inField);
      return { onRow: onRow.defaultPrevented, inField: inField.defaultPrevented };
    }, index);

    expect(res.onRow, 'the context menu is refused on a lead row').toBe(true);
    expect(res.inField, 'the context menu is left alone inside a field').toBe(false);
  });

  test('A-UI-09.R1-h · a signed-out screen is never covered', async ({ page }) => {
    await gotoLogin(page);
    await page.waitForTimeout(1200);
    await loseFocus(page);
    const shown = await page.evaluate(() => {
      const el = document.getElementById('wout') as HTMLElement | null;
      return !!el && !el.hidden;
    });
    expect(shown, 'the login card is not covered: the protection runs only for a session').toBe(false);
  });

  test('A-UI-09.R2-a · the cover hides the screen, it does not remove the data', async ({ page }) => {
    test.skip(!hasSeed(), NO_SEED);
    await loginAsSeed(page);
    const s = (await seed(page, 'lead_private_pool')) as { lead_id: string };
    const lead = await (async () => {
      const { row } = await import('../hooks');
      return row(page, 'leads', s.lead_id);
    })();
    const phone = String((lead as any).phone_e164 || '');
    expect(phone, 'the seeded lead carries a phone').not.toBe('');

    await page.reload();
    await afterBoot(page);
    await openRail(page, 'leads');
    for (const key of ['follow', 'batch', 'longterm', 'campaign', 'meet', 'done']) {
      await openSubTab(page, key);
      await page.waitForTimeout(600);
      if (await page.locator('.lrow[data-lead="' + s.lead_id + '"]').count()) break;
    }
    const rowEl = page.locator('.lrow[data-lead="' + s.lead_id + '"]').first();
    await rowEl.locator('.lname[data-open]').first().click();

    await loseFocus(page);
    await expect(cover(page), 'the screen is covered').toBeVisible();
    /* the point of R2: the rows are still there, under a white layer. A capture taken by the
       operating system sees the white layer; a script reading the page still reads the phone,
       which is why the policies, not this layer, decide who may see what. */
    const stillThere = await page.evaluate((p) => (document.getElementById('app') as HTMLElement).innerText.indexOf(p) >= 0, phone);
    expect(stillThere, 'the covered screen still carries the lead data underneath').toBe(true);
  });

  test('A-UI-09.R2-b · no case in this suite claims a phone screenshot is prevented', async () => {
    const root = process.cwd();
    const files: string[] = [];
    const walk = (dir: string): void => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) {
          if (['node_modules', 'e2e-report', 'test-results', 'playwright-report', 'coverage'].indexOf(e.name) >= 0) continue;
          walk(path.join(dir, e.name));
        } else if (e.name.endsWith('.spec.ts')) files.push(path.join(dir, e.name));
      }
    };
    walk(root);

    const CAPTURE = /(screenshot|screen\s*shot|سكرين|تصوير الشاشة)/i;
    const PREVENT = /(prevent|block|cannot|never|ممنوع|منع|مقفول)/i;
    const claims: string[] = [];
    for (const f of files) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\btest(?:\.fixme|\.skip)?\(\s*'([^']*)'/g)) {
        if (CAPTURE.test(m[1]) && PREVENT.test(m[1])) claims.push(path.relative(root, f) + ': ' + m[1]);
      }
    }
    expect(claims, 'no case may claim a screenshot is prevented; the cover only shortens the window').toEqual([]);
  });
});
