/* ============================================================================
   crm-notifs.js  -  the notifications screen (LLD-1111, 1112, 1118, 1119)
   ----------------------------------------------------------------------------
   app.js already has three of the four things this area needs, and this file
   does not rebuild them:
     - the per-event settings screen with the per-role defaults (drawNotifSettings,
       reading settings.notif_defaults)  -> crm-hooks.js only names its rows
     - the reminder popup with its queue and its once-per-event key
       (showReminderPopup, REMIND_KEY)   -> named by crm-hooks.js, not rebuilt
     - the bell, the rail badge and mark-all-read (refreshNotifBadge,
       markAllNotifsRead)
   What is missing is the LIST: today the notices live in the bell popup only, so
   a case that opens #screen-notifs finds nothing. This module is that screen:
   newest first, unread marked, a notice opens the screen it belongs to, a
   mark-all control, and the push state reported as a state rather than a toast.

   It registers on the shell's point like every other module and adds no tab of
   its own beyond the أدوات entry; the notifs rail tab still paints the settings
   screen, and pointing it here is one line in the shell.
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

  var S = { me: null, role: null, ready: false, items: null, err: null, host: null };

  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  var EN = {
    'الإشعارات': 'Notifications',
    'مفيش إشعارات لسه': 'No notifications yet',
    'علّم الكل مقروء': 'Mark all read',
    'بيجيب الإشعارات': 'Loading notifications',
    'إشعارات الموبايل': 'Phone notifications',
    'مفعّل': 'On',
    'مش مفعّل': 'Off',
    'مرفوض من المتصفح': 'Blocked in the browser',
    'المتصفح مش بيدعم': 'Not supported here',
    'محتاج تسجيل دخول': 'Sign in first',
    'اتعلم الكل مقروء': 'All marked read',
    'مش عارف أعلّم الكل': 'Could not mark them read',
    'من إعدادات الإشعارات': 'Open the notification settings'
  };
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  /* S-PIPE-01.R2: a refusal carries its code on the toast, so a case reads
     data-code instead of the sentence. The code is the one the server sent as
     refused:<code>; a message that carries none sets no data-code. */
  function codeOf(msg) {
    var m = String(msg || '').match(/refused:([a-z_]+)/i);
    return m ? 'err.' + m[1].toLowerCase() : '';
  }
  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    var code = bad ? codeOf(msg) : '';
    if (code) el.setAttribute('data-code', code); else el.removeAttribute('data-code');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }
  function when(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', timeZone: 'Africa/Cairo' }) +
      ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  }

  async function loadMe() {
    if (S.ready) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.ready = true; return null; }
      var r = await sb.from('profiles').select('id, full_name, username, role_code').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; }
    S.ready = true;
    return S.me;
  }

  /* ---------- the push state, reported not toasted ------------------------- */
  function pushState() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') {
      return Promise.resolve({ state: 'unsupported', text: T('المتصفح مش بيدعم') });
    }
    if (Notification.permission === 'denied') {
      return Promise.resolve({ state: 'denied', text: T('مرفوض من المتصفح') });
    }
    return navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg || !reg.pushManager) return { state: 'off', text: T('مش مفعّل') };
      return reg.pushManager.getSubscription().then(function (sub) {
        return sub ? { state: 'subscribed', text: T('مفعّل') } : { state: 'off', text: T('مش مفعّل') };
      });
    }).catch(function () { return { state: 'off', text: T('مش مفعّل') }; });
  }

  /* ---------- opening the screen a notice belongs to ----------------------- */
  function openTarget(n) {
    var t = (n && n.target_type) || '';
    var rail = function (k) {
      var b = document.querySelector('.rail button[data-stab="' + k + '"]');
      if (b) b.click();
    };
    if (t === 'request') return rail('requests');
    if (t === 'broadcast' || t === 'bcast') return rail('bcast');
    if (t === 'meeting' || t === 'calendar') return rail('cal');
    if (t === 'lead' && n.target_id) {
      rail('leads');
      setTimeout(function () {
        var el = document.querySelector('[data-lead="' + n.target_id + '"]');
        if (el) { el.click(); el.scrollIntoView({ block: 'center' }); }
      }, 400);
      return;
    }
    rail('notifs');
  }

  /* ---------- the screen --------------------------------------------------- */
  async function paint() {
    var host = S.host;
    if (!host) return;
    var box = document.getElementById('screen-notifs');
    if (!box) return;
    await loadMe();
    if (!S.me) {
      box.innerHTML = '<div class="card"><p class="muted">' + esc(T('محتاج تسجيل دخول')) + '</p></div>';
      return;
    }
    var res = await sb.from('notifications')
      .select('id, event, title, body, target_type, target_id, read_at, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    S.items = res.data || [];
    S.err = res.error || null;
    if (!document.getElementById('screen-notifs')) return;

    var unread = S.items.filter(function (n) { return !n.read_at; }).length;
    var rows = S.items.map(function (n) {
      return '<li class="nitem' + (n.read_at ? ' read' : '') + '" data-nid="' + esc(n.id) + '"' +
        (n.target_type ? ' data-target="' + esc(n.target_type) + '"' : '') + '>' +
        '<div class="nb"><b>' + esc(n.title || n.event || '') + '</b>' +
        (n.body ? '<span>' + esc(n.body) + '</span>' : '') + '</div>' +
        '<span class="tm">' + esc(when(n.created_at)) + '</span>' +
      '</li>';
    }).join('');

    box.innerHTML =
      '<div class="card">' +
        '<div class="dbar"><h2>' + esc(T('الإشعارات')) + '</h2>' +
          (unread ? '<span class="tag ok" data-t="notif-unread">' + unread + '</span>' : '') +
          '<button class="ghost small" type="button" data-act="mark-all-read">' + esc(T('علّم الكل مقروء')) + '</button>' +
        '</div>' +
        '<p class="muted" data-t="push-state" data-state="…">' + esc(T('إشعارات الموبايل')) + ': …</p>' +
        (S.err ? '<p class="msg err" data-t="err">' + esc(S.err.message || '') + '</p>' : '') +
        (S.items.length
          ? '<ul class="plain nlist">' + rows + '</ul>'
          : '<p class="muted" data-t="empty">' + esc(T('مفيش إشعارات لسه')) + '</p>') +
      '</div>';

    pushState().then(function (p) {
      var el = box.querySelector('[data-t="push-state"]');
      if (!el) return;
      el.setAttribute('data-state', p.state);
      el.textContent = T('إشعارات الموبايل') + ': ' + p.text;
    });

    box.querySelectorAll('.nitem').forEach(function (el) {
      el.addEventListener('click', function () {
        var n = S.items.filter(function (x) { return String(x.id) === el.dataset.nid; })[0];
        if (n) openTarget(n);
      });
    });
    var mark = box.querySelector('[data-act="mark-all-read"]');
    if (mark) mark.addEventListener('click', async function () {
      mark.disabled = true;
      var r = await sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null);
      mark.disabled = false;
      if (r.error) return toast(T('مش عارف أعلّم الكل'), true);
      toast(T('اتعلم الكل مقروء'));
      await paint();
      /* the shell owns the bell badge; ask it to recount if it exposes that */
      try { if (typeof window.refreshNotifBadge === 'function') window.refreshNotifBadge(); } catch (_) {}
    });
  }

  function render(host) {
    if (!host) return Promise.resolve();
    S.host = host;
    host.innerHTML = '<div id="screen-notifs"><div class="card"><p class="muted">' + esc(T('بيجيب الإشعارات')) + '…</p></div></div>';
    return paint();
  }

  window.CRM_NOTIFS = { version: '20261230-01', render: render, refresh: function () { return paint(); } };

  /* 2026-12-30: no CRM_REGISTER_MODULE entry. app.js already paints this module
     into the notifications rail tab (window.CRM_NOTIFS.render at app.js:1244 and
     7570), so registering it again put the same screen in أدوات as a second
     entry. One screen, one place: the rail tab. window.CRM_NOTIFS stays the
     contract the shell reads. */
  /* nothing runs at boot: render() is the entry point, and the shell calls it
     from the notifications rail tab. */
  window.__crmNotifsErr = null;
})();
