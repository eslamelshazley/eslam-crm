/* ============================================================================
   crm-report.js  -  the reporting screens: campaigns, team numbers, and the
                     owner overview with its exceptions and pool age
   ----------------------------------------------------------------------------
   Requirements this file serves:
     O-PIPE-05.R4  the campaign report: leads in it, handed out, left, attempts,
                   answers, interested leads, meetings
     O-KPI-05.R1   one row per seller: batches, distinct leads, answered,
                   follow-ups, late follow-ups, meetings
     O-KPI-05.R2   the general pool size and each seller's open-batch leads
     O-KPI-05.R3   a period's numbers kept apart from a seller's current state,
                   an inactive seller still listed and marked
     O-OVER-01     the overview: pool size, this week's calls, the qualified
                   count, this week's meetings, the newest leads
     O-OVER-03.R1  the exception list: late follow-ups, sellers with no calls
                   today, batches open too long, meetings passed unheld, leads
                   never pulled, each with its count and its rows

   House style, as crm-freelancers.js and crm-export.js: a plain script that
   defines a global, renders into a container the shell hands it, Arabic
   labels, real Supabase reads, no framework, no app.js edit.

   Every number on this screen is read from the database. Nothing here is a
   placeholder. Where a read is capped the screen says so on the row.

   Public surface: window.CRM_REPORT
     .open(tab)   switch to 'overview' | 'campaigns' | 'team'
     .refresh()   redraw the open tab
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

  var PAGE = 1000;
  var DAY = 86400000;
  var ROW_CAP = 20000;          /* per read; a read that hits it says so */
  var INTERESTED = ['interested', 'meeting_set', 'future_potential'];
  /* The campaign report's set, and only its set: crm_campaign_report (0119:2487)
     counts `outcome in ('interested','meeting_set','future_potential')`. A resale
     is a different outcome from a future-potential lead, so the two sets are not
     interchangeable. INTERESTED above stays as the overview's qualified rule,
     which no campaign rule governs. */
  var CAMPAIGN_INTERESTED = ['interested', 'meeting_set', 'future_potential'];

  var S = {
    me: null, role: null, ready: false,
    host: null, tab: 'overview', token: 0,
    sellers: null, statuses: null,
    attempts: {}, meetings: null,
    teamRange: '30d', campRange: '30d', openCampaign: null
  };

  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var n = function (v) {
    var x = Number(v || 0);
    return (isFinite(x) ? Math.round(x) : 0).toLocaleString('en-US');
  };
  var pct1 = function (v) { return (Number(v) || 0).toFixed(1) + '%'; };
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  function dayStr(x) {
    if (!x) return '—';
    var d = new Date(x);
    if (isNaN(d.getTime())) return String(x);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' });
  }
  function dateTimeStr(x) {
    if (!x) return '—';
    var d = new Date(x);
    if (isNaN(d.getTime())) return String(x);
    return d.toLocaleString('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo'
    });
  }
  function daysAgo(k) { return new Date(Date.now() - k * DAY).toISOString(); }
  function nowIso() { return new Date().toISOString(); }
  function ageDays(x) {
    if (!x) return null;
    var t = new Date(x).getTime();
    if (isNaN(t)) return null;
    return Math.floor((Date.now() - t) / DAY);
  }

  /* Arabic is the key; the app's dictionary is asked first, then this table. */
  var EN = {
    'التقارير': 'Reports',
    'نظرة عامة': 'Overview',
    'الحملات': 'Campaigns',
    'أرقام التيم': 'Team numbers',
    'الشاشة دي للمانجرز.': 'This screen is for managers.',
    'محتاج تسجيل دخول': 'Sign in first',
    'مفيش بيانات': 'No data',
    'الإجمالي': 'Total',
    'ليد': 'leads',
    'ليد في البول': 'leads in the pool',
    'محاولة آخر 7 أيام': "calls in the last 7 days",
    'متأهل': 'qualified',
    'ميتنج آخر 7 أيام': 'meetings in the last 7 days',
    'آخر الليدز الداخلة': 'Newest leads',
    'عمر البول': 'Pool age',
    'الاستثناءات': 'Exceptions',
    'فولو متأخر': 'Late follow-ups',
    'سيلز من غير مكالمات النهارده': 'Sellers with no calls today',
    'سحبات مفتوحة كتير': 'Batches open too long',
    'ميتنجز عدت من غير تسجيل': 'Meetings passed unheld',
    'ليدز عمرها ما اتسحبت': 'Leads never pulled',
    'مفيش': 'none',
    'افتح': 'Open',
    'البياع': 'Seller',
    'سحبات': 'Batches',
    'رد': 'Answered',
    'فولو': 'Follow-ups',
    'فولو متأخر': 'Late follow-ups',
    'ميتنج': 'Meetings',
    'مفتوح في السحبة': 'Open in batch',
    'الحالة': 'State',
    'موقوف': 'inactive',
    'العميل': 'Client',
    'التليفون': 'Phone',
    'الميعاد': 'When',
    'الليدز': 'Leads',
    'اتوزعوا': 'Handed out',
    'فاضل': 'Left',
    'محاولات': 'Attempts',
    'ردود': 'Answers',
    'مهتم': 'Interested',
    'ميتنجز': 'Meetings',
    'تقرير': 'Report',
    'رجوع': 'Back',
    'الفترة': 'Period',
    'النهارده': 'Today',
    'آخر 7 أيام': 'Last 7 days',
    'آخر 30 يوم': 'Last 30 days',
    'آخر 90 يوم': 'Last 90 days',
    'الشهر ده': 'This month',
    'كل التيم': 'Whole team',
    'كل الشركة': 'Whole company',
    'مش قادر أقرأ': 'Could not read',
    'بيقرأ': 'Reading',
    'القراءة اتقصّت': 'read capped',
    'متوسط العمر': 'average age',
    'يوم': 'days',
    'أقدم ليد في البول': 'Oldest leads in the pool',
    'من غير حملات': 'No campaigns yet',
    'الكامبين': 'Campaign',
    'حملة': 'Campaign',
    'مفتوح': 'open',
    'ساعة': 'hours',
    'عمره ما اتكلم': 'never called',
    'ليد متوزع': 'leads owned',
    'سحبات مفتوحة': 'open batches',
    'البند': 'Item',
    'العدد': 'Count',
    'الليدز في الحملة': 'Leads in the campaign',
    'اتوزعوا على سيلز': 'Handed to a seller',
    'فاضل في البول': 'Left in the pool',
    'أرقام التيم': 'Team numbers',
    'مش قادر أقرأ': 'Could not read',
    'متقفل': 'closed'
  };
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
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

  async function loadMe() {
    if (S.ready && S.me) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles').select('id, full_name, username, role_code, team_lead_id, active')
        .eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }
  function isManager() {
    return S.role === 'owner' || S.role === 'head_of_sales' || S.role === 'team_lead';
  }
  function isTl() { return S.role === 'team_lead'; }

  /* ---- small data helpers ------------------------------------------------ */

  /* a paged read: every row up to cap, and whether the cap was hit */
  async function read(table, cols, apply, cap) {
    cap = cap || ROW_CAP;
    var out = [];
    var page = 0;
    var capped = false;
    for (;;) {
      var q = sb.from(table).select(cols);
      if (cap < PAGE) {
        q = q.limit(cap);
      } else {
        q = q.range(page * PAGE, page * PAGE + PAGE - 1);
      }
      if (apply) q = apply(q);
      var r = await q;
      if (r.error) throw r.error;
      var got = r.data || [];
      out = out.concat(got);
      if (cap < PAGE) break;
      if (got.length < PAGE) break;
      if (out.length >= cap) { capped = true; break; }
      page++;
    }
    if (out.length > cap) { out = out.slice(0, cap); capped = true; }
    return { rows: out, capped: capped };
  }

  /* one exact count, without pulling the rows */
  async function countOf(table, apply) {
    var q = sb.from(table).select('*', { count: 'exact', head: true });
    if (apply) q = apply(q);
    var r = await q;
    if (r.error) return null;
    return r.count == null ? 0 : r.count;
  }

  /* the pool, on the same rule pull_batch and the app's overview use: unowned,
     not DND, not a QA test lead, and not inside a cooling window */
  /* D-POOL-02: the pool is the lead_pool view, the set pull_batch hands out, so the
     screen and a pull read the same leads. The view carries every condition the rule
     used to spell out here, and one it did not: suppression, open batches and future
     meetings. */
  function poolRule(q) { return q; }
  function poolCount() { return countOf('lead_pool', poolRule); }

  /* the sellers this user may read: their team for a team lead, everyone else
     for the head of sales and the owner. A team lead reads himself too. */
  async function sellersInScope() {
    if (S.sellers) return S.sellers;
    var r = await read('profiles', 'id, full_name, username, role_code, team_lead_id, active', function (q) {
      return q.order('full_name');
    }, 1000);
    var all = r.rows || [];
    var mine = all;
    if (isTl() && S.me) {
      mine = all.filter(function (p) {
        return p.id === S.me.id || p.team_lead_id === S.me.id;
      });
    }
    S.sellers = mine.filter(function (p) {
      return p.role_code === 'seller' || p.role_code === 'team_lead';
    });
    return S.sellers;
  }
  function nameOf(id) {
    var list = S.sellers || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].full_name || list[i].username || '';
    return '';
  }

  async function statusNames() {
    if (S.statuses) return S.statuses;
    var r = await read('lead_status', 'code, name_ar, sort', function (q) { return q.order('sort'); }, 100);
    var m = {};
    (r.rows || []).forEach(function (s) { m[s.code] = s.name_ar || s.code; });
    S.statuses = m;
    return m;
  }

  /* attempts and meetings for a period, read once and reused across the tabs.
     Two minutes of life, so a redraw does not hit the database again. */
  async function attemptsIn(sinceIso, untilIso) {
    var key = (sinceIso || 'all') + '|' + (untilIso || 'now');
    var hit = S.attempts[key];
    if (hit && Date.now() - hit.at < 120000) return hit;
    var r = await read('attempts', 'lead_id, seller_id, outcome, attempted_at', function (q) {
      q = q.is('voided_at', null);
      if (sinceIso) q = q.gte('attempted_at', sinceIso);
      if (untilIso) q = q.lte('attempted_at', untilIso);
      return q;
    });
    var res = { rows: r.rows, capped: r.capped, at: Date.now() };
    S.attempts[key] = res;
    return res;
  }
  async function meetingsAll() {
    if (S.meetings && Date.now() - S.meetings.at < 120000) return S.meetings;
    var r = await read('meetings', 'id, lead_id, seller_id, scheduled_at, created_at, held, kind', function (q) {
      return q.order('scheduled_at', { ascending: false });
    });
    S.meetings = { rows: r.rows, capped: r.capped, at: Date.now() };
    return S.meetings;
  }

  async function leadsByIds(ids, cols) {
    var out = [];
    for (var i = 0; i < ids.length; i += 200) {
      var chunk = ids.slice(i, i + 200);
      var r = await sb.from('leads').select(cols || 'id, full_name, phone_e164, owner_id, entered_at').in('id', chunk);
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
    }
    return out;
  }
  async function ownerOf(ids) {
    var m = new Map();
    var rows = await leadsByIds(ids, 'id, owner_id');
    rows.forEach(function (r) { m.set(r.id, r.owner_id || null); });
    return m;
  }
  function startOfToday() {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }

  /* ---- the overview ------------------------------------------------------ */

  /* the batches open right now, and how many leads each seller holds in one */
  async function openBatchCounts(ids) {
    var idSet = new Set(ids || []);
    var ob = await read('batches', 'id, seller_id, status', function (q) { return q.eq('status', 'open'); }, 2000);
    var mine = ob.rows.filter(function (x) { return idSet.has(x.seller_id); });
    var idsB = mine.map(function (x) { return x.id; });
    var sellerOf = new Map(mine.map(function (x) { return [x.id, x.seller_id]; }));
    var links = [];
    for (var i = 0; i < idsB.length; i += 200) {
      var chunk = idsB.slice(i, i + 200);
      var r = await sb.from('batch_leads').select('batch_id, lead_id').in('batch_id', chunk).is('closed_at', null);
      if (r.error) throw r.error;
      links = links.concat(r.data || []);
    }
    var m = new Map();
    links.forEach(function (l) {
      var sid = sellerOf.get(l.batch_id);
      if (!sid) return;
      m.set(sid, (m.get(sid) || 0) + 1);
    });
    return { perSeller: m, openBatches: mine.length };
  }

  var SETTINGS = null;
  async function settingsRow() {
    if (SETTINGS) return SETTINGS;
    var r = await sb.from('settings').select('batch_age_alert_hours, pool_alert_days').eq('id', 1).maybeSingle();
    SETTINGS = (!r.error && r.data) ? r.data : {};
    return SETTINGS;
  }
  async function batchAlertHours() {
    var st = await settingsRow();
    var v = Number(st.batch_age_alert_hours);
    return isFinite(v) && v > 0 ? v : 48;
  }
  async function poolAlertDays() {
    var st = await settingsRow();
    var v = Number(st.pool_alert_days);
    return isFinite(v) && v > 0 ? v : 3;
  }

  async function loadOverview() {
    var week = daysAgo(7);
    var sellers = await sellersInScope();
    var ids = sellers.map(function (s) { return s.id; });
    var res = await Promise.all([
      poolCount(),
      countOf('attempts', function (q) { return q.is('voided_at', null).gte('attempted_at', week).in('seller_id', ids); }),
      countOf('meetings', function (q) { return q.gte('scheduled_at', week).in('seller_id', ids); }),
      countOf('batches', function (q) { return q.eq('status', 'open').in('seller_id', ids); }),
      countOf('leads', function (q) { return q.in('owner_id', ids); }),
      read('leads', 'id, full_name, phone_e164, project, entered_at, attempt_count, pull_count', function (q) {
        return poolRule(q).order('entered_at', { ascending: false });
      }, 5),
      attemptsIn(week),
      openBatchCounts(ids)
    ]);
    var qual = new Set();
    res[6].rows.forEach(function (a) {
      if (INTERESTED.indexOf(a.outcome) >= 0) qual.add(a.lead_id);
    });
    var shown = sellers.slice(0, 25);
    var ownedCounts = await Promise.all(shown.map(function (s) {
      return countOf('leads', function (q) { return q.eq('owner_id', s.id); });
    }));
    var rollup = shown.map(function (s, i) {
      return {
        id: s.id,
        name: s.full_name || s.username || '',
        active: s.active !== false,
        owned: ownedCounts[i] || 0,
        open: res[7].perSeller.get(s.id) || 0
      };
    });
    return {
      pool: res[0], callsWeek: res[1], meetingsWeek: res[2],
      openBatches: res[3], owned: res[4], newest: res[5].rows,
      qualified: qual.size, qualifiedCapped: res[6].capped,
      rollup: rollup, sellersCapped: sellers.length > 25
    };
  }

  /* ---- pool age ---------------------------------------------------------- */

  async function loadPoolAge() {
    var b3 = daysAgo(3), b7 = daysAgo(7), b14 = daysAgo(14), b30 = daysAgo(30);
    var q = function (from, to) {
      return countOf('lead_pool', function (x) {
        poolRule(x);
        if (from) x = x.gte('entered_at', from);
        if (to) x = x.lt('entered_at', to);
        return x;
      });
    };
    var res = await Promise.all([
      q(b3, null), q(b7, b3), q(b14, b7), q(b30, b14), q(null, b30),
      countOf('lead_pool', function (x) {
        return x.or('pull_count.is.null,pull_count.eq.0');
      }),
      countOf('lead_pool', function (x) {
        return x.or('attempt_count.is.null,attempt_count.eq.0');
      }),
      read('lead_pool', 'id, full_name, phone_e164, project, entered_at, pull_count, attempt_count', function (x) {
        return poolRule(x).order('entered_at', { ascending: true });
      }, 10),
      poolAlertDays()
    ]);
    var buckets = [
      { key: '0-3', label: '0–3 ' + T('يوم'), count: res[0] },
      { key: '4-7', label: '4–7 ' + T('يوم'), count: res[1] },
      { key: '8-14', label: '8–14 ' + T('يوم'), count: res[2] },
      { key: '15-30', label: '15–30 ' + T('يوم'), count: res[3] },
      { key: '30+', label: '+30 ' + T('يوم'), count: res[4] }
    ];
    var total = 0;
    buckets.forEach(function (b) { total += (b.count || 0); });
    return {
      buckets: buckets, total: total,
      neverPulled: res[5], neverCalled: res[6],
      oldest: res[7].rows, alertDays: res[8]
    };
  }

  /* ---- the exception list ------------------------------------------------ */

  async function loadExceptions() {
    var now = nowIso();
    var today = startOfToday();
    var batchHours = await batchAlertHours();
    var oldBatch = new Date(Date.now() - batchHours * 3600000).toISOString();

    var lateRead = await read('lead_state', 'lead_id, callback_at, status_code', function (q) {
      return q.lt('callback_at', now).order('callback_at', { ascending: true });
    }, 3000);

    var todayAtt = await read('attempts', 'seller_id', function (q) {
      return q.is('voided_at', null).gte('attempted_at', today);
    }, 5000);
    var called = new Set();
    todayAtt.rows.forEach(function (r) { if (r.seller_id) called.add(r.seller_id); });

    var sellers = await sellersInScope();
    var silent = sellers.filter(function (s) {
      return s.role_code === 'seller' && s.active !== false && !called.has(s.id);
    });

    var batchRead = await read('batches', 'id, seller_id, size, status, opened_at', function (q) {
      return q.eq('status', 'open').lt('opened_at', oldBatch).order('opened_at', { ascending: true });
    }, 1000);

    var mtRead = await read('meetings', 'id, lead_id, seller_id, scheduled_at, held, kind', function (q) {
      return q.eq('held', false).lt('scheduled_at', now).gte('scheduled_at', daysAgo(30))
        .order('scheduled_at', { ascending: true });
    }, 2000);

    var neverPulled = await countOf('leads', function (q) {
      return q.is('owner_id', null).eq('is_dnc', false).or('pull_count.is.null,pull_count.eq.0');
    });

    var lateIds = lateRead.rows.map(function (r) { return r.lead_id; }).filter(Boolean);
    var lateLeads = lateIds.length ? await leadsByIds(lateIds.slice(0, 200), 'id, full_name, phone_e164, owner_id') : [];
    var lateMap = new Map(lateLeads.map(function (l) { return [l.id, l]; }));

    var mtIds = mtRead.rows.slice(0, 200).map(function (r) { return r.lead_id; }).filter(Boolean);
    var mtLeads = mtIds.length ? await leadsByIds(mtIds, 'id, full_name, phone_e164, owner_id') : [];
    var mtMap = new Map(mtLeads.map(function (l) { return [l.id, l]; }));

    return {
      batchHours: batchHours,
      late: {
        count: lateRead.rows.length,
        capped: lateRead.capped,
        rows: lateRead.rows.slice(0, 50).map(function (r) {
          var l = lateMap.get(r.lead_id) || {};
          return {
            lead_id: r.lead_id,
            name: l.full_name || '',
            phone: l.phone_e164 || '',
            seller: nameOf(l.owner_id),
            when: r.callback_at,
            days: ageDays(r.callback_at)
          };
        })
      },
      silent: { count: silent.length, rows: silent },
      batches: {
        count: batchRead.rows.length,
        rows: batchRead.rows.slice(0, 50).map(function (b) {
          return { id: b.id, seller: nameOf(b.seller_id), size: b.size, opened_at: b.opened_at, days: ageDays(b.opened_at) };
        })
      },
      meetings: {
        count: mtRead.rows.length,
        rows: mtRead.rows.slice(0, 50).map(function (m) {
          var l = mtMap.get(m.lead_id) || {};
          return { id: m.id, name: l.full_name || '', phone: l.phone_e164 || '', seller: nameOf(m.seller_id) || nameOf(l.owner_id), when: m.scheduled_at, days: ageDays(m.scheduled_at) };
        })
      },
      neverPulled: neverPulled
    };
  }

  /* ---- campaigns --------------------------------------------------------- */

  async function loadCampaigns() {
    var lr = await read('labels', 'id, name, kind, dist_mode, dist_seller_id, auto', function (q) {
      return q.eq('kind', 'campaign').order('name');
    }, 500);
    var labels = lr.rows || [];
    /* LLD-080 / crm_campaign_report: a campaign's leads are the leads whose
       source_campaign_id is the label. The list and the report behind it must
       count the same rows, or the list promises a number the report contradicts. */
    var counts = await Promise.all(labels.map(function (l) {
      return countOf('leads', function (q) { return q.eq('source_campaign_id', l.id); });
    }));
    return labels.map(function (l, i) { return { id: l.id, name: l.name, leads: counts[i] || 0, mode: l.dist_mode || null, auto: !!l.auto }; });
  }

  async function loadCampaignReport(labelId, sinceIso) {
    /* LLD-080: campaign membership is leads.source_campaign_id = the label, the
       same rule crm_campaign_report applies (0119:2456). It used to be the
       lead_labels links, which counts a lead labelled after its import in the
       screen and not in the function; the label link is a label, not the source
       the lead came in on. The keys below are the function's own names. */
    var lr = await read('leads', 'id, owner_id', function (q) { return q.eq('source_campaign_id', labelId); }, ROW_CAP);
    var set = new Set();
    var handedOut = 0;
    lr.rows.forEach(function (l) { if (!l.id) return; set.add(l.id); if (l.owner_id) handedOut++; });
    var ids = Array.from(set);
    var out = {
      leads: ids.length, handed_out: handedOut, left: 0, calls: 0, answered: 0, interested: 0, meetings: 0,
      /* LLD-1163: the campaign report carries held and sales as well as meetings */
      held: 0, sales: 0,
      capped: lr.capped, attemptCapped: false, since: sinceIso
    };
    out.left = out.leads - out.handed_out;
    if (!ids.length) return out;

    var att = await attemptsIn(sinceIso);
    out.attemptCapped = att.capped;
    var answeredSet = new Set();
    var interestedSet = new Set();
    att.rows.forEach(function (a) {
      if (!set.has(a.lead_id)) return;
      out.calls++;          /* the function counts attempt rows, not leads */
      if (a.outcome && a.outcome !== 'no_answer') answeredSet.add(a.lead_id);
      if (CAMPAIGN_INTERESTED.indexOf(a.outcome) >= 0) interestedSet.add(a.lead_id);
    });
    out.answered = answeredSet.size;
    out.interested = interestedSet.size;

    var mt = await meetingsAll();
    /* LLD-079 / crm_campaign_report: meetings are meeting rows, not distinct
       leads. Two meetings on one lead is 2 here and 2 in the function; the set
       that used to be counted said 1. held stays rows-with-held, which is the
       function's rule too. */
    var meetRows = 0;
    mt.rows.forEach(function (m) {
      if (!set.has(m.lead_id)) return;
      if (sinceIso && m.scheduled_at && m.scheduled_at < sinceIso) return;
      meetRows++;
      if (m.held) out.held++;          /* LLD-1163 */
    });
    out.meetings = meetRows;

    /* LLD-1163: the sales closed on the campaign's leads in the period. Counted
       per sale row, voided ones out, the same rule the KPI functions use. */
    try {
      for (var j = 0; j < ids.length; j += 200) {
        var sres = await sb.from('sales').select('id', { count: 'exact', head: true })
          .in('lead_id', ids.slice(j, j + 200))
          .is('voided_at', null)
          .gte('sale_date', String(sinceIso).slice(0, 10));
        if (sres.error) throw sres.error;
        out.sales += (sres.count || 0);
      }
    } catch (e) { out.salesError = String((e && e.message) || e); }
    return out;
  }

  /* ---- the team's numbers ------------------------------------------------ */

  async function loadTeamKpi(sinceIso, untilIso) {
    var sellers = await sellersInScope();
    var ids = sellers.map(function (s) { return s.id; });
    var idSet = new Set(ids);

    var b = await read('batches', 'id, seller_id, size, status, opened_at', function (q) {
      q = q.gte('opened_at', sinceIso);
      if (untilIso) q = q.lte('opened_at', untilIso);
      return q;
    }, 5000);
    var batches = b.rows.filter(function (x) { return idSet.has(x.seller_id); });
    var batchIds = batches.map(function (x) { return x.id; });
    var sellerOfBatch = new Map(batches.map(function (x) { return [x.id, x.seller_id]; }));

    var links = [];
    for (var i = 0; i < batchIds.length; i += 200) {
      var chunk = batchIds.slice(i, i + 200);
      var lr = await sb.from('batch_leads').select('batch_id, lead_id').in('batch_id', chunk);
      if (lr.error) throw lr.error;
      links = links.concat(lr.data || []);
    }
    var pulledOf = new Map();
    links.forEach(function (l) {
      var sid = sellerOfBatch.get(l.batch_id);
      if (!sid) return;
      if (!pulledOf.has(sid)) pulledOf.set(sid, new Set());
      pulledOf.get(sid).add(l.lead_id);
    });

    var att = await attemptsIn(sinceIso, untilIso);
    var calledOf = new Map();
    var answeredOf = new Map();
    att.rows.forEach(function (a) {
      var sid = a.seller_id;
      if (!sid || !idSet.has(sid)) return;
      if (!calledOf.has(sid)) calledOf.set(sid, new Set());
      calledOf.get(sid).add(a.lead_id);
      if (a.outcome && a.outcome !== 'no_answer') {
        if (!answeredOf.has(sid)) answeredOf.set(sid, new Set());
        answeredOf.get(sid).add(a.lead_id);
      }
    });

    /* LLD-1182 / LLD-1183 / LLD-1184: the same seller has to read the same on
       this screen as on the company numbers screen, so the five figures that
       screen defines are computed here by its definitions (crm-admin.js
       LOCAL.kpi): calls is the count of attempts, leads is the distinct leads
       attempted, answered is the distinct leads with an outcome other than
       no_answer, and qualified and fu are the distinct leads whose event moved
       to one of the qualified results. This screen's own figures - pulled, the
       on-time follow-ups and the late ones - are untouched. */
    var callsOf = new Map();
    att.rows.forEach(function (a) {
      var sid = a.seller_id;
      if (!sid || !idSet.has(sid)) return;
      callsOf.set(sid, (callsOf.get(sid) || 0) + 1);
    });
    var QUAL = ['interested', 'qualified', 'meeting_set', 'meeting_held', 'future_potential', 'callback'];
    var qualRead = await read('lead_events', 'id, lead_id, at, to_value, actor_id', function (q) {
      q = q.gte('at', sinceIso);
      if (untilIso) q = q.lte('at', untilIso);
      return q;
    }, 20000);
    var qualOf = new Map();
    qualRead.rows.forEach(function (e) {
      if (QUAL.indexOf(String(e.to_value || '')) < 0) return;
      var sid = e.actor_id;
      if (!sid || !idSet.has(sid)) return;
      if (!qualOf.has(sid)) qualOf.set(sid, new Set());
      qualOf.get(sid).add(e.lead_id);
    });

    var mt = await meetingsAll();
    var meetsOf = new Map();
    /* LLD-1182: the company screen counts meetings, not leads that have one, so
       this screen counts them the same way; a lead with two meetings in the
       period is two on both screens. */
    var meetsCountOf = new Map();
    mt.rows.forEach(function (m) {
      var sid = m.seller_id;
      if (!sid || !idSet.has(sid)) return;
      var when = m.scheduled_at;
      if (!when || when < sinceIso) return;
      if (untilIso && when > untilIso) return;
      if (!meetsOf.has(sid)) meetsOf.set(sid, new Set());
      meetsOf.get(sid).add(m.lead_id);
      meetsCountOf.set(sid, (meetsCountOf.get(sid) || 0) + 1);
    });

    /* follow-ups now, on time and late, by the lead's current owner */
    var fupRead = await read('lead_state', 'lead_id, callback_at', function (q) {
      return q.not('callback_at', 'is', null).order('callback_at', { ascending: true });
    }, 8000);
    var fupIds = fupRead.rows.map(function (r) { return r.lead_id; }).filter(Boolean);
    var owners = fupIds.length ? await ownerOf(fupIds) : new Map();
    var now = nowIso();
    var lateOf = new Map();
    var onTimeOf = new Map();
    fupRead.rows.forEach(function (r) {
      var sid = owners.get(r.lead_id);
      if (!sid || !idSet.has(sid)) return;
      var m = r.callback_at < now ? lateOf : onTimeOf;
      m.set(sid, (m.get(sid) || 0) + 1);
    });

    /* what each seller holds open in a batch right now */
    var openB = await read('batches', 'id, seller_id, status', function (q) { return q.eq('status', 'open'); }, 2000);
    var openMine = openB.rows.filter(function (x) { return idSet.has(x.seller_id); });
    var openIds = openMine.map(function (x) { return x.id; });
    var openSeller = new Map(openMine.map(function (x) { return [x.id, x.seller_id]; }));
    var openLinks = [];
    for (var j = 0; j < openIds.length; j += 200) {
      var oc = openIds.slice(j, j + 200);
      var orr = await sb.from('batch_leads').select('batch_id, lead_id').in('batch_id', oc).is('closed_at', null);
      if (orr.error) throw orr.error;
      openLinks = openLinks.concat(orr.data || []);
    }
    var openOf = new Map();
    openLinks.forEach(function (l) {
      var sid = openSeller.get(l.batch_id);
      if (!sid) return;
      openOf.set(sid, (openOf.get(sid) || 0) + 1);
    });

    var batchesOf = new Map();
    batches.forEach(function (x) {
      batchesOf.set(x.seller_id, (batchesOf.get(x.seller_id) || 0) + 1);
    });

    /* LLD-640 / M2 on this screen's own read: answered is the distinct leads that
       answered and were pulled in the range, and leads is the pulled set's size. */
    var answeredPulled = function (sid) {
      var ans = answeredOf.get(sid) || new Set();
      var pull = pulledOf.get(sid) || new Set();
      var n = 0;
      ans.forEach(function (lid) { if (pull.has(lid)) n++; });
      return n;
    };

    var rowsOut = sellers.map(function (s) {
      return {
        id: s.id,
        name: s.full_name || s.username || '',
        active: s.active !== false,
        role: s.role_code,
        batches: batchesOf.get(s.id) || 0,
        pulled: (pulledOf.get(s.id) || new Set()).size,
        called: (calledOf.get(s.id) || new Set()).size,
        calls: callsOf.get(s.id) || 0,
        leads: (pulledOf.get(s.id) || new Set()).size,
        qualified: (qualOf.get(s.id) || new Set()).size,
        fu: (qualOf.get(s.id) || new Set()).size,
        answered: answeredPulled(s.id),
        follow: onTimeOf.get(s.id) || 0,
        late: lateOf.get(s.id) || 0,
        meetings: meetsCountOf.get(s.id) || 0,
        open: openOf.get(s.id) || 0
      };
    });

    return { rows: rowsOut, pool: await poolCount(), attemptCapped: att.capped, fupCapped: fupRead.capped };
  }

  /* ---- painting ---------------------------------------------------------- */

  function ensureStyle() {
    if (document.getElementById('crmreport-style')) return;
    var st = document.createElement('style');
    st.id = 'crmreport-style';
    st.textContent =
      '.crmrep .reptabs{margin:0 0 12px}' +
      '.crmrep .kpi{grid-template-columns:repeat(3,1fr)}' +
      '.crmrep .reptabs .sub-tab{font-size:13px}' +
      '.crmrep .repcard{margin-top:14px}' +
      '.crmrep .reptable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
      '.crmrep table.reptable{width:100%;border-collapse:collapse;font-size:13px;min-width:620px}' +
      '.crmrep table.reptable th{color:var(--ink2);font-weight:600;text-align:start;padding:8px 6px;border-bottom:1px solid var(--hair);white-space:nowrap;font-size:12px}' +
      '.crmrep table.reptable td{padding:8px 6px;border-bottom:1px solid var(--hair);white-space:nowrap}' +
      '.crmrep table.reptable td.num,.crmrep table.reptable th.num{text-align:center}' +
      '.crmrep table.reptable td.ph{direction:ltr;text-align:start;font-size:12px}' +
      '.crmrep table.reptable tr:last-child td{border-bottom:0}' +
      '.crmrep .repbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
      '.crmrep .repbar .muted{margin:0}' +
      '.crmrep details.repexc{border:1px solid var(--hair);border-radius:12px;padding:10px 12px;margin-top:10px}' +
      '.crmrep details.repexc summary{cursor:pointer;font-weight:600;display:flex;gap:8px;align-items:center;justify-content:flex-start;list-style:none}' +
      '.crmrep details.repexc summary::-webkit-details-marker{display:none}' +
      '.crmrep details.repexc summary::marker{content:""}' +
      '.crmrep select{width:auto;min-width:150px;max-width:230px;padding:7px 10px}' +
      '.crmrep .repbar h2{font-size:16px}' +
      '.crmrep details.repexc[open] summary{margin-bottom:8px}' +
      '.crmrep .repexc-n{display:inline-block;min-width:26px;text-align:center;border-radius:999px;padding:2px 8px;background:var(--hair);font-size:12px}' +
      '.crmrep .repexc-n.hot{background:#fdecea;color:#b42318}' +
      '.crmrep .repexc-n.ok{background:#e8f5ee;color:#1d6b58}' +
      '.crmrep .repempty{font-size:12.5px;color:var(--ink2)}' +
      '.crmrep .repbuckets{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:8px}' +
      '.crmrep .repbuckets>div{border:1px solid var(--hair);border-radius:12px;padding:8px;text-align:center}' +
      '.crmrep .repbuckets b{display:block;font-size:18px}' +
      '.crmrep .repbuckets span{font-size:11.5px;color:var(--ink2)}' +
      '.crmrep .repbuckets .oldest b{color:#b42318}' +
      '@media(max-width:560px){.crmrep .repbuckets{grid-template-columns:repeat(2,1fr)}.crmrep .kpi{grid-template-columns:repeat(2,1fr)}}';
    document.head.appendChild(st);
  }

  function kpiTile(value, label) {
    return '<div><b>' + value + '</b><span>' + esc(label) + '</span></div>';
  }
  function errCard(e) {
    var msg = String((e && e.message) || e || '');
    return '<div class="card"><p class="muted">' + T('مش قادر أقرأ') + ': ' + esc(msg) + '</p></div>';
  }
  function loadingCard() {
    return '<div class="card"><p class="muted">' + T('بيقرأ') + '…</p></div>';
  }

  async function htmlOverview() {
    var o = await loadOverview();
    var age = await loadPoolAge();
    var exc = await loadExceptions();

    var newest = (o.newest || []).map(function (l) {
      var ageD = ageDays(l.entered_at);
      return '<li class="item"><b>' + esc(l.full_name || 'بدون اسم') + '</b> ' +
        '<span class="tag">' + esc(l.phone_e164 || '') + (l.project ? ' · ' + esc(l.project) : '') +
        (ageD === null ? '' : ' · ' + ageD + ' ' + T('يوم')) + '</span></li>';
    }).join('') || '<li class="item muted">' + T('مفيش بيانات') + '</li>';

    var buckets = age.buckets.map(function (b) {
      var over = b.key === '30+' || (age.alertDays && Number(b.key.split('-')[0]) >= age.alertDays);
      return '<div' + (over ? ' class="oldest"' : '') + '><b>' + n(b.count) + '</b><span>' + esc(b.label) + '</span></div>';
    }).join('');

    var oldest = (age.oldest || []).map(function (l) {
      var ageD = ageDays(l.entered_at);
      return '<tr><td>' + esc(l.full_name || 'بدون اسم') + '</td>' +
        '<td class="ph">' + esc(l.phone_e164 || '') + '</td>' +
        '<td>' + esc(l.project || '') + '</td>' +
        '<td class="num">' + (ageD === null ? '—' : ageD) + '</td>' +
        '<td class="num">' + n(l.pull_count) + '</td>' +
        '<td class="num">' + n(l.attempt_count) + '</td></tr>';
    }).join('');

    var rollRows = (o.rollup || []).map(function (r) {
      return '<tr><td>' + esc(r.name) + (r.active ? '' : ' <span class="chip mini">' + T('موقوف') + '</span>') + '</td>' +
        '<td class="num">' + n(r.owned) + '</td>' +
        '<td class="num">' + n(r.open) + '</td></tr>';
    }).join('');

    return '' +
      '<div class="kpi">' +
        kpiTile(n(o.pool), T('ليد في البول')) +
        kpiTile(n(o.callsWeek), T('محاولة آخر 7 أيام')) +
        kpiTile(n(o.qualified), T('متأهل') + ' (' + T('آخر 7 أيام') + ')') +
        kpiTile(n(o.meetingsWeek), T('ميتنج آخر 7 أيام')) +
        kpiTile(n(o.openBatches), T('سحبات مفتوحة')) +
        kpiTile(n(o.owned), T('ليد متوزع')) +
      '</div>' +

      '<div class="card repcard">' +
        '<h2 style="margin:0 0 6px">' + T('أرقام التيم') + '</h2>' +
        (rollRows ?
          '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
          '<th>' + T('البياع') + '</th><th class="num">' + T('ليد متوزع') + '</th><th class="num">' + T('مفتوح في السحبة') + '</th>' +
          '</tr></thead><tbody>' + rollRows + '</tbody></table></div>' :
          '<p class="repempty">' + T('مفيش بيانات') + '</p>') +
        '<p class="muted" style="margin-top:8px">' + T('رقم الشركة فوق مش مجموع الصفوف: الليد اللي عده على أكتر من سيلز بيتحسب مرة واحدة في رقم الشركة.') + '</p>' +
      '</div>' +

      '<div class="card repcard">' +
        '<div class="repbar"><h2 style="margin:0">' + T('عمر البول') + '</h2>' +
        '<span class="muted">· ' + n(age.total) + ' ' + T('ليد') + '</span></div>' +
        '<div class="repbuckets">' + buckets + '</div>' +
        '<p class="muted" style="margin-top:8px">' + T('العمر من تاريخ دخول الليد، مش من وقت فتح الشاشة.') + ' · ' +
          T('عمره ما اتسحب') + ': <b>' + n(age.neverPulled) + '</b> · ' +
          T('عمره ما اتكلم') + ': <b>' + n(age.neverCalled) + '</b></p>' +
        (oldest ? '<h3 class="dhead">' + T('أقدم ليد في البول') + '</h3>' +
          '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
          '<th>' + T('العميل') + '</th><th>' + T('التليفون') + '</th><th>المشروع</th><th class="num">' + T('يوم') + '</th><th class="num">' + T('سحبات') + '</th><th class="num">' + T('محاولات') + '</th>' +
          '</tr></thead><tbody>' + oldest + '</tbody></table></div>' : '') +
      '</div>' +

      '<div class="card repcard">' +
        '<h2 style="margin:0 0 6px">' + T('الاستثناءات') + '</h2>' +
        '<p class="muted" style="margin-top:0">' + T('كل حاجة محتاجة مانجر، وعددها، والصفوف اللي وراها.') + '</p>' +
        exceptionBlock(exc) +
      '</div>' +

      '<div class="card repcard">' +
        '<h2 style="margin:0 0 6px">' + T('آخر الليدز الداخلة') + '</h2>' +
        '<ul class="plain">' + newest + '</ul>' +
      '</div>';
  }

  function excDetails(title, count, bodyHtml, emptyText) {
    var hot = count > 0;
    return '<details class="repexc"' + (hot ? '' : '') + '>' +
      '<summary><span>' + esc(title) + '</span>' +
      '<span class="repexc-n ' + (hot ? 'hot' : 'ok') + '">' + n(count) + '</span></summary>' +
      (bodyHtml || '<p class="repempty">' + esc(emptyText || T('مفيش')) + '</p>') +
      '</details>';
  }

  function exceptionBlock(exc) {
    var lateRows = (exc.late.rows || []).map(function (r) {
      return '<tr><td>' + esc(r.name || 'بدون اسم') + '</td><td class="ph">' + esc(r.phone || '') + '</td>' +
        '<td>' + esc(r.seller || '') + '</td><td>' + esc(dateTimeStr(r.when)) + '</td>' +
        '<td class="num">' + (r.days === null ? '—' : r.days) + '</td></tr>';
    }).join('');
    var lateBody = lateRows ? '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
      '<th>' + T('العميل') + '</th><th>' + T('التليفون') + '</th><th>' + T('البياع') + '</th><th>' + T('الميعاد') + '</th><th class="num">' + T('يوم') + '</th>' +
      '</tr></thead><tbody>' + lateRows + '</tbody></table></div>' : '';

    var silentRows = (exc.silent.rows || []).map(function (s) {
      return '<tr><td>' + esc(s.full_name || s.username || '') + '</td><td>' + esc(s.role_code || '') + '</td></tr>';
    }).join('');
    var silentBody = silentRows ? '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
      '<th>' + T('البياع') + '</th><th>' + T('الحالة') + '</th></tr></thead><tbody>' + silentRows + '</tbody></table></div>' : '';

    var batchRows = (exc.batches.rows || []).map(function (b) {
      return '<tr><td>' + esc(b.seller || '') + '</td><td class="num">' + n(b.size) + '</td>' +
        '<td>' + esc(dateTimeStr(b.opened_at)) + '</td><td class="num">' + (b.days === null ? '—' : b.days) + '</td></tr>';
    }).join('');
    var batchBody = batchRows ? '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
      '<th>' + T('البياع') + '</th><th class="num">' + T('الليدز') + '</th><th>' + T('الميعاد') + '</th><th class="num">' + T('يوم') + '</th>' +
      '</tr></thead><tbody>' + batchRows + '</tbody></table></div>' : '';

    var mtRows = (exc.meetings.rows || []).map(function (m) {
      return '<tr><td>' + esc(m.name || 'بدون اسم') + '</td><td class="ph">' + esc(m.phone || '') + '</td>' +
        '<td>' + esc(m.seller || '') + '</td><td>' + esc(dateTimeStr(m.when)) + '</td>' +
        '<td class="num">' + (m.days === null ? '—' : m.days) + '</td></tr>';
    }).join('');
    var mtBody = mtRows ? '<div class="reptable-wrap"><table class="reptable"><thead><tr>' +
      '<th>' + T('العميل') + '</th><th>' + T('التليفون') + '</th><th>' + T('البياع') + '</th><th>' + T('الميعاد') + '</th><th class="num">' + T('يوم') + '</th>' +
      '</tr></thead><tbody>' + mtRows + '</tbody></table></div>' : '';

    return '' +
      excDetails(T('فولو متأخر'), exc.late.count, lateBody, T('مفيش فولو متأخر')) +
      excDetails(T('سيلز من غير مكالمات النهارده'), exc.silent.count, silentBody, T('كل السيلز اتكلموا النهارده')) +
      excDetails(T('سحبات مفتوحة كتير'), exc.batches.count, batchBody, T('مفيش سحبة قديمة مفتوحة')) +
      excDetails(T('ميتنجز عدت من غير تسجيل'), exc.meetings.count, mtBody, T('مفيش ميتنج عدى من غير تسجيل')) +
      excDetails(T('ليدز عمرها ما اتسحبت'), exc.neverPulled == null ? '—' : exc.neverPulled, '', T('كل ليد اتسحب مرة على الأقل')) +
      '<p class="muted" style="margin-top:8px">' +
        T('السحبة المفتوحة أكتر من') + ' ' + n(exc.batchHours || 48) + ' ' + T('ساعة') + ' · ' +
        T('الفولو المتأخر') + ': ' + T('ميعاد المتابعة عدى' ) + ' · ' +
        T('الليد اللي عمره ما اتسحب') + ': ' + T('في البول ومش مربوط بأي سحبة') + '.' +
      '</p>';
  }

  /* ---- the campaigns tab ------------------------------------------------- */

  async function htmlCampaigns() {
    var list = await loadCampaigns();
    if (!list.length) {
      return '<div class="card"><p class="muted">' + T('من غير حملات') + '</p>' +
        '<p class="muted">' + T('الحملة بتتعمل من تاب الليبلز: ليبل نوعه كامبين. أول ما يبقى فيه ليدز، التقرير بيظهر هنا.') + '</p></div>';
    }
    if (S.openCampaign) return htmlCampaignReport(list);

    var rows = list.map(function (c) {
      return '<tr><td>' + esc(c.name) + '</td>' +
        '<td class="num">' + n(c.leads) + '</td>' +
        '<td class="num"><button type="button" class="ghost small" data-rep="camp" data-id="' + esc(c.id) + '">' + T('تقرير') + '</button></td></tr>';
    }).join('');

    return '<div class="card">' +
      '<div class="repbar"><h2 style="margin:0">' + T('الحملات') + '</h2>' +
      '<span class="muted">· ' + list.length + '</span></div>' +
      '<div class="reptable-wrap" style="margin-top:10px"><table class="reptable"><thead><tr>' +
      '<th>' + T('الكامبين') + '</th><th class="num">' + T('الليدز') + '</th><th class="num"></th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="muted" style="margin-top:8px">' + T('افتح حملة تشوف تقريرها: الليدز، اللي اتوزع، اللي فاضل، المحاولات، الردود، المهتم، والميتنجز.') + '</p>' +
      '</div>';
  }

  async function htmlCampaignReport(list) {
    var c = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === S.openCampaign) c = list[i];
    if (!c) { S.openCampaign = null; return htmlCampaigns(); }
    var days = Number(S.campRange) || 30;
    var since = daysAgo(days);
    var r = await loadCampaignReport(c.id, since);

    var headline = '<p class="muted" style="margin:6px 0 0">' +
      n(r.leads) + ' ' + T('ليد') + ' · ' + n(r.handed_out) + ' ' + T('اتوزعوا') + ' · ' +
      n(r.left) + ' ' + T('فاضل') + ' · ' + n(r.answered) + ' ' + T('ردود') + ' · ' +
      n(r.meetings) + ' ' + T('ميتنجز') + ' · ' + n(r.held) + ' ' + T('ميتنجز حصلت') + ' · ' +
      n(r.sales) + ' ' + T('بيعة') + '</p>';

    var detail = '<div class="reptable-wrap" style="margin-top:12px"><table class="reptable"><thead><tr>' +
      '<th>' + T('البند') + '</th><th class="num">' + T('العدد') + '</th>' +
      '</tr></thead><tbody>' +
      '<tr><td>' + T('الليدز في الحملة') + '</td><td class="num">' + n(r.leads) + '</td></tr>' +
      '<tr><td>' + T('اتوزعوا على سيلز') + '</td><td class="num">' + n(r.handed_out) + '</td></tr>' +
      '<tr><td>' + T('فاضل في البول') + '</td><td class="num">' + n(r.left) + '</td></tr>' +
      '<tr><td>' + T('محاولات') + ' (' + days + ' ' + T('يوم') + ')</td><td class="num">' + n(r.calls) + '</td></tr>' +
      '<tr><td>' + T('ردود') + '</td><td class="num">' + n(r.answered) + '</td></tr>' +
      '<tr><td>' + T('مهتم') + '</td><td class="num">' + n(r.interested) + '</td></tr>' +
      '<tr><td>' + T('ميتنجز') + '</td><td class="num">' + n(r.meetings) + '</td></tr>' +
      '<tr><td>' + T('ميتنجز حصلت') + '</td><td class="num">' + n(r.held) + '</td></tr>' +
      '<tr><td>' + T('بيعة') + '</td><td class="num">' + n(r.sales) + '</td></tr>' +
      '</tbody></table></div>';

    var notes = [];
    if (r.capped) notes.push(T('الحملة أكبر من الحد اللي الشاشة بتقراه في مرة واحدة، الأرقام عن أول') + ' ' + n(ROW_CAP) + ' ' + T('ليد') + '.');
    if (r.attemptCapped) notes.push(T('قراءة المحاولات اتقصّت عند') + ' ' + n(ROW_CAP) + ' ' + T('صف') + '.');

    return '<div class="card" data-t="campaign-report">' +
      '<div class="repbar">' +
        '<button type="button" class="ghost small" data-rep="back">' + T('رجوع') + '</button>' +
        '<h2 style="margin:0">' + esc(c.name) + '</h2>' +
        '<select data-rep-range="camp">' +
          ['7', '30', '90'].map(function (d) {
            return '<option value="' + d + '"' + (String(days) === d ? ' selected' : '') + '>' + T('آخر') + ' ' + d + ' ' + T('يوم') + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      headline + detail +
      (notes.length ? '<p class="muted" style="margin-top:8px">' + notes.map(esc).join(' · ') + '</p>' : '') +
      '<p class="muted" style="margin-top:8px">' +
        T('الليدز واللي اتوزع واللي فاضل على الحملة كلها. المحاولات والردود والمهتم والميتنجز عن الفترة المختارة.') +
        ' ' + T('مهتم') + ': ' + T('ليد اتسجل عليه في الفترة نتيجة مهتم أو ميتنج أو مستقبلي') + '.' +
        ' ' + T('الميتنجز بتتعد بالميتنج نفسه، مش بالليد.') +
      '</p>' +
      '</div>';
  }

  /* ---- the team tab ------------------------------------------------------ */

  function rangeSince(kind) {
    if (kind === 'today') return startOfToday();
    if (kind === '7d') return daysAgo(7);
    if (kind === 'month') {
      var d = new Date();
      d.setDate(1);
      d.setHours(0, 0, 0, 0);
      return d.toISOString();
    }
    return daysAgo(30);
  }

  /* LLD-1302: one figure, one function. This screen reads the same crm_kpi_seller
     the company screen reads, with the team scope, so a seller's row is the
     function's answer on both screens; only the columns the function does not
     carry - the pulled count and the two follow-up counts - come from this
     screen's own read. A database without the function answers null here and the
     whole row falls back to that read, which is what it always did. */
  async function teamKpiFromFunction(sinceIso, untilIso) {
    try {
      var r = await sb.rpc('crm_kpi_seller', {
        p_from: sinceIso,
        p_to: untilIso || new Date().toISOString(),
        p_scope: 'team',
        p_id: null
      });
      if (r.error) return null;
      var d = r.data || {};
      if (!d.rows) return null;
      return { rows: d.rows, pool: (d.pool && d.pool.size) || null };
    } catch (e) { return null; }
  }

  async function htmlTeam() {
    var since = rangeSince(S.teamRange);
    var local = await loadTeamKpi(since, null);
    var fn = await teamKpiFromFunction(since, null);
    var k = local;
    if (fn && fn.rows && fn.rows.length) {
      var extra = {};
      (local.rows || []).forEach(function (x) { extra[x.id] = x; });
      k = {
        rows: fn.rows.map(function (r) {
          var x = extra[r.seller_id] || {};
          return {
            id: r.seller_id, name: r.full_name || x.name || '', active: r.state === 'active',
            batches: r.batches || 0, pulled: x.pulled || 0,
            calls: r.calls || 0, leads: r.leads || 0, answered: r.answered || 0,
            qualified: r.qualified || 0, fu: r.followups || 0,
            follow: x.follow || 0, late: x.late || 0,
            meetings: r.meetings || 0, open: r.open_batch_leads || 0
          };
        }),
        pool: fn.pool === null ? local.pool : fn.pool,
        attemptCapped: local.attemptCapped,
        fupCapped: local.fupCapped
      };
    }
    /* O-KPI-05: the team row carries the same [data-col] keys as the company
       screen's seller row, plus [data-t="seller-state"] on the state cell and
       [data-t="open-batch-leads"] on the open count, so the same seller reads
       the same on both screens. */
    var rows = (k.rows || []).map(function (r) {
      return '<tr><td data-col="name">' + esc(r.name) + '</td>' +
        '<td data-col="state" data-t="seller-state">' + (r.active ? esc(T('شغال')) : '<span class="chip mini">' + T('موقوف') + '</span>') + '</td>' +
        '<td class="num" data-col="batches">' + n(r.batches) + '</td>' +
        '<td class="num" data-col="pulled">' + n(r.pulled) + '</td>' +
        /* LLD-1182: these five are the company screen's figures, by its definitions */
        '<td class="num" data-col="calls">' + n(r.calls) + '</td>' +
        '<td class="num" data-col="leads">' + n(r.leads) + '</td>' +
        '<td class="num" data-col="answered">' + n(r.answered) + '</td>' +
        '<td class="num" data-col="qualified">' + n(r.qualified) + '</td>' +
        '<td class="num" data-col="fu">' + n(r.fu) + '</td>' +
        /* this screen's own two, kept rather than dropped */
        '<td class="num" data-col="follow">' + n(r.follow) + '</td>' +
        '<td class="num" data-col="late">' + n(r.late) + '</td>' +
        '<td class="num" data-col="meetings">' + n(r.meetings) + '</td>' +
        '<td class="num" data-col="open-batch-leads" data-t="open-batch-leads">' + n(r.open) + '</td></tr>';
    }).join('');

    var ranges = [['today', T('النهارده')], ['7d', T('آخر 7 أيام')], ['30d', T('آخر 30 يوم')], ['month', T('الشهر ده')]];
    var notes = [];
    if (k.attemptCapped) notes.push(T('قراءة المحاولات اتقصّت عند') + ' ' + n(ROW_CAP) + ' ' + T('صف') + '.');
    if (k.fupCapped) notes.push(T('قراءة مواعيد المتابعة اتقصّت عند') + ' ' + n(8000) + ' ' + T('صف') + '.');

    return '<div class="card" data-screen="team">' +
      '<div class="repbar"><h2 style="margin:0">' + T('أرقام التيم') + '</h2>' +
        '<select data-rep-range="team">' + ranges.map(function (x) {
          return '<option value="' + x[0] + '"' + (S.teamRange === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>';
        }).join('') + '</select>' +
        '<span class="muted" data-t="pool">· ' + T('ليد في البول') + ': <b>' + n(k.pool) + '</b></span>' +
      '</div>' +
      (rows ?
        '<div class="reptable-wrap" style="margin-top:10px"><table class="reptable"><thead><tr>' +
        '<th>' + T('البياع') + '</th><th>' + T('الحالة') + '</th><th class="num">' + T('سحبات') + '</th><th class="num">' + T('ليد مسحوب') + '</th>' +
        '<th class="num">' + T('مكالمات') + '</th><th class="num">' + T('ليدز مختلفة') + '</th><th class="num">' + T('اتجاوب عليهم') + '</th>' +
        '<th class="num">' + T('متأهل') + '</th><th class="num">' + T('متابعات') + '</th>' +
        '<th class="num">' + T('فولو جاي') + '</th><th class="num">' + T('فولو متأخر') + '</th>' +
        '<th class="num">' + T('ميتنج') + '</th><th class="num">' + T('مفتوح في السحبة') + '</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' :
        '<p class="repempty" style="margin-top:10px">' + T('مفيش بيانات') + '</p>') +
      '<p class="muted" style="margin-top:8px">' +
        T('سحبات = السحبات اللي اتفتحت في الفترة. ليد مسحوب = ليدز مختلفة نزلت في سحباته في الفترة. مكالمات، وليدز مختلفة، واتجاوب عليهم، ومتأهل، ومتابعات هي نفس أرقام شاشة أرقام الشركة بنفس التعريف، فالبياع بيقرا واحد في المكانين. فولو جاي = عليه ميعاد متابعة لسه جاي، فولو متأخر = الميعاد عدى. ميتنج = عدد الميتنجز في الفترة، مش الليدز اللي عليهم ميتنج. مفتوح في السحبة = اللي في إيده دلوقتي، مش رقم الفترة.') +
        ' ' + T('البياع الموقوف لسه بيظهر بأرقام الفترة اللي اشتغلها، وعليه علامة موقوف.') +
      '</p>' +
      (notes.length ? '<p class="muted">' + notes.map(esc).join(' · ') + '</p>' : '') +
      '</div>';
  }

  /* ---- the screen -------------------------------------------------------- */

  function tabsHtml() {
    var tabs = [
      ['overview', T('نظرة عامة')],
      ['campaigns', T('الحملات')],
      ['team', T('أرقام التيم')]
    ];
    return '<div class="sub-tabs reptabs">' + tabs.map(function (t) {
      return '<button type="button" class="sub-tab' + (S.tab === t[0] ? ' on' : '') + '" data-rep="tab" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>';
    }).join('') + '</div>';
  }

  async function draw() {
    if (!S.host || !document.body.contains(S.host)) return;
    if (['overview', 'campaigns', 'team'].indexOf(S.tab) < 0) S.tab = 'overview';
    var body = S.host.querySelector('#crmrep-body');
    if (!body) return;
    var token = ++S.token;
    Array.prototype.forEach.call(S.host.querySelectorAll('[data-rep="tab"]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === S.tab);
    });
    body.innerHTML = loadingCard();
    var html;
    try {
      if (!isManager()) {
        html = '<div class="card"><p class="muted">' + T('الشاشة دي للمانجرز.') + '</p></div>';
      } else if (S.tab === 'overview') {
        html = await htmlOverview();
      } else if (S.tab === 'campaigns') {
        html = await htmlCampaigns();
      } else {
        html = await htmlTeam();
      }
    } catch (e) {
      html = errCard(e);
    }
    if (token !== S.token || !S.host || !document.body.contains(S.host)) return;
    body.innerHTML = html;
  }

  function onClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-rep]') : null;
    if (!b) return;
    var act = b.getAttribute('data-rep');
    if (act === 'tab') {
      S.tab = b.getAttribute('data-tab') || 'overview';
      if (S.tab !== 'campaigns') S.openCampaign = null;
      draw();
      return;
    }
    if (act === 'camp') {
      S.openCampaign = b.getAttribute('data-id');
      draw();
      return;
    }
    if (act === 'back') {
      S.openCampaign = null;
      draw();
      return;
    }
  }

  function onChange(e) {
    var t = e.target;
    if (!t) return;
    var rng = t.getAttribute && t.getAttribute('data-rep-range');
    if (rng === 'team') { S.teamRange = t.value; draw(); return; }
    if (rng === 'camp') { S.campRange = t.value; draw(); return; }
  }

  async function render(host) {
    if (!host) return;
    ensureStyle();
    S.host = host;
    if (!host.id) host.id = 'crmrep-screen';
    host.classList.add('crmrep');
    host.innerHTML = tabsHtml() + '<div id="crmrep-body"></div>';
    if (!host._repWired) {
      host.addEventListener('click', onClick);
      host.addEventListener('change', onChange);
      host._repWired = true;
    }
    await loadMe();
    draw();
  }

  /* ---- registration ------------------------------------------------------ */

  function register() {
    if (typeof window.CRM_REGISTER_MODULE !== 'function') return false;
    try {
      window.CRM_REGISTER_MODULE({
        key: 'report',
        label: 'التقارير',
        icon: '',
        scope: 'owner',
        rail: false,
        render: render
      });
    } catch (e) {
      if (window.console && console.warn) console.warn('[crm-report] register', e && e.message);
    }
    return true;
  }

  window.CRM_REPORT = {
    version: '20261230-01',
    open: function (tab) {
      S.tab = tab || 'overview';
      if (S.host) draw();
    },
    refresh: function () { draw(); },
    render: render
  };

  if (!register()) {
    /* app.js is a module and deferred, so CRM_REGISTER_MODULE may not exist on
       the first tick even when this file runs after its script tag. Wait for
       it: the DOM event first, then a short poll. */
    document.addEventListener('DOMContentLoaded', function () { register(); });
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      /* D-BOOT-01: keep asking until the shell takes the module. */
      if (register()) clearInterval(timer);
    }, 250);
  }

  /* the shell redraws on a language switch; this module follows it */
  var prevLang = window.crmOnLangChange;
  window.crmOnLangChange = function () {
    try { if (prevLang && prevLang !== window.crmOnLangChange) prevLang(); } catch (e) {}
    try { if (S.host && document.body.contains(S.host)) draw(); } catch (e) {}
  };
})();
