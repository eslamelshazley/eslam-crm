/* ============================================================================
   crm-settings-log.js  -  the company settings log (O-AUDIT-05.R1)
   ----------------------------------------------------------------------------
   "Record every change to the company settings (the batch size, the work hours,
   the office points) with who made it, when, the old value and the new one."

   The recording is migration 100's job: a trigger on settings and office_points
   writes a row per changed field. This file is only the screen, and it reads
   nothing but crm_settings_log(). If that function is not applied yet the screen
   says so instead of showing an empty list that looks like "nothing changed".

   It mounts itself like the freelancer module: a button in the strip above
   البيانات for the owner and the head of sales, no app.js edit.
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

  var S = { me: null, role: null, ready: false, open: false, from: '', to: '' };

  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var EN = {
    'سجل الإعدادات': 'Settings log',
    'التاريخ': 'Date',
    'اللي غيّر': 'Changed by',
    'الإعداد': 'Setting',
    'الحقل': 'Field',
    'قبل': 'Before',
    'بعد': 'After',
    'من': 'From',
    'إلى': 'To',
    'تطبيق': 'Apply',
    'الكل': 'All',
    'رجوع': 'Back',
    'بيجيب السجل': 'Loading the log',
    'مفيش تغييرات في الفترة دي.': 'No changes in this range.',
    'سجل الإعدادات لصاحب الشركة أو الهيد أوف سيلز': 'The settings log is for the owner or the head of sales.',
    'سجل التغييرات لسه مش متظبط على السيرفر (ملف 110).': 'The log is not set up on the server yet (migration 100).',
    'محتاج تسجيل دخول': 'Sign in first',
    'الإعدادات': 'Settings',
    'موقع الحضور': 'Office point',
    'بداية اليوم': 'Work start',
    'نهاية اليوم': 'Work end',
    'حجم السحبة': 'Batch size',
    'اسم المكتب': 'Office name',
    'نصف القطر': 'Radius',
    'خط العرض': 'Latitude',
    'خط الطول': 'Longitude',
    'مفعّل': 'Active',
    'إنشاء': 'created',
    'حذف': 'deleted'
  };

  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  var T = function (s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  };
  var errText = function (m) {
    var x = String((m && m.message) || m || '');
    return lang() === 'en' ? (EN[x] || x) : x;
  };
  var LTR = function () { return lang() === 'en' ? ' dir="ltr"' : ''; };

  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  function isWide() { return S.role === 'owner' || S.role === 'head_of_sales'; }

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

  function entityLabel(e) {
    if (e === 'settings') return T('الإعدادات');
    if (e === 'office_points') return T('موقع الحضور');
    return e || '—';
  }
  function fieldLabel(f) {
    var map = {
      work_start: 'بداية اليوم', work_end: 'نهاية اليوم', batch_size: 'حجم السحبة',
      office_label: 'اسم المكتب', office_radius_m: 'نصف القطر', radius_m: 'نصف القطر',
      lat: 'خط العرض', lng: 'خط الطول', active: 'مفعّل', label: 'اسم المكتب',
      created: 'إنشاء', deleted: 'حذف'
    };
    return map[f] ? T(map[f]) : (f || '—');
  }
  function whenText(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' }) +
      ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  }

  async function renderLog(host) {
    host.innerHTML = '<div class="card"><p class="muted">' + T('بيجيب السجل') + '…</p></div>';
    var args = { p_limit: 300 };
    if (S.from) args.p_from = S.from;
    if (S.to) args.p_to = S.to;
    var r = await sb.rpc('crm_settings_log', args);
    if (r.error) {
      var m = String(r.error.message || '');
      var missing = /does not exist|schema cache|PGRST202|42883/i.test(m);
      host.innerHTML = '<div class="card"><h2>' + T('سجل الإعدادات') + '</h2><p class="msg err">' +
        esc(missing ? T('سجل التغييرات لسه مش متظبط على السيرفر (ملف 110).') : errText(m)) + '</p></div>';
      return;
    }
    var rows = (r.data && r.data.rows) || [];
    host.innerHTML = '' +
      '<div class="card" data-testid="settings-log">' +
        '<div class="dbar"><h2>' + T('سجل الإعدادات') + '</h2>' +
          '<label style="margin:0">' + T('من') + '</label>' +
          '<input type="date" data-f="from" value="' + esc(S.from) + '">' +
          '<label style="margin:0">' + T('إلى') + '</label>' +
          '<input type="date" data-f="to" value="' + esc(S.to) + '">' +
          '<button type="button" class="primary small" data-act="apply">' + T('تطبيق') + '</button>' +
          '<button type="button" class="ghost small" data-act="close">' + T('رجوع') + '</button>' +
        '</div>' +
        (rows.length
          ? '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
              '<th>' + T('التاريخ') + '</th><th>' + T('اللي غيّر') + '</th><th>' + T('الإعداد') + '</th>' +
              '<th>' + T('الحقل') + '</th><th>' + T('قبل') + '</th><th>' + T('بعد') + '</th>' +
            '</tr></thead><tbody>' +
            rows.map(function (x) {
              return '<tr data-testid="settings-log-row">' +
                '<td' + LTR() + '>' + esc(whenText(x.at)) + '</td>' +
                '<td>' + esc(x.actor_name || '—') + '</td>' +
                '<td>' + esc(entityLabel(x.entity)) + '</td>' +
                '<td>' + esc(fieldLabel(x.field)) + '</td>' +
                '<td' + LTR() + '>' + esc(x.old_value === null ? '—' : x.old_value) + '</td>' +
                '<td' + LTR() + '>' + esc(x.new_value === null ? '—' : x.new_value) + '</td>' +
              '</tr>';
            }).join('') +
            '</tbody></table></div>'
          : '<p class="muted">' + T('مفيش تغييرات في الفترة دي.') + '</p>') +
      '</div>';

    var fromEl = host.querySelector('[data-f="from"]');
    var toEl = host.querySelector('[data-f="to"]');
    host.querySelector('[data-act="apply"]').addEventListener('click', function () {
      S.from = fromEl.value || '';
      S.to = toEl.value || '';
      renderLog(host);
    });
    host.querySelector('[data-act="close"]').addEventListener('click', function () { close(); });
  }

  /* ---- mounting: a strip above البيانات, beside the freelancer module's ----- */
  function paneEl() { return document.querySelector('.pane .panel'); }

  function ensureStyle() {
    if (document.getElementById('crmlog-style')) return;
    var st = document.createElement('style');
    st.id = 'crmlog-style';
    st.textContent =
      '#crmlog-screen button.primary,#crmlog-screen button.ghost{width:auto;min-width:110px;padding-inline:14px}' +
      '#crmlog-screen .dbar{align-items:center;gap:8px;flex-wrap:wrap}' +
      '#crmlog-screen .dbar h2{margin:0;flex:1 1 auto;white-space:nowrap}' +
      '#crmlog-screen .dbar input{width:auto;min-width:150px;max-width:190px}' +
      '#crmlog-screen .dtable th,#crmlog-screen .dtable td{white-space:nowrap}' +
      '#crmlog-screen .dtable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}';
    document.head.appendChild(st);
  }

  function addBtn() {
    if (!isWide()) return;
    var host = document.getElementById('data-table');
    if (!host) return;
    var pane = paneEl();
    if (!pane) return;
    /* 2026-12-30: #crmfree-data-strip has one owner, crm-freelancers.js. This
       module used to recreate it when the freelancer module had not painted it
       yet, so two modules wrote one DOM id and one of them could delete the
       other's strip. It now borrows that strip when it is there and otherwise
       brings its own, under its own id. */
    var box = document.getElementById('crmfree-data-strip');
    if (box && (!document.body.contains(box) || box.parentNode !== pane)) box = null;
    if (!box) {
      box = document.getElementById('crmlog-strip');
      if (!box || !document.body.contains(box) || box.parentNode !== pane) {
        if (box) box.remove();
        box = document.createElement('div');
        box.id = 'crmlog-strip';
        box.className = 'card leads-nav';
        box.innerHTML = '<div class="sub-tabs crmfree-strip"></div>';
        pane.insertBefore(box, pane.firstChild);
      }
    }
    var strip = box.querySelector('.sub-tabs');
    if (!strip) return;
    var b = strip.querySelector('[data-crmlog="settings"]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-sub', 'settings-log');
      b.setAttribute('data-crmlog', 'settings');
      strip.appendChild(b);
    }
    b.textContent = T('سجل الإعدادات');
  }

  async function open() {
    ensureStyle();
    var pane = paneEl();
    if (!pane) { toast(T('محتاج تسجيل دخول'), true); return; }
    await loadMe();
    if (!isWide()) { toast(T('سجل الإعدادات لصاحب الشركة أو الهيد أوف سيلز'), true); return; }
    var host = document.getElementById('crmlog-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'crmlog-screen';
      pane.appendChild(host);
    }
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.id === 'crmfree-data-strip' || el.id === 'crmlog-strip' || el.classList.contains('leads-nav');
      if (!keep) el.style.display = 'none';
    });
    S.open = true;
    document.querySelectorAll('[data-crmlog]').forEach(function (x) { x.classList.add('on'); });
    document.querySelectorAll('[data-crmfree]').forEach(function (x) { x.classList.remove('on'); });
    await renderLog(host);
  }

  function close() {
    var host = document.getElementById('crmlog-screen');
    var pane = paneEl();
    if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    S.open = false;
    document.querySelectorAll('[data-crmlog]').forEach(function (x) { x.classList.remove('on'); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-crmlog]') : null;
    if (!b) return;
    e.preventDefault();
    open();
  }, true);

  var pending = false;
  function scheduleInject() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      addBtn();
      if (S.open && !document.getElementById('crmlog-screen')) S.open = false;
    });
  }

  function boot() {
    ensureStyle();
    var mo = new MutationObserver(function () { scheduleInject(); });
    mo.observe(document.body, { childList: true, subtree: true });

    var roleTimer = setInterval(async function () {
      if (S.role) { clearInterval(roleTimer); return; }
      try {
        await loadMe();
        addBtn();
        if (S.role) clearInterval(roleTimer);
      } catch (e) { /* keep trying */ }
    }, 1000);

    var lastLang = lang();
    setInterval(function () {
      addBtn();
      if (lang() !== lastLang) {
        lastLang = lang();
        if (S.open && document.getElementById('crmlog-screen')) open();
      }
    }, 2500);

    loadMe().then(function () { addBtn(); });
  }

  window.CRM_SETTINGS_LOG = {
    version: '20261230-01',
    open: open,
    close: close,
    refresh: function () { S.ready = false; return loadMe().then(function () { addBtn(); }); }
  };

  function safeBoot() {
    try { boot(); } catch (e) { window.__crmLogErr = String(e && e.stack || e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
