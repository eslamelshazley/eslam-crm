/* ============================================================================
   crm-people.js  -  people, attendance and the audit logs (H8 + the logs of H6)
   ----------------------------------------------------------------------------
   Requirements this file serves, and what each one needs:
     O-USERS-01.R1  list every account; create one with a unique username, a
                    password of 6+ and a role            -> [data-act="new"]
     O-USERS-01.R2  refuse a username that exists, and name it -> [data-t="err"]
     O-USERS-02.R1  save name, role and N+1; a phone change keeps the old number
                    with who replaced it and when        -> [data-f="phone"]
     O-USERS-02.R2  new password and new phone, a taken phone refused by name
                                                         -> [data-act="reset"]
     O-USERS-03.R1  delete a non-owner, not yourself, soft -> [data-act="delete"]
     O-USERS-04.R1  draw the org chart and save a dragged manager
                                                         -> [data-t="org-chart"]
     O-ATT-01.R1    the attendance log per user per range/day in Cairo time with
                    lateness and early leave             -> [data-t="late"]
     O-ATT-01.R2    the last movement per seller          -> [data-t="last-movement"]
     O-ATT-02.R1    office points: create, edit, pause, delete
                                                         -> [data-act="point-pause"]
     O-ATT-03.R1    work start and end, used for lateness -> [data-f="work_start"]
     O-AUDIT-02.R1  the account change log                -> [data-kind="account"]
     O-AUDIT-03.R1  the export log                        -> [data-kind="export"]
     O-AUDIT-04.R1  the distribution log                  -> [data-kind="distribution"]
     O-AUDIT-05.R1  the settings log                      -> [data-kind="settings"]

   It is one module on the shell's registration point (0660): CRM_REGISTER_MODULE
   with the key 'people'. It touches no other file. Reads are direct table reads
   where the table is live (profiles, profile_phone_history, attendance,
   office_points, settings, audit_log) and the two functions the database already
   has (crm_settings_log, and the admin-users edge function for create, delete,
   disable, enable and password). Every number and name on the screen is read
   back; nothing is invented and no row is written except on an explicit click.

   Where the live database is behind the design, this file says so instead of
   pretending:
     - attendance.late_minutes / early_minutes are stamped at punch time by
       migration 0116 and are read first; the work-hours subtraction below is
       only the fallback for a row written before that migration.
     - nothing writes audit_log rows of kind 'distribution' or 'export' yet, so
       those two logs are empty until the handover and export paths write their
       own rows. The empty state says exactly that.
     - there is no trigger on profiles, so this screen writes its own audit row
       (through crm_audit_write) for every account change it makes. A change
       made elsewhere leaves none until that trigger exists.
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

  var S = {
    me: null, role: null, ready: false, host: null, tab: 'users',
    users: null, usersErr: null, hist: null, histErr: null,
    att: { range: '7', day: '', seller: 'all', rows: null, err: null, points: null, perr: null, hours: null, herr: null, edit: '' },
    log: { kind: 'account', actor: '', from: '', to: '', rows: null, err: null, loading: false },
    slog: { from: '', to: '', rows: null, err: null, loading: false },
    open: {}
  };

  /* ---------- small helpers ------------------------------------------------ */
  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  var EN = {
    'الناس والحضور': 'People and attendance',
    'المستخدمين': 'Users',
    'الحضور': 'Attendance',
    'السجلات': 'The logs',
    'سجل الإعدادات': 'Settings log',
    'مستخدم جديد': 'New user',
    'الاسم': 'Name',
    'اسم المستخدم': 'Username',
    'الباسورد': 'Password',
    'الإيميل': 'Email',
    'الموبايل': 'Phone',
    'الدور': 'Role',
    'المدير المباشر (N+1)': 'Manager (N+1)',
    'اعمل الحساب': 'Create the account',
    'مالك': 'Owner',
    'إعدادات الشركة': 'Company settings',
    'عدد الليدز في السحبة': 'Leads per batch',
    'عدد الليدز في السحبة الواحدة. نفس الإعداد اللي في تاب الأدوات، والقيمة واحدة.': 'How many leads one batch holds. The same setting as the tools tab; there is one value.',
    'اكتب عدد صحيح من 1 لـ 100': 'Type a whole number from 1 to 100',
    'تغيير العدد للهيد أوف سيلز أو المالك بس': 'Only the head of sales or the owner may change it',
    'عدد الليدز في السحبة بقى': 'Leads per batch is now',
    'هيد أوف سيلز': 'Head of sales',
    'تيم ليدر': 'Team lead',
    'سيلز': 'Seller',
    'مفعّل': 'Active',
    'موقوف': 'Paused',
    'متحذف': 'Deleted',
    'مفيش مستخدمين': 'No users',
    'تعديل': 'Edit',
    'حفظ': 'Save',
    'إلغاء': 'Cancel',
    'باسورد جديد': 'New password',
    'غيّر الموبايل': 'Change the phone',
    'وقفه': 'Disable',
    'رجّعه': 'Enable',
    'حذف الحساب': 'Delete the account',
    'الهيكل التنظيمي': 'The org chart',
    'بدون مدير': 'No manager',
    'أرقام قديمة': 'Old numbers',
    'المدير': 'Manager',
    'الهيكل اتعدل': 'The chart is saved',
    'الحضور والانصراف': 'Attendance',
    'اليوم': 'Day',
    'حضور': 'In',
    'انصراف': 'Out',
    'متأخر': 'Late',
    'بدري': 'Early leave',
    'المسافة': 'Distance',
    'المكان': 'Place',
    'المدة': 'Range',
    'النهارده': 'Today',
    'آخر 7 أيام': 'Last 7 days',
    'آخر 30 يوم': 'Last 30 days',
    'أو يوم معين': 'Or one day',
    'كل السيلز': 'All sellers',
    'مفيش حضور': 'No attendance',
    'آخر حركة لكل سيلز': 'The last movement per seller',
    'مواقع الحضور': 'Office points',
    'اسم المكان': 'Place name',
    'نصف القطر (متر)': 'Radius (m)',
    'خط العرض': 'Latitude',
    'خط الطول': 'Longitude',
    'شغال': 'On',
    'إضافة نقطة': 'Add a point',
    'تعديل نقطة': 'Edit the point',
    'إضافة النقطة': 'Add the point',
    'حفظ التعديل': 'Save the change',
    'حذف': 'Delete',
    'حدد من موقعي': 'Use my location',
    'مواعيد العمل': 'Work hours',
    'بداية اليوم': 'Work start',
    'نهاية اليوم': 'Work end',
    'حفظ المواعيد': 'Save the hours',
    'سجل الحسابات': 'Account log',
    'سجل التصدير': 'Export log',
    'سجل التوزيع': 'Distribution log',
    'التاريخ': 'Date',
    'اللي عملها': 'Who',
    'الجدول': 'Table',
    'الحقل': 'Field',
    'قبل': 'Before',
    'بعد': 'After',
    'التفاصيل': 'Details',
    'من': 'From',
    'إلى': 'To',
    'الكل': 'All',
    'تطبيق': 'Apply',
    'مفيش صفوف': 'No rows',
    'العدد': 'Count',
    'السبب': 'Reason',
    'النوع': 'Kind',
    'افتتح سجل الإعدادات': 'Open the settings log',
    'رجوع': 'Back',
    'اسحب البلوك وحطه فوق اللي عايزه يبقى مديره.': 'Drag a block onto the person who should be its manager.',
    'اسم المستخدم حروف إنجليزي وأرقام، من 3 لـ 32': 'The username is English letters and digits, 3 to 32.',
    'اسم المستخدم موجود بالفعل': 'That username already exists',
    'افتتح سجل الإعدادات': 'Open the settings log',
    'اكتب الرقم': 'Type the number',
    'التسجيل من زرار «تسجيل حضور» فوق، وبيتسجل معاه الموقع والمسافة من المكتب.': 'Punches come from the «تسجيل حضور» button at the top, with the location and the distance from the office.',
    'التفاصيل': 'Details',
    'الحاجة دي لسه مش متظبطة على السيرفر': 'That part is not set up on the server yet',
    'الحساب بيتقفل، والليدز بترجع للبول، والسجل بيفضل.': 'The account stops signing in, its leads go back to the pool, and the history stays.',
    'الحضور بتاعك من زرار «تسجيل حضور» فوق. الشاشة دي للمالك والهيد أوف سيلز والتيم ليدر.': 'Your own punch is the «تسجيل حضور» button at the top. This screen is for the owner, the head of sales and the team lead.',
    'الحضور بيتقبل جوه أي نقطة شغالة. اللي موقوف مبيتقبلش.': 'A punch is accepted inside any point that is on. A paused point accepts none.',
    'الحقل': 'Field',
    'الرقم القديم بيفضل في السجل: مين غيّره وامتى.': 'The old number stays in the history: who replaced it, and when.',
    'الرقم ده مستخدم مع': 'That number is used by',
    'السبب': 'Reason',
    'السجلات': 'The logs',
    'السجلات دي للمالك والهيد أوف سيلز والتيم ليدر': 'The logs are for the owner, the head of sales and the team lead',
    'العدد': 'Count',
    'اللي عملها': 'Who did it',
    'المواعيد اتحفظت': 'The hours are saved',
    'الموبايل اتغير': 'The phone is changed',
    'النقطة اتوقفت': 'The point is paused',
    'النقطة شغالة': 'The point is on',
    'النقطة مستخدمة في سجل حضور، وقّفها بدل ما تحذفها': 'The point is used in the attendance log; pause it instead of deleting it',
    'الهيكل اتعدل': 'The chart is saved',
    'بيجيب الحضور': 'Loading attendance',
    'بيجيب السجل': 'Loading the log',
    'بيجيب المستخدمين': 'Loading users',
    'حذف الحساب': 'Delete the account',
    'حساب المالك ميتحذفش': 'An owner account cannot be deleted',
    'حساب المالك ميتوقفش': 'An owner account cannot be paused',
    'سجل الحسابات لصاحب الشركة.': 'The account log is for the owner.',
    'فرع': 'Branch',
    'متحذف': 'Deleted',
    'مش بيسحب': 'Not pulling',
    'مش عارف أفتح الشاشة': 'The screen could not open',
    'مش مسموح لك تشوف ده': 'You are not allowed to see that',
    'مش ينفع تحذف حسابك': 'You cannot delete your own account',
    'مفيش تحويلات مسجلة. التحويل بيتسجل في السجل من الشاشة اللي بتعمل التحويل، ولسه مفيش حاجة بتكتبه.': 'No handovers are recorded yet. A handover is written to this log by the screen that makes it, and nothing writes it yet.',
    'مفيش حركة في المدة دي': 'No movement in this range',
    'مفيش حضور': 'No attendance',
    'مفيش صفوف': 'No rows',
    'مفيش مستخدمين': 'No users',
    'هيد أوف سيلز': 'Head of sales',
  };
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  function LTR() { return lang() === 'en' ? ' dir="ltr"' : ''; }

  function toast(msg, bad, code) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    /* LLD-722 batch: refusals carry their code so a case reads the code, not the sentence */
    if (code) el.setAttribute('data-code', code); else el.removeAttribute('data-code');
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }
  function msgErr(text) {
    return '<p class="msg err" data-t="err">' + esc(text) + '</p>';
  }
  function whenText(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' }) +
      ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  }
  function hhmm(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  }
  function minOf(hh) {
    var m = String(hh || '').match(/^(\d{1,2}):(\d{2})/);
    return m ? (Number(m[1]) * 60 + Number(m[2])) : null;
  }
  function cairoToday() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  }
  function dayText(ymd) {
    if (!ymd) return '—';
    var d = new Date(String(ymd).slice(0, 10) + 'T12:00:00');
    if (isNaN(d.getTime())) return String(ymd);
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'Africa/Cairo' });
  }
  function normPhone(raw) {
    var d = String(raw || '').replace(/[^\d+]/g, '');
    if (!d) return '';
    if (d.charAt(0) === '+') d = d.slice(1);
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.indexOf('20') === 0 && d.length >= 11) d = '0' + d.slice(2);
    if (/^1\d{9}$/.test(d)) d = '0' + d;
    if (!/^01\d{9}$/.test(d)) return '';
    return '+20' + d.slice(1);
  }
  function roleLabel(code) {
    if (code === 'owner') return T('مالك');
    if (code === 'head_of_sales') return T('هيد أوف سيلز');
    if (code === 'team_lead') return T('تيم ليدر');
    return T('سيلز');
  }
  function isOwner() { return S.role === 'owner'; }
  function isWide() { return S.role === 'owner' || S.role === 'head_of_sales'; }
  function isStaff() { return isWide() || S.role === 'team_lead'; }

  function errText(e) {
    var m = String((e && e.message) || e || '');
    /* LLD-015 / LLD-037: 0187 and 0188 turn every server sentence into
       refused:<code>, and the words for a code live in the dictionary
       (i18n.js err.<code>). A code the dictionary does not know still reads as
       a refusal, never as the raw token. */
    var rc = m.match(/refused:([a-z_]+)/i);
    if (rc) {
      var c = rc[1].toLowerCase();
      var dict = window.crmTr ? (window.crmTr('err.' + c) || '') : '';
      if (dict && dict !== 'err.' + c) return dict;
      return T('مش مسموح');
    }
    if (/does not exist|schema cache|PGRST202|42883|Could not find the function/i.test(m)) {
      return T('الحاجة دي لسه مش متظبطة على السيرفر');
    }
    if (/permission denied|policy|42501|not authorized/i.test(m)) {
      return T('مش مسموح لك تشوف ده');
    }
    return m;
  }

  /* ---------- session and the admin edge function -------------------------- */
  async function loadMe(force) {
    if (S.ready && !force) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = true; return null; }
      var r = await sb.from('profiles').select('*').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }

  async function invokeAdmin(payload) {
    var call = function () { return sb.functions.invoke('admin-users', { body: payload }); };
    var readErr = async function (r) {
      try {
        var ctx = r && r.error && r.error.context;
        if (ctx && typeof ctx.json === 'function') {
          var j = await ctx.json();
          if (j && j.error) return j.error;
        }
      } catch (_) {}
      return '';
    };
    var res = await call();
    if (res.error) {
      var msg = await readErr(res);
      if (!msg) {
        try { await sb.auth.refreshSession(); } catch (_) {}
        res = await call();
        if (res.error) msg = await readErr(res) || (res.error.message || 'حصلت مشكلة، جرّب تاني');
      }
      return { error: msg };
    }
    if (res.data && res.data.error) return { error: res.data.error };
    return { data: res.data };
  }

  /* ---------- styles ------------------------------------------------------- */
  function ensureStyle() {
    if (document.getElementById('crmppl-style')) return;
    var st = document.createElement('style');
    st.id = 'crmppl-style';
    st.textContent =
      '#crmppl-screen .ppl-bar{align-items:center;gap:8px;flex-wrap:wrap;display:flex}' +
      '#crmppl-screen .ppl-bar h2{margin:0;flex:1 1 auto;white-space:nowrap}' +
      '#crmppl-screen .ppl-bar input,#crmppl-screen .ppl-bar select{width:auto;min-width:130px;max-width:200px}' +
      '#crmppl-screen button.primary,#crmppl-screen button.ghost{width:auto;min-width:96px;padding-inline:12px}' +
      '#crmppl-screen .dtable-wrap,#crmppl-screen .att-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
      '#crmppl-screen .dtable th,#crmppl-screen .dtable td,#crmppl-screen .att-table th,#crmppl-screen .att-table td{white-space:nowrap}' +
      '#crmppl-screen .ppl-kinds{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}' +
      '#crmppl-screen .ppl-sum{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}' +
      '#crmppl-screen .uedit{margin-top:10px}' +
      '#crmppl-screen .ppl-sub{margin:0 0 8px;color:var(--ink2);font-size:12.5px}';
    document.head.appendChild(st);
  }

  /* ---------- the screen's frame ------------------------------------------
     LLD 5.1 puts each of these three surfaces on its own home: the users tab,
     the attendance tab, and a data sub-tab for the four logs. So this file does
     not claim a tab of its own: it exposes one mount per surface and the shell
     renders the one that belongs to the screen it is drawing.                */
  /* LLD-1260: the design names these surfaces #screen-users, #screen-attendance
     and #screen-logs. The module's own wrapper stays #crmppl-screen, and the
     design id sits on the inner node that carries the surface, so a case that
     reads `#screen-users [data-act="new"]` finds the button. */
  function designId(which) {
    return which === 'users' ? 'screen-users' : (which === 'att' ? 'screen-attendance' : 'screen-logs');
  }
  function shellHost(host) {
    ensureStyle();
    S.host = host;
    host.innerHTML = '<div id="crmppl-screen"><div id="' + designId(S.tab || 'users') + '"><div id="ppl-body"></div></div></div>';
  }

  function mount(host, which, kind) {
    if (!host) return Promise.resolve();
    S.tab = which || 'users';
    shellHost(host);
    if (kind) S.log.kind = kind;
    return loadMe().then(function () {
      if (S.tab === 'users') return drawUsers();
      if (S.tab === 'att') return drawAttendance();
      return drawLogs();
    }).catch(function (e) {
      var w = document.getElementById('crmppl-screen');
      if (w) w.innerHTML = '<div class="card">' + msgErr((e && e.message) || T('مش عارف أفتح الشاشة')) + '</div>';
    });
  }

  function remount() {
    var host = S.host;
    if (!host || !document.getElementById('crmppl-screen')) return;
    mount(host, S.tab);
  }

  function bodyEl() { return document.getElementById('ppl-body'); }

  /* ---------- users: data -------------------------------------------------- */
  async function loadUsers(force) {
    if (S.users && !force) return;
    var res = await sb.from('profiles').select('*').order('full_name', { ascending: true });
    S.users = res.data || [];
    S.usersErr = res.error || null;
    var h = await sb.from('profile_phone_history').select('*').order('replaced_at', { ascending: false });
    S.hist = h.data || [];
    S.histErr = h.error || null;
  }

  function byIdMap() {
    var m = new Map();
    (S.users || []).forEach(function (u) { m.set(u.id, u); });
    return m;
  }
  function histByUser() {
    var m = new Map();
    (S.hist || []).forEach(function (h) {
      if (!m.has(h.profile_id)) m.set(h.profile_id, []);
      m.get(h.profile_id).push(h);
    });
    return m;
  }
  function managersOf(selfId) {
    return (S.users || []).filter(function (u) {
      if (u.id === selfId) return false;
      if (u.deleted_at) return false;
      return u.role_code === 'owner' || u.role_code === 'team_lead' || u.role_code === 'head_of_sales';
    });
  }
  function isDeleted(u) { return !!u.deleted_at; }
  function isActive(u) { return u.active !== false && !isDeleted(u); }
  function userLabel(u) { return (u && (u.full_name || u.username)) || '—'; }

  /* ---------- users: the screen -------------------------------------------- */
  async function drawUsers() {
    var b = bodyEl();
    if (!b) return;
    if (!isOwner()) {
      b.innerHTML = '<div class="card"><h2>' + T('المستخدمين') + '</h2>' +
        '<p class="muted">' + esc(T('شاشة المستخدمين لصاحب الشركة.')) + '</p></div>';
      return;
    }
    b.innerHTML = '<div class="card"><p class="muted">' + T('بيجيب المستخدمين') + '…</p></div>';
    await loadUsers(true);
    b = bodyEl();
    if (!b) return;
    if (S.usersErr) {
      b.innerHTML = '<div class="card"><h2>' + T('المستخدمين') + '</h2>' + msgErr(errText(S.usersErr)) + '</div>';
      return;
    }
    var rows = S.users || [];
    var active = rows.filter(isActive).length;
    var paused = rows.filter(function (u) { return u.active === false && !isDeleted(u); }).length;
    var gone = rows.filter(isDeleted).length;

    b.innerHTML =
      '<div class="card">' +
        '<div class="ppl-bar"><h2>' + T('المستخدمين') + '</h2>' +
          '<span class="tag ok">' + T('مفعّل') + ' ' + active + '</span>' +
          (paused ? '<span class="tag warn">' + T('موقوف') + ' ' + paused + '</span>' : '') +
          (gone ? '<span class="tag">' + T('متحذف') + ' ' + gone + '</span>' : '') +
        '</div>' +
        (isOwner() ? newUserHtml() : '') +
        (rows.length ? '<ul class="plain">' + rows.map(userItemHtml).join('') + '</ul>'
                     : '<p class="muted">' + T('مفيش مستخدمين') + '</p>') +
      '</div>' +
      '<div class="card" data-t="org-chart" id="ppl-org">' + orgChartHtml(rows) + '</div>';

    fillSelects();
    wireUsers();
    wireOrg();
  }

  function newUserHtml() {
    return '<div class="card" id="ppl-new" data-testid="user-new">' +
      '<h2>' + T('مستخدم جديد') + '</h2>' +
      '<label for="ppl-n-name">' + T('الاسم') + '</label>' +
      '<input id="ppl-n-name" data-f="full_name" placeholder="أحمد محمد">' +
      '<div class="row">' +
        '<div><label for="ppl-n-user">' + T('اسم المستخدم') + '</label><input id="ppl-n-user" data-f="username" placeholder="ahmed" autocapitalize="none" autocomplete="off"></div>' +
        '<div><label for="ppl-n-pass">' + T('الباسورد') + '</label><input id="ppl-n-pass" data-f="password" type="text" placeholder="6 حروف على الأقل" autocomplete="new-password"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ppl-n-email">' + T('الإيميل') + '</label><input id="ppl-n-email" data-f="email" type="email" inputmode="email" autocapitalize="none"></div>' +
        '<div><label for="ppl-n-phone">' + T('الموبايل') + '</label><input id="ppl-n-phone" data-f="phone" type="tel" inputmode="tel" placeholder="01…" autocapitalize="none"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ppl-n-role">' + T('الدور') + '</label>' +
          '<select id="ppl-n-role" data-f="role" data-testid="user-role">' +
            '<option value="seller">' + T('سيلز') + '</option>' +
            '<option value="team_lead">' + T('تيم ليدر') + '</option>' +
            '<option value="head_of_sales">' + T('هيد أوف سيلز') + '</option>' +
          '</select></div>' +
        '<div><label for="ppl-n-lead">' + T('المدير المباشر (N+1)') + '</label>' +
          '<select id="ppl-n-lead" data-f="manager"><option value="">' + T('بدون مدير') + '</option></select></div>' +
      '</div>' +
      '<div class="actions"><button class="primary" type="button" data-act="new">' + T('اعمل الحساب') + '</button></div>' +
      '<p class="muted" id="ppl-n-out" data-t="err" hidden></p>' +
    '</div>';
  }

  function userItemHtml(u) {
    var mgr = u.team_lead_id ? (byIdMap().get(u.team_lead_id) || null) : null;
    var olds = histByUser().get(u.id) || [];
    var mine = S.me && S.me.id === u.id;
    var canEdit = isOwner();
    var statusTag = isDeleted(u)
      ? '<span class="tag warn">' + T('متحذف') + '</span>'
      : (u.active === false ? '<span class="tag warn">' + T('موقوف') + '</span>' : '<span class="tag ok">' + T('مفعّل') + '</span>');
    return '<li class="item" data-user="' + esc(u.id) + '">' +
      '<b>' + esc(userLabel(u)) + '</b> ' +
      '<span class="tag">' + esc(roleLabel(u.role_code)) + '</span> ' + statusTag +
      '<div class="lt-meta">' +
        '<span class="tag" dir="ltr">@' + esc(u.username || '—') + '</span>' +
        (u.phone_e164 ? '<span class="tag" dir="ltr">' + esc(u.phone_e164) + '</span>' : '<span class="tag">' + T('مفيش موبايل') + '</span>') +
        (u.email ? '<span class="tag" dir="ltr">' + esc(u.email) + '</span>' : '') +
      '</div>' +
      (u.active === false && !isDeleted(u) ? '<div class="lt-meta"><span class="tag warn">' + T('مش بيسحب') + '</span></div>' : '') +
      '<div class="lt-meta">' +
        '<span class="tag">' + T('المدير') + ': ' + esc(mgr ? userLabel(mgr) : T('بدون مدير')) + '</span>' +
        (mgr && mgr.active === false ? '<span class="tag warn">' + T('المدير موقوف') + '</span>' : '') +
      '</div>' +
      (olds.length ? '<div class="lt-meta"><span class="muted">' + T('أرقام قديمة') + ':</span>' +
        olds.map(function (h) {
          return '<span class="tag" dir="ltr">' + esc(h.phone_e164 || h.phone_raw || '—') + ' · ' + esc(whenText(h.replaced_at)) + '</span>';
        }).join('') + '</div>' : '') +
      '<div class="actions" style="margin-top:8px">' +
        (canEdit ? '<button class="ghost" type="button" data-act="edit" data-id="' + esc(u.id) + '">' + T('تعديل') + '</button>' : '') +
        (canEdit ? '<button class="ghost" type="button" data-act="reset" data-id="' + esc(u.id) + '">' + T('باسورد جديد') + '</button>' : '') +
        (canEdit ? '<button class="ghost" type="button" data-act="phone" data-id="' + esc(u.id) + '">' + T('غيّر الموبايل') + '</button>' : '') +
        (canEdit && u.role_code !== 'owner' && !mine && !isDeleted(u)
          ? '<button class="ghost" type="button" data-act="toggle" data-id="' + esc(u.id) + '" data-active="' + (u.active === false ? 'false' : 'true') + '">' +
            (u.active === false ? T('رجّعه') : T('وقفه')) + '</button>' : '') +
        (canEdit && u.role_code !== 'owner' && !mine && !isDeleted(u)
          ? '<button class="ghost danger" type="button" data-act="delete" data-id="' + esc(u.id) + '" data-testid="user-del">' + T('حذف الحساب') + '</button>' : '') +
      '</div>' +
      (canEdit ? editPanelHtml(u) : '') +
      (canEdit ? phonePanelHtml(u) : '') +
      (canEdit ? passPanelHtml(u) : '') +
    '</li>';
  }

  function editPanelHtml(u) {
    var mine = S.me && S.me.id === u.id;
    return '<div class="uedit" id="ppl-edit-' + esc(u.id) + '" hidden>' +
      '<label for="ppl-e-name-' + esc(u.id) + '">' + T('الاسم') + '</label>' +
      '<input id="ppl-e-name-' + esc(u.id) + '" data-f="full_name" value="' + esc(u.full_name || '') + '">' +
      '<div class="row">' +
        '<div><label for="ppl-e-email-' + esc(u.id) + '">' + T('الإيميل') + '</label><input id="ppl-e-email-' + esc(u.id) + '" data-f="email" type="email" inputmode="email" value="' + esc(u.email || '') + '" autocapitalize="none"></div>' +
        '<div><label for="ppl-e-role-' + esc(u.id) + '">' + T('الدور') + '</label>' +
          '<select id="ppl-e-role-' + esc(u.id) + '" data-f="role"' + (mine ? ' disabled' : '') + '>' +
            ['seller', 'team_lead', 'head_of_sales', 'owner'].map(function (c) {
              return '<option value="' + c + '"' + (u.role_code === c ? ' selected' : '') + '>' + esc(roleLabel(c)) + '</option>';
            }).join('') +
          '</select></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ppl-e-lead-' + esc(u.id) + '">' + T('المدير المباشر (N+1)') + '</label>' +
          '<select id="ppl-e-lead-' + esc(u.id) + '" data-f="manager"><option value="">' + T('بدون مدير') + '</option>' +
            managersOf(u.id).map(function (m) {
              return '<option value="' + esc(m.id) + '"' + (m.id === u.team_lead_id ? ' selected' : '') + '>' + esc(userLabel(m)) + '</option>';
            }).join('') +
          '</select></div>' +
        '<div><label class="chk" style="margin-top:26px"><input type="checkbox" id="ppl-e-active-' + esc(u.id) + '"' + (u.active !== false ? ' checked' : '') + (mine ? ' disabled' : '') + '> ' + T('مفعّل') + '</label></div>' +
      '</div>' +
      '<div class="actions" style="margin-top:10px">' +
        '<button class="primary" type="button" data-act="save" data-id="' + esc(u.id) + '" data-testid="user-save">' + T('حفظ') + '</button>' +
        '<button class="ghost" type="button" data-act="cancel" data-id="' + esc(u.id) + '">' + T('إلغاء') + '</button>' +
      '</div>' +
    '</div>';
  }

  function phonePanelHtml(u) {
    return '<div class="uedit" id="ppl-phone-' + esc(u.id) + '" hidden>' +
      '<label for="ppl-p-' + esc(u.id) + '">' + T('الموبايل') + '</label>' +
      '<input id="ppl-p-' + esc(u.id) + '" data-f="phone" type="tel" inputmode="tel" value="' + esc(u.phone_e164 || u.phone_raw || '') + '" autocapitalize="none">' +
      '<p class="ppl-sub">' + esc(T('الرقم القديم بيفضل في السجل: مين غيّره وامتى.')) + '</p>' +
      '<div class="actions">' +
        '<button class="primary" type="button" data-act="save-phone" data-id="' + esc(u.id) + '">' + T('حفظ') + '</button>' +
        '<button class="ghost" type="button" data-act="cancel" data-id="' + esc(u.id) + '">' + T('إلغاء') + '</button>' +
      '</div>' +
    '</div>';
  }

  function passPanelHtml(u) {
    /* LLD-1263 / LLD-1264: one action sets a new password and, when the field is
       filled, a new phone, refusing a phone another account already holds. The
       phone field is optional so the password-only case still works. */
    return '<div class="uedit" id="ppl-pass-' + esc(u.id) + '" hidden>' +
      '<label for="ppl-w-' + esc(u.id) + '">' + T('باسورد جديد') + '</label>' +
      '<input id="ppl-w-' + esc(u.id) + '" data-f="password" data-testid="user-pass" type="text" placeholder="6 حروف على الأقل" autocomplete="new-password">' +
      '<label for="ppl-rp-' + esc(u.id) + '">' + T('موبايل جديد (اختياري)') + '</label>' +
      '<input id="ppl-rp-' + esc(u.id) + '" data-f="phone" data-testid="user-phone" type="tel" inputmode="tel" value="" autocapitalize="none" placeholder="' + esc(T('سيبه فاضي لو مش عايز تغيّره')) + '">' +
      '<div class="actions">' +
        '<button class="primary" type="button" data-act="save-pass" data-id="' + esc(u.id) + '">' + T('حفظ') + '</button>' +
        '<button class="ghost" type="button" data-act="cancel" data-id="' + esc(u.id) + '">' + T('إلغاء') + '</button>' +
      '</div>' +
    '</div>';
  }

  function fillSelects() {
    var mgrSel = document.getElementById('ppl-n-lead');
    if (mgrSel) {
      mgrSel.innerHTML = '<option value="">' + T('بدون مدير') + '</option>' +
        managersOf('').map(function (m) {
          return '<option value="' + esc(m.id) + '">' + esc(userLabel(m)) + '</option>';
        }).join('');
    }
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  /* One audit row per change, written by the database's own writer function
     (crm_audit_write, migration 0099b) so the account log has a real entry for
     every change this screen makes. The durable fix is a trigger on profiles;
     until that lands this is the only writer of kind 'account'. */
  async function auditAccount(field, oldV, newV, id, meta) {
    try {
      await sb.rpc('crm_audit_write', {
        p_kind: 'account',
        p_target_table: 'profiles',
        p_target_id: id,
        p_field: field,
        p_old: oldV === null || oldV === undefined ? null : String(oldV),
        p_new: newV === null || newV === undefined ? null : String(newV),
        p_meta: meta || {}
      });
    } catch (e) { /* the change stands even if the row did not land */ }
  }

  function togglePanel(prefix, id) {
    var el = document.getElementById(prefix + id);
    if (!el) return;
    var willOpen = el.hidden;
    ['ppl-edit-', 'ppl-phone-', 'ppl-pass-'].forEach(function (p) {
      var x = document.getElementById(p + id);
      if (x) x.hidden = true;
    });
    el.hidden = !willOpen;
  }

  function wireUsers() {
    var b = bodyEl();
    if (!b) return;
    b.querySelectorAll('[data-act="edit"]').forEach(function (btn) {
      btn.addEventListener('click', function () { togglePanel('ppl-edit-', btn.dataset.id); });
    });
    b.querySelectorAll('[data-act="reset"]').forEach(function (btn) {
      btn.addEventListener('click', function () { togglePanel('ppl-pass-', btn.dataset.id); });
    });
    b.querySelectorAll('[data-act="phone"]').forEach(function (btn) {
      btn.addEventListener('click', function () { togglePanel('ppl-phone-', btn.dataset.id); });
    });
    b.querySelectorAll('[data-act="cancel"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ['ppl-edit-', 'ppl-phone-', 'ppl-pass-'].forEach(function (p) {
          var x = document.getElementById(p + btn.dataset.id);
          if (x) x.hidden = true;
        });
      });
    });
    b.querySelectorAll('[data-act="save"]').forEach(function (btn) {
      btn.addEventListener('click', function () { saveUser(btn.dataset.id, btn); });
    });
    b.querySelectorAll('[data-act="save-phone"]').forEach(function (btn) {
      btn.addEventListener('click', function () { savePhone(btn.dataset.id, btn); });
    });
    b.querySelectorAll('[data-act="save-pass"]').forEach(function (btn) {
      btn.addEventListener('click', function () { savePass(btn.dataset.id, btn); });
    });
    b.querySelectorAll('[data-act="toggle"]').forEach(function (btn) {
      btn.addEventListener('click', function () { toggleUser(btn.dataset.id, btn.dataset.active === 'true', btn); });
    });
    b.querySelectorAll('[data-act="delete"]').forEach(function (btn) {
      btn.addEventListener('click', function () { deleteUser(btn.dataset.id, btn); });
    });
    var nb = b.querySelector('[data-act="new"]');
    if (nb) nb.addEventListener('click', function () { createUser(nb); });
  }

  async function saveUser(id, btn) {
    var u = (S.users || []).find(function (x) { return x.id === id; });
    if (!u) return;
    var mine = S.me && S.me.id === id;
    var name = val('ppl-e-name-' + id);
    var email = val('ppl-e-email-' + id);
    var roleEl = document.getElementById('ppl-e-role-' + id);
    var leadEl = document.getElementById('ppl-e-lead-' + id);
    var actEl = document.getElementById('ppl-e-active-' + id);
    if (!name) return toast(T('اكتب الاسم'), true);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast(T('الإيميل مش صح'), true);
    var patch = { full_name: name, email: email || null, team_lead_id: (leadEl && leadEl.value) || null };
    if (!mine) {
      if (roleEl) patch.role_code = roleEl.value;
      if (actEl) patch.active = !!actEl.checked;
    }
    btn.disabled = true;
    var r = await sb.from('profiles').update(patch).eq('id', id);
    btn.disabled = false;
    if (r.error) return toast(errText(r.error), true);
    if (patch.active === false && u.active !== false) await invokeAdmin({ action: 'disable', user_id: id });
    if (patch.active === true && u.active === false) await invokeAdmin({ action: 'enable', user_id: id });
    if (patch.active !== undefined && patch.active !== (u.active !== false)) {
      await auditAccount('active', u.active === false ? 'موقوف' : 'مفعّل', patch.active ? 'مفعّل' : 'موقوف', id, { name: name });
    }
    if (patch.role_code && patch.role_code !== u.role_code) await auditAccount('role_code', u.role_code, patch.role_code, id, { name: name });
    if (String(patch.team_lead_id || '') !== String(u.team_lead_id || '')) {
      var m = byIdMap().get(patch.team_lead_id);
      await auditAccount('team_lead_id', userLabel(byIdMap().get(u.team_lead_id)), m ? userLabel(m) : null, id, { name: name });
    }
    if (patch.full_name !== (u.full_name || '')) await auditAccount('full_name', u.full_name, patch.full_name, id, {});
    if ((patch.email || '') !== (u.email || '')) await auditAccount('email', u.email, patch.email, id, { name: name });
    toast(T('الحساب اتعدل'));
    await drawUsers();
  }

  async function savePhone(id, btn) {
    var u = (S.users || []).find(function (x) { return x.id === id; });
    if (!u) return;
    var raw = val('ppl-p-' + id);
    if (!raw) return toast(T('اكتب الرقم'), true);
    var phone = normPhone(raw);
    if (!phone) return toast(T('رقم الموبايل مش صح'), true);
    var taken = (S.users || []).filter(function (x) { return x.id !== id && x.phone_e164 === phone; })[0];
    if (taken) return toast(T('الرقم ده مستخدم مع') + ' ' + userLabel(taken), true, 'err.phone_taken');
    btn.disabled = true;
    if (u.phone_e164 && u.phone_e164 !== phone) {
      var h = await sb.from('profile_phone_history').insert({
        profile_id: id, phone_e164: u.phone_e164, phone_raw: u.phone_raw || null, replaced_by: (S.me && S.me.id) || null
      });
      if (h.error) { btn.disabled = false; return toast(errText(h.error), true); }
    }
    var r = await sb.from('profiles').update({ phone_e164: phone, phone_raw: raw }).eq('id', id);
    btn.disabled = false;
    if (r.error) return toast(errText(r.error), true);
    await auditAccount('phone_e164', u.phone_e164, phone, id, { name: userLabel(u) });
    toast(T('الموبايل اتغير'));
    await drawUsers();
  }

  async function savePass(id, btn) {
    var pass = val('ppl-w-' + id);
    var rawPhone = val('ppl-rp-' + id);
    var u0 = (S.users || []).find(function (x) { return x.id === id; });
    if (!pass || pass.length < 6) return toast(T('الباسورد 6 حروف على الأقل'), true);
    /* the phone half first: a refused phone must change nothing at all */
    var phone = '';
    if (rawPhone) {
      phone = normPhone(rawPhone);
      if (!phone) return toast(T('رقم الموبايل مش صح'), true);
      var taken = (S.users || []).filter(function (x) { return x.id !== id && x.phone_e164 === phone; })[0];
      if (taken) return toast(T('الرقم ده مستخدم مع') + ' ' + userLabel(taken), true, 'err.phone_taken');
    }
    btn.disabled = true;
    var r = await invokeAdmin({ action: 'password', user_id: id, password: pass });
    if (r.error) { btn.disabled = false; return toast(r.error, true); }
    if (phone && u0 && u0.phone_e164 !== phone) {
      if (u0.phone_e164) {
        var h = await sb.from('profile_phone_history').insert({
          profile_id: id, phone_e164: u0.phone_e164, phone_raw: u0.phone_raw || null, replaced_by: (S.me && S.me.id) || null
        });
        if (h.error) { btn.disabled = false; return toast(errText(h.error), true); }
      }
      var pu = await sb.from('profiles').update({ phone_e164: phone, phone_raw: rawPhone }).eq('id', id);
      if (pu.error) { btn.disabled = false; return toast(errText(pu.error), true); }
      await auditAccount('phone_e164', u0.phone_e164, phone, id, { name: userLabel(u0) });
    }
    btn.disabled = false;
    var u = u0;
    await auditAccount('password', null, null, id, { name: userLabel(u), reset: true });
    var box = document.getElementById('ppl-pass-' + id);
    if (box) box.hidden = true;
    toast(T('الباسورد اتغير'));
  }

  async function toggleUser(id, wasActive, btn) {
    var u = (S.users || []).find(function (x) { return x.id === id; });
    if (u && u.role_code === 'owner') return toast(T('حساب المالك ميتوقفش'), true);
    btn.disabled = true;
    var r = await invokeAdmin({ action: wasActive ? 'disable' : 'enable', user_id: id });
    btn.disabled = false;
    if (r.error) return toast(r.error, true);
    await auditAccount(wasActive ? 'active' : 'active', wasActive ? 'مفعّل' : 'موقوف', wasActive ? 'موقوف' : 'مفعّل', id, { name: userLabel(u) });
    toast(wasActive ? T('اتوقف') : T('رجع'));
    await drawUsers();
  }

  async function deleteUser(id, btn) {
    var u = (S.users || []).find(function (x) { return x.id === id; });
    if (!u) return;
    if (u.role_code === 'owner') return toast(T('حساب المالك ميتحذفش'), true);
    if (S.me && S.me.id === id) return toast(T('مش ينفع تحذف حسابك'), true);
    if (!window.confirm(T('حذف حساب') + ' ' + userLabel(u) + '؟ ' + T('الحساب بيتقفل، والليدز بترجع للبول، والسجل بيفضل.'))) return;
    btn.disabled = true;
    /* LLD-1265 / LLD-084: the row is kept and the leads return to the pool by
       crm_account_delete (0119:3051), and the auth user is disabled after it by
       the edge function. This used to call the edge function alone, which left
       the soft delete to nobody. */
    var del = await sb.rpc('crm_account_delete', { p_target: id });
    if (del.error) {
      var m = String(del.error.message || '');
      if (!/does not exist|schema cache|PGRST202|42883/i.test(m)) { btn.disabled = false; return toast(errText(del.error), true); }
      /* assumption: before 0119 is deployed the function is absent, and the edge
         function alone is what this screen had. */
      var r0 = await invokeAdmin({ action: 'delete', user_id: id });
      btn.disabled = false;
      if (r0.error) return toast(r0.error, true);
    } else {
      var r1 = await invokeAdmin({ action: 'delete', user_id: id });
      btn.disabled = false;
      if (r1.error) toast(String(r1.error), true);
    }
    await auditAccount('deleted', null, userLabel(u), id, { name: userLabel(u) });
    toast(T('الحساب اتحذف'));
    await drawUsers();
  }

  async function createUser(btn) {
    var username = val('ppl-n-user').toLowerCase().replace(/\s+/g, '');
    var password = val('ppl-n-pass');
    var full_name = val('ppl-n-name');
    var role = val('ppl-n-role') || 'seller';
    var email = val('ppl-n-email');
    var rawPhone = val('ppl-n-phone');
    var manager = val('ppl-n-lead');
    var out = document.getElementById('ppl-n-out');
    if (out) out.hidden = true;
    if (!full_name) return toast(T('اكتب الاسم'), true);
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) return toast(T('اسم المستخدم حروف إنجليزي وأرقام، من 3 لـ 32'), true);
    if (password.length < 6) return toast(T('الباسورد 6 حروف على الأقل'), true);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast(T('الإيميل مش صح'), true);
    var phone = '';
    if (rawPhone) {
      phone = normPhone(rawPhone);
      if (!phone) return toast(T('رقم الموبايل مش صح'), true);
    }
    /* LLD-1261: the refusal is written where the case reads it, not only toasted */
    var dup = (S.users || []).filter(function (x) { return String(x.username || '').toLowerCase() === username; })[0];
    if (dup) {
      var msg = T('اسم المستخدم موجود بالفعل') + ': ' + username;
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = msg; }
      return toast(msg, true);
    }
    if (phone) {
      var takenPhone = (S.users || []).filter(function (x) { return x.phone_e164 === phone; })[0];
      if (takenPhone) return toast(T('الرقم ده مستخدم مع') + ' ' + userLabel(takenPhone), true);
    }
    btn.disabled = true;
    var r = await invokeAdmin({ action: 'create', username: username, password: password, full_name: full_name, role: role });
    if (r.error) { btn.disabled = false; return toast(r.error, true); }
    var patch = {};
    if (email) patch.email = email;
    if (phone) { patch.phone_e164 = phone; patch.phone_raw = rawPhone; }
    if (manager) patch.team_lead_id = manager;
    if (Object.keys(patch).length) {
      var prof = await sb.from('profiles').select('id').eq('username', username).maybeSingle();
      if (prof.data && prof.data.id) {
        var up = await sb.from('profiles').update(patch).eq('id', prof.data.id);
        if (up.error && out) {
          out.hidden = false;
          out.className = 'msg err';
          out.setAttribute('data-t', 'err');
          out.textContent = T('الحساب اتعمل بس بيانات الاتصال مش اتحفظت') + ': ' + errText(up.error);
        }
        await auditAccount('created', null, full_name + ' · ' + roleLabel(role), prof.data.id, { username: username });
      }
    }
    btn.disabled = false;
    toast(T('الحساب اتعمل'));
    await drawUsers();
  }

  /* ---------- the org chart ------------------------------------------------ */
  function orgChartHtml(rows) {
    var byId = new Map();
    (rows || []).forEach(function (r) { byId.set(r.id, r); });
    var kids = new Map();
    var loose = [];
    var owners = (rows || []).filter(function (r) { return r.role_code === 'owner' && !isDeleted(r); });
    (rows || []).forEach(function (r) {
      if (r.role_code === 'owner' || isDeleted(r)) return;
      var m = r.team_lead_id ? byId.get(r.team_lead_id) : null;
      if (!m || m.id === r.id || isDeleted(m)) { loose.push(r); return; }
      if (!kids.has(m.id)) kids.set(m.id, []);
      kids.get(m.id).push(r);
    });
    var node = function (u, depth, seen) {
      if (depth > 6 || seen.has(u.id)) return '';
      var next = new Set(seen);
      next.add(u.id);
      var ch = (kids.get(u.id) || []).filter(function (k) { return !next.has(k.id); });
      var m = u.team_lead_id ? byId.get(u.team_lead_id) : null;
      var warn = u.team_lead_id && (!m || m.active === false);
      var drag = isOwner() && u.role_code !== 'owner';
      return '<li>' +
        '<div class="org-node" data-org="' + esc(u.id) + '" data-testid="org-node"' + (drag ? ' draggable="true"' : '') + '>' +
          '<b>' + esc(userLabel(u)) + '</b>' +
          '<span class="tag">' + esc(roleLabel(u.role_code)) + '</span>' +
          (u.active === false ? '<span class="tag warn">' + T('موقوف') + '</span>' : '') +
          (warn ? '<span class="tag warn">' + T('المدير موقوف') + '</span>' : '') +
        '</div>' +
        (ch.length ? '<ul>' + ch.map(function (k) { return node(k, depth + 1, next); }).join('') + '</ul>' : '') +
      '</li>';
    };
    return '<div class="ppl-bar"><h2>' + T('الهيكل التنظيمي') + '</h2></div>' +
      (isOwner() ? '<p class="ppl-sub">' + esc(T('اسحب البلوك وحطه فوق اللي عايزه يبقى مديره.')) + '</p>' : '') +
      '<div class="org">' +
        (isOwner() ? '<div class="org-drop" data-drop="none">' + T('بدون مدير') + '</div>' : '') +
        '<ul class="org-tree">' + owners.map(function (o) { return node(o, 0, new Set()); }).join('') + '</ul>' +
        (loose.length ? '<div class="org-loose"><h3>' + T('بدون مدير') + '</h3><ul class="org-tree">' +
          loose.map(function (u) { return node(u, 0, new Set()); }).join('') + '</ul></div>' : '') +
      '</div>';
  }

  function wireOrg() {
    if (!isOwner()) return;
    var b = bodyEl();
    if (!b) return;
    var dragId = null;
    var kids = new Map();
    (S.users || []).forEach(function (r) {
      if (r.team_lead_id) {
        if (!kids.has(r.team_lead_id)) kids.set(r.team_lead_id, []);
        kids.get(r.team_lead_id).push(r.id);
      }
    });
    var under = function (ancestor, maybe) {
      var st = (kids.get(ancestor) || []).slice();
      while (st.length) {
        var x = st.pop();
        if (x === maybe) return true;
        st = st.concat(kids.get(x) || []);
      }
      return false;
    };
    var setMgr = async function (userId, mgrId) {
      if (userId === mgrId) return toast(T('مش ينفع يبقى تحت نفسه'), true);
      if (mgrId && under(userId, mgrId)) return toast(T('مش ينفع — كده فيه لوب في الهيكل'), true);
      var u = byIdMap().get(userId);
      var r = await sb.from('profiles').update({ team_lead_id: mgrId || null }).eq('id', userId);
      if (r.error) return toast(errText(r.error), true);
      var m = mgrId ? byIdMap().get(mgrId) : null;
      await auditAccount('team_lead_id', userLabel(byIdMap().get(u && u.team_lead_id)), m ? userLabel(m) : null, userId, { name: userLabel(u) });
      toast(T('الهيكل اتعدل'));
      await drawUsers();
    };
    b.querySelectorAll('[data-org]').forEach(function (el) {
      el.addEventListener('dragstart', function (e) {
        dragId = el.dataset.org;
        el.classList.add('dragging');
        try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (_) {}
      });
      el.addEventListener('dragend', function () {
        el.classList.remove('dragging');
        b.querySelectorAll('.drop-on').forEach(function (x) { x.classList.remove('drop-on'); });
      });
      el.addEventListener('dragover', function (e) {
        if (!dragId || dragId === el.dataset.org) return;
        e.preventDefault();
        el.classList.add('drop-on');
      });
      el.addEventListener('dragleave', function () { el.classList.remove('drop-on'); });
      el.addEventListener('drop', function (e) {
        e.preventDefault();
        el.classList.remove('drop-on');
        var src = dragId;
        try { src = src || e.dataTransfer.getData('text/plain'); } catch (_) {}
        if (!src || src === el.dataset.org) return;
        setMgr(src, el.dataset.org);
      });
    });
    var dz = b.querySelector('[data-drop="none"]');
    if (dz) {
      dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('drop-on'); });
      dz.addEventListener('dragleave', function () { dz.classList.remove('drop-on'); });
      dz.addEventListener('drop', function (e) {
        e.preventDefault();
        dz.classList.remove('drop-on');
        var src = dragId;
        try { src = src || e.dataTransfer.getData('text/plain'); } catch (_) {}
        if (src) setMgr(src, null);
      });
    }
  }

  /* ---------- attendance --------------------------------------------------- */
  function rangeDays() {
    var a = S.att;
    var today = cairoToday();
    if (a.day) return { first: a.day, last: a.day };
    var n = Math.max(1, Number(a.range || 7));
    var d = new Date(today + 'T00:00:00');
    d.setDate(d.getDate() - (n - 1));
    return { first: d.toLocaleDateString('en-CA'), last: today };
  }

  async function loadAttendance(force) {
    var r = rangeDays();
    var st = await sb.from('settings').select('*').eq('id', 1).maybeSingle();
    S.att.hours = st.data || null;
    S.att.herr = st.error || null;
    var pts = await sb.from('office_points').select('*').order('label');
    S.att.points = pts.data || [];
    S.att.perr = pts.error || null;
    var q = sb.from('attendance').select('*')
      .gte('work_day', r.first).lte('work_day', r.last)
      .order('work_day', { ascending: false })
      .limit(1000);
    if (S.att.seller !== 'all') q = q.eq('profile_id', S.att.seller);
    var res = await q;
    S.att.rows = res.data || [];
    S.att.err = res.error || null;
  }

  function sellerList() {
    return (S.users || []).filter(function (u) { return u.role_code !== 'owner' && !isDeleted(u); });
  }

  function punchCells(r, startMin, endMin) {
    var inHH = hhmm(r.check_in_at);
    var outHH = hhmm(r.check_out_at);
    var inMin = inHH ? minOf(inHH) : null;
    var outMin = outHH ? minOf(outHH) : null;
    var late = (r.late_minutes !== null && r.late_minutes !== undefined && Number.isFinite(Number(r.late_minutes)))
      ? Number(r.late_minutes)
      : (inMin === null || startMin === null ? null : Math.max(0, inMin - startMin));
    var early = (r.early_minutes !== null && r.early_minutes !== undefined && Number.isFinite(Number(r.early_minutes)))
      ? Number(r.early_minutes)
      : (outMin === null || endMin === null ? null : Math.max(0, endMin - outMin));
    return { inHH: inHH, outHH: outHH, late: late, early: early };
  }

  async function drawAttendance() {
    var b = bodyEl();
    if (!b) return;
    if (!isStaff()) {
      b.innerHTML = '<div class="card"><h2>' + T('الحضور والانصراف') + '</h2>' +
        '<p class="muted">' + esc(T('الحضور بتاعك من زرار «تسجيل حضور» فوق. الشاشة دي للمالك والهيد أوف سيلز والتيم ليدر.')) + '</p></div>';
      return;
    }
    b.innerHTML = '<div class="card"><p class="muted">' + T('بيجيب الحضور') + '…</p></div>';
    if (!S.users) await loadUsers(true);
    await loadAttendance(true);
    b = bodyEl();
    if (!b) return;
    var a = S.att;
    var hours = a.hours || {};
    var startMin = minOf(hours.work_start || '09:00');
    var endMin = minOf(hours.work_end || '18:00');
    var byId = byIdMap();
    var ptName = new Map();
    (a.points || []).forEach(function (p) { ptName.set(p.id, p.label); });
    var rows = a.rows || [];

    var tableHtml = a.err
      ? msgErr(errText(a.err))
      : (rows.length ? '<div class="att-wrap"><table class="att-table"><thead><tr>' +
          '<th>' + T('اليوم') + '</th><th>' + T('السيلز') + '</th><th>' + T('حضور') + '</th><th>' + T('انصراف') + '</th>' +
          '<th>' + T('متأخر') + '</th><th>' + T('بدري') + '</th><th>' + T('المسافة') + '</th><th>' + T('المكان') + '</th>' +
        '</tr></thead><tbody>' +
        rows.map(function (r, ri) {
          var c = punchCells(r, startMin, endMin);
          var s = byId.get(r.profile_id);
          /* att-last is the newest row: the first in the list as sorted, not a date the case
             would have to read. */
          return '<tr data-att="' + esc(r.id) + '" data-testid="att-row"' + (ri === 0 ? ' data-att-last="1"' : '') + '>' +
            '<td>' + esc(dayText(r.work_day)) + '</td>' +
            '<td>' + esc(s ? userLabel(s) : '—') + '</td>' +
            '<td' + LTR() + '>' + (c.inHH ? esc(c.inHH) : '<span class="muted">—</span>') + '</td>' +
            '<td' + LTR() + '>' + (c.outHH ? esc(c.outHH) : '<span class="muted">—</span>') + '</td>' +
            '<td data-t="late" data-late="' + (c.late === null ? '' : c.late) + '">' +
              (c.late === null ? '—' : (c.late > 0 ? '<span class="chip mini dnc">' + c.late + ' ' + T('دقيقة') + '</span>' : '<span class="chip mini ok">' + T('في الميعاد') + '</span>')) + '</td>' +
            '<td>' + (c.early === null ? '—' : (c.early > 0 ? '<span class="chip mini dnc">' + c.early + ' ' + T('دقيقة') + '</span>' : '—')) + '</td>' +
            '<td class="muted">' + (r.check_in_m !== null && r.check_in_m !== undefined ? esc(r.check_in_m) + 'م' : '—') +
              (r.check_out_m !== null && r.check_out_m !== undefined ? ' / ' + esc(r.check_out_m) + 'م' : '') + '</td>' +
            '<td class="muted">' + esc(ptName.get(r.check_in_point) || ptName.get(r.check_out_point) || '—') + '</td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>'
        : '<p class="muted">' + T('مفيش حضور') + '</p>');

    b.innerHTML =
      '<div class="card">' +
        '<div class="ppl-bar"><h2>' + T('الحضور والانصراف') + '</h2></div>' +
        '<p class="ppl-sub">' + esc(T('التسجيل من زرار «تسجيل حضور» فوق، وبيتسجل معاه الموقع والمسافة من المكتب.')) + '</p>' +
        '<div class="row">' +
          '<div><label for="ppl-a-range">' + T('المدة') + '</label>' +
            '<select id="ppl-a-range"' + (a.day ? ' disabled' : '') + '>' +
              '<option value="1"' + (!a.day && a.range === '1' ? ' selected' : '') + '>' + T('النهارده') + '</option>' +
              '<option value="7"' + (!a.day && a.range === '7' ? ' selected' : '') + '>' + T('آخر 7 أيام') + '</option>' +
              '<option value="30"' + (!a.day && a.range === '30' ? ' selected' : '') + '>' + T('آخر 30 يوم') + '</option>' +
            '</select></div>' +
          '<div><label for="ppl-a-day">' + T('أو يوم معين') + '</label><input id="ppl-a-day" type="date" value="' + esc(a.day) + '"></div>' +
          '<div><label for="ppl-a-seller">' + T('السيلز') + '</label>' +
            '<select id="ppl-a-seller"><option value="all">' + T('كل السيلز') + '</option>' +
              sellerList().map(function (s) {
                return '<option value="' + esc(s.id) + '"' + (a.seller === s.id ? ' selected' : '') + '>' + esc(userLabel(s)) + '</option>';
              }).join('') +
            '</select></div>' +
        '</div>' +
        (a.day ? '<div class="actions"><button class="ghost" type="button" data-act="clear-day">' + T('مسح اليوم') + '</button></div>' : '') +
        '<div id="ppl-a-out">' + tableHtml + '</div>' +
      '</div>' +
      lastMoveHtml(byId) +
      pointsHtml() +
      hoursHtml(hours) +
      holidaysHtml(a.hours) +
      companySettingsHtml(a.hours);

    wireAttendance();
  }

  function lastMoveHtml(byId) {
    var rows = (S.att.rows || []).slice();
    var last = new Map();
    rows.forEach(function (r) {
      var cand = [];
      if (r.check_in_at) cand.push({ at: r.check_in_at, kind: 'in', day: r.work_day, m: r.check_in_m });
      if (r.check_out_at) cand.push({ at: r.check_out_at, kind: 'out', day: r.work_day, m: r.check_out_m });
      cand.forEach(function (c) {
        var cur = last.get(r.profile_id);
        if (!cur || new Date(c.at) > new Date(cur.at)) last.set(r.profile_id, c);
      });
    });
    var list = [];
    last.forEach(function (v, k) { list.push({ id: k, v: v }); });
    list.sort(function (x, y) { return new Date(y.v.at) - new Date(x.v.at); });
    return '<div class="card" data-t="last-movement">' +
      '<div class="ppl-bar"><h2>' + T('آخر حركة لكل سيلز') + '</h2></div>' +
      (list.length
        ? '<ul class="plain">' + list.map(function (x) {
            var s = byId.get(x.id);
            return '<li class="item" data-last="' + esc(x.id) + '">' +
              '<b>' + esc(s ? userLabel(s) : '—') + '</b> ' +
              '<span class="tag">' + (x.v.kind === 'in' ? T('حضور') : T('انصراف')) + '</span> ' +
              '<span class="tag" dir="ltr">' + esc(whenText(x.v.at)) + '</span>' +
            '</li>';
          }).join('') + '</ul>'
        : '<p class="muted">' + T('مفيش حركة في المدة دي') + '</p>') +
    '</div>';
  }

  function pointsHtml() {
    var a = S.att;
    var pts = a.points || [];
    var editing = a.edit && pts.some(function (p) { return p.id === a.edit; }) ? a.edit : '';
    var pt = pts.filter(function (p) { return p.id === editing; })[0] || null;
    var canWrite = isOwner();
    return '<div class="card" data-testid="set-office">' +
      '<div class="ppl-bar"><h2>' + T('مواقع الحضور') + '</h2></div>' +
      '<p class="ppl-sub">' + esc(T('الحضور بيتقبل جوه أي نقطة شغالة. اللي موقوف مبيتقبلش.')) + '</p>' +
      (a.perr ? msgErr(errText(a.perr)) : '') +
      (pts.length
        ? '<div class="att-wrap"><table class="att-table"><thead><tr>' +
            '<th>' + T('اسم المكان') + '</th><th>' + T('خط العرض') + '</th><th>' + T('خط الطول') + '</th><th>' + T('نصف القطر (متر)') + '</th><th>' + T('الحالة') + '</th><th></th>' +
          '</tr></thead><tbody>' +
          pts.map(function (p) {
            return '<tr data-point="' + esc(p.id) + '">' +
              '<td><b>' + esc(p.label) + '</b></td>' +
              '<td class="muted" dir="ltr">' + esc(Number(p.lat).toFixed(5)) + '</td>' +
              '<td class="muted" dir="ltr">' + esc(Number(p.lng).toFixed(5)) + '</td>' +
              '<td>' + esc(p.radius_m) + ' م</td>' +
              '<td>' + (canWrite
                ? '<label class="op-act"><input type="checkbox" data-act="point-pause" data-id="' + esc(p.id) + '"' + (p.active ? ' checked' : '') + '> ' + (p.active ? T('شغال') : T('موقوف')) + '</label>'
                : (p.active ? '<span class="tag ok">' + T('شغال') + '</span>' : '<span class="tag warn">' + T('موقوف') + '</span>')) + '</td>' +
              '<td class="op-actions">' + (canWrite
                ? '<button class="ghost small" type="button" data-act="point-edit" data-id="' + esc(p.id) + '">' + T('تعديل') + '</button>' +
                  '<button class="ghost small" type="button" data-act="point-del" data-id="' + esc(p.id) + '">' + T('حذف') + '</button>'
                : '') + '</td>' +
            '</tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="msg err">' + esc(T('مفيش نقطة متحددة، الحضور مش هيشتغل لحد ما تضيف نقطة.')) + '</p>') +
      (canWrite
        ? '<h3 class="dhead" style="margin-top:14px">' + (editing ? T('تعديل نقطة') : T('إضافة نقطة')) + '</h3>' +
          '<div class="att-grid">' +
            '<div><label for="ppl-p-label">' + T('اسم المكان') + '</label><input id="ppl-p-label" type="text" value="' + esc(pt ? pt.label : '') + '" placeholder="المكتب الرئيسي"></div>' +
            '<div><label for="ppl-p-radius">' + T('نصف القطر (متر)') + '</label><input id="ppl-p-radius" type="number" min="30" step="10" value="' + (pt ? esc(pt.radius_m) : 300) + '"></div>' +
            '<div><label for="ppl-p-lat">' + T('خط العرض') + '</label><input id="ppl-p-lat" type="number" step="0.000001" value="' + (pt ? esc(pt.lat) : '') + '"></div>' +
            '<div><label for="ppl-p-lng">' + T('خط الطول') + '</label><input id="ppl-p-lng" type="number" step="0.000001" value="' + (pt ? esc(pt.lng) : '') + '"></div>' +
          '</div>' +
          '<div class="actions">' +
            '<button class="ghost small" type="button" data-act="point-geo">' + T('حدد من موقعي') + '</button>' +
            '<button class="primary small" type="button" data-act="point-save">' + (editing ? T('حفظ التعديل') : T('إضافة النقطة')) + '</button>' +
            (editing ? '<button class="ghost small" type="button" data-act="point-cancel">' + T('إلغاء') + '</button>' : '') +
          '</div>'
        : '') +
    '</div>';
  }

  /* LLD-722: the attendance tab carries the company settings it needs, not only
     the hours. The batch size is the one setting that also sits in the tools
     tab; both write through crm_settings_update with p_patch.batch_size, so
     there is one value and one rule about who may change it.
     LLD-711: nothing in this file calls crm_set_batch_size. That name is a
     recovered live object (0133:550) and there is no second writer here, so the
     save cannot answer differently from the settings screen. */
  function companySettingsHtml(hours) {
    if (!isOwner()) return '';
    var bs = (hours && hours.batch_size !== null && hours.batch_size !== undefined) ? Number(hours.batch_size) : 10;
    return '<div class="card" data-t="company-settings">' +
      '<div class="ppl-bar"><h2>' + T('إعدادات الشركة') + '</h2></div>' +
      '<p class="ppl-sub">' + esc(T('عدد الليدز في السحبة الواحدة. نفس الإعداد اللي في تاب الأدوات، والقيمة واحدة.')) + '</p>' +
      '<div class="att-grid">' +
        '<div><label for="ppl-batch">' + T('عدد الليدز في السحبة') + '</label>' +
          '<input id="ppl-batch" data-f="batch_size" data-testid="set-batch-size" type="number" min="1" max="100" step="1" value="' + esc(bs) + '"></div>' +
      '</div>' +
      '<div class="actions"><button class="primary small" type="button" data-act="save-batch">' + T('حفظ') + '</button></div>' +
    '</div>';
  }

  /* LLD-027 / LLD-1203: the holiday list the rule names, beside the work hours.
     settings.holidays is a date[] (0121:30) and nothing read or wrote it: the
     owner sets a holiday here, in the same card as the hours it changes. */
  function holidaysHtml(hours) {
    var canWrite = isOwner();
    var list = (hours && hours.holidays) || [];
    if (!Array.isArray(list)) list = [];
    return '<div class="card" data-t="holidays">' +
      '<div class="ppl-bar"><h2>' + T('أيام الأجازة') + '</h2></div>' +
      '<p class="ppl-sub">' + esc(T('الأيام دي مش أيام عمل، ومش بتتحسب عليها متأخر ولا بدري.')) + '</p>' +
      (list.length
        ? '<ul class="plain">' + list.slice().sort().map(function (d) {
            return '<li class="item">' + esc(String(d)) + (canWrite
              ? ' <button class="ghost small" type="button" data-act="holiday-del" data-day="' + esc(String(d)) + '">' + T('شيل') + '</button>' : '') + '</li>';
          }).join('') + '</ul>'
        : '<p class="muted">' + T('مفيش أيام أجازة مسجلة.') + '</p>') +
      (canWrite
        ? '<div class="att-grid"><div><label for="ppl-hol">' + T('يوم أجازة') + '</label>' +
          '<input id="ppl-hol" data-f="holiday" type="date"></div></div>' +
          '<div class="actions"><button class="primary small" type="button" data-act="holiday-add">' + T('ضيف اليوم') + '</button></div>'
        : '') +
    '</div>';
  }

  function hoursHtml(hours) {
    var canWrite = isOwner();
    var start = String((hours && hours.work_start) || '09:00').slice(0, 5);
    var end = String((hours && hours.work_end) || '18:00').slice(0, 5);
    return '<div class="card">' +
      '<div class="ppl-bar"><h2>' + T('مواعيد العمل') + '</h2></div>' +
      '<p class="ppl-sub">' + esc(T('عليها بيتحسب المتأخر والبدري في الجدول فوق.')) + '</p>' +
      '<div class="att-grid">' +
        '<div><label for="ppl-h-start">' + T('بداية اليوم') + '</label><input id="ppl-h-start" data-f="work_start" type="time" value="' + esc(start) + '"' + (canWrite ? '' : ' disabled') + '></div>' +
        '<div><label for="ppl-h-end">' + T('نهاية اليوم') + '</label><input id="ppl-h-end" data-f="work_end" type="time" value="' + esc(end) + '"' + (canWrite ? '' : ' disabled') + '></div>' +
      '</div>' +
      (canWrite ? '<div class="actions"><button class="primary small" type="button" data-act="hours-save" data-testid="set-work-hours">' + T('حفظ المواعيد') + '</button></div>' : '') +
    '</div>';
  }

  function wireAttendance() {
    var b = bodyEl();
    if (!b) return;
    var rg = document.getElementById('ppl-a-range');
    if (rg) rg.addEventListener('change', function () { S.att.range = rg.value; S.att.day = ''; drawAttendance(); });
    var dy = document.getElementById('ppl-a-day');
    if (dy) dy.addEventListener('change', function () { S.att.day = dy.value || ''; drawAttendance(); });
    var sl = document.getElementById('ppl-a-seller');
    if (sl) sl.addEventListener('change', function () { S.att.seller = sl.value || 'all'; drawAttendance(); });
    var cd = b.querySelector('[data-act="clear-day"]');
    if (cd) cd.addEventListener('click', function () { S.att.day = ''; drawAttendance(); });

    b.querySelectorAll('[data-act="point-pause"]').forEach(function (cb) {
      cb.addEventListener('change', async function () {
        var r = await sb.from('office_points').update({ active: cb.checked, updated_at: new Date().toISOString() }).eq('id', cb.dataset.id);
        if (r.error) { cb.checked = !cb.checked; return toast(errText(r.error), true); }
        toast(cb.checked ? T('النقطة شغالة') : T('النقطة اتوقفت'));
        await drawAttendance();
      });
    });
    b.querySelectorAll('[data-act="point-edit"]').forEach(function (btn) {
      btn.addEventListener('click', function () { S.att.edit = btn.dataset.id; drawAttendance(); });
    });
    var pc = b.querySelector('[data-act="point-cancel"]');
    if (pc) pc.addEventListener('click', function () { S.att.edit = ''; drawAttendance(); });
    var pg = b.querySelector('[data-act="point-geo"]');
    if (pg) pg.addEventListener('click', function () {
      if (!navigator.geolocation) return toast(T('المتصفح مش بيدعم تحديد الموقع'), true);
      pg.disabled = true;
      var t = pg.textContent;
      pg.textContent = '…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        pg.disabled = false; pg.textContent = t;
        var la = document.getElementById('ppl-p-lat'), ln = document.getElementById('ppl-p-lng');
        if (la) la.value = pos.coords.latitude.toFixed(6);
        if (ln) ln.value = pos.coords.longitude.toFixed(6);
        toast(T('امتلا الموقع، كمّل الاسم ودوس حفظ'));
      }, function () { pg.disabled = false; pg.textContent = t; toast(T('مقدرتش أجيب موقعك'), true); },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
    var ps = b.querySelector('[data-act="point-save"]');
    if (ps) ps.addEventListener('click', async function () {
      var lat = Number(val('ppl-p-lat'));
      var lng = Number(val('ppl-p-lng'));
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || !lat || !lng) {
        return toast(T('اكتب خط العرض وخط الطول، أو استخدم «حدد من موقعي».'), true);
      }
      var payload = {
        label: val('ppl-p-label') || T('فرع'),
        lat: lat,
        lng: lng,
        radius_m: Math.max(30, Number(val('ppl-p-radius')) || 300),
        updated_at: new Date().toISOString()
      };
      ps.disabled = true;
      var editing = S.att.edit;
      var r = editing
        ? await sb.from('office_points').update(payload).eq('id', editing)
        : await sb.from('office_points').insert(Object.assign({}, payload, { created_by: (S.me && S.me.id) || null }));
      ps.disabled = false;
      if (r.error) return toast(errText(r.error), true);
      S.att.edit = '';
      toast(editing ? T('اتعدلت') : T('اتضافت'));
      await drawAttendance();
    });
    b.querySelectorAll('[data-act="point-del"]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var pt = (S.att.points || []).filter(function (p) { return p.id === btn.dataset.id; })[0];
        if (!pt) return;
        if (!window.confirm(T('هتحذف النقطة') + ' «' + pt.label + '»؟')) return;
        btn.disabled = true;
        var r = await sb.from('office_points').delete().eq('id', pt.id);
        btn.disabled = false;
        if (r.error) {
          var m = String(r.error.message || '');
          if (/foreign key|23503/i.test(m)) return toast(T('النقطة مستخدمة في سجل حضور، وقّفها بدل ما تحذفها'), true);
          return toast(errText(r.error), true);
        }
        if (S.att.edit === pt.id) S.att.edit = '';
        toast(T('اتحذفت'));
        await drawAttendance();
      });
    });
    var bsave = b.querySelector('[data-act="save-batch"]');
    if (bsave) bsave.addEventListener('click', async function () {
      var v = Math.max(1, Math.min(100, Number(val('ppl-batch')) || 0));
      if (!v) return toast(T('اكتب عدد صحيح من 1 لـ 100'), true);
      bsave.disabled = true;
      /* S-PIPE-16.R5/R6 / LLD-711: crm_settings_update is the one settings
         writer and it takes batch_size for a company-wide role, writing the audit
         row itself. crm_set_batch_size exists only as a recovered live object
         (0133:550); the row names the settings function, so there is one writer
         and no second path that can answer differently. */
      var rb = await sb.rpc('crm_settings_update', { p_patch: { batch_size: v } });
      bsave.disabled = false;
      if (rb.error) {
        var mm = String(rb.error.message || '');
        if (/refused:not_yours|policy|permission/i.test(mm)) return toast(T('تغيير العدد للهيد أوف سيلز أو المالك بس'), true);
        return toast(errText(rb.error), true);
      }
      toast(T('عدد الليدز في السحبة بقى') + ' ' + v);
      await drawAttendance();
    });
    var saveHolidays = async function (list, btn) {
      btn.disabled = true;
      var r = await sb.from('settings').update({ holidays: list }).eq('id', 1);
      btn.disabled = false;
      if (r.error) {
        var m = String(r.error.message || '');
        return toast(/holidays|column|PGRST204/i.test(m) ? T('عمود الأجازات لسه مش على الداتابيز (0121)') : errText(r.error), true);
      }
      toast(T('أيام الأجازة اتحفظت'));
      await drawAttendance();
    };
    var holAdd = b.querySelector('[data-act="holiday-add"]');
    if (holAdd) holAdd.addEventListener('click', function () {
      var v = val('ppl-hol');
      if (!v) return toast(T('اختار اليوم الأول'), true);
      var list = ((S.att.hours && S.att.hours.holidays) || []).slice();
      if (list.indexOf(v) < 0) list.push(v);
      saveHolidays(list, holAdd);
    });
    b.querySelectorAll('[data-act="holiday-del"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = btn.dataset.day;
        var list = ((S.att.hours && S.att.hours.holidays) || []).filter(function (x) { return String(x) !== d; });
        saveHolidays(list, btn);
      });
    });
    var hs = b.querySelector('[data-act="hours-save"]');
    if (hs) hs.addEventListener('click', async function () {
      hs.disabled = true;
      var r = await sb.from('settings').update({
        work_start: val('ppl-h-start') || '09:00',
        work_end: val('ppl-h-end') || '18:00'
      }).eq('id', 1);
      hs.disabled = false;
      if (r.error) return toast(errText(r.error), true);
      toast(T('المواعيد اتحفظت'));
      await drawAttendance();
    });
  }

  /* ---------- the logs ----------------------------------------------------- */
  var KINDS = [
    { key: 'account', label: 'سجل الحسابات', audience: 'owner' },
    { key: 'export', label: 'سجل التصدير', audience: 'wide' },
    { key: 'distribution', label: 'سجل التوزيع', audience: 'staff' },
    { key: 'settings', label: 'سجل الإعدادات', audience: 'wide' }
  ];

  function kindsFor() {
    return KINDS.filter(function (k) {
      if (k.audience === 'owner') return isOwner();
      if (k.audience === 'wide') return isWide();
      return isStaff();
    });
  }

  async function drawLogs() {
    var b = bodyEl();
    if (!b) return;
    var kinds = kindsFor();
    if (!kinds.length) {
      b.innerHTML = '<div class="card">' + msgErr(T('السجلات دي للمالك والهيد أوف سيلز والتيم ليدر')) + '</div>';
      return;
    }
    var ok = kinds.some(function (k) { return k.key === S.log.kind; });
    if (!ok) S.log.kind = kinds[0].key;
    if (!S.users) await loadUsers(true);
    b = bodyEl();
    if (!b) return;
    b.innerHTML =
      '<div class="card" id="screen-audit">' +
        '<div class="ppl-bar"><h2>' + T('السجلات') + '</h2></div>' +
        '<div class="ppl-kinds">' + kinds.map(function (k) {
          return '<button type="button" class="sub-tab' + (k.key === S.log.kind ? ' on' : '') + '" data-kind="' + k.key + '">' + esc(T(k.label)) + '</button>';
        }).join('') + '</div>' +
        '<div class="row">' +
          '<div><label for="ppl-l-actor">' + T('اللي عملها') + '</label>' +
            '<select id="ppl-l-actor"><option value="">' + T('الكل') + '</option>' +
              (S.users || []).map(function (u) {
                return '<option value="' + esc(u.id) + '"' + (S.log.actor === u.id ? ' selected' : '') + '>' + esc(userLabel(u)) + '</option>';
              }).join('') +
            '</select></div>' +
          '<div><label for="ppl-l-from">' + T('من') + '</label><input id="ppl-l-from" type="date" value="' + esc(S.log.from) + '"></div>' +
          '<div><label for="ppl-l-to">' + T('إلى') + '</label><input id="ppl-l-to" type="date" value="' + esc(S.log.to) + '"></div>' +
        '</div>' +
        '<div class="actions">' +
          '<button class="primary small" type="button" data-act="log-apply">' + T('تطبيق') + '</button>' +
          (S.log.kind === 'settings' && window.CRM_SETTINGS_LOG && window.CRM_SETTINGS_LOG.open
            ? '<button class="ghost small" type="button" data-act="log-open">' + T('افتتح سجل الإعدادات') + '</button>' : '') +
        '</div>' +
        '<div id="ppl-l-out"><p class="muted">' + T('بيجيب السجل') + '…</p></div>' +
      '</div>';
    wireLogs();
    await loadLog();
    paintLog();
  }

  function wireLogs() {
    var b = bodyEl();
    if (!b) return;
    b.querySelectorAll('[data-kind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.log.kind = btn.dataset.kind;
        S.log.rows = null;
        drawLogs();
      });
    });
    var ap = b.querySelector('[data-act="log-apply"]');
    if (ap) ap.addEventListener('click', function () {
      S.log.actor = val('ppl-l-actor');
      S.log.from = val('ppl-l-from');
      S.log.to = val('ppl-l-to');
      S.log.rows = null;
      drawLogs();
    });
    var op = b.querySelector('[data-act="log-open"]');
    if (op) op.addEventListener('click', function () { window.CRM_SETTINGS_LOG.open(); });
  }

  async function loadLog() {
    var L = S.log;
    if (L.kind === 'settings') {
      var args = { p_limit: 300 };
      if (L.from) args.p_from = L.from;
      if (L.to) args.p_to = L.to;
      var r = await sb.rpc('crm_settings_log', args);
      L.err = r.error || null;
      L.rows = (r.data && r.data.rows) || [];
      return;
    }
    var q = sb.from('audit_log')
      .select('id, at, actor_id, action, entity, entity_id, detail')
      .eq('action', L.kind)
      .order('at', { ascending: false })
      .limit(300);
    if (L.actor) q = q.eq('actor_id', L.actor);
    if (L.from) q = q.gte('at', new Date(L.from + 'T00:00:00').toISOString());
    if (L.to) q = q.lte('at', new Date(L.to + 'T23:59:59.999').toISOString());
    var res = await q;
    L.err = res.error || null;
    L.rows = res.data || [];
  }

  function metaText(meta) {
    if (!meta || typeof meta !== 'object') return '';
    var parts = [];
    Object.keys(meta).forEach(function (k) {
      var v = meta[k];
      if (v === null || v === undefined || v === '' || typeof v === 'object') return;
      parts.push(k + ': ' + String(v));
    });
    return parts.slice(0, 4).join(' · ');
  }

  function paintLog() {
    var out = document.getElementById('ppl-l-out');
    if (!out) return;
    var L = S.log;
    if (L.err) { out.innerHTML = msgErr(errText(L.err)); return; }
    var rows = L.rows || [];
    var byId = byIdMap();
    var kind = L.kind;

    if (!rows.length) {
      var why = kind === 'distribution'
        ? T('مفيش تحويلات مسجلة. التحويل بيتسجل في السجل من الشاشة اللي بتعمل التحويل، ولسه مفيش حاجة بتكتبه.')
        : (kind === 'account' && !isOwner() ? T('سجل الحسابات لصاحب الشركة.') : T('مفيش صفوف'));
      out.innerHTML = '<p class="muted" data-t="empty">' + esc(why) + '</p>';
      return;
    }

    var head, body;
    if (kind === 'settings') {
      head = '<th>' + T('التاريخ') + '</th><th>' + T('اللي عملها') + '</th><th>' + T('الجدول') + '</th><th>' + T('الحقل') + '</th><th>' + T('قبل') + '</th><th>' + T('بعد') + '</th>';
      body = rows.map(function (x) {
        return '<tr data-kind="settings" data-row="' + esc(x.id) + '">' +
          '<td' + LTR() + '>' + esc(whenText(x.at)) + '</td>' +
          '<td>' + esc(x.actor_name || '—') + '</td>' +
          '<td>' + esc(x.entity || '—') + '</td>' +
          '<td>' + esc(x.field || '—') + '</td>' +
          '<td' + LTR() + '>' + esc(x.old_value === null ? '—' : x.old_value) + '</td>' +
          '<td' + LTR() + '>' + esc(x.new_value === null ? '—' : x.new_value) + '</td>' +
        '</tr>';
      }).join('');
    } else if (kind === 'distribution') {
      head = '<th>' + T('التاريخ') + '</th><th>' + T('من') + '</th><th>' + T('إلى') + '</th><th>' + T('العدد') + '</th><th>' + T('السبب') + '</th>';
      body = rows.map(function (x) {
        var m = (x.detail && x.detail.meta) || {};
        return '<tr data-kind="distribution" data-row="' + esc(x.id) + '">' +
          '<td' + LTR() + '>' + esc(whenText(x.at)) + '</td>' +
          '<td>' + esc(byId.get(x.actor_id) ? userLabel(byId.get(x.actor_id)) : (x.actor_id || '—')) + '</td>' +
          '<td>' + esc(m.to_seller_name || (m.to_seller && byId.get(m.to_seller) ? userLabel(byId.get(m.to_seller)) : '') || '—') + '</td>' +
          '<td>' + esc(m.count === undefined ? '—' : m.count) + '</td>' +
          '<td>' + esc(m.reason || '—') + '</td>' +
        '</tr>';
      }).join('');
    } else if (kind === 'export') {
      head = '<th>' + T('التاريخ') + '</th><th>' + T('اللي عملها') + '</th><th>' + T('التفاصيل') + '</th>';
      body = rows.map(function (x) {
        var m = (x.detail && x.detail.meta) || {};
        return '<tr data-kind="export" data-row="' + esc(x.id) + '">' +
          '<td' + LTR() + '>' + esc(whenText(x.at)) + '</td>' +
          '<td>' + esc(byId.get(x.actor_id) ? userLabel(byId.get(x.actor_id)) : (x.actor_id || '—')) + '</td>' +
          '<td>' + esc(metaText(m) || (x.detail && x.detail.field) || '—') + '</td>' +
        '</tr>';
      }).join('');
    } else {
      head = '<th>' + T('التاريخ') + '</th><th>' + T('اللي عملها') + '</th><th>' + T('الجدول') + '</th><th>' + T('الحقل') + '</th><th>' + T('قبل') + '</th><th>' + T('بعد') + '</th>';
      body = rows.map(function (x) {
        var d = x.detail || {};
        return '<tr data-kind="account" data-row="' + esc(x.id) + '">' +
          '<td' + LTR() + '>' + esc(whenText(x.at)) + '</td>' +
          '<td>' + esc(byId.get(x.actor_id) ? userLabel(byId.get(x.actor_id)) : (x.actor_id || '—')) + '</td>' +
          '<td>' + esc(x.entity || '—') + '</td>' +
          '<td>' + esc(d.field || '—') + '</td>' +
          '<td' + LTR() + '>' + esc(d.old_value === null || d.old_value === undefined ? '—' : d.old_value) + '</td>' +
          '<td' + LTR() + '>' + esc(d.new_value === null || d.new_value === undefined ? '—' : d.new_value) + '</td>' +
        '</tr>';
      }).join('');
    }

    out.innerHTML = '<div class="dtable-wrap"><table class="dtable"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  /* ---------- the public surface -------------------------------------------
     The shell owns the tabs (LLD 5.1). Three mounts, one per home:
       CRM_PEOPLE.renderUsers(host)        -> the users tab      (#screen-users)
       CRM_PEOPLE.renderAttendance(host)   -> the attendance tab (#screen-attendance)
       CRM_PEOPLE.renderLogs(host, kind)   -> a data sub-tab     (#screen-audit)
     CRM_PEOPLE.mount(host, which, kind) is the same thing by name.
     Set window.CRM_PEOPLE_REGISTER_IN_TOOLS = true before this file loads only
     if the owner wants the three surfaces gathered under أدوات as well; the
     design does not ask for that, so it is off.                              */
  function renderUsers(host) { return mount(host, 'users'); }
  function renderAttendance(host) { return mount(host, 'att'); }
  function renderLogs(host, kind) { return mount(host, 'logs', kind); }

  function registerInTools() {
    if (window.CRM_PEOPLE_REGISTER_IN_TOOLS !== true) return false;
    if (typeof window.CRM_REGISTER_MODULE !== 'function') return false;
    return window.CRM_REGISTER_MODULE({
      key: 'people',
      label: T('الناس والحضور'),
      icon: 'users',
      scope: 'both',
      rail: false,
      render: function (host) { return mount(host, S.tab || 'users'); }
    });
  }

  var tries = 0;
  function tryRegister() {
    if (registerInTools()) return;
    if (window.CRM_PEOPLE_REGISTER_IN_TOOLS !== true) return;
    tries++;
    if (tries < 60) setTimeout(tryRegister, 250);
  }

  function boot() {
    ensureStyle();
    tryRegister();
    var last = lang();
    setInterval(function () {
      if (lang() !== last) {
        last = lang();
        remount();
      }
    }, 2500);
  }

  window.CRM_PEOPLE = {
    version: '20261230-02',
    mount: mount,
    renderUsers: renderUsers,
    renderAttendance: renderAttendance,
    renderLogs: renderLogs,
    refresh: function () {
      S.ready = false; S.users = null; S.att.rows = null; S.log.rows = null;
      return loadMe(true).then(function () { remount(); });
    }
  };

  function safeBoot() {
    try { boot(); } catch (e) { window.__crmPeopleErr = String((e && e.stack) || e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
