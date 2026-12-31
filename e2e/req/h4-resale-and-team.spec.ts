import { test, expect } from '../fixtures';
import { REQUIREMENTS, resolveCode } from '../requirements';
import { hasSeller, NO_SELLER, login, openRail } from '../helpers';
import { rows } from '../hooks';

/* H4 — Resale and team coordination. Five cases per requirement, named with its code plus
   a suffix (‑a … ‑e). A case still marked fixme reads as not written, never as a pass. */
const REQS = REQUIREMENTS.filter((r) => r.module === 'H4');

test.describe('H4 · Resale and team coordination', () => {
});

/* ---- written 31 December 2026: S-REQ-01 ----
   Written against the build and wired to its code. Not run. */

test.describe('H4 · the requests screen', () => {
  test('S-REQ-01.R1-a · the three lists each carry their own count and their own rows', async ({ page }) => {
    test.skip(!hasSeller(), NO_SELLER);
    await login(page, 'seller');
    await openRail(page, 'requests');
    await expect(page.locator('#screen-requests')).toBeVisible({ timeout: 20_000 });
    const all = await rows(page, 'contact_requests', {} as any);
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
    for (const key of ['mine', 'waiting', 'answered']) {
      const card = page.locator('#screen-requests [data-list="' + key + '"]');
      await expect(card, 'الكارت ' + key + ' موجود').toBeVisible();
      const head = (await card.locator('h2').innerText()).trim();
      const shown = Number((head.match(/\((\d+)\)/) || [])[1]);
      expect(Number.isFinite(shown), 'الكارت ' + key + ' عليه عدد: ' + head).toBe(true);
      expect(shown, 'العدد في العنوان يساوي الصفوف اللي تحته — ' + key).toBe(await card.locator('li.rq-item').count());
    }
    /* the screen reads at most 300 requests, newest first, so the database is only the
       oracle for a set that fits inside that page */
    if ((all || []).length <= 300) {
      const mine = (all || []).filter((r: any) => r.requester_id === meId).length;
      const answered = (all || []).filter((r: any) => r.status !== 'pending').length;
      const mineHead = await page.locator('#screen-requests [data-list=mine] h2').innerText();
      const answeredHead = await page.locator('#screen-requests [data-list=answered] h2').innerText();
      expect(Number((mineHead.match(/\((\d+)\)/) || [])[1]), 'طلباتي زي القاعدة').toBe(mine);
      expect(Number((answeredHead.match(/\((\d+)\)/) || [])[1]), 'اللي اترد عليها زي القاعدة').toBe(answered);
    }
    await expect(page.locator('#screen-requests [data-list=waiting]'), 'اللي مستني ردك عليه أزرار قرار').toBeVisible();
  });
});
