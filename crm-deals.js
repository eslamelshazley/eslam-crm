/* ============================================================================
   crm-deals.js  -  التواصل: the request and broadcast screens
   ----------------------------------------------------------------------------
   One module, two surfaces, registered with the shell through
   CRM_REGISTER_MODULE (build 20261230-0660 and later). Everything it shows is
   designed in docs/LLD.md and read from the live database; where the two
   disagree the live database wins and the disagreement is written down here.

   1. الريكوستات (requests)   LLD 5.5 (screen row #screen-requests), 6.6 steps
                              4 and 5, 3.2.3 (RLS), 4.22 (crm_decide_request).
                              S-REQ-01.R1, S-REQ-02.R1, S-REQ-02.R2.
                              Three lists with their own counts and empty
                              states; a decision records its author, its time
                              and its reason; a second decision is refused.
                              LLD 4.22's crm_decide_request is not on the live
                              database, so the write is the direct row update
                              the live app already uses, and the RPC is tried
                              only if that update is refused. The reason lives
                              in contact_requests.decision_note (migration 0118),
                              never in the requester's own note.

   2. برودكاست (broadcasts)   LLD 5.5 (screen row #screen-bcast), 4.23
                              (crm_send_broadcast), 3.2.3 (RLS).
                              S-BCAST-01.R1, S-BCAST-01.R2, S-BCAST-02.R1,
                              S-BCAST-03.R1.
                              Composer, recipient preview, sent list with read
                              marks. crm_send_broadcast is not live either, so
                              the send is the two inserts the live app already
                              makes, in the same order; a send whose recipient
                              rows fail is taken back out, so it never looks
                              sent while reaching nobody.

   Not here, on purpose (2026-12-30, Eslam's rule): a hand-entered deal screen
   and a flat knowledge pages list. Neither has a requirement and neither has an
   LLD section, so neither ships. S-DEAL-01 and S-DEAL-02 are the sale
   recording requirements, not a client-deals screen, and 5.6 designs the map
   plus a page under each node, which app.js already edits.

   The module never edits app.js and never assumes its helpers exist: it brings
   its own supabase client, its own escaping, dates and styles. It is scoped to
   every role; each surface decides for itself who may write, from the same role
   rules the rest of the app uses.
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

  var VERSION = '20261230-01';
  var KEY = 'deals';
  /* the label names what the tab actually shows; the two gap surfaces below are
     off, so the label does not promise them. When they land, this goes back to
     «البيعات والتواصل». */
  var LABEL = 'التواصل';

  var S = {
    me: null, role: null, ready: false, tab: 'req',
    people: {},
    req: { loaded: false, rows: [], units: {}, busy: '' },
    bc: { loaded: false, rows: [], recipients: [], picked: {}, mode: 'all', draft: '', readers: {}, busy: false, mine: {} }
  };

  /* ---- text, numbers, dates ------------------------------------------------ */
  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var EN = {
    'البيعات والتواصل': 'Deals and communication',
    'التواصل': 'Communication',
    'بيعة بنص حر': 'Free-text deal',
    'الريكوستات': 'Requests',
    'برودكاست': 'Broadcasts',
    'صفحات المعرفة': 'Knowledge pages',
    'رقم العميل': 'Client phone',
    'رقم الوحدة': 'Unit no.',
    'المشروع': 'Project',
    'المطور': 'Developer',
    'السعر': 'Price',
    'تاريخ الإقفال': 'Closed on',
    'اللي قفلها': 'Closed by',
    'ملاحظة': 'Note',
    'حفظ الديل': 'Save the deal',
    'بيحفظ…': 'Saving…',
    'الديل اتسجل': 'The deal was saved',
    'آخر الديلز المسجلة': 'Recent deals',
    'مفيش ديلز مسجلة لسه.': 'No deals entered yet.',
    'حذف': 'Delete',
    'اتأكد': 'Confirm',
    'إلغاء': 'Cancel',
    'الديل اتشال': 'The deal was removed',
    'طلباتي': 'My requests',
    'مستنية ردك': 'Waiting on you',
    'اللي اترد عليها': 'Answered',
    'مفيش طلبات ليك.': 'You have no requests.',
    'مفيش طلبات مستنية ردك.': 'Nothing is waiting on you.',
    'مفيش طلبات اترد عليها.': 'No answered requests.',
    'وافق': 'Approve',
    'ارفض': 'Decline',
    'سبب الرفض': 'Reason for the decline',
    'ملاحظة (اختياري)': 'Note (optional)',
    'الطلب': 'Request',
    'الوحدة': 'Unit',
    'اللي طالب': 'Asked by',
    'التاريخ': 'Date',
    'الحالة': 'Status',
    'الرد': 'Answer',
    'مستني': 'Pending',
    'اتوافق عليه': 'Approved',
    'اترفض': 'Declined',
    'اكتب سبب الرفض الأول': 'Write the reason for the decline first',
    'الريكوست ده اترد عليه خلاص': 'This request already has an answer',
    'الرسالة': 'Message',
    'التيم كله': 'The whole team',
    'ناس معينة': 'Picked people',
    'هيوصل لـ': 'Goes to',
    'ابعت': 'Send',
    'بيبعت…': 'Sending…',
    'البرودكاست اتبعت': 'The broadcast was sent',
    'اكتب الرسالة الأول': 'Write the message first',
    'اختار حد على الأقل': 'Pick at least one person',
    'اللي اتبعت': 'Sent',
    'اللي وصلك': 'Received',
    'مفيش برودكاست لسه.': 'No broadcasts yet.',
    'فتحها': 'Read by',
    'من': 'of',
    'جديد': 'New',
    'مقروء': 'Read',
    'القراءة': 'Readers',
    'لسه مقراش': 'Has not read it',
    'العنوان': 'Title',
    'المفتاح': 'Node key',
    'آخر تعديل': 'Last edit',
    'اللي عدّل': 'Edited by',
    'ملفات': 'Files',
    'حجم النص': 'Text size',
    'تعديل': 'Edit',
    'صفحة جديدة': 'New page',
    'حفظ الصفحة': 'Save the page',
    'الصفحة اتحفظت': 'The page was saved',
    'اكتب عنوان الصفحة': 'Write the page title',
    'مفيش صفحات معرفة لسه.': 'No knowledge pages yet.',
    'بحث في الصفحات': 'Search the pages',
    'عرض': 'View',
    'رجوع': 'Back',
    'محتاج تسجيل دخول': 'Sign in first',
    'مفيش محتوى في الصفحة دي.': 'This page has no text yet.',
    'محتاج ملف': 'Needs a migration',
    'الجدول لسه مش متاح على السيرفر': 'The table is not on the server yet',
    'أنا': 'Me',
    'مفيش برودكاست وصلك.': 'Nothing was sent to you.',
    'صاحب الشركة': 'Owner',
    'هيد أوف سيلز': 'Head of sales',
    'تيم ليدر': 'Team lead',
    'بائع': 'Seller',
    'مرة': 'time',
    'كل الفريق': 'the whole team',
    'فريقك': 'your team',
    'المختارين': 'the picked people',
    'مفيش حد في الفريق': 'Nobody is in the team yet',
    'مفيش حد في النطاق بتاعك': 'Nobody is in your scope',
    'فتحوها': 'Read it',
    'مفيش برودكاست لسه.': 'No broadcasts yet.',
    'تسجيل ديل بنص حر لصاحب الشركة أو الهيد أوف سيلز أو التيم ليدر.': 'Entering a hand-made deal is for the owner, the head of sales or a team lead.',
    'ديل حصل بره الـ CRM أو على ليد مش مسجل. بيتحفظ على رقم العميل، وبيظهر على كارت الليد كتاريخ للعميل.': 'A deal that happened outside the CRM, saved against the client phone and shown on the lead card as the client history.',
    'هيتشال من التاريخ نهائي.': 'It is removed from the history for good.',
    'تسجيل الديل لسه مش متاح على السيرفر': 'Entering the deal is not on the server yet',
    'الحذف لسه مش متاح على السيرفر': 'Deleting is not on the server yet',
    'البرودكاست لسه مش متاح على السيرفر': 'Broadcasts are not on the server yet',
    'محدش وصله، والرسالة اتشالت': 'Nobody received it and the message was removed',
    'طلب رقم صاحب وحدة ريسيل. اللي حاطط الوحدة أو أي مدير يقدر يرد، والرد بيتسجل باسمه ووقته، ومينفعش يتغير بعد كده.': 'A request for a resale unit owner number. The lister or any manager answers; the answer is recorded with its author and time and cannot change.',
    'رسالة لكل الفريق أو لناس معينة، وكل واحد ليه سطر قراءة لوحده.': 'A message to the whole team or to picked people, with a read row for each of them.',
    'نفس الصفحات اللي جوه شجرة المعرفة، هنا كلها في مكان واحد. الصفحة بتتفتح على العقدة بتاعتها في الخريطة.': 'The same pages that live in the knowledge tree, in one place. Each page belongs to its node on the map.',
    'البيعات بنص حر، ريكوستات الوحدات، البرودكاست، وصفحات المعرفة — كلها في مكان واحد.': 'Hand-entered deals, unit requests, broadcasts and knowledge pages in one place.',
    'ريكوستات الوحدات والبرودكاست — في مكان واحد، بنفس قواعد الشل.': 'Unit requests and broadcasts in one place, under the shell rules.',
    'الرد على الريكوست لسه مش متاح على السيرفر': 'Answering the request is not on the server yet',
    'اكتب رقم عميل صح': 'Write a valid client phone'
  };

  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  function errText(m) {
    var x = String((m && m.message) || m || '');
    return lang() === 'en' ? (EN[x] || x) : x;
  }
  function missing(err) {
    var m = String((err && err.message) || err || '');
    return /does not exist|schema cache|PGRST202|PGRST204|PGRST205|42P01|42703|42883/i.test(m);
  }

  function dateTimeText(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' }) +
      ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  }

  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  /* ---- who is signed in --------------------------------------------------- */
  function role() { return (S.role || (S.me && S.me.role_code) || ''); }
  function isOwnerOrHos() { return role() === 'owner' || role() === 'head_of_sales'; }
  function isManager() { return isOwnerOrHos() || role() === 'team_lead'; }
  function canBroadcast() { return isManager(); }

  async function loadMe() {
    if (S.ready) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = true; return null; }
      var r = await sb.from('profiles').select('id, full_name, username, role_code, team_lead_id, active').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }

  function roleLabel(code) {
    var map = { owner: 'صاحب الشركة', head_of_sales: 'هيد أوف سيلز', team_lead: 'تيم ليدر', seller: 'بائع' };
    return map[code] ? T(map[code]) : (code || '');
  }

  function personName(id) {
    if (!id) return '—';
    var p = S.people[id];
    return (p && (p.full_name || p.username)) || '—';
  }

  async function loadPeople() {
    var r = await sb.from('profiles').select('id, full_name, username, role_code, team_lead_id, active').eq('active', true);
    var map = {};
    (r.data || []).forEach(function (p) { map[p.id] = p; });
    S.people = map; S.bc.people = map;
    return map;
  }

  /* ---- styles ------------------------------------------------------------- */
  function ensureStyle() {
    if (document.getElementById('crmdeals-style')) return;
    var st = document.createElement('style');
    st.id = 'crmdeals-style';
    st.textContent =
      '#crmdeals-host .dbar{align-items:center;gap:8px;flex-wrap:wrap}' +
      '#crmdeals-host .dbar button,#crmdeals-host .row button{width:auto;flex:0 0 auto;min-width:0}' +
      '#crmdeals-host .dbar input{width:auto;min-width:150px;max-width:230px}' +
      '#crmdeals-host .dbar h2{flex:1 1 auto}' +
      '#crmdeals-host .dbar h2{margin:0;flex:1 1 auto;white-space:nowrap}' +
      '#crmdeals-host .dtable{width:100%;border-collapse:collapse}' +
      '#crmdeals-host .dtable th,#crmdeals-host .dtable td{padding:8px 6px;text-align:start;vertical-align:top}' +
      '#crmdeals-host .dtable th{font-size:12px;opacity:.7;font-weight:600}' +
      '#crmdeals-host .dtable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
      '#crmdeals-host .deal-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}' +
      '#crmdeals-host .deal-grid label{margin:0 0 4px}' +
      '#crmdeals-host .req-item,#crmdeals-host .bc-item,#crmdeals-host .kn-item{margin:0 0 8px}' +
      '#crmdeals-host .req-item .row,#crmdeals-host .bc-item .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
      '#crmdeals-host .req-reason textarea,#crmdeals-host .kn-editor textarea{min-height:70px}' +
      '#crmdeals-host .count{font-weight:700}' +
      '#crmdeals-host .bcast-preview{border:1px dashed rgba(0,0,0,.18);border-radius:10px;padding:8px 10px;margin:8px 0}' +
      '#crmdeals-host .bcast-preview ul{margin:6px 0 0;padding-inline-start:18px}' +
      '#crmdeals-host .kn-body{white-space:pre-wrap;line-height:1.7}' +
      '#crmdeals-host .warnbox{border-inline-start:3px solid #b42318;padding:6px 10px;margin:6px 0;font-size:13px}';
    document.head.appendChild(st);
  }

  /* ==========================================================================
     2. الريكوستات — three lists, a decision with author and time (LLD 5.5,
     S-REQ-01/02/03)
     LLD is behind here in one place: it calls crm_decide_request, which is not
     on the live database (checked 2026-12-30), so the decision is the direct
     row update the live app already uses, with the RPC tried only if the direct
     update is refused.
     The reason has its own column: migration 0118 added contact_requests
     .decision_note, and the rows written before it (with the Arabic prefix in
     `note`) were carried across. The reason is written to decision_note only;
     the requester's own note is never touched. A prefix left over from the old
     rows is stripped on display.
     ========================================================================== */
  /* 0118: decision_note is the reason's home. Rows written before it carry the
     text in `note` behind one of these two prefixes, so both are read. */
  var LEGACY_DECLINE = 'سبب الرفض: ';
  var LEGACY_APPROVE = 'ملاحظة الموافقة: ';

  function cleanDecision(text) {
    var t = String(text || '').trim();
    if (t.indexOf(LEGACY_DECLINE) === 0) t = t.slice(LEGACY_DECLINE.length).trim();
    if (t.indexOf(LEGACY_APPROVE) === 0) t = t.slice(LEGACY_APPROVE.length).trim();
    return t;
  }
  function decisionText(r) {
    if (!r) return '';
    if (r.decision_note) return cleanDecision(r.decision_note);
    var lines = String(r.note || '').split('\n');
    for (var i = lines.length - 1; i >= 0; i--) {
      var l = lines[i];
      if (l.indexOf(LEGACY_DECLINE) === 0 || l.indexOf(LEGACY_APPROVE) === 0) return cleanDecision(l);
    }
    return '';
  }

  async function loadRequests(force) {
    if (S.req.loaded && !force) return S.req.rows;
    var r = await sb.from('contact_requests')
      .select('id, unit_id, requester_id, requester_name, lister_id, status, created_at, decided_by, decided_by_name, decided_at, reminded_at, remind_count, note, decision_note')
      .order('created_at', { ascending: false }).limit(300);
    S.req.error = r.error || null;
    S.req.rows = r.data || [];
    S.req.loaded = true;
    var ids = [];
    S.req.rows.forEach(function (x) { if (x.unit_id && ids.indexOf(x.unit_id) < 0) ids.push(x.unit_id); });
    if (ids.length) {
      var u = await sb.from('resale_units').select('id, title, code, project, price, created_by, created_by_name').in('id', ids);
      var map = {};
      (u.data || []).forEach(function (x) { map[x.id] = x; });
      S.req.units = map;
    }
    if (!Object.keys(S.people).length) await loadPeople();
    return S.req.rows;
  }

  function unitLabel(id) {
    var u = S.req.units[id];
    if (!u) return '—';
    var t = u.title || u.code || '';
    return u.code && u.title && u.code !== u.title ? (u.code + ' · ' + u.title) : t;
  }

  function reqGroups() {
    var me = (S.me && S.me.id) || '';
    var rows = S.req.rows || [];
    var mine = rows.filter(function (r) { return r.requester_id === me && r.status === 'pending'; });
    var waiting = rows.filter(function (r) {
      return r.status === 'pending' && r.requester_id !== me && (r.lister_id === me || isManager());
    });
    var answered = rows.filter(function (r) {
      return r.status !== 'pending' && (r.requester_id === me || r.lister_id === me || isManager());
    });
    return { mine: mine, waiting: waiting, answered: answered };
  }

  function reqItemHtml(r, opts) {
    var decider = r.decided_by_name || personName(r.decided_by);
    var reason = decisionText(r);
    var statusChip = r.status === 'pending'
      ? '<span class="tag">' + T('مستني') + '</span>'
      : '<span class="tag">' + esc(r.status === 'approved' ? T('اتوافق عليه') : T('اترفض')) + '</span>';
    return '' +
      '<li class="item req-item" data-req="' + esc(r.id) + '" data-status="' + esc(r.status) + '">' +
        '<div class="row">' +
          '<b>' + esc(unitLabel(r.unit_id)) + '</b>' +
          '<span class="tag">' + T('اللي طالب') + ': ' + esc(r.requester_name || personName(r.requester_id)) + '</span>' +
          '<span class="tag">' + esc(dateTimeText(r.created_at)) + '</span>' +
          statusChip +
        '</div>' +
        (r.remind_count ? '<div class="muted" style="font-size:12px">' + T('فكّرك') + ' ' + esc(r.remind_count) + ' ' + T('مرة') + ' · ' + esc(dateTimeText(r.reminded_at)) + '</div>' : '') +
        (r.status !== 'pending' && (decider || r.decided_at)
          ? '<div class="muted" style="font-size:12px">' + T('الرد') + ': ' + esc(decider || '—') + ' · ' + esc(dateTimeText(r.decided_at)) + '</div>' : '') +
        (reason ? '<div class="muted" style="font-size:13px">' + esc(reason) + '</div>' : '') +
        (opts && opts.decidable
          ? '<div class="req-reason" style="margin-top:6px">' +
              '<label for="rr-' + esc(r.id) + '">' + T('سبب الرفض') + ' / ' + T('ملاحظة (اختياري)') + '</label>' +
              '<textarea id="rr-' + esc(r.id) + '" rows="2" data-req-reason="' + esc(r.id) + '"></textarea>' +
              '<div class="actions">' +
                '<button class="primary small" type="button" data-act="decide" data-req-ok="' + esc(r.id) + '">' + T('وافق') + '</button>' +
                '<button class="ghost small" type="button" data-act="decide" data-req-no="' + esc(r.id) + '">' + T('ارفض') + '</button>' +
              '</div>' +
            '</div>'
          : '') +
      '</li>';
  }

  function reqListHtml(key, title, rows, emptyText, decidable) {
    return '<div class="card" data-list="' + key + '">' +
      '<div class="dbar"><h2>' + esc(title) + ' <span class="count" data-t="count">' + rows.length + '</span></h2></div>' +
      (rows.length
        ? '<ul class="plain">' + rows.map(function (r) { return reqItemHtml(r, { decidable: decidable }); }).join('') + '</ul>'
        : '<p class="muted">' + esc(emptyText) + '</p>') +
    '</div>';
  }

  function paintRequests(host) {
    var g = reqGroups();
    host.innerHTML = '' +
      '<div class="card" id="screen-requests" data-testid="requests-screen">' +
        '<p class="muted">' + T('طلب رقم صاحب وحدة ريسيل. اللي حاطط الوحدة أو أي مدير يقدر يرد، والرد بيتسجل باسمه ووقته، ومينفعش يتغير بعد كده.') + '</p>' +
      '</div>' +
      (S.req.error
        ? '<div class="card"><p class="msg err">' + esc(missing(S.req.error) ? T('الجدول لسه مش متاح على السيرفر') : errText(S.req.error)) + '</p></div>'
        : '') +
      reqListHtml('mine', T('طلباتي'), g.mine, T('مفيش طلبات ليك.'), false) +
      reqListHtml('waiting', T('مستنية ردك'), g.waiting, T('مفيش طلبات مستنية ردك.'), true) +
      reqListHtml('answered', T('اللي اترد عليها'), g.answered, T('مفيش طلبات اترد عليها.'), false);

    host.querySelectorAll('[data-act="decide"]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var id = b.dataset.reqOk || b.dataset.reqNo;
        var approve = !!b.dataset.reqOk;
        var box = host.querySelector('[data-req-reason="' + id + '"]');
        var reason = box ? String(box.value || '').trim() : '';
        if (!approve && !reason) {
          toast(T('اكتب سبب الرفض الأول'), true);
          if (box) box.focus();
          return;
        }
        var row = host.querySelector('[data-req="' + id + '"]');
        var buttons = row ? row.querySelectorAll('[data-act="decide"]') : [];
        Array.prototype.forEach.call(buttons, function (x) { x.disabled = true; });
        var patch = {
          status: approve ? 'approved' : 'declined',
          decided_by: (S.me && S.me.id) || null,
          decided_by_name: (S.me && (S.me.full_name || S.me.username)) || '',
          decided_at: new Date().toISOString(),
          decision_note: reason || null
        };
        var r = await sb.from('contact_requests').update(patch)
          .eq('id', id).eq('status', 'pending').select('id');
        var err = r.error;
        if (err && /42501|permission|policy|denied/i.test(String(err.message || '') + String(err.code || ''))) {
          var rpc = await sb.rpc('crm_decide_request', { p_request_id: id, p_approve: approve });
          err = rpc.error || null;
          if (!err) { toast(approve ? T('اتوافق على الطلب') : T('اترفض الطلب')); }
        }
        if (err) {
          Array.prototype.forEach.call(buttons, function (x) { x.disabled = false; });
          toast(missing(err) ? T('الرد على الريكوست لسه مش متاح على السيرفر') : errText(err), true);
          return;
        }
        if (!r.data || !r.data.length) {
          Array.prototype.forEach.call(buttons, function (x) { x.disabled = false; });
          toast(T('الريكوست ده اترد عليه خلاص'), true);
          S.req.loaded = false;
          await loadRequests(true);
          paintRequests(host);
          return;
        }
        toast(approve ? T('اتوافق على الطلب') : T('اترفض الطلب'));
        S.req.loaded = false;
        await loadRequests(true);
        paintRequests(host);
      });
    });
  }

  async function drawRequests(host) {
    host.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    await loadMe();
    await loadRequests();
    paintRequests(host);
  }

  /* ==========================================================================
     3. برودكاست — composer, recipient preview, sent list with read marks
     (LLD 5.5, S-BCAST-01/02/03)
     LLD is behind here too: crm_send_broadcast is not on the live database, so
     the send is the two inserts the live app already makes, in the same order,
     with the same audience values ('all' | 'team' | 'pick'). If the recipient
     rows fail the broadcast row is taken back out, so a send is never half
     recorded without saying so.
     ========================================================================== */
  function bcastScope() {
    var me = (S.me && S.me.id) || '';
    var all = Object.keys(S.bc.people || {}).map(function (k) { return S.bc.people[k]; })
      .filter(function (p) { return p.id !== me && p.active !== false; });
    if (role() === 'owner' || role() === 'head_of_sales') return all;
    if (role() === 'team_lead') return all.filter(function (p) { return p.team_lead_id === me; });
    return [];
  }

  async function loadBroadcasts(force) {
    if (S.bc.loaded && !force) return S.bc.rows;
    var me = (S.me && S.me.id) || '';
    if (!Object.keys(S.people || {}).length) await loadPeople();
    S.bc.people = S.people;
    S.bc.recipients = bcastScope();
    var recs = await sb.from('broadcast_recipients').select('broadcast_id, read_at').eq('user_id', me);
    var mine = {};
    (recs.data || []).forEach(function (x) { mine[x.broadcast_id] = x.read_at; });
    S.bc.mine = mine;
    var ids = Object.keys(mine);
    var q = sb.from('broadcasts')
      .select('id, sender_id, sender_name, body, audience, recipient_count, created_at')
      .order('created_at', { ascending: false }).limit(100);
    if (!canBroadcast()) {
      if (!ids.length) { S.bc.rows = []; S.bc.loaded = true; S.bc.error = null; return S.bc.rows; }
      q = q.in('id', ids);
    }
    var r = await q;
    S.bc.error = r.error || null;
    S.bc.rows = r.data || [];
    var rowIds = S.bc.rows.map(function (x) { return x.id; });
    S.bc.readers = {};
    if (rowIds.length) {
      var rr = await sb.from('broadcast_recipients').select('broadcast_id, user_id, read_at').in('broadcast_id', rowIds);
      (rr.data || []).forEach(function (x) {
        var list = S.bc.readers[x.broadcast_id] || (S.bc.readers[x.broadcast_id] = []);
        list.push(x);
      });
    }
    /* opening the tab counts as reading: the badge the app keeps drops with it */
    var unread = S.bc.rows.filter(function (b) { return ids.indexOf(b.id) >= 0 && !mine[b.id]; }).map(function (b) { return b.id; });
    if (unread.length) {
      var now = new Date().toISOString();
      var up = await sb.from('broadcast_recipients').update({ read_at: now }).eq('user_id', me).in('broadcast_id', unread);
      if (!up.error) unread.forEach(function (id) { mine[id] = now; });
    }
    S.bc.loaded = true;
    return S.bc.rows;
  }

  function bcastTargets() {
    if (S.bc.mode === 'pick') {
      return (S.bc.recipients || []).filter(function (p) { return !!S.bc.picked[p.id]; });
    }
    return S.bc.recipients || [];
  }

  function composerHtml() {
    if (!canBroadcast()) return '';
    var recips = S.bc.recipients || [];
    var targets = bcastTargets();
    var scopeWord = (role() === 'owner' || role() === 'head_of_sales') ? T('كل الفريق') : T('فريقك');
    return '' +
      '<div class="card bc-compose" data-testid="bcast-composer">' +
        '<h2>' + T('برودكاست جديد') + '</h2>' +
        '<label for="bc-body">' + T('الرسالة') + '</label>' +
        '<textarea id="bc-body" rows="3" placeholder="' + T('اكتب الرسالة اللي عايز تبعتها') + '">' + esc(S.bc.draft || '') + '</textarea>' +
        '<div class="sub-tabs" style="margin-top:8px">' +
          '<button type="button" class="sub-tab ' + (S.bc.mode !== 'pick' ? 'on' : '') + '" data-bcmode="all">' + T('التيم كله') + '</button>' +
          '<button type="button" class="sub-tab ' + (S.bc.mode === 'pick' ? 'on' : '') + '" data-bcmode="pick">' + T('ناس معينة') + '</button>' +
        '</div>' +
        (S.bc.mode === 'pick'
          ? '<div class="bc-people" style="margin-top:8px">' +
              (recips.length
                ? recips.map(function (p) {
                    return '<label class="chk" style="display:block;margin:4px 0"><input type="checkbox" data-bcpick="' + esc(p.id) + '"' +
                      (S.bc.picked[p.id] ? ' checked' : '') + '> ' + esc(p.full_name || p.username || '') +
                      (p.role_code ? ' <span class="tag">' + esc(roleLabel(p.role_code)) + '</span>' : '') + '</label>';
                  }).join('')
                : '<span class="muted">' + T('مفيش حد في الفريق') + '</span>') +
            '</div>'
          : '') +
        '<div class="bcast-preview" data-testid="bcast-preview">' +
          '<b data-t="bcast-count">' + T('هيوصل لـ') + ' ' + targets.length + ' · ' + (S.bc.mode === 'pick' ? T('المختارين') : scopeWord) + '</b>' +
          (targets.length
            ? '<ul>' + targets.map(function (p) {
                return '<li>' + esc(p.full_name || p.username || '') +
                  (p.role_code ? ' <span class="tag">' + esc(roleLabel(p.role_code)) + '</span>' : '') + '</li>';
              }).join('') + '</ul>'
            : '<p class="muted" style="margin:6px 0 0">' + T('مفيش حد في النطاق بتاعك') + '</p>') +
        '</div>' +
        /* the button stays enabled on purpose: S-BCAST-01.R1 wants the two
           refusals to show, and a disabled button shows nothing */
        '<div class="actions"><button class="primary small" type="button" data-act="send" data-testid="bcast-send">' + T('ابعت') + '</button></div>' +
        '<p class="msg" id="bc-out" hidden></p>' +
      '</div>';
  }

  function sentListHtml() {
    var me = (S.me && S.me.id) || '';
    var rows = (S.bc.rows || []).filter(function (b) { return b.sender_id === me; });
    if (S.bc.error) {
      return '<div class="card"><p class="msg err">' + esc(missing(S.bc.error) ? T('الجدول لسه مش متاح على السيرفر') : errText(S.bc.error)) + '</p></div>';
    }
    if (!rows.length) {
      return '<div class="card" data-list="sent"><h2>' + T('اللي اتبعت') + '</h2><p class="muted">' + T('مفيش برودكاست لسه.') + '</p></div>';
    }
    return '<div class="card" data-list="sent"><div class="dbar"><h2>' + T('اللي اتبعت') + '</h2><span class="tag">' + rows.length + '</span></div>' +
      '<ul class="plain">' + rows.map(function (b) {
        var recs = S.bc.readers[b.id] || [];
        var total = b.recipient_count || recs.length || 0;
        var seen = recs.filter(function (x) { return !!x.read_at; }).length;
        var mineRead = S.bc.mine[b.id];
        var readers = recs.filter(function (x) { return !!x.read_at; });
        var notRead = recs.filter(function (x) { return !x.read_at; });
        return '<li class="item bc-item" data-bcast="' + esc(b.id) + '">' +
          '<div class="row"><b>' + esc(b.sender_name || '') + '</b>' +
            '<span class="tag">' + esc(dateTimeText(b.created_at)) + '</span>' +
            '<span class="tag">' + esc(b.audience || '') + '</span>' +
            (mineRead !== undefined ? '<span class="tag">' + esc(mineRead ? T('مقروء') : T('جديد')) + '</span>' : '') +
          '</div>' +
          '<p class="bc-body">' + esc(b.body || '') + '</p>' +
          '<div class="row"><span class="tag">' + T('فتحها') + ' ' + seen + ' ' + T('من') + ' ' + total + '</span>' +
            '<button class="ghost small" type="button" data-bcast-readers="' + esc(b.id) + '">' + T('القراءة') + '</button></div>' +
          '<div class="muted" id="bcr-' + esc(b.id) + '" style="font-size:13px" hidden>' +
            (readers.length
              ? '<div>' + T('فتحوها') + ': ' + readers.map(function (x) { return esc(personName(x.user_id)); }).join(' · ') + '</div>'
              : '') +
            (notRead.length
              ? '<div>' + T('لسه مقراش') + ': ' + notRead.map(function (x) { return esc(personName(x.user_id)); }).join(' · ') + '</div>'
              : '') +
          '</div>' +
        '</li>';
      }).join('') + '</ul></div>';
  }

  function receivedListHtml() {
    var me = (S.me && S.me.id) || '';
    var rows = (S.bc.rows || []).filter(function (b) { return S.bc.mine[b.id] !== undefined; });
    if (!rows.length) {
      return '<div class="card" data-list="received"><h2>' + T('اللي وصلك') + '</h2><p class="muted">' + T('مفيش برودكاست وصلك.') + '</p></div>';
    }
    return '<div class="card" data-list="received"><h2>' + T('اللي وصلك') + '</h2>' +
      '<ul class="plain">' + rows.map(function (b) {
        var read = S.bc.mine[b.id];
        return '<li class="item bc-item" data-bcast="' + esc(b.id) + '">' +
          '<div class="row"><b>' + esc(b.sender_name || '') + '</b>' +
            '<span class="tag">' + esc(dateTimeText(b.created_at)) + '</span>' +
            '<span class="tag">' + esc(read ? T('مقروء') : T('جديد')) + '</span></div>' +
          '<p class="bc-body">' + esc(b.body || '') + '</p>' +
        '</li>';
      }).join('') + '</ul></div>';
  }

  function paintBroadcasts(host) {
    host.innerHTML = '<div class="card" id="screen-bcast" data-testid="bcast-screen">' +
        '<p class="muted">' + T('رسالة لكل الفريق أو لناس معينة، وكل واحد ليه سطر قراءة لوحده.') + '</p>' +
      '</div>' +
      composerHtml() +
      (canBroadcast() ? sentListHtml() : '') +
      receivedListHtml();

    var out = function (msg, bad) {
      var el = document.getElementById('bc-out');
      if (!el) return;
      el.hidden = false;
      el.className = 'msg ' + (bad ? 'err' : 'ok');
      el.textContent = msg;
    };

    var draftBox = document.getElementById('bc-body');
    if (draftBox) draftBox.addEventListener('input', function () { S.bc.draft = draftBox.value; });

    host.querySelectorAll('[data-bcmode]').forEach(function (b) {
      b.addEventListener('click', function () { S.bc.mode = b.dataset.bcmode; paintBroadcasts(host); });
    });
    host.querySelectorAll('[data-bcpick]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        if (cb.checked) S.bc.picked[cb.dataset.bcpick] = true;
        else delete S.bc.picked[cb.dataset.bcpick];
        paintBroadcasts(host);
      });
    });
    host.querySelectorAll('[data-bcast-readers]').forEach(function (b) {
      b.addEventListener('click', function () {
        var box = document.getElementById('bcr-' + b.dataset.bcastReaders);
        if (box) box.hidden = !box.hidden;
      });
    });

    var send = host.querySelector('[data-act="send"]');
    if (send) send.addEventListener('click', async function () {
      var box = document.getElementById('bc-body');
      var txt = String((box && box.value) || '').trim();
      if (!txt) return out(T('اكتب الرسالة الأول'), true);
      if (!(S.bc.recipients || []).length) return out(T('مفيش حد في الفريق'), true);
      var targets = bcastTargets();
      if (!targets.length) return out(T('اختار حد على الأقل'), true);
      if (S.bc.busy) return;
      S.bc.busy = true; send.disabled = true; send.textContent = T('بيبعت…');
      var audience = S.bc.mode === 'pick' ? 'pick' : ((role() === 'owner' || role() === 'head_of_sales') ? 'all' : 'team');
      var ins = await sb.from('broadcasts').insert({
        sender_id: S.me.id,
        sender_name: S.me.full_name || S.me.username || '',
        body: txt,
        audience: audience,
        recipient_count: targets.length
      }).select('id').single();
      if (ins.error) {
        S.bc.busy = false; send.disabled = false; send.textContent = T('ابعت');
        return out(missing(ins.error) ? T('البرودكاست لسه مش متاح على السيرفر') : errText(ins.error), true);
      }
      var rows = targets.map(function (p) { return { broadcast_id: ins.data.id, user_id: p.id }; });
      var rec = await sb.from('broadcast_recipients').insert(rows);
      if (rec.error) {
        /* a broadcast with no recipient rows would look sent and reach nobody */
        await sb.from('broadcasts').delete().eq('id', ins.data.id);
        S.bc.busy = false; send.disabled = false; send.textContent = T('ابعت');
        return out(errText(rec.error) + ' — ' + T('محدش وصله، والرسالة اتشالت'), true);
      }
      S.bc.busy = false; send.disabled = false; send.textContent = T('ابعت');
      toast(T('البرودكاست اتبعت'));
      S.bc.loaded = false;
      await loadBroadcasts(true);
      paintBroadcasts(host);
    });
  }

  async function drawBroadcasts(host) {
    host.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    await loadMe();
    await loadBroadcasts();
    paintBroadcasts(host);
  }

  /* ==========================================================================
     the module itself: one header, four sub-tabs, and the render the shell calls
     ========================================================================== */
  /* Two surfaces, both with a requirement and a design section behind them.
     2026-12-30: the hand-entered deal (client_deals) and a flat knowledge pages
     list were asked for and are deliberately not here. Neither has a
     requirement and neither has an LLD section: S-DEAL-01/02 are the sale
     recording requirements, and 5.6 designs the map plus a page under each
     node, which app.js already edits. They come back the day a requirement
     and a design section exist for them. */
  var TABS = [
    ['req', 'الريكوستات'],
    ['bc', 'برودكاست']
  ];

  var paintToken = 0;

  function paintTab(body) {
    var mine = ++paintToken;
    var run = S.tab === 'req' ? drawRequests : drawBroadcasts;
    var p = run(body);
    if (p && p.then) p.then(function () {
      if (mine !== paintToken) return;   /* a later tab already took the screen */
    }).catch(function (e) {
      if (mine !== paintToken) return;
      body.innerHTML = '<div class="card"><p class="msg err">' + esc((e && e.message) || 'الوحدة وقعت') + '</p></div>';
    });
  }

  function render(host) {
    if (!host) return;
    ensureStyle();
    S.lastHost = host;
    /* never leave the screen on a tab that is not in TABS */
    if (!TABS.some(function (t) { return t[0] === S.tab; })) S.tab = TABS[0][0];
    host.innerHTML = '<div id="crmdeals-host">' +
      '<div class="card">' +
        '<h1>' + T(LABEL) + '</h1>' +
        '<p class="muted">' + T('ريكوستات الوحدات والبرودكاست — في مكان واحد، بنفس قواعد الشل.') + '</p>' +
        '<div class="sub-tabs">' + TABS.map(function (t) {
          return '<button type="button" class="sub-tab ' + (S.tab === t[0] ? 'on' : '') + '" data-dsub="' + t[0] + '">' + T(t[1]) + '</button>';
        }).join('') + '</div>' +
      '</div>' +
      '<div id="deals-body"></div>' +
    '</div>';
    var body = host.querySelector('#deals-body');
    host.querySelectorAll('[data-dsub]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.tab = b.dataset.dsub;
        host.querySelectorAll('[data-dsub]').forEach(function (x) { x.classList.toggle('on', x === b); });
        paintTab(body);
      });
    });
    paintTab(body);
  }

  /* ---- registration ------------------------------------------------------
     app.js is a module, so it runs after a classic script: CRM_REGISTER_MODULE
     may not exist on the first tick. The script tag for this file carries
     `defer` and the loop below covers a tag without it. If the build predates
     the registry (before 20261230-0660) the fallback puts a sub-tab inside
     أدوات itself, so the screens are still reachable.
     ------------------------------------------------------------------------ */
  var tries = 0;
  function tryRegister() {
    if (typeof window.CRM_REGISTER_MODULE !== 'function') return false;
    if (S.registered) return true;
    var ok = false;
    try {
      ok = window.CRM_REGISTER_MODULE({
        key: KEY, label: LABEL, icon: 'mega', scope: 'both', rail: false, render: render
      });
    } catch (e) { ok = false; }
    if (ok || ok === false) S.registered = true;
    return true;
  }

  function fallbackStrip() {
    if (S.registered) return;
    var holder = document.getElementById('tool-holder');
    var head = document.querySelector('.tools-head .sub-tabs');
    if (!holder || !head) return;
    var b = head.querySelector('[data-tool="' + KEY + '"]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-tool', KEY);
      b.textContent = T(LABEL);
      head.appendChild(b);
    }
    if (!b.dataset.bound) {
      b.dataset.bound = '1';
      b.addEventListener('click', function () {
        var h = document.getElementById('tool-holder');
        if (!h) return;
        document.querySelectorAll('.tools-head [data-tool]').forEach(function (x) { x.classList.toggle('on', x === b); });
        render(h);
      });
    }
  }

  function boot() {
    ensureStyle();
    loadMe();
    var timer = setInterval(function () {
      tries++;
      if (tryRegister() || tries > 40) clearInterval(timer);
      if (!S.registered) fallbackStrip();
    }, 500);
    tryRegister();
    fallbackStrip();
    /* an old build without the registry: keep the entry alive across repaints */
    setInterval(function () { if (!S.registered) fallbackStrip(); }, 2500);
    /* language switch: repaint in place when the module is the visible screen */
    var lastLang = lang();
    setInterval(function () {
      if (lang() === lastLang) return;
      lastLang = lang();
      if (S.lastHost && document.body.contains(S.lastHost)) render(S.lastHost);
    }, 2000);
  }

  window.CRM_DEALS = {
    version: VERSION,
    key: KEY,
    label: LABEL,
    render: render,
    open: function (tab) { if (tab) S.tab = tab; render(S.lastHost || document.getElementById('tool-holder')); },
    state: S
  };

  function safeBoot() { try { boot(); } catch (e) { window.__crmDealsErr = String((e && e.stack) || e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
