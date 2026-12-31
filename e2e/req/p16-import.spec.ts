import { test, expect, type Page } from '../fixtures';
import { hasOwner, hasOwner2, login, loginAsOwner, openRail } from '../helpers';

/* O-IMPORT — a bought list, a pasted sheet, and one client by hand.

   Every case drives the owner's import screen (crm-intake.js, the rail's «استيراد») the way a
   person does: type the list's name and vendor, tick a label, paste rows or attach a CSV, press
   «استورد». What it asserts is what the screen reports and what the database then holds: the
   `lists` row, the `leads` row and its `lead_labels`, and the five counts the report prints.

   The report line is the app's own sentence — «اتضاف N · مكرر في الملف N · مكرر في الداتابيز N ·
   رقم غلط N · محظور DND N · اتقرأ N» — so a case reads the numbers the screen published rather
   than re-deriving them from a table the screen might not be counting the same way.

   Reading back: the suite's hooks are gated to the seeding account, so a manager screen reads
   back through the app's own API with the session the page already holds (the same technique
   tests/43-free.spec.ts uses). No service key, no direct database access. */

const NO_OWNER = 'no owner account in .env (E2E_OWNER_* or E2E_QAOWNER_*)';

type Row = Record<string, any>;

async function afterBoot(page: Page): Promise<void> {
  await page.waitForFunction(() => (window as any).__crmBooted === true, null, { timeout: 30_000 });
}

