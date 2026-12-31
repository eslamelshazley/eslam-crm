import type { Page } from '@playwright/test';

/* The reads the hand-written cases do against the product's own tables.

   They go through the page's session, not the test hooks: the hooks answer only to the qa
   account, and the owner screens these cases drive are read by the owner's row-level
   security. A read here is the same read the screen makes, which is the point: a case that
   compares a figure on the screen to a number from a different door proves the two agree,
   not that the screen is right. */

export type RestInit = { method?: string; body?: string; prefer?: string };

export async function rest(page: Page, path: string, init?: RestInit): Promise<{ status: number; body: any }> {
  return page.evaluate(async ({ path, init }) => {
    const cfg = (window as any).CRM_CONFIG || {};
    const rawTok = localStorage.getItem('sb-bhwslmccrrywpxkggnlf-auth-token');
    let tok: string | null = null;
    if (rawTok) {
      try {
        const j = JSON.parse(rawTok);
        tok = j.access_token || (j.currentSession && j.currentSession.access_token) || null;
      } catch { tok = null; }
    }
    const r = await fetch(cfg.url + '/rest/v1/' + path, {
      method: (init && init.method) || 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + (tok || cfg.anonKey),
        'Content-Type': 'application/json',
        ...(init && init.prefer ? { Prefer: init.prefer } : {}),
      },
      body: init && init.body ? init.body : undefined,
    });
    const text = await r.text();
    let body: any = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    return { status: r.status, body };
  }, { path, init });
}

/** The rows a path returns, or a thrown error naming the path: an empty read is an answer,
    a refused read is not. */
export async function restRows(page: Page, path: string, init?: RestInit): Promise<any[]> {
  const r = await rest(page, path, init);
  if (r.status >= 300) throw new Error('read failed: ' + path + ' -> HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 200));
  return Array.isArray(r.body) ? r.body : [];
}

export async function restCount(page: Page, path: string): Promise<number> {
  return (await restRows(page, path)).length;
}

/** A figure as the screen prints it: Arabic-Indic digits and thousands separators become a
    number, and text that is not a number comes back NaN so an assertion can say so. */
export function figureOf(text: string | null | undefined): number {
  const t = String(text == null ? '' : text)
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[,٬\s]/g, '');
  const m = /-?\d+(\.\d+)?/.exec(t);
  return m ? Number(m[0]) : NaN;
}

/** Every number printed in a piece of text, in order. */
export function numbersIn(text: string | null | undefined): number[] {
  const t = String(text == null ? '' : text).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return Array.from(t.matchAll(/-?\d+(?:\.\d+)?/g)).map((m) => Number(m[0]));
}

/** A stamp the case can put in a name it makes, so two runs never collide. */
export function stamp(): string {
  return Date.now().toString(36).slice(-6);
}
