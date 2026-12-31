/* ============================================================================
   crm-admin.js  -  management views and reporting (H6: O-PIPE, O-OVER, O-KPI,
   O-DATA, O-AUDIT, O-OPS, O-PERF)

   One self-mounting file: no app.js, index.html or styles.css edit. It adds a
   strip to the البيانات pane for owner, head of sales and team lead, and
   renders five screens from the live database:

     نظرة عامة  overview, rollup, pool wait, exceptions        (O-OVER)
     أرقام      range, per-seller KPIs, funnel, result mix      (O-KPI)
     الجدول     filters, count, sort, page, CSV, labels         (O-DATA)
     التدقيق    lead trail, account, export, distribution, log  (O-AUDIT)
     التشغيل    settings, backups, errors, retention            (O-OPS)

   Every number is read from the database at render time; nothing is a
   placeholder. Where a requirement needs something the database does not have
   (targets, an error table), the screen says so in one line instead of
   inventing a number.
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.CRM_CONFIG || {};
  if (!CFG.url || !CFG.anonKey || !window.supabase || !window.supabase.createClient) return;

  var sb = window.supabase.createClient(CFG.url, CFG.anonKey, {
    auth: {
      detectSessionInUrl: false, persistSession: true, autoRefreshToken: true,
      lock: function (n, t, fn) { return fn(); }
    }
  });

  var PAGE = 1000, HARD_CAP = 40000;
  var S = {
    me: null, role: null, ready: false, open: false, tab: 'over', hostEl: null,
    sellers: [], teamIds: null, busy: false,
    range: { key: '7', from: null, to: null },
    /* O-KPI-06.R2: the comparison's two sides. assumption: each side defaults to a Cairo calendar month because the rule names no default. */
    cmp: { a: '', b: '', sellerA: '', sellerB: '' },
    data: { page: 0, size: 50, sort: 'entered_at', dir: 'desc', count: null, rows: [],
            f: { from: '', to: '', status: '', seller: '', label: '', dnc: '', q: '' },
            cols: null },
    last: {}
  };

  var EN = {
    'إدارة': 'Management',
    'نظرة عامة': 'Overview',
    'أرقام': 'Numbers',
    'الجدول': 'Table',
    'التدقيق': 'Audit',
    'التشغيل': 'Operations',
    'رجوع': 'Back',
    'محتاج تسجيل دخول': 'Sign in first',
    'الشاشة دي للمالك والهيد أوف سيلز والتيم ليد': 'This screen is for the owner, head of sales and team leads',
    'بيقرأ': 'Reading',
    'مفيش بيانات': 'No data',
    'البول': 'Pool',
    'مكالمات الأسبوع': "This week's calls",
    'متأهلين الأسبوع': 'Qualified this week',
    'ميتنجز الأسبوع': "This week's meetings",
    'باتشات مفتوحة': 'Open batches',
    'ليدز متوزعة': 'Owned leads',
    'أحدث 5 ليدز': 'Newest 5 leads',
    'افتح في الجدول': 'Open in the table',
    'بالتيم': 'By team',
    'بالبائع': 'By seller',
    'البول العام': 'General pool',
    'انتظار البول': 'Pool waiting',
    'أقدم ليد في البول': 'Oldest lead in the pool',
    'عمره بالأيام': 'Age in days',
    'محدش سحبهم': 'Never pulled',
    'محدش كلمهم': 'Never called',
    'الاستثناءات': 'Exceptions',
    'متابعات متأخرة': 'Late follow-ups',
    'بائعين من غير مكالمات النهاردة': 'Sellers with no calls today',
    'ميتنجز فاتت من غير تسجيل': 'Meetings past and unheld',
    'المدة': 'Range',
    'النهاردة': 'Today',
    'آخر 7 أيام': 'Last 7 days',
    'آخر 30 يوم': 'Last 30 days',
    'مخصص': 'Custom',
    'من': 'From',
    'إلى': 'To',
    'تطبيق': 'Apply',
    'البائع': 'Seller',
    'الباتشات': 'Batches',
    'ليدز مختلفة': 'Distinct leads',
    'اتجاوب عليهم': 'Answered',
    'متأهل': 'Qualified',
    'متابعات': 'Follow-ups',
    'ميتنجز': 'Meetings',
    'ميتنجز حصلت': 'Held meetings',
    'الإجمالي': 'Total',
    'الشركة': 'Company',
    'المرحلة': 'Stage',
    'العدد': 'Count',
    'النسبة': 'Rate',
    'مزيج النتائج': 'Result mix',
    'سحب': 'Pulled',
    'ميتنج': 'Meeting',
    'بيعة': 'Sale',
    'بحث': 'Search',
    'الحالة': 'Status',
    'الليبل': 'Label',
    'ممنوع': 'DNC',
    'الكل': 'All',
    'أيوه': 'Yes',
    'لأ': 'No',
    'مسح الفلاتر': 'Clear filters',
    'حفظ الفلتر': 'Save filter',
    'اسم الفلتر': 'Filter name',
    'الفلتر اتحفظ': 'Filter saved',
    'تصدير CSV': 'Export CSV',
    'الصفوف': 'Rows',
    'صفحة': 'Page',
    'السابق': 'Previous',
    'التالي': 'Next',
    'الاسم': 'Name',
    'التليفون': 'Phone',
    'التاريخ': 'Date',
    'المصدر': 'Source',
    'ملاحظة': 'Note',
    'الوقت': 'Time',
    'الشخص': 'Person',
    'التغيير': 'Change',
    'من قيمة': 'From',
    'لقيمة': 'To',
    'الليد': 'Lead',
    'دور على ليد': 'Find a lead',
    'سجل الليد': "Lead's trail",
    'سجل الحسابات': 'Account log',
    'سجل التصدير': 'Export log',
    'سجل التوزيع': 'Distribution log',
    'سجل الإعدادات': 'Settings log',
    'الإعدادات': 'Settings',
    'النسخ الاحتياطي': 'Backups',
    'الأخطاء': 'Errors',
    'الاحتفاظ': 'Retention',
    'الحجم': 'Size',
    'البصمة': 'Checksum',
    'الحالة': 'State',
    'ملف': 'File',
    'شهور': 'months',
    'نوع': 'Kind',
    'إعداد': 'Setting',
    'القيمة': 'Value',
    'محتاج جدول أهداف على السيرفر': 'Needs a targets table on the server',
    'مفيش جدول أخطاء على السيرفر لسه': 'No error table on the server yet',
    'من سجل الأحداث': 'from the event log',
    'من محاولات الشهر': 'from the attempts in the range',
    'حمل': 'Load',
    'تم التصدير': 'Exported',
    'الأهداف': 'Targets',
    'التارجت': 'Target',
    'الفعلي': 'Actual',
    'الشهر': 'Month',
    'النطاق': 'Scope',
    'المقياس': 'Metric',
    'قيمة التارجت': 'Target value',
    'حفظ': 'Save',
    'تعديل': 'Edit',
    'الشركة كلها': 'Whole company',
    'مكالمات': 'Calls',
    'وحدات': 'Units',
    'إيراد': 'Revenue',
    'الخطأ مش بيتعدل ولا بيتمسح': 'A fault cannot be edited or deleted',
    'النوع': 'Kind',
    'الرسالة': 'Message',
    'البيانات': 'Context',
    'النسخة': 'Build'
  };
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function num(n) { return (n === null || n === undefined || isNaN(n)) ? '0' : Number(n).toLocaleString('en-US'); }
  function pct(a, b) { if (!b) return '—'; return (Math.round((a / b) * 1000) / 10) + '%'; }
  function dt(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('en-GB', {
        timeZone: 'Africa/Cairo', day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return String(iso); }
  }
  function day(iso) { var s = dt(iso); return s.length > 10 ? s.slice(0, 10) : s; }
  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) { return; }
    el.textContent = msg; el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  /* Cairo wall clock -> UTC instants. Egypt changes offset, so ask Intl. */
  function cairoOffsetMin(d) {
    try {
      var s = d.toLocaleString('en-US', { timeZone: 'Africa/Cairo', timeZoneName: 'shortOffset' });
      var m = /GMT([+-]\d{1,2})(?::(\d{2}))?/.exec(s);
      if (m) return parseInt(m[1], 10) * 60 + (m[2] ? parseInt(m[2], 10) * (parseInt(m[1], 10) < 0 ? -1 : 1) : 0);
    } catch (e) {}
    return 120;
  }
  function cairoYmd(d) {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    return p;
  }
  function ymdStart(ymd) {
    var guess = new Date(ymd + 'T00:00:00Z');
    var off = cairoOffsetMin(guess);
    return new Date(guess.getTime() - off * 60000).toISOString();
  }
  function ymdAdd(ymd, n) {
    var d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function rangeBounds(key, from, to) {
    var today = cairoYmd(new Date());
    if (key === 'today') return { from: ymdStart(today), to: ymdStart(ymdAdd(today, 1)), label: T('النهاردة') };
    /* LLD-954 / O-KPI-01.R1: today starts at midnight in Cairo, and the 7 and 30
       day windows count back from NOW rather than from a calendar week or from
       today's midnight. This used to count calendar days, which made the KPI
       screen's "7" mean 168 hours on the team screen and up to 8 days here. */
    if (key === '7') return { from: new Date(Date.now() - 7 * 86400000).toISOString(), to: new Date().toISOString(), label: T('آخر 7 أيام') };
    if (key === '30') return { from: new Date(Date.now() - 30 * 86400000).toISOString(), to: new Date().toISOString(), label: T('آخر 30 يوم') };
    var f = from || ymdAdd(today, -6), t2 = to || today;
    return { from: ymdStart(f), to: ymdStart(ymdAdd(t2, 1)), label: f + ' → ' + t2, fromYmd: f, toYmd: t2 };
  }

  /* paged read: never silently truncated, always counted */
  async function fetchAll(table, cols, apply, cap) {
    var out = [], page = 0, limit = cap || HARD_CAP;
    for (;;) {
      var q = sb.from(table).select(cols).range(page * PAGE, page * PAGE + PAGE - 1);
      if (apply) q = apply(q);
      var r = await q;
      if (r.error) throw r.error;
      var got = r.data || [];
      out = out.concat(got);
      if (got.length < PAGE) break;
      if (out.length >= limit) break;
      page++;
      if (page > 60) break;
    }
    return out;
  }
  async function countOf(table, apply) {
    var q = sb.from(table).select('id', { count: 'exact', head: true });
    if (apply) q = apply(q);
    var r = await q;
    if (r.error) return null;
    return r.count;
  }
  async function rpc(fn, args) {
    var r = await sb.rpc(fn, args || {});
    if (r.error) throw r.error;
    return r.data;
  }

  async function loadMe() {
    if (S.ready && S.me) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles').select('id, full_name, role_code, team_lead_id, active').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
      if (S.role === 'team_lead') {
        var t = await sb.from('profiles').select('id').eq('team_lead_id', uid);
        S.teamIds = (t.data || []).map(function (x) { return x.id; });
        if (!S.teamIds.length) S.teamIds = ['00000000-0000-0000-0000-000000000000'];
      }
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }
  function isCompany() { return S.role === 'owner' || S.role === 'head_of_sales'; }
  function allowed() { return isCompany() || S.role === 'team_lead'; }
  /* one place that applies the reader's scope to a leads query */
  function scopeLeads(q) {
    if (isCompany()) return q;
    return q.in('owner_id', S.teamIds || []);
  }
  function inScope(ids) {
    if (isCompany()) return true;
    return (S.teamIds || []).indexOf(ids) >= 0;
  }
  async function sellers() {
    if (S.sellers.length) return S.sellers;
    var r = await sb.from('profiles').select('id, full_name, username, role_code, team_lead_id, active').order('full_name');
    S.sellers = r.data || [];
    return S.sellers;
  }
  function sellerName(id) {
    var s = (S.sellers || []).filter(function (x) { return x.id === id; })[0];
    return s ? (s.full_name || s.username) : '—';
  }

  /* ---- shared bits ------------------------------------------------------ */
  function card(title, bodyHtml, extra) {
    return '<div class="card"' + (extra || '') + '><div class="dbar"><h2>' + esc(title) + '</h2></div>' + bodyHtml + '</div>';
  }
  function tableHtml(headers, rows, testid) {
    if (!rows.length) return '<p class="muted" data-testid="' + (testid || '') + '-empty">' + T('مفيش بيانات') + '</p>';
    return '<div class="dtable-wrap"><table class="dtable"' + (testid ? ' data-testid="' + testid + '"' : '') + '><thead><tr>' +
      headers.map(function (h) { return '<th>' + esc(T(h)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) {
          var ltr = (typeof c === 'number') || /^[\d\s.,%:+\-]+$/.test(String(c === null || c === undefined ? '' : c));
          return '<td' + (ltr ? ' dir="ltr" style="text-align:start"' : '') + '>' + (c === null || c === undefined ? '—' : esc(c)) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function tile(label, value, testid, hint, hook) {
    return '<div class="card"' + (hook ? ' data-t="' + hook + '"' : '') + ' style="min-width:150px"><p class="muted" style="margin:0">' + esc(T(label)) + '</p>' +
      '<div style="font-size:26px;font-weight:700" data-testid="' + testid + '" dir="ltr" style="text-align:start">' + esc(value) + '</div>' +
      (hint ? '<p class="muted" style="margin:0;font-size:12px">' + esc(hint) + '</p>' : '') + '</div>';
  }

  /* ---- the figure layer -------------------------------------------------
     Every figure the screens show goes through one call: figure(key, args).
     Today each key computes from the tables; when the design's read functions
     land (crm_overview, crm_kpi_*, crm_data_page, crm_audit_page,
     crm_lead_trail, crm_exceptions) the same key calls the RPC and the screens
     do not change. A PGRST202 turns that key off for the session and the local
     path answers, so a half-applied migration never blanks a screen. */
  var RPC_READY = {};
  var RPC_MAP = {
    overview: { fn: 'crm_overview', args: function () { return { p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id) }; } },
    /* LLD-573: crm_kpi_seller(p_from, p_to, p_scope, p_id) declares no p_seller, so
       the call answered PGRST202 and the key always fell back to the screen. */
    kpiSeller: { fn: 'crm_kpi_seller', args: function (a) { return { p_from: a.from, p_to: a.to, p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id) }; } },
    kpiCompany: { fn: 'crm_kpi_company', args: function (a) { return { p_from: a.from, p_to: a.to }; } },
    funnel: { fn: 'crm_kpi_funnel', args: function (a) { return { p_from: a.from, p_to: a.to, p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id) }; } },
    mix: { fn: 'crm_kpi_mix', args: function (a) { return { p_from: a.from, p_to: a.to, p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id) }; } },
    exceptions: { fn: 'crm_exceptions', args: function () { return { p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id) }; } },
    /* LLD-076: crm_audit_page(p_action, p_cursor, p_limit, p_actor, p_from, p_to).
       This sent p_kind, a parameter the function does not declare, so the call
       answered PGRST202 and the screen silently used the local table read. */
    audit: { fn: 'crm_audit_page', args: function (a) {
      return { p_action: a.kind || null, p_cursor: null, p_limit: 100, p_actor: a.actor || null, p_from: a.from || null, p_to: a.to || null };
    } },
    trail: { fn: 'crm_lead_trail', args: function (a) { return { p_lead: a.lead, p_actor: a.actor || null, p_from: a.from || null, p_to: a.to || null }; } },
    /* O-KPI-05.R1 / LLD-574, LLD-1302: the design's four functions answer this
       key. Nothing here computes a figure; it only puts their answers in the
       shape the screen already reads, and a failure falls back to LOCAL.kpi. */
    kpi: {
      compose: async function (a) {
        var scope = isCompany() ? 'company' : 'team';
        var sid = isCompany() ? null : (S.me && S.me.id);
        var seller = await rpc('crm_kpi_seller', { p_from: a.from, p_to: a.to, p_scope: scope, p_id: sid });
        var fnl = await rpc('crm_kpi_funnel', { p_from: a.from, p_to: a.to, p_scope: scope, p_id: sid });
        var mx = await rpc('crm_kpi_mix', { p_from: a.from, p_to: a.to, p_scope: scope, p_id: sid });
        if (!seller || !seller.rows) throw new Error('crm_kpi_seller answered no rows');
        var perSellerMix = {};
        (mx && mx.rows || []).forEach(function (r) {
          var k = r.name_ar || r.status_code || '';
          if (!k) return;
          perSellerMix[r.seller_id] = perSellerMix[r.seller_id] || {};
          perSellerMix[r.seller_id][k] = (perSellerMix[r.seller_id][k] || 0) + (Number(r.count) || 0);
        });
        var rows = (seller.rows || []).map(function (r) {
          return {
            id: r.seller_id, name: r.full_name || sellerName(r.seller_id),
            calls: r.calls || 0, batches: r.batches || 0, leads: r.leads || 0,
            answered: r.answered || 0, qualified: r.qualified || 0, fu: r.followups || 0,
            meetings: r.meetings || 0, held: r.held || 0, sales: r.sales || 0,
            stopped: r.state === 'stopped' || r.state === 'inactive' || r.state === false,
            openBatches: r.open_batch_leads || 0,
            mix: perSellerMix[r.seller_id] || {}
          };
        });
        var t = seller.totals || {};
        var total = {
          calls: t.calls || 0, batches: t.batches || 0, leads: t.leads || 0, answered: t.answered || 0,
          qualified: t.qualified || 0, fu: t.followups || 0, meetings: t.meetings || 0,
          held: t.held || 0, sales: t.sales || 0
        };
        var FKEY = { pulled: 'سحب', answered: 'اتجاوب عليهم', followup: 'متابعات', meeting: 'ميتنج', held: 'ميتنجز حصلت', sale: 'بيعة' };
        var funnel = ((fnl && fnl.steps) || []).map(function (st) {
          var rate = st.rate_from_pulled === null || st.rate_from_pulled === undefined ? '—' : (Math.round(st.rate_from_pulled * 1000) / 10) + '%';
          return [FKEY[st.key] || st.key, st.count, rate];
        });
        var mixMap = {};
        Object.keys(perSellerMix).forEach(function (k) {
          Object.keys(perSellerMix[k]).forEach(function (n) { mixMap[n] = (mixMap[n] || 0) + perSellerMix[k][n]; });
        });
        var mix = Object.keys(mixMap).sort(function (x, y) { return mixMap[y] - mixMap[x]; }).map(function (k) { return [k, mixMap[k]]; });
        S.kpiLocal = false;
        return { rows: rows, total: total, funnel: funnel, mix: mix, pool: (seller.pool && seller.pool.size) || 0 };
      }
    },
    targets: { fn: null },
    faults: { fn: null }
  };
  var LOCAL = {};
  var SRC = {};   /* which path answered for a key: 'rpc' or 'local' */
  async function figure(key, a) {
    a = a || {};
    var m = RPC_MAP[key];
    if (m && m.compose && RPC_READY[key] !== false) {
      try {
        var c = await m.compose(a);
        if (c) { RPC_READY[key] = true; SRC[key] = 'rpc'; return c; }
      } catch (e) { RPC_READY[key] = false; }
    }
    if (m && m.fn && RPC_READY[key] !== false) {
      try {
        var r = await sb.rpc(m.fn, m.args(a));
        if (!r.error) { RPC_READY[key] = true; SRC[key] = 'rpc'; return r.data; }
        if (/PGRST202|Could not find the function|parameter/i.test(r.error.message || '')) RPC_READY[key] = false;
      } catch (e) { RPC_READY[key] = false; }
    }
    SRC[key] = 'local';
    return LOCAL[key](a);
  }

  /* ---- O-OVER: the overview -------------------------------------------- */
  LOCAL.overview = async function () {
    var b = rangeBounds('7');
    var todayStart = ymdStart(cairoYmd(new Date()));
    var sellerList = await sellers();
    var teamFilter = isCompany() ? null : (S.teamIds || []);
    /* the team's figures count work, not fixtures: is_test is the generated «QA %» column,
       so a QA lead drops out of the pool figure, the owned figure and the newest five, and a
       team lead's numbers stop moving when the suite runs */
    function leadQ(q) { q = q.eq('is_test', false); return teamFilter ? q.in('owner_id', teamFilter) : q; }

    /* O-OVER-01.R1: the pool figure here is the one the KPI screen shows, so the
       two screens cannot disagree: an unassigned lead, not the pool_flag copy. */
    var poolCount = await countOf('leads', function (q) { return leadQ(q).is('owner_id', null); });
    var callsWeek = await countOf('attempts', function (q) {
      q = q.gte('attempted_at', b.from).lt('attempted_at', b.to).is('voided_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var meetingsWeek = await countOf('meetings', function (q) {
      q = q.gte('scheduled_at', b.from).lt('scheduled_at', b.to);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var openBatches = await countOf('batches', function (q) {
      q = q.is('closed_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var ownedLeads = await countOf('leads', function (q) { return leadQ(q).not('owner_id', 'is', null); });

    var QUAL = ['interested', 'qualified', 'meeting_set', 'meeting_held', 'future_potential', 'callback'];
    var evq = await fetchAll('lead_events', 'id, lead_id, at, event_type, to_value, actor_id', function (q) {
      return q.gte('at', b.from).lt('at', b.to);
    }, 20000);
    var qualifiedLeads = {};
    evq.forEach(function (e) {
      if (QUAL.indexOf(String(e.to_value || '')) < 0) return;
      if (teamFilter && e.actor_id && teamFilter.indexOf(e.actor_id) < 0) return;
      qualifiedLeads[e.lead_id] = true;
    });

    var newestR = await leadQ(sb.from('leads').select('id, full_name, phone_e164, entered_at, owner_id, project, pool_flag'))
      .order('entered_at', { ascending: false }).limit(5);

    var att = await fetchAll('attempts', 'id, lead_id, seller_id, attempted_at, outcome, voided_at', function (q) {
      q = q.gte('attempted_at', b.from).lt('attempted_at', b.to).is('voided_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var bySeller = {};
    att.forEach(function (a) {
      var k = a.seller_id || '—';
      bySeller[k] = bySeller[k] || { calls: 0, leads: {}, answered: {} };
      bySeller[k].calls++;
      bySeller[k].leads[a.lead_id] = true;
      if (a.outcome && a.outcome !== 'no_answer') bySeller[k].answered[a.lead_id] = true;
    });
    var rollup = Object.keys(bySeller).map(function (k) {
      return [sellerName(k), bySeller[k].calls, Object.keys(bySeller[k].leads).length, Object.keys(bySeller[k].answered).length];
    }).sort(function (a, c) { return c[1] - a[1]; });

    var teams = [];
    if (isCompany()) {
      var leads = await fetchAll('leads', 'id, owner_id', null);
      var byTeam = {};
      leads.forEach(function (l) {
        var sv = sellerList.filter(function (x) { return x.id === l.owner_id; })[0];
        var k = sv && sv.team_lead_id ? sv.team_lead_id : 'pool';
        byTeam[k] = byTeam[k] || { leads: {}, calls: 0 };
        byTeam[k].leads[l.id] = true;
      });
      att.forEach(function (a) {
        var sv = sellerList.filter(function (x) { return x.id === a.seller_id; })[0];
        var k = sv && sv.team_lead_id ? sv.team_lead_id : 'pool';
        if (!byTeam[k]) byTeam[k] = { leads: {}, calls: 0 };
        byTeam[k].calls++;
      });
      teams = Object.keys(byTeam).map(function (k) {
        return [k === 'pool' ? T('البول العام') : sellerName(k), Object.keys(byTeam[k].leads).length, byTeam[k].calls];
      }).sort(function (a, c) { return c[1] - a[1]; });
    }

    var poolLeads = await fetchAll('leads', 'id, entered_at, pool_entered_at, pull_count, attempt_count, pool_flag', function (q) {
      return leadQ(q).eq('pool_flag', true);
    });
    var now = Date.now(), oldest = 0, neverPulled = 0, neverCalled = 0;
    poolLeads.forEach(function (l) {
      var t = l.pool_entered_at || l.entered_at;
      if (t) { var age = (now - new Date(t).getTime()) / 86400000; if (age > oldest) oldest = age; }
      if (!l.pull_count) neverPulled++;
      if (!l.attempt_count) neverCalled++;
    });

    var late = await fetchAll('lead_state', 'lead_id, callback_at, status_code', function (q) {
      return q.lt('callback_at', new Date().toISOString()).not('callback_at', 'is', null);
    });
    var lateRows = [];
    if (late.length) {
      var ids = late.map(function (x) { return x.lead_id; }).slice(0, 200);
      var owners = await fetchAll('leads', 'id, owner_id, full_name', function (q) { return leadQ(q).in('id', ids); });
      var ownMap = {};
      owners.forEach(function (o) { ownMap[o.id] = o; });
      late.forEach(function (x) {
        if (ownMap[x.lead_id]) lateRows.push([ownMap[x.lead_id].full_name, sellerName(ownMap[x.lead_id].owner_id), dt(x.callback_at)]);
      });
    }
    var todayCalls = await fetchAll('attempts', 'seller_id', function (q) {
      q = q.gte('attempted_at', todayStart).is('voided_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var calledToday = {};
    todayCalls.forEach(function (a) { calledToday[a.seller_id] = true; });
    var silent = sellerList.filter(function (sv) {
      if (sv.role_code !== 'seller' || sv.active === false) return false;
      if (teamFilter && teamFilter.indexOf(sv.id) < 0) return false;
      return !calledToday[sv.id];
    }).map(function (sv) { return sv.full_name || sv.username; });
    var pastMeetings = await fetchAll('meetings', 'id, lead_id, scheduled_at, held, seller_id', function (q) {
      q = q.lt('scheduled_at', new Date().toISOString()).eq('held', false);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var st = (await sb.from('settings').select('lock_hours').limit(1)).data || [];
    var lockHours = (st[0] && st[0].lock_hours) || 48;
    var longOpen = await fetchAll('batches', 'id, seller_id, opened_at, size', function (q) {
      q = q.is('closed_at', null).lt('opened_at', new Date(Date.now() - lockHours * 3600000).toISOString());
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });

    return {
      pool: poolCount, calls: callsWeek, qualified: Object.keys(qualifiedLeads).length, meetings: meetingsWeek,
      openBatches: openBatches, owned: ownedLeads, newest: newestR.data || [], rollup: rollup, teams: teams,
      poolWait: { count: poolLeads.length, oldest: Math.round(oldest * 10) / 10, neverPulled: neverPulled, neverCalled: neverCalled },
      exceptions: {
        late: lateRows, silent: silent, pastMeetings: pastMeetings.length, longOpen: longOpen.length, lockHours: lockHours,
        /* O-OVER-03.R1: every case opens the rows behind it, the never-pulled
           one included */
        neverPulledRows: poolLeads.filter(function (l) { return !l.pull_count; }).slice(0, 15).map(function (l) {
          return [l.id ? String(l.id).slice(0, 8) : '—', dt(l.pool_entered_at || l.entered_at)];
        }),
        /* O-OVER-03.R1: five cases, each opening its rows. The two that used to
           be a count only are read here as rows, from the same query that
           already counted them. */
        pastMeetingRows: pastMeetings.slice(0, 15).map(function (m) {
          return [m.lead_id ? String(m.lead_id).slice(0, 8) : '—', sellerName(m.seller_id), dt(m.scheduled_at)];
        }),
        longOpenRows: longOpen.slice(0, 15).map(function (b) {
          return [String(b.id).slice(0, 8), sellerName(b.seller_id), b.size === null || b.size === undefined ? '—' : b.size, dt(b.opened_at)];
        })
      }
    };
  };

  async function drawOverview(host) {
    host.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    var F = await figure('overview');
    var html = '';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
      tile('البول', num(F.pool), 'admin-over-pool', '', 'pool') +
      tile('مكالمات الأسبوع', num(F.calls), 'admin-over-calls', '', 'week-calls') +
      tile('متأهلين الأسبوع', num(F.qualified), 'admin-over-qualified', '', 'qualified') +
      tile('ميتنجز الأسبوع', num(F.meetings), 'admin-over-meetings', '', 'week-meetings') +
      tile('باتشات مفتوحة', num(F.openBatches), 'admin-over-open-batches', '', 'open-batches') +
      tile('ليدز متوزعة', num(F.owned), 'admin-over-owned', '', 'owned') + '</div>';

    html += card('أحدث 5 ليدز', '<div data-t="newest-leads">' + tableHtml(['الاسم', 'التليفون', 'المصدر', 'دخل امتى'], (F.newest || []).map(function (l) {
      return [l.full_name, l.phone_e164, l.project || (l.pool_flag ? T('البول') : '—'), dt(l.entered_at)];
    }), 'admin-over-newest') + '</div>' + '<div class="actions" style="margin-top:8px"><button type="button" class="primary small" data-act="to-data" data-testid="admin-over-to-data">' + T('افتح في الجدول') + '</button></div>');

    html += card('بالبائع', tableHtml(['البائع', 'مكالمات الأسبوع', 'ليدز مختلفة', 'اتجاوب عليهم'], F.rollup || [], 'admin-over-rollup'));
    if (F.teams && F.teams.length) {
      /* O-KPI-01.R3 / LLD-636: the company figure is not the sum of the team
         rows, so it is shown beside them and labelled as distinct. */
      var teamRows = [[T('الشركة') + ' · ' + T('مختلفة مش مجموع'), F.owned, F.calls]].concat(F.teams);
      html += card('بالتيم', tableHtml(['البالتيم', 'ليدز', 'مكالمات الأسبوع'], teamRows, 'admin-over-teams'), ' data-t="team-rollup"');
    }

    html += card('انتظار البول', '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      tile('ليد في البول', num(F.poolWait.count), 'admin-over-pool-count') +
      tile('أقدم ليد في البول', F.poolWait.oldest ? F.poolWait.oldest + ' ' + T('عمره بالأيام') : '0', 'admin-over-pool-oldest', '', 'pool-age') +
      tile('محدش سحبهم', num(F.poolWait.neverPulled), 'admin-over-never-pulled', '', 'never-pulled') +
      tile('محدش كلمهم', num(F.poolWait.neverCalled), 'admin-over-never-called', '', 'never-called') + '</div>');

    /* LLD-1173 / LLD-724: the five cases the design names, each a [data-case] with
       its own count, the rows it has, and its own empty state. Three of the five
       carry rows (late follow-ups, sellers with no calls today, leads never
       pulled); the two that need a per-row read this screen does not make are
       counts, and they say so instead of showing an empty list. */
    var exc = F.exceptions || {};
    var caseBlock = function (key, title, count, body) {
      return '<div data-case="' + key + '" style="margin:0 0 10px">' +
        '<p class="muted" style="margin:0 0 6px">' + esc(T(title)) + ': ' + num(count) + '</p>' +
        (body || '<p class="muted">' + T('مفيش') + '</p>') + '</div>';
    };
    html += card('الاستثناءات',
      caseBlock('late', 'متابعات متأخرة', (exc.late || []).length,
        (exc.late || []).length ? tableHtml(['الليد', 'البائع', 'الوقت'], exc.late.slice(0, 15), 'admin-exceptions-late') : '') +
      caseBlock('silent', 'بائعين من غير مكالمات النهاردة', (exc.silent || []).length,
        (exc.silent || []).length ? '<ul class="xlist">' + exc.silent.slice(0, 20).map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') +
      caseBlock('never-pulled', 'ليدز محدش سحبهم', (F.poolWait || {}).neverPulled || 0,
        (exc.neverPulledRows || []).length ? tableHtml(['الليد', 'دخل البول'], exc.neverPulledRows, 'admin-exceptions-never-pulled') : '') +
      caseBlock('past-meetings', 'ميتنجز فاتت من غير تسجيل', exc.pastMeetings || 0,
        (exc.pastMeetingRows || []).length ? tableHtml(['الليد', 'البائع', 'الميعاد'], exc.pastMeetingRows, 'admin-exceptions-past-meetings') : '') +
      caseBlock('long-open', 'باتشات مفتوحة أطول من ' + (exc.lockHours || 0) + 'h', exc.longOpen || 0,
        (exc.longOpenRows || []).length ? tableHtml(['الباتش', 'البائع', 'الحجم', 'اتفتحت'], exc.longOpenRows, 'admin-exceptions-long-open') : ''),
      ' data-testid="admin-exceptions"');

    host.innerHTML = html;
    var toData = host.querySelector('[data-act="to-data"]');
    if (toData) toData.addEventListener('click', function () { openTab('data'); });
  }

  /* ---- O-KPI: numbers --------------------------------------------------- */
  function rangeBar(idPrefix) {
    var r = S.range;
    var opt = function (k, l) {
      return '<button type="button" class="sub-tab' + (r.key === k ? ' on' : '') + '" data-range="' + k + '" data-testid="' + idPrefix + '-range-' + k + '">' + esc(T(l)) + '</button>';
    };
    return '<div class="sub-tabs" style="margin-bottom:6px" data-t="range">' + opt('today', 'النهاردة') + opt('7', 'آخر 7 أيام') + opt('30', 'آخر 30 يوم') + opt('custom', 'مخصص') + '</div>' +
      (r.key === 'custom'
        ? '<div class="row" style="display:flex;gap:8px;align-items:end;flex-wrap:wrap">' +
          '<div><label>' + T('من') + '</label><input type="date" data-kpi="from" data-testid="' + idPrefix + '-from" value="' + esc(r.from || '') + '"></div>' +
          '<div><label>' + T('إلى') + '</label><input type="date" data-kpi="to" data-testid="' + idPrefix + '-to" value="' + esc(r.to || '') + '"></div>' +
          '<button type="button" class="primary small" data-kpi="apply" data-testid="' + idPrefix + '-apply">' + T('تطبيق') + '</button></div>'
        : '');
  }
  /* one figure: per-seller rows, the company total, the funnel, the mix.
     Tomorrow the design's four functions answer this key and the screen is
     untouched. */
  LOCAL.kpi = async function (a) {
    var b = a;
    /* LLD-791 / LLD-1182: this is arithmetic in the screen, not the design's
       crm_kpi_* functions (0119, pending deploy). drawKpi says so on the screen,
       so a number computed here is never read as the function's answer. */
    S.kpiLocal = true;
    await sellers();   /* LLD-791: a seller with no activity is still a row */
    var teamFilter = isCompany() ? null : (S.teamIds || []);
    var att = await fetchAll('attempts', 'id, lead_id, seller_id, attempted_at, outcome, voided_at', function (q) {
      q = q.gte('attempted_at', b.from).lt('attempted_at', b.to).is('voided_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var meet = await fetchAll('meetings', 'id, lead_id, seller_id, scheduled_at, held', function (q) {
      q = q.gte('scheduled_at', b.from).lt('scheduled_at', b.to);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var batches = await fetchAll('batches', 'id, seller_id, opened_at', function (q) {
      q = q.gte('opened_at', b.from).lt('opened_at', b.to);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var ev = await fetchAll('lead_events', 'id, lead_id, at, to_value, actor_id', function (q) {
      return q.gte('at', b.from).lt('at', b.to);
    }, 20000);
    var QUAL = ['interested', 'qualified', 'meeting_set', 'meeting_held', 'future_potential', 'callback'];
    var sales = await fetchAll('sales', 'id, lead_id, closing_seller_id, sale_date, amount, commission_closing, commission_tl, split_pct_tl, voided_at', function (q) {
      return q.gte('sale_date', b.from.slice(0, 10)).lt('sale_date', b.to.slice(0, 10)).is('voided_at', null);
    });

    var rows = {};
    function slot(k) {
      rows[k] = rows[k] || { calls: 0, batches: 0, leads: {}, answered: {}, qualified: {}, fu: {}, meetings: 0, held: 0, sales: 0 };
      return rows[k];
    }
    batches.forEach(function (x) { slot(x.seller_id).batches++; });

    /* LLD-640 / M2: answered is counted over the pulled set - the leads that went
       into this range's batches - not over every non-no_answer attempt in scope,
       and leads is that set's size, which is how crm_kpi_seller defines its own
       leads column. Without this the screen could answer more leads than the
       batches ever held. */
    var batchSeller = {};
    batches.forEach(function (x) { batchSeller[x.id] = x.seller_id; });
    var pulledBySeller = {};
    var bIds = batches.map(function (x) { return x.id; });
    for (var bi = 0; bi < bIds.length; bi += 200) {
      var bpart = bIds.slice(bi, bi + 200);
      var plr = await sb.from('batch_leads').select('batch_id, lead_id').in('batch_id', bpart);
      if (plr.error) throw plr.error;
      (plr.data || []).forEach(function (l) {
        var sid = batchSeller[l.batch_id];
        if (!sid) return;
        (pulledBySeller[sid] = pulledBySeller[sid] || {})[l.lead_id] = true;
      });
    }
    var pulledCount = function (sid) { return Object.keys(pulledBySeller[sid] || {}).length; };
    var answeredIn = function (sid, set) {
      var pulled = pulledBySeller[sid] || {};
      return Object.keys(set || {}).filter(function (k) { return pulled[k]; }).length;
    };
    att.forEach(function (x) {
      var r = slot(x.seller_id);
      r.calls++;
      if (x.outcome && x.outcome !== 'no_answer') r.answered[x.lead_id] = true;
    });
    ev.forEach(function (e) {
      if (QUAL.indexOf(String(e.to_value || '')) < 0) return;
      var k = e.actor_id || '—';
      if (teamFilter && k !== '—' && teamFilter.indexOf(k) < 0) return;
      slot(k).qualified[e.lead_id] = true;
      slot(k).fu[e.lead_id] = true;
    });
    meet.forEach(function (m) { var r = slot(m.seller_id); r.meetings++; if (m.held) r.held++; });
    sales.forEach(function (x) { slot(x.closing_seller_id).sales++; });

    /* LLD-791 / O-KPI-05.R3: the period's numbers for a seller who was
       deactivated mid-month stay, with a «موقوف» mark, and a seller with no
       activity is a row of zeros rather than a missing row. The seller list is
       the scope's list, not the keys of the rows map. */
    var openBatches = {};
    try {
      var ob = await sb.from('batches').select('id, seller_id').is('closed_at', null);
      (ob.data || []).forEach(function (x) { openBatches[x.seller_id] = (openBatches[x.seller_id] || 0) + 1; });
    } catch (e) {}
    var scopeSellers = (S.sellers || []).filter(function (p) {
      if (p.role_code === 'owner' || p.role_code === 'head_of_sales') return false;
      return teamFilter ? teamFilter.indexOf(p.id) >= 0 : true;
    });
    /* O-KPI-03.R2 / LLD-1181: a seller's own mix, the results they burned, not
       the company's. The lead's owner comes from the attempts already read. */
    var leadOwner = {};
    att.forEach(function (x) { if (x.lead_id && x.seller_id) leadOwner[x.lead_id] = x.seller_id; });
    var perSellerMix = {};
    states.forEach(function (x) {
      var own = leadOwner[x.lead_id];
      if (!own) return;
      var n = statusNames[x.status_code] || x.status_code;
      perSellerMix[own] = perSellerMix[own] || {};
      perSellerMix[own][n] = (perSellerMix[own][n] || 0) + 1;
    });
    var seen = {};
    var perSeller = scopeSellers.map(function (p) {
      seen[p.id] = true;
      var r = rows[p.id] || { calls: 0, batches: 0, leads: {}, answered: {}, qualified: {}, fu: {}, meetings: 0, held: 0, sales: 0 };
      return {
        id: p.id, name: p.full_name || p.username || '—', calls: r.calls || 0, batches: r.batches,
        leads: pulledCount(p.id), answered: answeredIn(p.id, r.answered),
        qualified: Object.keys(r.qualified).length, fu: Object.keys(r.fu).length,
        meetings: r.meetings, held: r.held, sales: r.sales,
        stopped: p.active === false, openBatches: openBatches[p.id] || 0,
        mix: perSellerMix[p.id] || {}
      };
    }).concat(Object.keys(rows).filter(function (k) { return !seen[k] && k !== '—'; }).map(function (k) {
      var r = rows[k];
      return {
        id: k, name: sellerName(k), calls: r.calls || 0, batches: r.batches,
        leads: pulledCount(k), answered: answeredIn(k, r.answered),
        qualified: Object.keys(r.qualified).length, fu: Object.keys(r.fu).length,
        meetings: r.meetings, held: r.held, sales: r.sales, stopped: false, openBatches: openBatches[k] || 0,
        mix: perSellerMix[k] || {}
      };
    })).sort(function (x, y) { return y.leads - x.leads; });
    var poolCount = 0;
    try { poolCount = (await countOf('leads', function (q) { return q.is('owner_id', null); })) || 0; } catch (e) {}

    var allLeads = {}, allAns = {}, allQual = {}, allFu = {};
    Object.keys(pulledBySeller).forEach(function (sid) {
      Object.keys(pulledBySeller[sid]).forEach(function (lid) { allLeads[lid] = true; });
    });
    att.forEach(function (x) {
      if (!x.outcome || x.outcome === 'no_answer') return;
      var pulled = pulledBySeller[x.seller_id] || {};
      if (pulled[x.lead_id]) allAns[x.lead_id] = true;
    });
    ev.forEach(function (e) { if (QUAL.indexOf(String(e.to_value || '')) >= 0) { allQual[e.lead_id] = true; allFu[e.lead_id] = true; } });
    var total = {
      calls: att.length,
      batches: batches.length, leads: Object.keys(allLeads).length, answered: Object.keys(allAns).length,
      qualified: Object.keys(allQual).length, fu: Object.keys(allFu).length,
      meetings: meet.length, held: meet.filter(function (m) { return m.held; }).length, sales: sales.length
    };
    /* O-KPI-03.R1: the funnel is the design's own function when it answers, so the six steps
       and the five rates are the numbers the scalar reads and not this screen's arithmetic.
       The list below is the fallback for a database without crm_kpi_funnel. */
    var FUNNEL_LABEL = { pulled: 'سحب', answered: 'اتجاوب عليهم', followup: 'متابعات', meeting: 'ميتنج', held: 'ميتنجز حصلت', sale: 'بيعة' };
    /* the two functions take Cairo dates, and this screen's bounds are instants with an
       exclusive end, so the last day is included by stepping a millisecond back */
    var kFrom = cairoYmd(new Date(b.from));
    var kTo = cairoYmd(new Date(new Date(b.to).getTime() - 1));
    var funnel = null;
    try {
      var fr = await sb.rpc('crm_kpi_funnel', {
        p_from: kFrom, p_to: kTo,
        p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id)
      });
      if (!fr.error && fr.data && Array.isArray(fr.data.steps) && fr.data.steps.length) {
        funnel = fr.data.steps.map(function (st) {
          var r = st.rate_from_previous;
          return {
            key: st.key, label: FUNNEL_LABEL[st.key] || st.key, count: st.count || 0,
            rate: (r === null || r === undefined) ? '—' : (Math.round(Number(r) * 1000) / 10) + '%'
          };
        });
      }
    } catch (e) { funnel = null; }
    if (!funnel) {
      funnel = [
        { key: 'pulled', label: 'سحب', count: total.leads, rate: '—' },
        { key: 'answered', label: 'اتجاوب عليهم', count: total.answered, rate: pct(total.answered, total.leads) },
        { key: 'followup', label: 'متابعات', count: total.fu, rate: pct(total.fu, total.answered) },
        { key: 'meeting', label: 'ميتنج', count: total.meetings, rate: pct(total.meetings, total.fu) },
        { key: 'held', label: 'ميتنجز حصلت', count: total.held, rate: pct(total.held, total.meetings) },
        { key: 'sale', label: 'بيعة', count: total.sales, rate: pct(total.sales, total.held) }
      ];
    }

    var statusNames = {};
    try {
      var stq = await sb.from('lead_status').select('code, name_ar');
      (stq.data || []).forEach(function (x) { statusNames[x.code] = x.name_ar; });
    } catch (e) {}
    /* O-KPI-03.R2: the mix is per seller, so a seller burning leads on «مش مهتم» and «رقم
       غلط» is visible without opening a lead. The function returns one row per seller and
       result; the fallback builds the same shape from the attempts this screen already read. */
    var mixRows = null;
    try {
      var mx = await sb.rpc('crm_kpi_mix', {
        p_from: kFrom, p_to: kTo,
        p_scope: isCompany() ? 'company' : 'team', p_id: isCompany() ? null : (S.me && S.me.id)
      });
      if (!mx.error && mx.data && Array.isArray(mx.data.rows) && mx.data.rows.length) mixRows = mx.data.rows;
    } catch (e) { mixRows = null; }
    if (!mixRows) {
      var mixCount = {};
      att.forEach(function (x) {
        var k = (x.seller_id || '—') + '|' + (x.outcome || '—');
        mixCount[k] = (mixCount[k] || 0) + 1;
      });
      mixRows = Object.keys(mixCount).map(function (k) {
        var parts = k.split('|');
        return { seller_id: parts[0], status_code: parts[1], name_ar: statusNames[parts[1]] || parts[1], count: mixCount[k] };
      });
    }
    /* statusNames labels the fallback's rows with the dictionary's own words */
    return { rows: perSeller, total: total, funnel: funnel, mix: mixRows, pool: poolCount };
  };

  LOCAL.faults = async function () {
    /* LLD-1198: severity is part of the row the rule names */
    var r = await sb.from('ops_faults').select('id, at, kind, message, context, build, actor_id, severity').order('at', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    return r.data || [];
  };

  /* targets: one number per scope per month per metric, actual beside it */
  LOCAL.targets = async function (a) {
    var month = a.month;                      /* 'YYYY-MM-01' */
    var from = ymdStart(month), to = ymdStart(ymdAdd(month.slice(0, 8) + '01', 32).slice(0, 8) + '01');
    var nextMonth = (function () {
      var d = new Date(month + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1);
      return d.toISOString().slice(0, 10);
    })();
    from = ymdStart(month); to = ymdStart(nextMonth);
    var teamFilter = isCompany() ? null : (S.teamIds || []);

    var att = await fetchAll('attempts', 'id, lead_id, seller_id, attempted_at, outcome, voided_at', function (q) {
      q = q.gte('attempted_at', from).lt('attempted_at', to).is('voided_at', null);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var meet = await fetchAll('meetings', 'id, seller_id, scheduled_at, held', function (q) {
      q = q.gte('scheduled_at', from).lt('scheduled_at', to);
      return teamFilter ? q.in('seller_id', teamFilter) : q;
    });
    var sales = await fetchAll('sales', 'id, closing_seller_id, sale_date, amount, unit_id, voided_at', function (q) {
      return q.gte('sale_date', month).lt('sale_date', nextMonth).is('voided_at', null);
    });
    var ev = await fetchAll('lead_events', 'id, lead_id, at, to_value, actor_id', function (q) {
      return q.gte('at', from).lt('at', to);
    }, 20000);
    var QUAL = ['interested', 'qualified', 'meeting_set', 'meeting_held', 'future_potential', 'callback'];

    function blank() { return { calls: 0, qualified: {}, meetings: 0, held: 0, sales: 0, units: 0, revenue: 0 }; }
    var per = { company: blank() }, bySeller = {};
    function slot(id) {
      if (!bySeller[id]) bySeller[id] = blank();
      return bySeller[id];
    }
    att.forEach(function (x) {
      var c = per.company, s = slot(x.seller_id);
      c.calls++; s.calls++;
      c.leads = c.leads || {}; c.leads[x.lead_id] = true;
    });
    ev.forEach(function (e) {
      if (QUAL.indexOf(String(e.to_value || '')) < 0) return;
      var s = e.actor_id ? slot(e.actor_id) : null;
      per.company.qualified[e.lead_id] = true;
      if (s) s.qualified[e.lead_id] = true;
    });
    meet.forEach(function (m) { per.company.meetings++; per.company.held += m.held ? 1 : 0; var s = slot(m.seller_id); s.meetings++; s.held += m.held ? 1 : 0; });
    sales.forEach(function (x) {
      [per.company, slot(x.closing_seller_id)].forEach(function (t) {
        t.sales++; if (x.unit_id) t.units++; t.revenue += Number(x.amount || 0);
      });
    });
    function flat(t) {
      return { calls: t.calls, qualified: Object.keys(t.qualified).length, meetings: t.meetings, held: t.held,
               sales: t.sales, units: t.units, revenue: t.revenue };
    }
    var actualCompany = flat(per.company);
    var actualSeller = {};
    Object.keys(bySeller).forEach(function (k) { actualSeller[k] = flat(bySeller[k]); });

    var tr = await sb.from('targets').select('id, scope, seller_id, period_month, metric, target_value').eq('period_month', month);
    return { month: month, targets: tr.data || [], actualCompany: actualCompany, actualSeller: actualSeller, error: tr.error && tr.error.message };
  };

  async function targetsCard(host) {
    var month = S.targetMonth || (cairoYmd(new Date()).slice(0, 7) + '-01');
    var F;
    try { F = await figure('targets', { month: month }); } catch (e) {
      host.innerHTML = '<p class="msg err">' + esc(e.message) + '</p>'; return;
    }
    await sellers();
    /* O-KPI-06.R1 / LLD-273: the three names the rule carries — calls (leads
       worked, M1), meetings (M5) and sales (M8) — are the screen's default; the
       other four sit behind «مقاييس تانية». */
    var CORE_METRICS = [['calls', 'مكالمات'], ['meetings', 'ميتنجز'], ['sales', 'بيعة']];
    var EXTRA_METRICS = [['qualified', 'متأهل'], ['held', 'ميتنجز حصلت'], ['units', 'وحدات'], ['revenue', 'إيراد']];
    var metrics = S.targetMore ? CORE_METRICS.concat(EXTRA_METRICS) : CORE_METRICS.slice();
    var metricName = {}; metrics.forEach(function (m) { metricName[m[0]] = m[1]; });
    var rows = (F.targets || []).map(function (t) {
      var act = t.scope === 'company' ? F.actualCompany : (F.actualSeller[t.seller_id] || {});
      var a = act[t.metric] || 0;
      var share = t.target_value ? Math.round((a / Number(t.target_value)) * 1000) / 10 + '%' : '—';
      return [t.scope === 'company' ? T('الشركة كلها') : sellerName(t.seller_id), metricName[t.metric] || t.metric,
              num(Number(t.target_value)), num(a), share];
    });
    var canEdit = S.role === 'owner';
    var html = '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">' +
      '<div><label>' + T('الشهر') + '</label><input type="month" data-t="month" data-testid="admin-targets-month" value="' + esc(month.slice(0, 7)) + '"></div>' +
      (canEdit ? '<div><label>' + T('النطاق') + '</label><select data-t="scope" data-testid="admin-targets-scope"><option value="company">' + T('الشركة كلها') + '</option>' +
        (S.sellers || []).filter(function (x) { return x.role_code === 'seller'; }).map(function (x) {
          return '<option value="' + esc(x.id) + '">' + esc(x.full_name || x.username) + '</option>';
        }).join('') +
        /* 2.3.13 / LLD-684: a team's target is the row whose seller is the team
           lead, so a team is offered as that row and written with scope seller. */
        (S.sellers || []).filter(function (x) { return x.role_code === 'team_lead'; }).map(function (x) {
          return '<option value="' + esc(x.id) + '">' + T('تيم') + ' · ' + esc(x.full_name || x.username) + '</option>';
        }).join('') + '</select></div>' +
        '<div><label>' + T('المقياس') + '</label><select data-t="metric" data-testid="admin-targets-metric">' +
        metrics.map(function (m) { return '<option value="' + m[0] + '">' + esc(T(m[1])) + '</option>'; }).join('') + '</select></div>' +
        '<div><button type="button" class="ghost small" data-act="more-metrics" data-testid="admin-targets-more">' + T(S.targetMore ? 'أقل' : 'مقاييس تانية') + '</button></div>' +
        '<div><label>' + T('قيمة التارجت') + '</label><input type="number" min="0" step="1" data-t="value" data-testid="admin-targets-value" style="width:120px"></div>' +
        '<button type="button" class="primary small" data-t="save" data-testid="admin-targets-save">' + T('حفظ') + '</button>' : '') +
      '</div>' +
      (rows.length
        ? '<div class="dtable-wrap"><table class="dtable" data-testid="admin-targets-row"><thead><tr>' +
            ['النطاق', 'المقياس', 'التارجت', 'الفعلي', 'النسبة'].map(function (h) { return '<th>' + esc(T(h)) + '</th>'; }).join('') +
          '</tr></thead><tbody>' + rows.map(function (r) {
            /* O-KPI-06.R1: the share the item reads is [data-t="target"] */
            /* O-KPI-06.R1: the target and the actual it is measured against are a pair, so
               a row that shows one of them without the other is not a row at all */
            return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td>' +
              '<td dir="ltr" style="text-align:start" data-testid="kpi-target">' + esc(r[2]) + '</td>' +
              '<td dir="ltr" style="text-align:start" data-testid="kpi-actual">' + esc(r[3]) + '</td>' +
              '<td dir="ltr" style="text-align:start" data-t="target">' + esc(r[4]) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
        : '<p class="muted" data-testid="admin-targets-row-empty">' + T('مفيش تارجت') + '</p>');
    host.innerHTML = html;

    var mEl = host.querySelector('[data-t="month"]');
    if (mEl) mEl.addEventListener('change', function () {
      S.targetMonth = mEl.value + '-01';
      targetsCard(host);
    });
    var more = host.querySelector('[data-act="more-metrics"]');
    if (more) more.addEventListener('click', function () {
      S.targetMore = !S.targetMore;
      targetsCard(host);
    });
    var sv = host.querySelector('[data-t="save"]');
    if (sv) sv.addEventListener('click', async function () {
      var scopeEl = host.querySelector('[data-t="scope"]');
      var metricEl = host.querySelector('[data-t="metric"]');
      var valEl = host.querySelector('[data-t="value"]');
      var scope = scopeEl.value === 'company' ? 'company' : 'seller';
      var sellerId = scope === 'company' ? null : scopeEl.value;
      var metric = metricEl.value;
      var value = Number(valEl.value || 0);
      if (!(value >= 0)) { toast(T('قيمة التارجت'), true); return; }
      try {
        /* O-KPI-06 / LLD-792: the write goes through the function the design
           names, which owns the one-row-per-scope-month-metric rule. The direct
           upsert stays as the fallback for a database that does not have it. */
        var res = { data: null };
        try {
          await rpc('crm_target_upsert', {
            p_period: month, p_scope: scope, p_seller_id: sellerId, p_metric: metric, p_value: value
          });
        } catch (e1) {
          if (!/PGRST202|Could not find the function|does not exist|schema cache/i.test(String((e1 && e1.message) || e1))) throw e1;
          res = { missing: true };
          var found = (F.targets || []).filter(function (t) {
            return t.scope === scope && (scope === 'company' ? true : t.seller_id === sellerId) && t.metric === metric;
          })[0];
          if (found) {
            res = await sb.from('targets').update({ target_value: value, updated_at: new Date().toISOString() }).eq('id', found.id);
          } else {
            res = await sb.from('targets').insert({
              scope: scope, seller_id: sellerId, period_month: month, metric: metric,
              target_value: value, created_by: S.me ? S.me.id : null
            });
          }
        }
        if (res.error) throw res.error;
        toast(T('حفظ'));
        targetsCard(host);
      } catch (e) { toast(String(e && e.message || e), true); }
    });
  }

  /* LLD-728: the head of sales has no tools tab inside the ten tabs A-AUTH-06.R3
     fixes, so the calculator is a sub-tab of the numbers screen rather than a
     place of its own. The arithmetic stays the tools tab's: this screen only
     hosts it, so there is one calculator and not a second set of figures. */
  function kpiSubTabs(sub) {
    if (S.role !== 'head_of_sales') return '';
    return '<div class="sub-tabs" data-t="kpi-sub">' +
      [['numbers', 'الأرقام'], ['calc', 'حاسبة']].map(function (x) {
        return '<button type="button" class="sub-tab' + (sub === x[0] ? ' on' : '') + '" data-kpi-sub="' + x[0] + '" data-testid="admin-kpi-sub-' + x[0] + '">' + T(x[1]) + '</button>';
      }).join('') + '</div>';
  }

  function wireKpiSubTabs(host) {
    host.querySelectorAll('[data-kpi-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        S.kpiSub = btn.getAttribute('data-kpi-sub');
        drawKpi(host);
      });
    });
  }

  function paintCalc(host) {
    host.innerHTML = '<div data-testid="admin-kpi" id="screen-kpi">' + kpiSubTabs('calc') +
      '<div class="card" data-t="calc"><div data-slot="calc"><p class="muted">' + T('لحظة…') + '</p></div></div>' +
      '</div>';
    wireKpiSubTabs(host);
    var slot = host.querySelector('[data-slot="calc"]');
    if (!slot) return;
    /* LLD-728: the calculator is the tools tab's own renderer, hosted here — one
       calculator, not a second set of figures. app.js exposes it twice: as
       CRM_TOOLS.roi (app.js:7410) and as the drawRoi function that hook wraps, so
       either route paints the same card. The screen only says the calculator is
       missing when neither route is loaded, and it no longer tells a head of sales
       to open a tools tab they do not have. */
    var painters = [window.CRM_TOOLS && window.CRM_TOOLS.roi, window.drawRoi];
    for (var i = 0; i < painters.length; i++) {
      if (typeof painters[i] !== 'function') continue;
      try { painters[i](slot); } catch (e) { continue; }
      if (slot.querySelector('.roitable')) return;
    }
    slot.innerHTML = '<p class="muted" data-t="calc-missing">' + T('الحاسبة لسه مش محمّلة على الشاشة دي.') + '</p>';
  }

  async function drawKpi(host) {
    var b = rangeBounds(S.range.key, S.range.from, S.range.to);
    if (S.role === 'head_of_sales' && S.kpiSub === 'calc') { paintCalc(host); return; }
    host.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    var F = await figure('kpi', b);
    var t = F.total, rows = F.rows || [];
    /* LLD X2: the design names this surface #screen-kpi. The id goes on the view's own root,
       which already carries admin-kpi, so the rail's KPI tab is addressable by the designed
       name without a wrapper. */
    var html = '<div data-testid="admin-kpi" id="screen-kpi">' + kpiSubTabs('numbers') + rangeBar('admin-kpi') +
      '<p class="muted" data-testid="admin-kpi-window">' + esc(b.label) + ' · ' + T('من محاولات الشهر') + '</p>' +
      (S.kpiLocal ? '<p class="muted" data-t="kpi-source">' + T('صفوف البائعين محسوبة في الشاشة، والمراحل والمزيج من دوال crm_kpi_*') + '</p>' : '');
    /* LLD-1176: the company cell is labelled distinct, because it is not the sum
       of the seller rows — one lead held by two sellers is one here and two
       there (O-KPI-01.R3). */
    html += card('الإجمالي', tableHtml(['', 'الباتشات', 'ليدز مختلفة', 'اتجاوب عليهم', 'متأهل', 'متابعات', 'ميتنجز', 'ميتنجز حصلت', 'بيعة'], [[
      T('الشركة') + ' · ' + T('مختلفة مش مجموع'), t.batches, t.leads, t.answered, t.qualified, t.fu, t.meetings, t.held, t.sales
    ]], 'admin-kpi-total'), ' data-t="company-total"');
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
      '<div class="card" style="min-width:150px" data-t="pool"><p class="muted" style="margin:0">' + T('البول') + '</p>' +
      '<div style="font-size:26px;font-weight:700" dir="ltr" data-testid="admin-kpi-pool">' + num(F.pool || 0) + '</div></div></div>';
    html += card('البائع', kpiSellerTable(rows), ' data-t="seller-rows"');
    html += card('المرحلة', funnelTable(F.funnel || []), ' data-t="funnel"');
    html += card('مزيج النتائج', mixTable(rows, F.mix || []), ' data-t="mix"');
    html += card('الأهداف', '<div data-slot="targets"><p class="muted">' + T('بيقرأ') + '…</p></div>', ' data-testid="admin-targets"');
    /* 0701: the card carries no title of its own — compareCard paints «مقارنة» once, in the row
       that holds the two month pickers, so the word is not printed twice. */
    html += '<div class="card" data-testid="admin-compare"><div data-slot="compare"><p class="muted">' + T('بيقرأ') + '…</p></div></div>';
    html += '</div>';
    host.innerHTML = html;
    wireKpiSubTabs(host);
    wireRange(host, function () { drawKpi(host); });
    var tslot = host.querySelector('[data-slot="targets"]');
    if (tslot) targetsCard(tslot);
    var cslot = host.querySelector('[data-slot="compare"]');
    if (cslot) compareCard(cslot);
  }
  /* O-KPI-03.R1: one row per funnel step, each carrying the step it is, so a case reads the
     six counts and the five rates off the row rather than out of the page. */
  function funnelTable(steps) {
    if (!steps.length) return '<p class="muted">' + T('مفيش بيانات') + '</p>';
    return '<div class="dtable-wrap"><table class="dtable" data-testid="admin-funnel"><thead><tr>' +
      ['المرحلة', 'العدد', 'النسبة'].map(function (h) { return '<th>' + esc(T(h)) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + steps.map(function (r) {
        return '<tr data-testid="funnel-step" data-step="' + esc(r.key || '') + '">' +
          '<td>' + esc(T(r.label || '')) + '</td>' +
          '<td dir="ltr" style="text-align:start">' + num(r.count || 0) + '</td>' +
          '<td dir="ltr" style="text-align:start">' + esc(r.rate || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* O-KPI-03.R2: one row per seller, a column per result, so the mix reads across a team and
     a seller with nothing but «مش مهتم» is a row of one column. */
  function mixTable(sellerRows, mixRows) {
    if (!mixRows || !mixRows.length) return '<p class="muted">' + T('مفيش بيانات') + '</p>';
    var cols = [], seen = {}, by = {};
    mixRows.forEach(function (r) {
      var k = r.name_ar || r.status_code || '—';
      if (!seen[k]) { seen[k] = true; cols.push(k); }
      var row = by[r.seller_id] || (by[r.seller_id] = { total: 0 });
      row[k] = (row[k] || 0) + Number(r.count || 0);
      row.total += Number(r.count || 0);
    });
    var list = (sellerRows || []).filter(function (x) { return by[x.id]; });
    Object.keys(by).forEach(function (id) {
      if (!list.some(function (x) { return x.id === id; })) list.push({ id: id, name: sellerName(id) });
    });
    return '<div class="dtable-wrap"><table class="dtable" data-testid="admin-mix"><thead><tr>' +
      ['البائع'].concat(cols).concat(['الإجمالي']).map(function (h) { return '<th>' + esc(T(h)) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + list.map(function (sv) {
        var r = by[sv.id] || {};
        return '<tr data-testid="mix-row" data-seller="' + esc(sv.id) + '">' +
          '<td>' + esc(sv.name || '—') + '</td>' +
          cols.map(function (k) { return '<td dir="ltr" style="text-align:start">' + num(r[k] || 0) + '</td>'; }).join('') +
          '<td dir="ltr" style="text-align:start">' + num(r.total || 0) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* LLD-791 / LLD-1183: the seller rows, with the state the rule marks and the
     open-batch count the team screen carries. A custom table, not tableHtml,
     because two cells carry their own data-t hooks. */
  /* a seller's own results, the two heaviest first, so the cell stays one line */
  function mixText(mix) {
    var keys = Object.keys(mix || {});
    if (!keys.length) return '—';
    return keys.sort(function (a, b) { return mix[b] - mix[a]; }).slice(0, 2)
      .map(function (k) { return esc(k) + ' ' + num(mix[k]); }).join(' · ');
  }

  function kpiSellerTable(rows) {
    if (!rows.length) return '<p class="muted">' + T('مفيش بيانات') + '</p>';
    /* O-KPI-02 / O-KPI-05: every cell carries the [data-col] key the items read,
       so a column can be followed from one screen to the other and a figure
       read off the row rather than out of the page. */
    var COLS = [['name', 'البائع'], ['state', 'الحالة'], ['calls', 'مكالمات'], ['batches', 'الباتشات'],
      ['open-batch-leads', 'باتشات مفتوحة'], ['leads', 'ليدز مختلفة'], ['answered', 'اتجاوب عليهم'],
      ['qualified', 'متأهل'], ['fu', 'متابعات'], ['meetings', 'ميتنجز'], ['held', 'ميتنجز حصلت'], ['sales', 'بيعة'],
      ['mix', 'مزيج النتائج']];
    return '<div class="dtable-wrap"><table class="dtable" data-testid="admin-kpi-row"><thead><tr>' +
      COLS.map(function (c) { return '<th data-col="' + c[0] + '">' + esc(T(c[1])) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' +
          '<td data-col="name">' + esc(r.name) + '</td>' +
          '<td data-col="state" data-t="seller-state">' + (r.stopped ? esc(T('موقوف')) : esc(T('شغال'))) + '</td>' +
          '<td dir="ltr" data-col="calls">' + num(r.calls || 0) + '</td>' +
          '<td dir="ltr" data-col="batches">' + num(r.batches) + '</td>' +
          '<td dir="ltr" data-col="open-batch-leads" data-t="open-batch-leads">' + num(r.openBatches || 0) + '</td>' +
          '<td dir="ltr" data-col="leads">' + num(r.leads) + '</td>' +
          '<td dir="ltr" data-col="answered">' + num(r.answered) + '</td>' +
          '<td dir="ltr" data-col="qualified">' + num(r.qualified) + '</td>' +
          '<td dir="ltr" data-col="fu">' + num(r.fu) + '</td>' +
          '<td dir="ltr" data-col="meetings">' + num(r.meetings) + '</td>' +
          '<td dir="ltr" data-col="held">' + num(r.held) + '</td>' +
          '<td dir="ltr" data-col="sales">' + num(r.sales) + '</td>' +
          '<td data-col="mix" data-t="mix">' + mixText(r.mix) + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  /* ---- O-KPI-06.R2: the comparison ---------------------------------------
     LLD-806, LLD-1186, LLD-723. Two months, or one month with a different
     seller on each side, on the metric definitions the table above uses:
     both sides are read through figure('kpi', ...), so LOCAL.kpi stays the
     only arithmetic in this file and a figure cannot mean one thing in the
     table and another here (LLD-573, LLD-1302).
     Not covered: two teams. A team's distinct leads cannot be summed from
     its sellers' rows (M6: a lead held by two sellers counts once), so that
     side needs a team-scoped read and is listed as an open point. */
  function monthShift(ym, n) {
    var p = String(ym).split('-');
    var d = new Date(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + n, 1));
    return d.toISOString().slice(0, 7);
  }
  function monthBounds(ym) {
    if (!ym) return null;
    var p = String(ym).split('-');
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10);
    if (!y || !m) return null;
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return rangeBounds('custom', ym + '-01', ym + '-' + (last < 10 ? '0' + last : String(last)));
  }
  function sideOf(F, sellerId) {
    if (!sellerId) return F.total || {};
    var hit = (F.rows || []).filter(function (x) { return x.id === sellerId; })[0];
    return hit || { batches: 0, leads: 0, answered: 0, qualified: 0, fu: 0, meetings: 0, held: 0, sales: 0 };
  }
  var CMP_METRICS = [
    ['الباتشات', 'batches'], ['ليدز مختلفة', 'leads'], ['اتجاوب عليهم', 'answered'],
    ['متأهل', 'qualified'], ['متابعات', 'fu'], ['ميتنجز', 'meetings'],
    ['ميتنجز حصلت', 'held'], ['بيعة', 'sales']
  ];
  async function compareCard(host) {
    var cur = cairoYmd(new Date()).slice(0, 7);
    if (!S.cmp.a) S.cmp.a = monthShift(cur, -1);
    if (!S.cmp.b) S.cmp.b = cur;
    var people = await sellers();
    var opts = function (sel) {
      return '<option value="">' + T('الشركة') + '</option>' + people.map(function (s) {
        return '<option value="' + esc(s.id) + '"' + (sel === s.id ? ' selected' : '') + '>' +
          esc(s.full_name || s.username || '') + '</option>';
      }).join('');
    };
    host.innerHTML = '<div class="dbar" style="align-items:center;gap:8px;flex-wrap:wrap">' +
      '<h2 style="margin:0;flex:1 1 auto">' + T('مقارنة') + '</h2>' +
      '<input type="month" data-cmp="a" value="' + esc(S.cmp.a) + '">' +
      '<input type="month" data-cmp="b" value="' + esc(S.cmp.b) + '">' +
      '<select data-cmp="sellerA">' + opts(S.cmp.sellerA) + '</select>' +
      '<select data-cmp="sellerB">' + opts(S.cmp.sellerB) + '</select>' +
      '<button type="button" class="primary small" data-act="compare">' + T('قارن') + '</button>' +
      '</div><div data-slot="cmp-out"></div>';
    var btn = host.querySelector('[data-act="compare"]');
    if (btn) btn.addEventListener('click', function () {
      S.cmp.a = (host.querySelector('[data-cmp="a"]') || {}).value || '';
      S.cmp.b = (host.querySelector('[data-cmp="b"]') || {}).value || '';
      S.cmp.sellerA = (host.querySelector('[data-cmp="sellerA"]') || {}).value || '';
      S.cmp.sellerB = (host.querySelector('[data-cmp="sellerB"]') || {}).value || '';
      paintCompare(host);
    });
    await paintCompare(host);
  }
  async function paintCompare(host) {
    var out = host.querySelector('[data-slot="cmp-out"]');
    if (!out) return;
    var bA = monthBounds(S.cmp.a), bB = monthBounds(S.cmp.b);
    if (!bA || !bB) { out.innerHTML = '<p class="muted">' + T('اختار شهرين') + '</p>'; return; }
    out.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    var FA, FB;
    try {
      FA = await figure('kpi', bA);
      FB = await figure('kpi', bB);
    } catch (e) {
      out.innerHTML = '<p class="msg err">' + esc((e && e.message) || e) + '</p>';
      return;
    }
    var A = sideOf(FA, S.cmp.sellerA), B = sideOf(FB, S.cmp.sellerB);
    var rows = CMP_METRICS.map(function (m) {
      var a = Number(A[m[1]] || 0), b = Number(B[m[1]] || 0);
      var d = b - a;
      return [T(m[0]), num(a), num(b), (d > 0 ? '+' : '') + num(d), a ? pct(d, a) : '—'];
    });
    out.innerHTML = '<div class="dtable-wrap"><table class="dtable" data-testid="admin-compare-rows">' +
      '<thead><tr><th>' + T('البند') + '</th><th class="num">' + esc(bA.label) + '</th><th class="num">' + esc(bB.label) +
      '</th><th class="num">' + T('التغيير') + '</th><th class="num">%</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r[0]) + '</td><td class="num">' + r[1] + '</td><td class="num">' + r[2] +
          '</td><td class="num">' + r[3] + '</td><td class="num">' + r[4] + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="muted" style="margin-top:8px">' +
      T('العمودين بيتقروا من نفس الدالة اللي الجدول فوق بيقرا منها، فكل رقم معناه واحد في الاتنين. ليدز مختلفة مش بتتجمع: كل عمود متميز لوحده.') +
      '</p>';
  }
  function wireRange(host, redraw) {
    host.querySelectorAll('[data-range]').forEach(function (b) {
      b.addEventListener('click', function () { S.range.key = b.getAttribute('data-range'); redraw(); });
    });
    var ap = host.querySelector('[data-kpi="apply"]');
    if (ap) ap.addEventListener('click', function () {
      S.range.from = (host.querySelector('[data-kpi="from"]') || {}).value || '';
      S.range.to = (host.querySelector('[data-kpi="to"]') || {}).value || '';
      redraw();
    });
  }

  /* ---- O-DATA: the table ------------------------------------------------ */
  function dataFilters() { return S.data.f; }
  function leadsQuery(cols, opts) {
    var f = dataFilters();
    var q = sb.from('leads').select(cols, opts || {});
    if (f.from) q = q.gte('entered_at', ymdStart(f.from));
    if (f.to) q = q.lt('entered_at', ymdStart(ymdAdd(f.to, 1)));
    if (f.seller) q = q.eq('owner_id', f.seller);
    if (f.dnc === 'yes') q = q.eq('is_dnc', true);
    if (f.dnc === 'no') q = q.eq('is_dnc', false);
    if (f.q) {
      var s = f.q.replace(/[%,()]/g, ' ').trim();
      if (s) q = q.or('full_name.ilike.%' + s + '%,phone_e164.ilike.%' + s + '%,phone_raw.ilike.%' + s + '%');
    }
    if (!isCompany()) q = q.in('owner_id', S.teamIds || []);
    return q;
  }
  async function drawData(host) {
    var d = S.data;
    host.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    await sellers();
    var sl = (S.sellers || []).filter(function (s) { return s.role_code === 'seller' || s.role_code === 'team_lead'; });
    var statuses = ((await sb.from('lead_status').select('code, name_ar').order('sort')).data) || [];
    var labels = ((await sb.from('labels').select('id, name')).data) || [];

    var html = '<div data-testid="admin-data">';
    html += '<div class="card"><div class="dbar"><h2>' + T('الجدول') + '</h2></div>' +
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">' +
      '<div><label>' + T('من') + '</label><input type="date" data-f="from" data-testid="admin-data-from" value="' + esc(d.f.from) + '"></div>' +
      '<div><label>' + T('إلى') + '</label><input type="date" data-f="to" data-testid="admin-data-to" value="' + esc(d.f.to) + '"></div>' +
      '<div><label>' + T('الحالة') + '</label><select data-f="status" data-testid="admin-data-status"><option value="">' + T('الكل') + '</option>' +
        statuses.map(function (s) { return '<option value="' + esc(s.code) + '"' + (d.f.status === s.code ? ' selected' : '') + '>' + esc(s.name_ar) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + T('البائع') + '</label><select data-f="seller" data-testid="admin-data-seller"><option value="">' + T('الكل') + '</option>' +
        sl.map(function (s) { return '<option value="' + esc(s.id) + '"' + (d.f.seller === s.id ? ' selected' : '') + '>' + esc(s.full_name || s.username) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + T('الليبل') + '</label><select data-f="label" data-testid="admin-data-label"><option value="">' + T('الكل') + '</option>' +
        labels.map(function (l) { return '<option value="' + esc(l.id) + '"' + (d.f.label === l.id ? ' selected' : '') + '>' + esc(l.name) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + T('ممنوع') + '</label><select data-f="dnc" data-testid="admin-data-dnc"><option value="">' + T('الكل') + '</option>' +
        '<option value="yes"' + (d.f.dnc === 'yes' ? ' selected' : '') + '>' + T('أيوه') + '</option>' +
        '<option value="no"' + (d.f.dnc === 'no' ? ' selected' : '') + '>' + T('لأ') + '</option></select></div>' +
      '<div><label>' + T('بحث') + '</label><input type="search" data-f="q" data-testid="admin-data-q" value="' + esc(d.f.q) + '" placeholder="' + T('الاسم') + ' / ' + T('التليفون') + '"></div>' +
      '<button type="button" class="primary small" data-act="apply" data-testid="admin-data-apply">' + T('تطبيق') + '</button>' +
      '<button type="button" class="ghost small" data-act="clear" data-testid="admin-data-clear">' + T('مسح الفلاتر') + '</button>' +
      '<button type="button" class="ghost small" data-act="save" data-testid="admin-data-save">' + T('حفظ الفلتر') + '</button>' +
      '<button type="button" class="ghost small" data-act="csv" data-testid="admin-data-csv">' + T('تصدير CSV') + '</button>' +
      '</div><p class="muted" data-testid="admin-data-count">…</p></div>';

    html += '<div class="card"><div data-slot="rows"><p class="muted">' + T('بيقرأ') + '…</p></div>' +
      '<div class="actions" style="display:flex;gap:8px;align-items:center;margin-top:8px">' +
      '<button type="button" class="ghost small" data-act="prev" data-testid="admin-data-prev">' + T('السابق') + '</button>' +
      '<span class="muted" data-slot="page" data-testid="admin-data-page">1</span>' +
      '<button type="button" class="ghost small" data-act="next" data-testid="admin-data-next">' + T('التالي') + '</button>' +
      '<span class="muted" data-slot="sort"></span></div></div></div>';

    host.innerHTML = html;

    async function loadRows() {
      var slot = host.querySelector('[data-slot="rows"]');
      var cnt = host.querySelector('[data-testid="admin-data-count"]');
      var sortCol = d.sort, asc = d.dir === 'asc';
      var q = leadsQuery('id, full_name, phone_e164, owner_id, entered_at, attempt_count, last_attempt_at, is_dnc, project, pool_flag', { count: 'exact' })
        .order(sortCol, { ascending: asc }).range(d.page * d.size, d.page * d.size + d.size - 1);
      var r = await q;
      if (r.error) { slot.innerHTML = '<p class="msg err">' + esc(r.error.message) + '</p>'; return; }
      var rows = r.data || [];
      d.count = r.count;
      var ids = rows.map(function (x) { return x.id; });
      var stMap = {}, lbMap = {};
      if (ids.length) {
        var st = await sb.from('lead_state').select('lead_id, status_code').in('lead_id', ids);
        (st.data || []).forEach(function (x) { stMap[x.lead_id] = x.status_code; });
        var lb = await sb.from('lead_labels').select('lead_id, label_id').in('lead_id', ids);
        (lb.data || []).forEach(function (x) { (lbMap[x.lead_id] = lbMap[x.lead_id] || []).push(x.label_id); });
      }
      var statusNames = {};
      statuses.forEach(function (s) { statusNames[s.code] = s.name_ar; });
      var labelNames = {};
      labels.forEach(function (l) { labelNames[l.id] = l.name; });
      if (cnt) cnt.textContent = T('الصفوف') + ': ' + num(d.count) + ' · ' + T('صفحة') + ' ' + (d.page + 1);
      host.querySelector('[data-slot="page"]').textContent = (d.page + 1);
      host.querySelector('[data-slot="sort"]').textContent = d.sort + ' ' + d.dir;
      if (!rows.length) { slot.innerHTML = '<p class="muted" data-testid="admin-data-empty">' + T('مفيش بيانات') + '</p>'; return; }
      slot.innerHTML = '<div class="dtable-wrap"><table class="dtable" data-testid="admin-data-table"><thead><tr>' +
        ['الاسم', 'التليفون', 'البائع', 'الحالة', 'الليبل', 'مكالمات', 'آخر مكالمة', 'دخل امتى', 'ممنوع', ''].map(function (h) {
          return '<th>' + esc(T(h)) + '</th>';
        }).join('') + '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr data-testid="admin-data-row" data-lead="' + esc(x.id) + '">' +
            '<td>' + esc(x.full_name) + '</td>' +
            '<td dir="ltr" style="text-align:start">' + esc(x.phone_e164) + '</td>' +
            '<td>' + esc(sellerName(x.owner_id)) + '</td>' +
            '<td>' + esc(statusNames[stMap[x.id]] || '—') + '</td>' +
            '<td>' + esc((lbMap[x.id] || []).map(function (i) { return labelNames[i] || ''; }).filter(Boolean).join(', ') || '—') + '</td>' +
            '<td dir="ltr" style="text-align:start">' + num(x.attempt_count) + '</td>' +
            '<td dir="ltr" style="text-align:start">' + esc(dt(x.last_attempt_at)) + '</td>' +
            '<td dir="ltr" style="text-align:start">' + esc(day(x.entered_at)) + '</td>' +
            '<td>' + (x.is_dnc ? T('أيوه') : '—') + '</td>' +
            '<td><button type="button" class="ghost small" data-act="label" data-lead="' + esc(x.id) + '" data-testid="admin-data-label-btn">' + T('الليبل') + '</button></td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
      slot.querySelectorAll('[data-act="label"]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var lid = d.f.label;
          if (!lid) { toast(T('اختار ليبل من الفلتر الأول'), true); return; }
          var res = await sb.from('lead_labels').insert({ lead_id: b.getAttribute('data-lead'), label_id: lid, added_by: S.me.id });
          if (res.error) { toast(res.error.message, true); return; }
          toast(T('الليبل اتضاف'));
          loadRows();
        });
      });
    }

    host.querySelector('[data-act="apply"]').addEventListener('click', function () {
      host.querySelectorAll('[data-f]').forEach(function (el) { d.f[el.getAttribute('data-f')] = el.value; });
      d.page = 0; loadRows();
    });
    host.querySelector('[data-act="clear"]').addEventListener('click', function () {
      d.f = { from: '', to: '', status: '', seller: '', label: '', dnc: '', q: '' };
      d.page = 0; drawData(host);
    });
    host.querySelector('[data-act="prev"]').addEventListener('click', function () { if (d.page > 0) { d.page--; loadRows(); } });
    host.querySelector('[data-act="next"]').addEventListener('click', function () {
      if (d.count !== null && (d.page + 1) * d.size < d.count) { d.page++; loadRows(); }
    });
    host.querySelector('[data-act="save"]').addEventListener('click', function () {
      var name = window.prompt(T('اسم الفلتر'), '');
      if (!name) return;
      var key = 'crmAdminFilters:' + (S.me ? S.me.id : 'anon');
      var all = {};
      try { all = JSON.parse(window.localStorage.getItem(key) || '{}'); } catch (e) { all = {}; }
      all[name] = d.f;
      window.localStorage.setItem(key, JSON.stringify(all));
      toast(T('الفلتر اتحفظ'));
    });
    host.querySelector('[data-act="csv"]').addEventListener('click', function () { exportCsv(); });

    await loadRows();
  }

  /* CSV: BOM, Arabic header, neutralised cells, every row the filter shows */
  function csvCell(v) {
    var s = (v === null || v === undefined) ? '' : String(v);
    if (/^[=+\-@\t]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  async function exportCsv() {
    try {
      toast(T('بيقرأ'));
      var all = [], page = 0, size = 500;
      for (;;) {
        var r = await leadsQuery('id, full_name, phone_e164, owner_id, entered_at, attempt_count, last_attempt_at, is_dnc, project',
          { count: page === 0 ? 'exact' : undefined }).order(S.data.sort, { ascending: S.data.dir === 'asc' })
          .range(page * size, page * size + size - 1);
        if (r.error) throw r.error;
        all = all.concat(r.data || []);
        if ((r.data || []).length < size || all.length > 50000) break;
        page++;
      }
      var ids = all.map(function (x) { return x.id; });
      var stMap = {};
      for (var i = 0; i < ids.length; i += 200) {
        var chunk = ids.slice(i, i + 200);
        var st = await sb.from('lead_state').select('lead_id, status_code').in('lead_id', chunk);
        (st.data || []).forEach(function (x) { stMap[x.lead_id] = x.status_code; });
      }
      var head = ['الاسم', 'التليفون', 'البائع', 'الحالة', 'المصدر', 'المكالمات', 'آخر مكالمة', 'تاريخ الدخول', 'ممنوع'];
      var lines = [head.map(csvCell).join(',')];
      all.forEach(function (x) {
        lines.push([x.full_name, x.phone_e164, sellerName(x.owner_id), stMap[x.id] || '',
          x.project || (x.pool_flag ? 'البول' : ''), x.attempt_count || 0,
          dt(x.last_attempt_at), day(x.entered_at), x.is_dnc ? 'أيوه' : 'لا'].map(csvCell).join(','));
      });
      var csv = '\ufeff' + lines.join('\r\n');
      var stamp = cairoYmd(new Date());
      var name = 'crm-leads-' + stamp + '.csv';
      /* O-AUDIT-03.R1 / LLD-960: the export is logged with its scope before the
         file leaves the browser, not after it has already gone. */
      try {
        await rpc('crm_audit_write', {
          p_kind: 'export', p_target_table: 'leads', p_target_id: null,
          p_field: 'csv', p_old: null, p_new: String(all.length),
          p_meta: { filters: S.data.f, rows: all.length, file: name }
        });
      } catch (e) {}
      var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast(T('تم التصدير') + ': ' + all.length);
    } catch (e) {
      toast(String(e && e.message || e), true);
    }
  }

  /* ---- O-AUDIT: the trail ---------------------------------------------- */
  async function drawAudit(host) {
    host.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    await sellers();
    var sl = S.sellers || [];
    var html = '<div data-testid="admin-audit">';
    html += card('سجل الليد',
      '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">' +
      '<div><label>' + T('دور على ليد') + '</label><input type="search" data-a="q" data-testid="admin-audit-q" placeholder="' + T('الاسم') + ' / ' + T('التليفون') + '"></div>' +
      '<div><label>' + T('الشخص') + '</label><select data-a="who" data-testid="admin-audit-who"><option value="">' + T('الكل') + '</option>' +
        sl.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.full_name || s.username) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + T('من') + '</label><input type="date" data-a="from" data-testid="admin-audit-from"></div>' +
      '<div><label>' + T('إلى') + '</label><input type="date" data-a="to" data-testid="admin-audit-to"></div>' +
      '<button type="button" class="primary small" data-act="find" data-testid="admin-audit-find">' + T('بحث') + '</button></div>' +
      '<div data-slot="found" style="margin-top:8px"></div>' +
      '<div data-slot="trail" style="margin-top:8px"></div>');

    html += card('سجل الحسابات', '<div data-slot="accounts"><p class="muted">' + T('بيقرأ') + '…</p></div>');
    html += card('سجل التصدير', '<div data-slot="exports"><p class="muted">' + T('بيقرأ') + '…</p></div>');
    html += card('سجل التوزيع', '<div data-slot="dist"><p class="muted">' + T('بيقرأ') + '…</p></div>');
    html += card('سجل الإعدادات', '<div data-slot="settings-log"><p class="muted">' + T('بيقرأ') + '…</p></div>');
    /* 2026-12-30: which path answered. The function used to be called with a
       parameter it does not declare, so it answered PGRST202 and the local table
       read answered every time, invisibly. This line says which one it was. */
    html += '<p class="muted" data-t="audit-source"></p>';
    html += '</div>';
    host.innerHTML = html;

    LOCAL.trail = async function (a) {
      var aq = sb.from('audit_log').select('id, at, actor_id, action, entity, entity_id, detail')
        .eq('entity_id', a.lead).order('at', { ascending: false }).limit(200);
      if (a.actor) aq = aq.eq('actor_id', a.actor);
      if (a.from) aq = aq.gte('at', ymdStart(a.from));
      if (a.to) aq = aq.lt('at', ymdStart(ymdAdd(a.to, 1)));
      var ar = await aq;
      var er = await sb.from('lead_events').select('id, at, event_type, actor_id, from_value, to_value, note')
        .eq('lead_id', a.lead).order('at', { ascending: false }).limit(200);
      return { audit: ar.data || [], events: er.data || [] };
    };
    LOCAL.audit = async function (a) {
      var q = sb.from('audit_log').select('id, at, actor_id, action, entity, entity_id, detail').order('at', { ascending: false }).limit(100);
      if (a && a.kind) q = q.eq('action', a.kind);
      var r = await q;
      if (r.error) throw r.error;
      return r.data || [];
    };
    async function auditRows(action, extra) {
      if (extra) {
        var q = sb.from('audit_log').select('id, at, actor_id, action, entity, entity_id, detail').order('at', { ascending: false }).limit(100);
        if (action) q = q.eq('action', action);
        var r2 = await extra(q);
        if (r2.error) throw r2.error;
        return r2.data || [];
      }
      var out = await figure('audit', { kind: action });
      /* LLD-076 Returns: {rows, next_cursor, total}. This returned the object
         itself and the callers mapped it as an array, so a successful function
         call would have rendered nothing. The local path still answers an array,
         so both shapes are accepted. */
      if (out && Array.isArray(out.rows)) return out.rows;
      return Array.isArray(out) ? out : [];
    }
    /* the function returns field / old_value / new_value / meta at the top of
       the row; the local table read returns them inside `detail`. One reader for
       both, so the same row renders the same either way. */
    function rowDetail(r) {
      var d = (r && r.detail) || {};
      var o = r || {};
      return {
        field: d.field !== undefined && d.field !== null ? d.field : (o.field || ''),
        old_value: d.old_value !== undefined && d.old_value !== null ? d.old_value : (o.old_value === undefined ? null : o.old_value),
        new_value: d.new_value !== undefined && d.new_value !== null ? d.new_value : (o.new_value === undefined ? null : o.new_value),
        meta: d.meta || o.meta || {}
      };
    }
    function detailOf(d) {
      var o = d || {};
      var f = o.field || '';
      var from = o.old_value === null || o.old_value === undefined ? '—' : String(o.old_value);
      var to = o.new_value === null || o.new_value === undefined ? '—' : String(o.new_value);
      return [f, from, to];
    }
    function who(r) { return (r && r.actor_name) || sellerName(r && r.actor_id); }
    (async function () {
      try {
        var acc = await auditRows('account');
        host.querySelector('[data-slot="accounts"]').innerHTML = tableHtml(['الوقت', 'الشخص', 'التغيير', 'من قيمة', 'لقيمة'],
          acc.map(function (r2) { var d2 = detailOf(rowDetail(r2)); return [dt(r2.at), who(r2), (r2.entity || '') + ' · ' + d2[0], d2[1], d2[2]]; }), 'admin-audit-account');
      } catch (e) { host.querySelector('[data-slot="accounts"]').innerHTML = '<p class="msg err">' + esc(e.message) + '</p>'; }
      try {
        var ex = await auditRows('export');
        host.querySelector('[data-slot="exports"]').innerHTML = tableHtml(['الوقت', 'الشخص', 'نوع', 'الصفوف', 'ملف'],
          ex.map(function (r2) { var dd = rowDetail(r2); return [dt(r2.at), who(r2), dd.field || '', dd.new_value || '', dd.meta.file || '']; }), 'admin-audit-export');
      } catch (e) { host.querySelector('[data-slot="exports"]').innerHTML = '<p class="msg err">' + esc(e.message) + '</p>'; }
      try {
        /* the design puts the handover log in audit_log kind='distribution';
           no writer has written one yet, so the event log is the fallback */
        var dist = [];
        try { dist = await auditRows('distribution'); } catch (e2) { dist = []; }
        if (dist.length) {
          host.querySelector('[data-slot="dist"]').innerHTML = tableHtml(['الوقت', 'الشخص', 'نوع', 'التفاصيل'],
            dist.map(function (r2) {
              var dd = rowDetail(r2), m = dd.meta || {};
              return [dt(r2.at), who(r2), dd.field || '',
                (m.from || '') + ' → ' + (m.to || '') + (m.count ? ' · ' + m.count : '') + (m.reason ? ' · ' + m.reason : '')];
            }), 'admin-audit-dist');
        } else {
          var ev = await fetchAll('lead_events', 'id, lead_id, at, event_type, actor_id, from_value, to_value, note', function (q2) {
            return q2.order('at', { ascending: false });
          }, 60);
          var evd = ev.filter(function (e2) { return /hand|assign|distribut|pull|route/i.test(String(e2.event_type || '')); });
          host.querySelector('[data-slot="dist"]').innerHTML = tableHtml(['الوقت', 'الشخص', 'نوع', 'الليد', 'ملاحظة'],
            evd.map(function (e2) { return [dt(e2.at), sellerName(e2.actor_id), e2.event_type, (e2.lead_id || '').slice(0, 8), e2.note || '']; }), 'admin-audit-dist');
        }
      } catch (e) { host.querySelector('[data-slot="dist"]').innerHTML = '<p class="msg err">' + esc(e.message) + '</p>'; }
      try {
        var log = await rpc('crm_settings_log', { p_from: null, p_to: null, p_limit: 50 });
        host.querySelector('[data-slot="settings-log"]').innerHTML = tableHtml(['الوقت', 'الشخص', 'إعداد', 'من قيمة', 'لقيمة'],
          (log || []).map(function (r2) { return [dt(r2.at || r2.created_at), sellerName(r2.actor_id || r2.changed_by), r2.field || r2.setting, r2.old_value, r2.new_value]; }), 'admin-audit-settings');
      } catch (e) {
        host.querySelector('[data-slot="settings-log"]').innerHTML = '<p class="msg err">' + esc(e.message) + '</p>';
      }
      var srcEl = host.querySelector('[data-t="audit-source"]');
      if (srcEl) {
        srcEl.textContent = SRC.audit === 'rpc'
          ? T('القراءة من دالة crm_audit_page')
          : T('القراءة من جدول audit_log مباشرة — الدالة مش متاحة على السيرفر لسه');
      }
    })();

    host.querySelector('[data-act="find"]').addEventListener('click', async function () {
      var q = (host.querySelector('[data-a="q"]') || {}).value || '';
      var who = (host.querySelector('[data-a="who"]') || {}).value || '';
      var from = (host.querySelector('[data-a="from"]') || {}).value || '';
      var to = (host.querySelector('[data-a="to"]') || {}).value || '';
      var found = host.querySelector('[data-slot="found"]');
      var trail = host.querySelector('[data-slot="trail"]');
      found.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
      var lq = sb.from('leads').select('id, full_name, phone_e164, owner_id').limit(10);
      if (q) lq = lq.or('full_name.ilike.%' + q.replace(/[%,()]/g, ' ') + '%,phone_e164.ilike.%' + q.replace(/[%,()]/g, ' ') + '%');
      if (!isCompany()) lq = lq.in('owner_id', S.teamIds || []);
      var r = await lq;
      if (r.error) { found.innerHTML = '<p class="msg err">' + esc(r.error.message) + '</p>'; return; }
      var leads = r.data || [];
      if (!leads.length) { found.innerHTML = '<p class="muted">' + T('مفيش بيانات') + '</p>'; return; }
      found.innerHTML = '<div class="sub-tabs">' + leads.map(function (l) {
        return '<button type="button" class="sub-tab" data-lead="' + esc(l.id) + '">' + esc(l.full_name) + ' · ' + esc(l.phone_e164) + '</button>';
      }).join('') + '</div>';
      found.querySelectorAll('[data-lead]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var id = b.getAttribute('data-lead');
          trail.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
          var TR = await figure('trail', { lead: id, actor: who, from: from, to: to });
          var rowsA = ((TR && TR.audit) || []).map(function (x) {
            var d2 = detailOf(x.detail);
            return [dt(x.at), sellerName(x.actor_id), d2[0], d2[1], d2[2]];
          });
          var rowsE = ((TR && TR.events) || []).map(function (x) {
            return [dt(x.at), sellerName(x.actor_id), x.event_type, x.from_value || '—', x.to_value || '—'];
          });
          trail.innerHTML = '<h3 class="dhead">' + T('سجل الليد') + '</h3>' +
            tableHtml(['الوقت', 'الشخص', 'التغيير', 'من قيمة', 'لقيمة'], rowsA, 'admin-audit-trail') +
            '<h3 class="dhead" style="margin-top:10px">' + T('من سجل الأحداث') + '</h3>' +
            tableHtml(['الوقت', 'الشخص', 'نوع', 'من قيمة', 'لقيمة'], rowsE, 'admin-audit-events');
        });
      });
    });
  }

  /* ---- O-OPS: operations ----------------------------------------------- */
  async function drawOps(host) {
    host.innerHTML = '<p class="muted">' + T('بيقرأ') + '…</p>';
    var html = '<div data-testid="admin-ops">';
    var setRows = [];
    try {
      var st = await sb.from('settings').select('*').limit(1);
      var s0 = (st.data || [])[0] || {};
      var label = { batch_size: 'حجم الباتش', max_attempts: 'أقصى محاولات', attempts_window_days: 'نافذة المحاولات (أيام)',
        lock_hours: 'قفل الليد (ساعات)', first_attempt_hours: 'أول محاولة (ساعات)', final_status_hours: 'الحالة النهائية (ساعات)',
        unlock_percent: 'نسبة الفتح', retention_months: 'الاحتفاظ (شهور)', work_start: 'بداية العمل', work_end: 'نهاية العمل',
        office_label: 'المكتب', office_radius_m: 'نطاق المكتب (م)', sale_rate_closing: 'نسبة البيع' };
      setRows = Object.keys(label).filter(function (k) { return k in s0; }).map(function (k) { return [label[k], String(s0[k])]; });
    } catch (e) { setRows = []; }
    html += card('الإعدادات', tableHtml(['إعداد', 'القيمة'], setRows, 'admin-ops-settings'));

    var jobs = [];
    try {
      var jr = await sb.from('backup_jobs').select('id, created_at, kind, total_rows, checksum, file_name, file_bytes, status').order('created_at', { ascending: false }).limit(10);
      jobs = (jr.data || []).map(function (j) {
        return [dt(j.created_at), j.kind, num(j.total_rows), num(j.file_bytes), String(j.checksum || '').slice(0, 12), j.file_name || '', j.status || ''];
      });
    } catch (e) {}
    html += card('النسخ الاحتياطي', tableHtml(['الوقت', 'نوع', 'الصفوف', 'الحجم', 'البصمة', 'ملف', 'الحالة'], jobs, 'admin-ops-backup'));

    var faultRows = [];
    try {
      var fr = await figure('faults');
      faultRows = fr || [];
    } catch (e) {}
    /* O-OPS-02.R1 / LLD-1201: the severity is on the row, so it can be read and
       sorted by, and a repeated error is named in the day's summary instead of
       scrolling past in the list. */
    var todayKey = cairoYmd(new Date());
    var repeats = {};
    faultRows.forEach(function (f) {
      if (!f.at || String(f.at).slice(0, 10) !== todayKey) return;
      var k = f.kind || '—';
      repeats[k] = (repeats[k] || 0) + 1;
    });
    var repeatLine = Object.keys(repeats).filter(function (k) { return repeats[k] > 1; })
      .map(function (k) { return esc(k) + ' ×' + repeats[k]; }).join(' · ');
    var faultTable = faultRows.length
      ? '<div class="dtable-wrap"><table class="dtable" data-testid="admin-fault-row"><thead><tr>' +
          ['الوقت', 'النوع', 'الخطورة', 'الرسالة', 'النسخة', 'الشخص', 'البيانات'].map(function (h) { return '<th>' + esc(T(h)) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + faultRows.map(function (f) {
          var ctx = f.context ? JSON.stringify(f.context).slice(0, 90) : '';
          return '<tr><td>' + esc(dt(f.at)) + '</td><td>' + esc(f.kind || '') + '</td>' +
            '<td data-severity="' + esc(f.severity || '') + '">' + esc(f.severity || '—') + '</td>' +
            '<td>' + esc(f.message || '') + '</td><td>' + esc(f.build || '') + '</td>' +
            '<td>' + esc(sellerName(f.actor_id)) + '</td><td>' + esc(ctx) + '</td></tr>';
        }).join('') + '</tbody></table></div>'
      : '<p class="muted" data-testid="admin-fault-row-empty">' + T('مفيش بيانات') + '</p>';
    html += card('الأخطاء',
      '<div data-faults>' +
      '<p class="muted" style="margin:0 0 6px" data-testid="admin-fault-badge">' + T('الخطأ مش بيتعدل ولا بيتمسح') + '</p>' +
      (repeatLine ? '<p class="muted" data-t="fault-summary">' + T('متكرر النهاردة') + ': ' + repeatLine + '</p>' : '') +
      faultTable + '</div>');

    var ret = 0, months = null;
    try {
      var s1 = ((await sb.from('settings').select('retention_months').limit(1)).data || [])[0] || {};
      months = s1.retention_months;
      if (months) {
        var cut = new Date(Date.now() - months * 30 * 86400000).toISOString();
        ret = (await countOf('leads', function (q) { return q.lt('updated_at', cut); })) || 0;
      }
    } catch (e) {}
    html += card('الاحتفاظ', '<p class="muted" data-testid="admin-ops-retention">' +
      (months ? (T('شهور') + ': ' + months + ' · ' + T('ليدز عدت المدة') + ': ' + num(ret)) : '—') + '</p>');

    html += '</div>';
    host.innerHTML = html;
  }

  /* ---- the screen and the strip ---------------------------------------- */
  function paneEl() { return document.querySelector('.pane .panel'); }
  function ensureStyle() {
    if (document.getElementById('crmadmin-style')) return;
    var st = document.createElement('style');
    st.id = 'crmadmin-style';
    st.textContent =
      '#crmadmin-screen .dtable th,#crmadmin-screen .dtable td{white-space:nowrap}' +
      '#crmadmin-screen .dtable-wrap{overflow-x:auto;max-width:100%}' +
      '#crmadmin-screen button.primary,#crmadmin-screen button.ghost{width:auto;min-width:90px;padding-inline:12px}' +
      '#crmadmin-screen .card{margin-bottom:10px}' +
      '#crmadmin-screen .dbar h2{margin:0;flex:1 1 auto}' +
      '#crmadmin-screen ul.xlist{margin:0;padding-inline-start:18px;font-size:13px}' +
      '#crmadmin-screen td button{width:auto;min-width:0;padding:2px 8px;font-size:12px}' +
      '#crmadmin-screen .dtable td,#crmadmin-screen .dtable th{padding-top:6px;padding-bottom:6px}';
    document.head.appendChild(st);
  }
  var TABS = [['over', 'نظرة عامة'], ['kpi', 'أرقام'], ['data', 'الجدول'], ['audit', 'التدقيق'], ['ops', 'التشغيل']];

  function addBtn() {
    if (!allowed()) return;
    var hostEl = document.getElementById('data-table');
    if (!hostEl) return;
    var pane = paneEl();
    if (!pane) return;
    var box = document.getElementById('crmadmin-strip');
    if (!box || !document.body.contains(box) || box.parentNode !== pane) {
      box = document.createElement('div');
      box.id = 'crmadmin-strip';
      box.className = 'card leads-nav';
      box.innerHTML = '<div class="sub-tabs crmadmin-strip"></div>';
      pane.insertBefore(box, pane.firstChild);
    }
    var strip = box.querySelector('.sub-tabs');
    if (!strip) return;
    if (!strip.querySelector('[data-crmadmin="open"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-crmadmin', 'open');
      b.setAttribute('data-testid', 'admin-open');
      b.textContent = T('إدارة');
      strip.appendChild(b);
    } else {
      strip.querySelector('[data-crmadmin="open"]').textContent = T('إدارة');
    }
  }

  function screenHtml() {
    return '<div class="card"><div class="dbar"><h2>' + T('إدارة') + '</h2>' +
      '<button type="button" class="ghost small" data-act="close" data-testid="admin-close">' + T('رجوع') + '</button></div>' +
      '<div class="sub-tabs" data-testid="admin-tabs">' + TABS.map(function (t) {
        return '<button type="button" class="sub-tab' + (S.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '" data-testid="admin-tab-' + t[0] + '">' + esc(T(t[1])) + '</button>';
      }).join('') + '</div><div data-slot="body"></div></div>';
  }

  async function openTab(key) {
    S.tab = key;
    var host = S.hostEl || document.getElementById('crmadmin-screen');
    if (!host) return;
    host.innerHTML = screenHtml();
    host.querySelector('[data-act="close"]').addEventListener('click', close);
    host.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () { openTab(b.getAttribute('data-tab')); });
    });
    var body = host.querySelector('[data-slot="body"]');
    try {
      if (key === 'over') await drawOverview(body);
      else if (key === 'kpi') await drawKpi(body);
      else if (key === 'data') await drawData(body);
      else if (key === 'audit') await drawAudit(body);
      else await drawOps(body);
    } catch (e) {
      body.innerHTML = '<p class="msg err" data-testid="admin-error">' + esc(e && e.message || e) + '</p>';
    }
  }

  async function open() {
    ensureStyle();
    var pane = paneEl();
    if (!pane) { toast(T('محتاج تسجيل دخول'), true); return; }
    await loadMe();
    if (!allowed()) { toast(T('الشاشة دي للمالك والهيد أوف سيلز والتيم ليد'), true); return; }
    await sellers();
    var host = document.getElementById('crmadmin-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'crmadmin-screen';
      pane.appendChild(host);
    }
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.id === 'crmadmin-strip' || el.classList.contains('leads-nav');
      if (!keep) el.style.display = 'none';
    });
    S.open = true;
    await openTab(S.tab);
  }
  function close() {
    var host = document.getElementById('crmadmin-screen');
    var pane = paneEl();
    if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    S.open = false;
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-crmadmin]') : null;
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
    var t = setInterval(async function () {
      if (S.role) { clearInterval(t); return; }
      try { await loadMe(); addBtn(); if (S.role) clearInterval(t); } catch (e) {}
    }, 1000);
    setInterval(function () { addBtn(); }, 2500);
    loadMe().then(function () { addBtn(); });
  }
  /* the shell's registration point: one call, the shell owns the tab */
  async function mountInto(container) {
    ensureStyle();
    await loadMe();
    if (!allowed()) {
      container.innerHTML = '<p class="muted">' + T('الشاشة دي للمالك والهيد أوف سيلز والتيم ليد') + '</p>';
      return;
    }
    await sellers();
    container.innerHTML = '';
    var d = document.createElement('div');
    d.id = 'crmadmin-screen';
    container.appendChild(d);
    S.hostEl = d;
    await openTab(S.tab);
  }
  if (typeof window.CRM_REGISTER_MODULE === 'function') {
    try {
      window.CRM_REGISTER_MODULE({
        key: 'admin', label: 'إدارة', icon: 'chart', scope: 'owner', rail: false,
        render: function (container) { return mountInto(container); }
      });
    } catch (e) { window.__crmAdminRegErr = String(e && e.message || e); }
  }

  window.CRM_ADMIN = {
    version: '20261230-01',
    mount: mountInto,
    open: open, close: close,
    tab: function (k) { return openTab(k); },
    /* one reader, exported: a second screen compares or totals without writing its own arithmetic (LLD-573) */
    kpi: function (b) { return figure('kpi', b); },
    compare: function (host) { return compareCard(host); },
    tables: ['leads', 'lead_state', 'lead_status', 'attempts', 'meetings', 'batches', 'sales', 'audit_log', 'lead_events', 'settings', 'backup_jobs']
  };
  function safeBoot() { try { boot(); } catch (e) { window.__crmAdminErr = String(e && e.stack || e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
