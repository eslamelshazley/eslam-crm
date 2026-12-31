/* Shared plumbing for the two case files writer A owns (S-PIPE and S-LEAD).
   Nothing here duplicates helpers.ts: it only adds the two things this slice needs and
   the current build makes necessary.

   1. openPanelFor() opens a lead's panel by its id and returns the index its fields
      answer to. It reads the panel from #lead-panel, not from #det-<i>: LLD-1057 moves the
      id onto the open panel and parks the det-<i> id in data-det, so #det-<i> does not
      exist while a panel is open (app.js detEl/showPanelEl). Every field inside keeps its
      own id, so #f-status-<i> and friends still answer to the index returned here.

   2. restAs() reads a table with the session that is signed in. The test hooks refuse any
      account but qa, and half of this slice has to look at settings, profiles or the pool
      as the owner, so those reads go through the same REST call the app itself makes. */

import { expect, type Page } from '../fixtures';
import type { Locator } from '@playwright/test';
import { openRail, openSubTab } from '../helpers';

/** The lead tabs, in the order a lead is most likely to be on one of them. */
export const LEAD_TABS = ['batch', 'follow', 'meet', 'longterm', 'campaign', 'done'];

export async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

export async function openTab(page: Page, key: string): Promise<void> {
  await openRail(page, 'leads');
  await openSubTab(page, key);
  await page.waitForTimeout(900);
}

/** The open panel, whatever its index is, or null when nothing is open. */
export async function openPanel(page: Page): Promise<Locator | null> {
  const panel = page.locator('#lead-panel');
  return (await panel.count()) ? panel : null;
}

/**
 * Opens the panel of one lead on whichever lead tab holds it and returns the panel and the
 * index its field ids answer to. Idempotent: a panel already open on the same lead is
 * returned instead of being clicked shut.
 */
export async function openPanelFor(page: Page, leadId: string): Promise<{ panel: Locator; index: string }> {
  const already = await openPanel(page);
  if (already && (await already.getAttribute('data-lead')) === leadId) {
    return { panel: already, index: ((await already.getAttribute('data-det')) || '').replace('det-', '') };
  }
  await openRail(page, 'leads');
  for (const key of LEAD_TABS) {
    await openSubTab(page, key);
    await page.waitForTimeout(800);
    const row = page.locator('.lrow[data-lead="' + leadId + '"]').first();
    if (!(await row.count())) continue;
    await row.locator('.lname[data-open]').first().click();
    const panel = page.locator('#lead-panel');
    await expect(panel, 'the panel of ' + leadId + ' opens on the ' + key + ' tab').toBeVisible({ timeout: 20_000 });
    const index = ((await panel.getAttribute('data-det')) || '').replace('det-', '');
    if (!index) throw new Error('the open panel carries no data-det, so its fields cannot be addressed');
    return { panel, index };
  }
  throw new Error('lead ' + leadId + ' is on no lead tab');
}

/** True when the lead's row is on the tab that is open right now. */
export async function rowIsOn(page: Page, leadId: string): Promise<boolean> {
  await page.waitForTimeout(600);
  return (await page.locator('.lrow[data-lead="' + leadId + '"]').count()) > 0;
}

/** A table read with the signed-in session (the hooks are qa-only). */
export async function restAs(page: Page, path: string): Promise<any> {
  return page.evaluate(async (p) => {
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    let tok = '';
    try { tok = rawTok ? (JSON.parse(rawTok).access_token || '') : ''; } catch { tok = ''; }
    const cfg = (window as any).CRM_CONFIG || {};
    const r = await fetch(cfg.url + '/rest/v1/' + p, {
      headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + (tok || cfg.anonKey) },
    });
    const text = await r.text();
    try { return text ? JSON.parse(text) : null; } catch { return { raw: text }; }
  }, path);
}

/** One row of a table by id, read with the signed-in session. */
export async function restRow(page: Page, table: string, id: string): Promise<any> {
  const rows = await restAs(page, table + '?select=*&id=eq.' + id);
  return Array.isArray(rows) ? rows[0] : null;
}

/** settings is one row, id = 1. */
export async function settings(page: Page): Promise<any> {
  const rows = await restAs(page, 'settings?select=*&id=eq.1');
  return Array.isArray(rows) ? rows[0] : null;
}

/** A phone number nothing else in the suite is using. */
export function freshPhone(): string {
  return '+2010' + String(Date.now()).slice(-7);
}

export function later(hours: number): Date {
  return new Date(Date.now() + hours * 3600_000);
}

/** One label from the table for the cases that need a label to exist, or null when the
    labels table holds none. The suite never creates a company label to make a case pass,
    so a case that needs one asks here and skips with the reason when it is absent. */
export async function firstLabel(page: Page): Promise<{ id: string; name: string; kind: string } | null> {
  const list = await restAs(page, 'labels?select=id,name,kind&order=name');
  if (!Array.isArray(list) || !list.length) return null;
  const plain = list.filter((x: any) => String(x.kind || '') !== 'campaign');
  const hit = plain[0] || list[0];
  return { id: String(hit.id), name: String(hit.name || ''), kind: String(hit.kind || '') };
}

/** The boss puts one label on one lead from the data table (the [data-lbladmin] control
    dataCell paints in the label column). The overlay is the same picker the panel uses. */
export async function labelLeadAsBoss(page: Page, leadId: string, labelId: string): Promise<void> {
  await openRail(page, 'data');
  const btn = page.locator('[data-lbladmin="' + leadId + '"]').first();
  await expect(btn, 'the data table carries the label control on this lead\'s row').toBeVisible({ timeout: 40_000 });
  await btn.click();
  await expect(page.locator('#lblovl'), 'the label picker opens').toBeVisible({ timeout: 20_000 });
  await page.locator('#lblovl .lbl-list input[value="' + labelId + '"]').check();
  await page.locator('#lbl-save').click();
  await expect(page.locator('#toast'), 'the labels are saved').toContainText('اتحفظت الليبلز', { timeout: 20_000 });
  await expect(page.locator('#lblovl')).toHaveCount(0);
}
