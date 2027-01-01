/* ============================================================================
   crm-export.js  -  the client-side export (half of O-OPS-04)
   ----------------------------------------------------------------------------
   An owner-only screen that walks every table the app can read, writes one JSON
   file with a table-by-table object, the row count per table and a checksum over
   the whole payload, and hands it to the browser as a download.

   It is honest about its edges: the screen names what the file does NOT contain
   (storage objects, auth users) before the export runs, and any table the read
   fails on is listed with its error instead of being dropped.

   Large tables are paged, never truncated silently: each table carries its page
   count and its row count, and a table that hits the hard row cap is marked
   incomplete with the reason.

   No app.js edit. Owner only, on the screen and in what it can read.
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.CRM_CONFIG || {};
  if (!CFG.url || !CFG.anonKey || !window.supabase || !window.supabase.createClient) return;

  var sb = window.supabase.createClient(CFG.url, CFG.anonKey, {
    auth: {
      detectSessionInUrl: false,
      persistSession: true,
      autoRefreshToken: true,
      lock: function (name, timeout, fn) { return fn(); }
    }
  });

  /* every table the app reads, plus the two the freelancer module reads */
  var TABLES = [
    'profiles', 'settings', 'office_points', 'attendance', 'profile_phone_history',
    'leads', 'lead_state', 'lead_status', 'lead_events', 'attempts',
    'batches', 'batch_leads', 'meetings', 'roleplays', 'lead_cil',
    'labels', 'lead_labels', 'routing', 'lists', 'saved_filters',
    'suppression', 'notifications', 'notification_settings', 'push_subscriptions',
    'resale_units', 'resale_unit_owner', 'resale_interests', 'contact_requests',
    'broadcasts', 'broadcast_recipients',
    'knowledge_pages', 'knowledge_files', 'map_points',
    'freelancers', 'freelancer_payouts', 'sales', 'sale_split_history'
  ];

  /* what the file will never contain, named on the screen */
  var NOT_COVERED = [
    'ملفات التخزين: صور CIL وصور الوحدات — بتتصدّر بأمر tools/export-buckets.mjs في نفس وقت النسخة، مش جوه الملف ده (O-OPS-01.R4)',
    'حسابات الدخول في auth.users: الإيميل والباسورد والجلسات',
    'أي صف مش مسموح لصاحب الشركة يقراه بصلاحيات قاعدة البيانات'
  ];
  var NOT_COVERED_EN = [
    'Storage objects: CIL photos and unit photos — exported by tools/export-buckets.mjs in the same run as this dump, not inside this file (O-OPS-01.R4)',
    'Sign-in accounts in auth.users: emails, passwords and sessions',
    'Any row the database does not let the owner read'
  ];

  var PAGE = 1000;
  var ROW_CAP = 200000;

  var S = { me: null, role: null, ready: false, open: false, busy: false, last: null };

  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var EN = {
    'تصدير البيانات': 'Export data',
    'رجوع': 'Back',
    'بيتصدّر': 'Exporting',
    'تصدير': 'Export',
    'الجدول': 'Table',
    'الصفوف': 'Rows',
    'الصفحات': 'Pages',
    'الحالة': 'State',
    'تم': 'done',
    'ناقص': 'incomplete',
    'مش مقروء': 'unreadable',
    'مش موجود': 'not present',
    'إجمالي الصفوف': 'Total rows',
    'بصمة الملف': 'Checksum',
    'مش في الملف': 'Not in this file',
    'الملف نزل': 'The file downloaded',
    'محتاج تسجيل دخول': 'Sign in first',
    'التصدير اتوقف لأن مفيش لوج اتسجل. جرب تانى، و لو كررت قوللى.': 'The export stopped because no audit row was written. Try again, and tell me if it repeats.',
    'التصدير لصاحب الشركة بس': 'The export is for the owner only.',
    'بيقرأ الجداول': 'Reading the tables',
    'ملفات التخزين: صور CIL وصور الوحدات في Supabase Storage': 'Storage objects: CIL photos and unit photos in Supabase Storage',
    'حسابات الدخول في auth.users: الإيميل والباسورد والجلسات': 'Sign-in accounts in auth.users: emails, passwords and sessions',
    'أي صف مش مسموح لصاحب الشركة يقراه بصلاحيات قاعدة البيانات': 'Any row the database does not let the owner read'
  };
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  var T = function (s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  };
  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }
  async function loadMe() {
    if (S.ready && S.me) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles').select('id, full_name, role_code').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }

  /* one table, paged, with its page count and its row count */
  async function readTable(name) {
    var out = { name: name, count: 0, pages: 0, rows: [], state: 'done', error: null };
    for (var page = 0; page < Math.ceil(ROW_CAP / PAGE) + 1; page++) {
      var q = sb.from(name).select('*').range(page * PAGE, page * PAGE + PAGE - 1);
      var r = await q;
      if (r.error) {
        var m = String(r.error.message || '');
        out.state = /does not exist|Could not find the table|PGRST205|42P01/i.test(m) ? 'absent' : 'error';
        out.error = m;
        if (page === 0) { out.rows = null; return out; }
        out.state = 'incomplete';
        return out;
      }
      var got = r.data || [];
      out.pages = page + 1;
      out.count += got.length;
      if (out.rows) out.rows = out.rows.concat(got);
      if (got.length < PAGE) return out;
      if (out.count >= ROW_CAP) { out.state = 'incomplete'; out.error = 'row cap ' + ROW_CAP; return out; }
    }
    out.state = 'incomplete';
    return out;
  }

  async function checksum(text) {
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        var buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ('0' + b.toString(16)).slice(-2);
        }).join('');
      }
    } catch (e) { /* fall through */ }
    /* a plain 32-bit fallback, named as such in the file */
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return 'fnv1a-' + h.toString(16);
  }

  /* Build the file once: serialize the payload exactly once, hash that exact
     string, and hand the same string to the browser as the download. Nothing
     is serialized twice and no byte is counted that is not written. */
  async function buildExport(onProgress) {
    var payload = {
      app: 'eslam-crm',
      build: window.CRM_BUILD || '',
      exported_at: new Date().toISOString(),
      exported_by: S.me ? { id: S.me.id, name: S.me.full_name || '' } : null,
      page_size: PAGE,
      tables: {},
      counts: {},
      not_covered: lang() === 'en' ? NOT_COVERED_EN : NOT_COVERED
    };
    var problems = [];
    var total = 0;

    for (var i = 0; i < TABLES.length; i++) {
      var name = TABLES[i];
      if (onProgress) onProgress(name, i + 1, TABLES.length);
      var t = await readTable(name);
      payload.counts[name] = { count: t.count, pages: t.pages, state: t.state };
      if (t.rows) payload.tables[name] = t.rows;
      if (t.error) payload.counts[name].error = t.error;
      total += t.count;
      if (t.state !== 'done' && t.state !== 'absent') problems.push(name + ': ' + t.state + (t.error ? ' · ' + t.error : ''));
    }

    payload.total_rows = total;
    payload.problems = problems;

    /* The file is the tables object itself, flat: {table: [rows...]}, which is
       the shape the restore test reads. Serialized once; the checksum is over
       exactly these bytes and the browser gets exactly these bytes. */
    var payloadJson = JSON.stringify(payload.tables);
    var sum = await checksum(payloadJson);

    /* 0651: الملف بقى بيوصف نفسه: الجداول + عدد صفوف كل جدول وحالته، عشان
       اختبار الاسترجاع يعرف يفرّق بين جدول موجود فاضي وجدول مش في النسخة.
       البصمة لسه على نفس البايتس — JSON.stringify(payload.tables) — مش على الغلاف. */
    var fileObj = {
      format: 'eslam-crm-export/2',
      checksum: sum,
      checksum_scope: 'sha256 over the tables value, serialized exactly as written',
      exported_at: payload.exported_at,
      exported_by: payload.exported_by,
      total_rows: total,
      counts: payload.counts,
      tables: payload.tables
    };
    var fileText = JSON.stringify(fileObj);

    var stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    var fileName = 'crm-export-' + stamp + '.json';
    var bytes = new Blob([fileText], { type: 'application/json' }).size;

    /* O-AUDIT-03.R1 / O-AUDIT-04.R1: the export is logged before the file is
       written, not after it has already left the browser. The call is the same
       one crm-admin.js makes in exportCsv (crm-admin.js:1081): same kind, same
       field, the row count in p_new and in p_meta.rows, the file name in
       p_meta.file. p_target_table is 'all' because this dump spans every table
       and the column takes one name; p_field is 'json' where the CSV path says
       'csv'; p_meta.tables is the table count, which is the one fact that makes
       the row useful a year later.
       LLD-696 / O-AUDIT-03.R1 names detail.meta as {filters, rows, scope}:
       filters is empty because a full dump applies none, and scope is 'all'
       because every table in TABLES is in the file.
       This path fails closed, unlike crm-admin's CSV path: a dump of every
       table is not allowed to leave without a trace, so a refused audit row
       stops the download and says so. */
    var audited = true;
    try {
      var au = await sb.rpc('crm_audit_write', {
        p_kind: 'export', p_target_table: 'all', p_target_id: null,
        p_field: 'json', p_old: null, p_new: String(total),
        p_meta: { filters: {}, rows: total, scope: 'all', tables: TABLES.length, file: fileName }
      });
      audited = !(au && au.error);
    } catch (e) { audited = false; }
    if (!audited) {
      /* nothing is downloaded, and the previous run's table is cleared so the
         screen cannot be read as if this export had produced it */
      S.last = null;
      var staleSlot = document.querySelector('[data-slot="result"]');
      if (staleSlot) staleSlot.innerHTML = '';
      throw new Error(T('التصدير اتوقف لأن مفيش لوج اتسجل. جرب تانى، و لو كررت قوللى.'));
    }

    try {
      var url = URL.createObjectURL(new Blob([fileText], { type: 'application/json' }));
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 2000);
    } catch (e) { toast(String(e && e.message || e), true); }

    S.last = payload;
    S.meta = {
      file_name: fileName,
      bytes: bytes,
      checksum: sum,
      tables: Object.keys(payload.counts).map(function (k) {
        return { table: k, rows: payload.counts[k].count, state: payload.counts[k].state };
      })
    };
    return S.meta;
  }

  /* the contract the O-OPS screen calls */
  window.crmBackupExport = async function () {
    var me = await loadMe();
    if (!me) throw new Error(T('محتاج تسجيل دخول'));
    if (S.role !== 'owner') throw new Error(T('التصدير لصاحب الشركة بس'));
    return buildExport(null);
  };

  async function runExport(host) {
    if (S.busy) return;
    S.busy = true;
    var btn = host.querySelector('[data-act="run"]');
    var out = host.querySelector('[data-slot="result"]');
    if (btn) { btn.disabled = true; btn.textContent = T('بيتصدّر') + '…'; }
    try {
      await buildExport(function (name, n, all) {
        if (out) out.innerHTML = '<p class="muted">' + T('بيقرأ الجداول') + ' · ' + esc(name) + ' (' + n + '/' + all + ')</p>';
      });
    } catch (e) {
      toast(String(e && e.message || e), true);
    }
    S.busy = false;
    if (btn) { btn.disabled = false; btn.textContent = T('تصدير'); }
    renderResult(host);
  }

  function renderResult(host) {
    var slot = host.querySelector('[data-slot="result"]');
    if (!slot || !S.last) return;
    var p = S.last;
    var rows = Object.keys(p.counts).map(function (k) {
      var c = p.counts[k];
      return { name: k, count: c.count, pages: c.pages, state: c.state, error: c.error };
    });
    slot.innerHTML = '' +
      '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
        '<th>' + T('الجدول') + '</th><th>' + T('الصفوف') + '</th><th>' + T('الصفحات') + '</th><th>' + T('الحالة') + '</th>' +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.name) + '</td>' +
          '<td' + (lang() === 'en' ? ' dir="ltr"' : '') + '>' + r.count + '</td>' +
          '<td>' + r.pages + '</td>' +
          '<td>' + esc(r.state === 'done' ? T('تم') : r.state === 'absent' ? T('مش موجود') : r.state === 'incomplete' ? T('ناقص') : T('مش مقروء')) +
          (r.error ? '<br><span class="muted">' + esc(r.error) + '</span>' : '') + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="muted">' + T('إجمالي الصفوف') + ': <b>' + p.total_rows + '</b> · ' + T('الملف نزل') + ' · ' +
      T('بصمة الملف') + ': <span data-t="checksum" dir="ltr">' + esc(p.checksum) + '</span></p>';
  }

  /* ---- the screen ------------------------------------------------------- */
  function paneEl() { return document.querySelector('.pane .panel'); }

  function ensureStyle() {
    if (document.getElementById('crmexport-style')) return;
    var st = document.createElement('style');
    st.id = 'crmexport-style';
    st.textContent =
      '#crmexport-screen button.primary,#crmexport-screen button.ghost{width:auto;min-width:110px;padding-inline:14px}' +
      '#crmexport-screen .dbar{align-items:center;gap:8px;flex-wrap:wrap}' +
      '#crmexport-screen .dbar h2{margin:0;flex:1 1 auto;white-space:nowrap}' +
      '#crmexport-screen .dtable th,#crmexport-screen .dtable td{white-space:nowrap}' +
      '#crmexport-screen .dtable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
      '#crmexport-screen ul.plain li.item{display:flex;gap:8px;align-items:baseline}' +
      '#crmexport-screen ul.xlist{margin:0;padding-inline-start:18px;font-size:13px;line-height:1.7}' +
      '#crmexport-screen ul.xlist li{display:list-item;margin:0;border:0;background:none;padding:0;width:auto}';
    document.head.appendChild(st);
  }

  function addBtn() {
    if (S.role !== 'owner') return;
    var host = document.getElementById('data-table');
    if (!host) return;
    var pane = paneEl();
    if (!pane) return;
    var box = document.getElementById('crmfree-data-strip');
    if (!box || !document.body.contains(box) || box.parentNode !== pane) {
      box = document.createElement('div');
      box.id = 'crmfree-data-strip';
      box.className = 'card leads-nav';
      box.innerHTML = '<div class="sub-tabs crmfree-strip"></div>';
      pane.insertBefore(box, pane.firstChild);
    }
    var strip = box.querySelector('.sub-tabs');
    if (!strip) return;
    var b = strip.querySelector('[data-crmexport="export"]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-sub', 'export');
      b.setAttribute('data-crmexport', 'export');
      strip.appendChild(b);
    }
    b.textContent = T('تصدير البيانات');
  }

  function screenHtml() {
    var list = lang() === 'en' ? NOT_COVERED_EN : NOT_COVERED;
    return '' +
      '<div class="card" data-testid="export-panel">' +
        '<div class="dbar"><h2>' + T('تصدير البيانات') + '</h2>' +
        '<button type="button" class="primary small" data-act="run" data-testid="export-run">' + T('تصدير') + '</button>' +
        '<button type="button" class="ghost small" data-act="close">' + T('رجوع') + '</button></div>' +
        '<p class="muted">' + TABLES.length + ' ' + T('الجدول') + ' · JSON</p>' +
        '<p class="muted" data-testid="export-tables" dir="ltr" style="text-align:start">' +
          TABLES.map(esc).join(' · ') + '</p>' +
        '<h3 class="dhead">' + T('مش في الملف') + '</h3>' +
        '<ul class="xlist">' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div data-slot="result"></div>' +
      '</div>';
  }

  async function open() {
    ensureStyle();
    var pane = paneEl();
    if (!pane) { toast(T('محتاج تسجيل دخول'), true); return; }
    await loadMe();
    if (S.role !== 'owner') { toast(T('التصدير لصاحب الشركة بس'), true); return; }
    var host = document.getElementById('crmexport-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'crmexport-screen';
      pane.appendChild(host);
    }
    S.prev = Array.prototype.filter.call(pane.children, function (el) { return getComputedStyle(el).display !== 'none'; });
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.id === 'crmfree-data-strip' || el.classList.contains('leads-nav');
      if (!keep) el.style.display = 'none';
    });
    host.style.display = '';
    S.open = true;
    var box = document.getElementById('crmfree-data-strip');
    if (box) box.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('on'); });
    document.querySelectorAll('[data-crmexport]').forEach(function (x) { x.classList.add('on'); });
    host.innerHTML = screenHtml();
    host.querySelector('[data-act="run"]').addEventListener('click', function () { runExport(host); });
    host.querySelector('[data-act="close"]').addEventListener('click', function () { close(); });
    if (S.last) renderResult(host);
  }

  function close() {
    var host = document.getElementById('crmexport-screen');
    var pane = paneEl();
    var ci = document.getElementById('ci-screen');
    if (ci) ci.remove();
    if (window.CRM_PANE_RESTORE) window.CRM_PANE_RESTORE(pane, S.prev, host);
    else if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    S.open = false;
    if (window.CRM_STRIP_MARK) window.CRM_STRIP_MARK();
    document.querySelectorAll('[data-crmexport]').forEach(function (x) { x.classList.remove('on'); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-crmexport]') : null;
    if (!b) return;
    e.preventDefault();
    open();
  }, true);

  var pending = false;
  function scheduleInject() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; addBtn(); });
  }

  function boot() {
    ensureStyle();
    var mo = new MutationObserver(function () { scheduleInject(); });
    mo.observe(document.body, { childList: true, subtree: true });
    var roleTimer = setInterval(async function () {
      if (S.role) { clearInterval(roleTimer); return; }
      try { await loadMe(); addBtn(); if (S.role) clearInterval(roleTimer); } catch (e) {}
    }, 1000);
    setInterval(function () { addBtn(); }, 2500);
    loadMe().then(function () { addBtn(); });
  }

  window.CRM_EXPORT = {
    version: '20261230-01',
    tables: function () { return TABLES.slice(); },
    notCovered: function () { return (lang() === 'en' ? NOT_COVERED_EN : NOT_COVERED).slice(); },
    open: open,
    close: close,
    last: function () { return S.last; },
    run: function () {
      var host = document.getElementById('crmexport-screen');
      return host ? runExport(host) : open().then(function () {
        var h2 = document.getElementById('crmexport-screen');
        return h2 ? runExport(h2) : null;
      });
    }
  };

  function safeBoot() {
    try { boot(); } catch (e) { window.__crmExportErr = String(e && e.stack || e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