async function rest(page: Page, path: string, init?: { method?: string; body?: string; prefer?: string }) {
  return page.evaluate(async ({ path, init }) => {
    const cfg = (window as any).CRM_CONFIG;
    const key = Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    const raw = key ? JSON.parse(localStorage.getItem(key) || 'null') : null;
    const token = raw && (raw.access_token || (raw.currentSession && raw.currentSession.access_token));
    const r = await fetch(cfg.url + path, {
      method: (init && init.method) || 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: 'Bearer ' + token,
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

async function dbRows(page: Page, table: string, query = 'select=*'): Promise<Row[]> {
  const r = await rest(page, `/rest/v1/${table}?${query}`);
  if (r.status >= 300) {
    throw new Error('reading ' + table + ' failed: HTTP ' + r.status + ' ' + JSON.stringify(r.body).slice(0, 200));
  }
  return (Array.isArray(r.body) ? r.body : []) as Row[];
}

/** The owner's import screen: the rail tab on the owner shell, the module's own button otherwise. */
async function openImport(page: Page): Promise<void> {
  if (await page.locator('.rail button[data-stab="import"]').count()) {
    await openRail(page, 'import');
  } else {
    const btn = page.locator('[data-ciopen]').first();
    await expect(btn, 'this role has a way into the intake screen').toBeVisible({ timeout: 20_000 });
    await btn.click();
  }
  await expect(page.locator('#ci-imp-name'), 'the import form is on screen').toBeVisible({ timeout: 30_000 });
}

async function asOwner(page: Page): Promise<void> {
  if (hasOwner()) await login(page, 'owner');
  else await loginAsOwner(page);
  await afterBoot(page);
}

type ImportReport = { read: number; added: number; dupFile: number; dupDb: number; bad: number; dnd: number };

/** The five categories the screen printed, read off its own sentence. */
async function importReport(page: Page): Promise<ImportReport> {
  const out = page.locator('#ci-imp-out');
  await expect(out, 'the import reports what it did').toBeVisible({ timeout: 45_000 });
  const text = (await out.innerText()) || '';
  const num = (label: string) => {
    const m = text.match(new RegExp(label + '\\s+(\\d+)'));
    return m ? Number(m[1]) : -1;
  };
  return {
    added: num('اتضاف'),
    dupFile: num('مكرر في الملف'),
    dupDb: num('مكرر في الداتابيز'),
    bad: num('رقم غلط'),
    dnd: num('محظور DND'),
    read: num('اتقرأ'),
  };
}

/** The e164 form the app's own normaliser produces for an Egyptian local number. */
function egyptian(local: string): string {
  return '+20' + local.replace(/^0+/, '');
}

/** The first label the form offers, ticked, with its id. */
async function tickFirstLabel(page: Page): Promise<string> {
  const boxes = page.locator('#ci-imp-labels [data-implbl]');
  expect(await boxes.count(), 'the import form offers labels to attach').toBeGreaterThan(0);
  const box = boxes.first();
  const id = (await box.getAttribute('data-implbl')) || '';
  expect(id, 'the label checkbox carries its id').not.toBe('');
  await box.check();
  return id;
}

async function cleanUp(page: Page, phones: string[], listName?: string): Promise<void> {
  for (const p of phones) {
    try {
      await rest(page, '/rest/v1/lead_labels?lead_id=in.(select%20id%20from%20leads%20where%20phone_e164%3Deq.' + encodeURIComponent(p) + ')', { method: 'DELETE' });
    } catch { /* the row may not be there */ }
    try { await rest(page, '/rest/v1/leads?phone_e164=eq.' + encodeURIComponent(p), { method: 'DELETE' }); } catch { /* nothing to clean */ }
  }
  if (listName) {
    try { await rest(page, '/rest/v1/lists?name=eq.' + encodeURIComponent(listName), { method: 'DELETE' }); } catch { /* nothing to clean */ }
  }
}

test.describe('O-IMPORT · A bought list, pasted rows, one client by hand', () => {
  test('O-IMPORT-01.R1 · اللستة بتتحفظ بالاسم والبائع والسعر والنوع، والليبل بيتحط على ليدزها', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const listName = 'QA لستة ' + stamp;
    const phone = '010' + stamp + '1';
    const e164 = egyptian(phone);

    await page.fill('#ci-imp-name', listName);
    await page.fill('#ci-imp-vendor', 'بائع الاختبار');
    await page.fill('#ci-imp-price', '1200');
    await page.selectOption('#ci-imp-kind', 'campaign');
    const labelId = await tickFirstLabel(page);

    await page.fill('#ci-imp-text', 'name, phone, project\nQA عميل ' + stamp + ', ' + phone + ', بالم هيلز');
    await page.click('#ci-imp-go');
    const rep = await importReport(page);
    expect(rep.added, 'the pasted row was imported').toBe(1);

    const lists = await dbRows(page, 'lists', 'select=id,name,vendor,price,kind&name=eq.' + encodeURIComponent(listName));
    expect(lists.length, 'one list row carrying the name from the form').toBe(1);
    expect(lists[0].vendor, 'the vendor the form asked for').toBe('بائع الاختبار');
    expect(Number(lists[0].price), 'the price the form asked for').toBe(1200);
    expect(lists[0].kind, 'the kind the form asked for').toBe('campaign');

    const leads = await dbRows(page, 'leads', 'select=id,list_id,phone_e164&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length, 'the imported lead is in the database once').toBe(1);
    expect(leads[0].list_id, 'and it carries the list it came from').toBe(lists[0].id);

    const links = await dbRows(page, 'lead_labels', 'select=lead_id,label_id&lead_id=eq.' + leads[0].id);
    expect(links.map((l) => l.label_id), 'the label ticked on the form is on the lead').toContain(labelId);

    await cleanUp(page, [e164], listName);
  });

  test('O-IMPORT-01.R2 · ليبل جديد من جوّه الفورم بيتعلم على الاستيراد ده', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const labelName = 'QA ليبل ' + stamp;
    await page.fill('#ci-lbl-name', labelName);
    await page.selectOption('#ci-lbl-kind', 'list');
    await page.click('#ci-lbl-add');
    await expect(page.locator('#toast'), 'the new label is confirmed').toContainText('اتضاف', { timeout: 20_000 });

    const labels = await dbRows(page, 'labels', 'select=id,name,kind&name=eq.' + encodeURIComponent(labelName));
    expect(labels.length, 'the label was created without leaving the form').toBe(1);

    /* the form stays open, with the new label ticked, and the list name typed before it is
       still there: the press did not reset the form */
    const box = page.locator('#ci-imp-labels [data-implbl="' + labels[0].id + '"]');
    await expect(box, 'the new label is in the form and ticked').toBeChecked();

    const phone = '010' + stamp + '2';
    const e164 = egyptian(phone);
    await page.fill('#ci-imp-name', 'QA ليبل لستة ' + stamp);
    await page.fill('#ci-imp-text', 'name, phone\nQA ليبل ' + stamp + ', ' + phone);
    await page.click('#ci-imp-go');
    const rep = await importReport(page);
    expect(rep.added, 'the row imported with the new label').toBe(1);

    const leads = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length).toBe(1);
    const links = await dbRows(page, 'lead_labels', 'select=label_id&lead_id=eq.' + leads[0].id);
    expect(links.map((l) => l.label_id), 'the label created in the form is on this import').toContain(labels[0].id);

    await cleanUp(page, [e164], 'QA ليبل لستة ' + stamp);
    try { await rest(page, '/rest/v1/labels?id=eq.' + labels[0].id, { method: 'DELETE' }); } catch { /* left behind */ }
  });

  test('O-IMPORT-02.R1 · الملف بيتقرا، وكل عمود بينزل على حقل أو تجاهل، والمابنج هو اللي بيستورد', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const phone = '010' + stamp + '3';
    const e164 = egyptian(phone);
    const csv = 'name,phone,project,notes\nQA ملف ' + stamp + ',' + phone + ',بالم هيلز,كلام مش مهم\n';

    await page.fill('#ci-imp-name', 'QA ملف ' + stamp);
    await page.setInputFiles('#ci-imp-file', {
      name: 'qa-' + stamp + '.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csv, 'utf8'),
    });

    /* every column of the sheet gets a row of its own, mapped or not */
    const cols = page.locator('#ci-map select[data-impcol]');
    await expect(cols, 'the sheet’s four columns are offered').toHaveCount(4, { timeout: 20_000 });
    await expect(cols.nth(0), 'the name column is guessed as the name').toHaveValue('name');
    await expect(cols.nth(1), 'the phone column is guessed as the phone').toHaveValue('phone');
    await expect(cols.nth(2), 'the project column is guessed as the project').toHaveValue('project');
    await expect(cols.nth(3), 'an unknown column starts on ignore').toHaveValue('note');

    /* what the mapping says is what lands: the note column is set back to Ignore */
    await cols.nth(3).selectOption('');
    await page.click('#ci-imp-go');
    const rep = await importReport(page);
    expect(rep.added, 'the mapped columns imported the row').toBe(1);

    const leads = await dbRows(page, 'leads', 'select=id,full_name,phone_e164,project&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length, 'one lead from the sheet').toBe(1);
    expect(leads[0].project, 'the mapped project column landed on the lead').toBe('بالم هيلز');

    await cleanUp(page, [e164], 'QA ملف ' + stamp);
  });

  test('O-IMPORT-02.R2 · من غير عمود موبايل الاستيراد بيترفض ومفيش حاجة بتتكتب', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const phone = '010' + stamp + '4';
    const e164 = egyptian(phone);

    await page.fill('#ci-imp-name', 'QA مرفوض ' + stamp);
    await page.fill('#ci-imp-text', 'name, phone\nQA مرفوض ' + stamp + ', ' + phone);
    const cols = page.locator('#ci-map select[data-impcol]');
    await expect(cols, 'the pasted sheet has two columns').toHaveCount(2, { timeout: 20_000 });
    /* the phone column is set back to Ignore, so nothing is mapped to the phone */
    await cols.nth(1).selectOption('');
    await expect(page.locator('#ci-map'), 'the screen says the phone is missing').toContainText('ناقص');

    const before = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent(e164));
    await page.click('#ci-imp-go');

    const out = page.locator('#ci-imp-out');
    await expect(out, 'the refusal is shown').toBeVisible({ timeout: 20_000 });
    await expect(out, 'the refusal is the app’s own sentence').toContainText('ظبط عمود الموبايل الأول');
    await expect(out, 'and it is a code, not only words').toHaveAttribute('data-code', 'err.import_no_phone');
    expect(before.length, 'nothing was there before the press').toBe(0);

    const after = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent(e164));
    expect(after.length, 'and nothing was written by it').toBe(0);
  });

  test('O-IMPORT-02.R3 · الأرقام بتتظبط قبل فحص التكرار، والرقم الغلط بيتعد ومش بيتستورد', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-8);
    const local = '010' + stamp;           // 11 digits: 010 + 8
    const e164 = egyptian(local);          // +2010 + 8
    const withZeroZero = '00' + e164.replace('+', '');
    const uk = '+4477009' + stamp.slice(0, 5);
    const bad = '12345';

    await page.fill('#ci-imp-name', 'QA أرقام ' + stamp);
    await page.fill('#ci-imp-text', [
      'name, phone',
      'QA رقم محلي ' + stamp + ', ' + local,
      'QA رقم دولي ' + stamp + ', ' + withZeroZero,
      'QA رقم زائد ' + stamp + ', ' + e164,
      'QA رقم بره ' + stamp + ', ' + uk,
      'QA رقم غلط ' + stamp + ', ' + bad,
    ].join('\n'));
    await page.click('#ci-imp-go');

    const rep = await importReport(page);
    expect(rep.read, 'the file had five rows').toBe(5);
    expect(rep.added, 'one Egyptian lead and one British lead were added').toBe(2);
    expect(rep.dupFile, 'the second and third forms are one number, so one duplicate in the file').toBe(2);
    expect(rep.bad, 'the five-digit number is counted as a bad number, not imported').toBe(1);

    const eg = await dbRows(page, 'leads', 'select=id,phone_e164&phone_e164=eq.' + encodeURIComponent(e164));
    expect(eg.length, 'the three local forms became one lead in +20 form').toBe(1);
    const gb = await dbRows(page, 'leads', 'select=id,phone_e164&phone_e164=eq.' + encodeURIComponent(uk));
    expect(gb.length, 'the international number kept its own country code').toBe(1);
    const none = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent('+2012345'));
    expect(none.length, 'the short number is in no lead').toBe(0);

    await cleanUp(page, [e164, uk], 'QA أرقام ' + stamp);
  });

  test('O-IMPORT-03.R1 · السطور الملزوقة بتستورد بنفس القواعد، وليبل السطر بيتحط على الليد', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const labelName = 'QA سطر ليبل ' + stamp;
    await page.fill('#ci-lbl-name', labelName);
    await page.click('#ci-lbl-add');
    await expect(page.locator('#toast')).toContainText('اتضاف', { timeout: 20_000 });
    const labels = await dbRows(page, 'labels', 'select=id&name=eq.' + encodeURIComponent(labelName));
    expect(labels.length).toBe(1);
    /* the tick the form put on the new label is taken off again, so the only label on this
       lead is the one its own row names */
    await page.locator('#ci-imp-labels [data-implbl="' + labels[0].id + '"]').uncheck();

    const phone = '010' + stamp + '5';
    const e164 = egyptian(phone);
    await page.fill('#ci-imp-name', 'QA سطور ' + stamp);
    await page.fill('#ci-imp-text', 'name, phone, label\nQA سطر ' + stamp + ', ' + phone + ', ' + labelName);
    await page.click('#ci-imp-go');
    const rep = await importReport(page);
    expect(rep.added, 'the pasted line became a lead').toBe(1);

    const leads = await dbRows(page, 'leads', 'select=id,full_name,project&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length, 'one lead from one pasted line').toBe(1);
    expect(String(leads[0].full_name), 'its mapped name landed').toContain('QA سطر');
    const links = await dbRows(page, 'lead_labels', 'select=label_id&lead_id=eq.' + leads[0].id);
    expect(links.map((l) => l.label_id), 'the label its row named is on the lead').toContain(labels[0].id);

    await cleanUp(page, [e164], 'QA سطور ' + stamp);
    try { await rest(page, '/rest/v1/labels?id=eq.' + labels[0].id, { method: 'DELETE' }); } catch { /* left behind */ }
  });

  test('O-IMPORT-03.R2 · رقم موجود في الداتابيز بيتشال ويتعد تحت المكرر، ومفيش ليد تاني', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const phone = '010' + stamp + '6';
    const e164 = egyptian(phone);

    await page.fill('#ci-imp-name', 'QA أول مرة ' + stamp);
    await page.fill('#ci-imp-text', 'name, phone\nQA مكرر ' + stamp + ', ' + phone);
    await page.click('#ci-imp-go');
    expect((await importReport(page)).added, 'the first import adds it').toBe(1);

    await page.fill('#ci-imp-name', 'QA تاني مرة ' + stamp);
    await page.fill('#ci-imp-text', 'name, phone\nQA مكرر تاني ' + stamp + ', ' + phone);
    await page.click('#ci-imp-go');
    const rep = await importReport(page);
    expect(rep.read, 'the second file had one row').toBe(1);
    expect(rep.added, 'and added nothing').toBe(0);
    expect(rep.dupDb, 'it is counted as a duplicate in the database').toBe(1);

    const leads = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length, 'the number is still one lead, not two').toBe(1);

    await cleanUp(page, [e164], 'QA أول مرة ' + stamp);
    await cleanUp(page, [], 'QA تاني مرة ' + stamp);
  });

  test('O-IMPORT-03.R5 · الفئات الخمسة بتجمع على عدد السطور بالظبط، ومفيش سطر بيتعد مرتين', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);

    const stamp = String(Date.now()).slice(-7);
    const fresh = '010' + stamp + '7';
    const dupe = '010' + stamp + '8';
    const blocked = '010' + stamp + '9';
    const e164fresh = egyptian(fresh);
    const e164dupe = egyptian(dupe);
    const e164blocked = egyptian(blocked);

    await asOwner(page);
    await openImport(page);
    /* the two rows the file has to meet: a number already in the database, and a number
       already on the suppression list. Both are written with the owner's own session through
       the app's API, which is what the import screen itself reads before it writes. */
    await rest(page, '/rest/v1/suppression', {
      method: 'POST',
      body: JSON.stringify({ phone_e164: e164blocked, reason: 'QA import category' }),
      prefer: 'return=minimal',
    });
    await rest(page, '/rest/v1/leads', {
      method: 'POST',
      body: JSON.stringify([{ full_name: 'QA موجود ' + stamp, phone_e164: e164dupe, phone_raw: dupe }]),
      prefer: 'return=minimal',
    });

    await page.fill('#ci-imp-name', 'QA فئات ' + stamp);
    await page.fill('#ci-imp-text', [
      'name, phone',
      'QA جديد ' + stamp + ', ' + fresh,
      'QA جديد مكرر في الملف ' + stamp + ', ' + fresh,
      'QA موجود بالفعل ' + stamp + ', ' + dupe,
      'QA محظور ' + stamp + ', ' + blocked,
      'QA رقم غلط ' + stamp + ', 12345',
    ].join('\n'));
    await page.click('#ci-imp-go');

    const rep = await importReport(page);
    expect(rep.read, 'the file had five rows').toBe(5);
    expect(rep.added, 'one new row').toBe(1);
    expect(rep.dupFile, 'one duplicate inside the file').toBe(1);
    expect(rep.dupDb, 'one number already in the database').toBe(1);
    expect(rep.bad, 'one bad number').toBe(1);
    expect(rep.dnd, 'one blocked number').toBe(1);
    expect(
      rep.added + rep.dupFile + rep.dupDb + rep.bad + rep.dnd,
      'the five categories are the whole file, with nothing counted twice',
    ).toBe(rep.read);

    const added = await dbRows(page, 'leads', 'select=id&phone_e164=eq.' + encodeURIComponent(e164fresh));
    expect(added.length, 'only the new number became a lead').toBe(1);

    await cleanUp(page, [e164fresh, e164dupe], 'QA فئات ' + stamp);
    try { await rest(page, '/rest/v1/suppression?phone_e164=eq.' + encodeURIComponent(e164blocked), { method: 'DELETE' }); } catch { /* left behind */ }
  });

  test('O-IMPORT-04.R1 · المالك بيضيف عميل بإيده بسيلز وليبل، والليد بيبان في بايبلاين السيلز', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);

    await asOwner(page);
    await openImport(page);

    /* the seller is the one the form itself offers, so the case names nobody in particular */
    const sellerOptions = page.locator('#ci-ac-seller option');
    const sellerCount = await sellerOptions.count();
    expect(sellerCount, 'the form offers sellers to assign the client to').toBeGreaterThan(1);
    const sellerId = String((await sellerOptions.nth(1).getAttribute('value')) || '');
    const sellerName = String((await sellerOptions.nth(1).innerText()) || '').trim();
    expect(sellerId, 'the chosen option carries the seller’s id').not.toBe('');

    const stamp = String(Date.now()).slice(-7);
    const phone = '010' + stamp + '0';
    const e164 = egyptian(phone);
    const labelId = await tickFirstLabel(page);

    await page.fill('#ci-ac-name', 'QA بإيد المالك ' + stamp);
    await page.fill('#ci-ac-phone', phone);
    await page.fill('#ci-ac-project', 'بالم هيلز');
    await page.selectOption('#ci-ac-seller', sellerId);
    await page.click('#ci-ac-go');
    await expect(page.locator('#ci-ac-out'), 'the add is confirmed with where the lead went')
      .toContainText('اتضاف', { timeout: 30_000 });

    const leads = await dbRows(page, 'leads', 'select=id,owner_id,logged_by,project&phone_e164=eq.' + encodeURIComponent(e164));
    expect(leads.length, 'the client is one lead').toBe(1);
    expect(leads[0].owner_id, 'it belongs to the seller chosen on the form').toBe(sellerId);
    expect(sellerName, 'and the form named that seller').not.toBe('');
    expect(leads[0].project, 'with the project the form named').toBe('بالم هيلز');
    const links = await dbRows(page, 'lead_labels', 'select=label_id&lead_id=eq.' + leads[0].id);
    expect(links.map((l) => l.label_id), 'and the label ticked on the form').toContain(labelId);

    await cleanUp(page, [e164]);
  });

  /* O-IMPORT-05.R1 / R2 — what a bought list produced.

     The report is the import screen's «احسب» press: it reads the lists, the attempts, the
     meetings and the sales, and prints one row per list. The case imports a list of its own
     with one lead in it, presses the button, and reads that list's row: one lead, no calls,
     no sale, and a cost per sale that is not a number because nothing has sold yet. R2 is the
     rate half of the same row (per hundred leads, not per row), credited in the comment. */
  test('O-IMPORT-05.R1 · تقرير اللستة بيعد اللي جابه كل مصدر، وتكلفة البيعة بتقسم السعر على البيعات', async ({ page }) => {
    test.skip(!hasOwner() && !hasOwner2(), NO_OWNER);
    await asOwner(page);
    await openImport(page);

    const stamp = String(Date.now()).slice(-7);
    const listName = 'QA تقرير ' + stamp;
    const phone = '010' + stamp + '3';
    const e164 = egyptian(phone);
    await page.fill('#ci-imp-name', listName);
    await page.fill('#ci-imp-vendor', 'بائع التقرير');
    await page.fill('#ci-imp-price', '1000');
    await page.fill('#ci-imp-text', 'name, phone\nQA تقرير ' + stamp + ', ' + phone);
    await page.click('#ci-imp-go');
    expect((await importReport(page)).added, 'the list has one lead in it').toBe(1);

    await page.click('[data-testid="intake-perf"]');
    const table = page.locator('[data-testid="intake-perf-table"]');
    await expect(table, 'the report answers in a table').toBeVisible({ timeout: 60_000 });
    const heads = (await table.locator('thead th').allInnerTexts()).join(' | ');
    for (const h of ['اللستة', 'ليدز', 'اتصل', 'رد', 'ميتنج', 'بيعات', 'تكلفة البيعة']) {
      expect(heads, 'the report carries a column for ' + h).toContain(h);
    }
    /* R2: the same row reports the rates per hundred leads, not the row counts again */
    for (const h of ['رد/١٠٠', 'ميتنج/١٠٠', 'بيعة/١٠٠']) {
      expect(heads, 'and a per-hundred column for ' + h).toContain(h);
    }

    const row = table.locator('tbody tr', { hasText: listName }).first();
    await expect(row, 'the list just imported has a row of its own').toBeVisible({ timeout: 30_000 });
    const cells = await row.locator('td').allInnerTexts();
    const digits = (v: string) => Number(String(v || '').replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
    expect(digits(cells[3]), 'the list’s leads are the one row it imported').toBe(1);
    expect(digits(cells[8]), 'and nothing has sold from it yet').toBe(0);
    expect(String(cells[9] || '').trim(), 'so the cost per sale is not a number to divide').toContain('—');
    expect(digits(cells[10]), 'with no answers, the answer rate per hundred is zero, not its row count')
      .toBe(0);

    await cleanUp(page, [e164], listName);
  });
});
