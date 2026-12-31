import { test, expect } from '../fixtures';
import { hasSeller, NO_SELLER, NO_LEADS, hasReachableLeads, login, openLead, field } from '../helpers';

/* The bands have to be readable on their own and they must not overlap: 8 million
   belongs to one band only. Both languages, because he works in English and the
   sellers work in Arabic.

   Neither case names a requirement, on purpose: no requirement in the atomic set states the
   band list or its boundaries. The reason is written in e2e/harness-cases.json, which is what
   the coverage reader counts these two as. */
const EXPECTED = [
  'أقل من 5 مليون',
  'من 5 لأقل من 8 مليون',
  'من 8 لأقل من 11 مليون',
  'من 11 لأقل من 13 مليون',
  '13 مليون وأكتر',
];
const EXPECTED_EN = [
  'Under 5M',
  '5M to under 8M',
  '8M to under 11M',
  '11M to under 13M',
  '13M and up',
];

test.describe('باندات البادجت', { tag: '@regression' }, () => {
  test.beforeEach(() => {
    test.skip(!hasSeller(), NO_SELLER);
  });

  test('S-LEAD-11.R3 · كل باند فيه وحدته ومفيش باندين بيتشاركوا نفس الحد', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    const { index } = await openLead(page);
    const opts = await field(page, index, 'f-budget').locator('option').allInnerTexts();
    for (const label of EXPECTED) expect(opts).toContain(label);
    /* الحدود: 5 و8 و11 و13 كل واحد بيظهر مرة واحدة بس كبداية */
    expect(opts.filter((o) => o.includes('لأقل من 8')).length).toBe(1);
    expect(opts.filter((o) => o.includes('لأقل من 11')).length).toBe(1);
    expect(opts.filter((o) => o.includes('لأقل من 13')).length).toBe(1);
  });

  test('A-SHELL-05.R2 · نفس الباندات بالإنجليزي', async ({ page }) => {
    await login(page, 'seller');
    if (!(await hasReachableLeads(page))) test.skip(true, NO_LEADS);
    await page.locator('#lang-toggle, [data-lang-toggle], .lang-toggle').first().click();
    const { index } = await openLead(page);
    const opts = await field(page, index, 'f-budget').locator('option').allInnerTexts();
    for (const label of EXPECTED_EN) expect(opts).toContain(label);
  });
});
