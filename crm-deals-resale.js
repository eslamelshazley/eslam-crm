/* ============================================================================
   crm-deals-resale.js  -  الصفقات المقفولة (the closed-deals tab)
   ----------------------------------------------------------------------------
   Registered with the shell through CRM_REGISTER_MODULE like crm-deals /
   crm-intake / crm-people do.

   WHY THIS FILE IS SO SMALL. Everything else in this slice already exists:
   the sale form and its five figures are app.js's lead panel (data-saload /
   [data-act="save-sale"], app.js:2143-2225), the two commissions and the split
   are crm_create_sale / crm_set_sale_split (migrations/0114), the resale
   inventory is app.js drawResale / openResalePopup (app.js:5475, 5899), the
   unit requests are crm-deals.js, the label shares are app.js openLabelDist
   (app.js:8147), the map is app.js drawSellerView (app.js:7208), the ROI sheet
   is app.js drawRoi (app.js:6913), the broadcast composer is crm-deals.js and
   the punch is app.js doPunch (app.js:945). A second screen writing the same
   tables would be a second writer on a working surface, so this file does not
   open one.

   WHAT IS GENUINELY ABSENT, and lives here: LLD 5.3's «الصفقات المقفولة» tab
   (`#sub-closed`, `[data-sub="closed"]`, S-DEAL-02.R1 and S-DEAL-02.R2).
   No file lists the sales: app.js shows one sale inside one lead's panel and
   crm-deals.js deliberately leaves the deal screens out. This tab reads
   `sales` newest first, shows the five figures from the columns the server
   wrote, and edits them through the two functions that own them.

   The module never edits app.js and never assumes its helpers exist: it brings
   its own supabase client, escaping, dates and styles.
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
  var KEY = 'deals-resale';
  var LABEL = 'البيعات والريسيل';

  var S = { me: null, role: null, ready: false, host: null, loaded: false, rows: [], err: null, open: '' };

  /* ---- text, numbers, dates ------------------------------------------------ */
  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var EN = {
    'البيعات والريسيل': 'Deals and resale',
    'الصفقات المقفولة': 'Closed deals',
    'مفيش بيعات': 'No sales yet.',
    'مفيش بيعات في الفترة دي.': 'No sales in this range.',
    'الليد': 'Lead',
    'قيمة البيع': 'Sale amount',
    'عمولة البائع اللي قفل': 'Closing seller commission',
    'عمولة التيم ليدر': 'Team lead commission',
    'عمولة الفريلانسر': 'Freelancer commission',
    'الباقي للشركة': 'Left to the company',
    'التاريخ': 'Date',
    'اللي قفلها': 'Closed by',
    'مصدر الليد': 'Lead source',
    'ملغي': 'Voided',
    'حفظ': 'Save',
    'تحديث': 'Refresh',
    'تصحيح': 'Correct',
    'رجوع': 'Back',
    'النسبة': 'Rate',
    'نسبة اللي قفل (%)': 'Closing rate (%)',
    'نسبة التيم ليدر (%)': 'Team lead rate (%)',
    'النسب لصاحب الشركة أو الهيد أوف سيلز': 'The rates are for the owner or the head of sales',
    'الصفقات المقفولة لكل الفريق، والتصحيح من هنا': 'Every sale, and the corrections, from one table',
    'تصحيح اللي قفلها محتاج السيرفر ياخد p_closing_seller في crm_update_sale — لسه مش موجود': 'Correcting the closing seller needs p_closing_seller on crm_update_sale, which the server does not have yet',
    'تغيير المبلغ اترفض: عمولة التيم ليدر مش بتتحسب تاني في crm_update_sale (قيد sales_comm_tl)': 'The amount change was refused: crm_update_sale does not recompute the team lead commission (the sales_comm_tl check)',
    'محتاج تسجيل دخول': 'Sign in first',
    'البيعاات مش متاحة على السيرفر': 'The sales table is not available on the server'
  };

  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  /* LLD-485: crm_update_sale refuses a sale that an earlier month's payout
     already holds with refused:sale_in_payout_month (plus a month placeholder
     in the detail). The screen shows the dictionary's sentence, never the
     placeholder and never the raw code. */
  function refusedCode(m) {
    var mm = String((m && (m.message || m.detail)) || m || '').match(/refused:([a-z_]+)/i);
    return mm ? mm[1].toLowerCase() : '';
  }
  function refuse(code) {
    var c = String(code || '').toLowerCase();
    if (!c) return '';
    if (window.CRM_INTAKE && typeof window.CRM_INTAKE.refuse === 'function') {
      var w = window.CRM_INTAKE.refuse(c);
      if (w && w !== c) return w;
    }
    var dict = window.crmTr ? (window.crmTr('err.' + c) || '') : '';
    if (dict && dict !== 'err.' + c) return dict;
    return '';
  }
  function errText(m) {
    var words = refuse(refusedCode(m));
    if (words) return words;
    var x = String((m && m.message) || m || '');
    return lang() === 'en' ? (EN[x] || x) : x;
  }
  function missing(err) {
    return /does not exist|schema cache|PGRST20[245]|42P01|42703/i.test(String((err && err.message) || err || ''));
  }
  function money(v) {
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '—';
    return Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
  }
  function pct(v) { return (v === null || v === undefined || v === '') ? '—' : String(Number(v)) + '%'; }
  function day(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' });
  }
  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) { if (bad && window.console) console.warn(msg); return; }
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  /* ---- roles: the four codes the rest of the app uses ---------------------- */
  function role() { return S.role || (S.me && S.me.role_code) || ''; }
  function isOwner() { return role() === 'owner'; }
  function isHos() { return role() === 'head_of_sales'; }
  /* is_company_wide() on the server is exactly this pair, and it is the guard
     crm_set_sale_split runs before it writes (migrations/0114). */
  function isCompanyWide() { return isOwner() || isHos(); }

  async function loadMe(force) {
    if (S.ready && S.me && !force) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles').select('id, full_name, username, role_code').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = true;
    return S.me;
  }

  /* ---- the read: every sale, newest first ---------------------------------
     The columns are the ones migrations/0094 and 0114 write. net is not a
     column; LLD 2.3.7 states it as amount - commission_closing - commission_tl
     - freelancer_commission, so it is derived from the stored figures and never
     typed. assumption: 200 rows because the rule names no page size. */
  async function loadSales(force) {
    if (S.loaded && !force) return { rows: S.rows, err: S.err };
    var r = await sb.from('sales')
      .select('id, lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id, split_pct_closing, commission_closing, split_pct_tl, commission_tl, freelancer_id, freelancer_commission, voided_at, created_at')
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(200);
    if (r.error) { S.err = r.error; S.rows = []; S.loaded = true; return { rows: [], err: r.error }; }

    var rows = r.data || [];
    var people = {}, leads = {};
    var pids = [];
    rows.forEach(function (x) {
      [x.closing_seller_id, x.source_seller_id].forEach(function (id) { if (id && pids.indexOf(id) < 0) pids.push(id); });
    });
    var lids = rows.map(function (x) { return x.lead_id; }).filter(Boolean);
    if (pids.length) {
      var pr = await sb.from('profiles').select('id, full_name, username').in('id', pids);
      (pr.data || []).forEach(function (p) { people[p.id] = p.full_name || p.username || ''; });
    }
    if (lids.length) {
      var lr = await sb.from('leads').select('id, full_name, phone_e164').in('id', lids);
      (lr.data || []).forEach(function (l) { leads[l.id] = l; });
    }
    S.rows = rows.map(function (x) {
      x.closer = people[x.closing_seller_id] || '—';
      x.source = x.source_seller_id ? (people[x.source_seller_id] || '—') : '—';
      x.lead = leads[x.lead_id] || null;
      return x;
    });
    S.err = null;
    S.loaded = true;
    return { rows: S.rows, err: null };
  }

  function netOf(x) {
    return Number(x.amount || 0) - Number(x.commission_closing || 0) - Number(x.commission_tl || 0) - Number(x.freelancer_commission || 0);
  }

  function rowHtml(x, i) {
    var wide = isCompanyWide();
    var open = S.open === x.id;
    var leadTxt = x.lead ? (x.lead.full_name || x.lead.phone_e164 || '—') : '—';
    var ro = wide ? '' : ' disabled title="' + esc(T('النسب لصاحب الشركة أو الهيد أوف سيلز')) + '"';
    return '<tr data-sale="' + esc(x.id) + '">' +
      '<td>' + esc(leadTxt) + '</td>' +
      '<td class="num" dir="ltr">' + esc(money(x.amount)) + '</td>' +
      '<td class="num" dir="ltr" data-t="commission-closing">' + esc(money(x.commission_closing)) + ' · ' + esc(pct(x.split_pct_closing)) + '</td>' +
      '<td class="num" dir="ltr" data-t="commission-tl">' + esc(money(x.commission_tl)) + ' · ' + esc(pct(x.split_pct_tl)) + '</td>' +
      '<td class="num" dir="ltr" data-t="freelancer-commission">' + esc(money(x.freelancer_commission)) + '</td>' +
      '<td class="num" dir="ltr" data-t="net-company">' + esc(money(netOf(x))) + '</td>' +
      '<td dir="ltr">' + esc(day(x.sale_date)) + '</td>' +
      '<td>' + esc(x.closer) + '</td>' +
      '<td>' + (x.voided_at ? '<span class="chip mini dnc">' + T('ملغي') + '</span>' : '') + '</td>' +
      '<td data-t="rates">' +
        '<div class="dr-rates">' +
          /* LLD-1327 / LLD-1328: the two rates are the fields FIELD_HELP defines
             as split_closing and split_tl, and each is a field with its own label
             and its own id, so the explanation marker has a label to sit in and
             the label points at the control it names. The hooks that save them
             (data-sale-split, data-side, read at 355-356) are unchanged. */
          '<span class="dr-rate"><label for="dr-split-c-' + esc(x.id) + '">' + T('قفل %') + '</label>' +
          '<input id="dr-split-c-' + esc(x.id) + '" type="number" min="0" max="100" step="0.01" data-t="split" data-sale-split="' + esc(x.id) + '" data-side="closing" data-f="split_closing" value="' + esc(x.split_pct_closing) + '"' + ro + '></span>' +
          '<span class="dr-rate"><label for="dr-split-tl-' + esc(x.id) + '">' + T('تيم ليدر %') + '</label>' +
          '<input id="dr-split-tl-' + esc(x.id) + '" type="number" min="0" max="100" step="0.01" data-t="split-tl" data-sale-split="' + esc(x.id) + '" data-side="tl" data-f="split_tl" value="' + esc(x.split_pct_tl) + '"' + ro + '></span>' +
        '</div>' +
        '<div class="dr-acts">' +
          (wide ? '<button type="button" class="primary small" data-act="save-split" data-sale-split="' + esc(x.id) + '">' + T('حفظ') + '</button>' : '') +
          '<button type="button" class="ghost small" data-act="correct" data-sale="' + esc(x.id) + '">' + T('تصحيح') + '</button>' +
        '</div>' +
      '</td>' +
      '</tr>' +
      (open ? '<tr data-sale-form="' + esc(x.id) + '"><td colspan="10">' + correctionHtml(x) + '</td></tr>' : '');
  }

  /* The correction form is crm_update_sale(p_sale_id, p_amount, p_unit_id,
     p_freelancer_id, p_sale_date) as migrations/0094 defines it. That function
     has no p_closing_seller, so the closing seller is not offered as an input
     here either; source_seller_id is text on purpose (decision D3, it is copied
     by the insert and no correction moves it). */
  function correctionHtml(x) {
    return '<div class="card">' +
      '<p class="muted">' + T('التصحيح بيغير المبلغ أو الوحدة أو التاريخ. اللي قفلها ومصدر الليد مش بيتحركوا.') + '</p>' +
      '<div class="dr-cf">' +
        /* LLD-1327: data-f carries the design's field name, which is the key
           FIELD_HELP holds; data-cf stays the hook this form reads. Both, never
           one instead of the other. */
        '<div><label for="dr-cf-amount-' + esc(x.id) + '">' + T('قيمة البيع') + '</label><input id="dr-cf-amount-' + esc(x.id) + '" type="number" min="1" step="0.01" data-cf="amount" data-f="sale_amount" data-sale="' + esc(x.id) + '" value="' + esc(x.amount) + '"></div>' +
        '<div><label for="dr-cf-date-' + esc(x.id) + '">' + T('التاريخ') + '</label><input id="dr-cf-date-' + esc(x.id) + '" type="date" data-cf="date" data-f="sale_date" data-sale="' + esc(x.id) + '" value="' + esc((x.sale_date || '').slice(0, 10)) + '"></div>' +
        '<div><label for="dr-cf-unit-' + esc(x.id) + '">' + T('الوحدة') + '</label><input id="dr-cf-unit-' + esc(x.id) + '" data-cf="unit" data-f="sale_unit" data-sale="' + esc(x.id) + '" value="' + esc(x.unit_id || '') + '" placeholder="' + T('اختياري') + '"></div>' +
      '</div>' +
      '<p class="muted">' + T('مصدر الليد') + ': ' + esc(x.source) + '</p>' +
      /* assumption-free and deliberate: the closing seller is shown, never offered.
         crm_update_sale (migrations/0094:202) has no p_closing_seller, so the rule
         "correct the closing seller" is pending on the server; the screen says so
         rather than offering a field that cannot be saved. */
      '<p class="muted" data-t="closing-seller-pending">' + T('تصحيح اللي قفلها محتاج السيرفر ياخد p_closing_seller في crm_update_sale — لسه مش موجود') + '</p>' +
      '<div class="actions">' +
        '<button type="button" class="primary small" data-act="save-correct" data-sale="' + esc(x.id) + '">' + T('حفظ') + '</button>' +
        '<button type="button" class="ghost small" data-act="close-correct">' + T('رجوع') + '</button>' +
      '</div>' +
      '<p class="msg" id="cf-out-' + esc(x.id) + '" hidden></p>' +
    '</div>';
  }

  function ensureStyle() {
    if (document.getElementById('crmdr-style')) return;
    var st = document.createElement('style');
    st.id = 'crmdr-style';
    st.textContent =
      '#crmdr-screen .dbar{align-items:center;gap:8px;flex-wrap:wrap}' +
      '#crmdr-screen .dbar h2{margin:0;flex:1 1 auto;white-space:nowrap}' +
      '#crmdr-screen .dtable th,#crmdr-screen .dtable td{white-space:nowrap}' +
      '#crmdr-screen .dtable input[type=number]{width:66px;min-width:0}' +
      '#crmdr-screen .dr-rates,#crmdr-screen .dr-acts{display:flex;gap:6px;align-items:flex-end;flex-wrap:nowrap}' +
      /* LLD-1328: a rate is a field with its own caption, small enough for the
         cell and big enough to read the two apart */
      '#crmdr-screen .dr-rate{display:flex;flex-direction:column;gap:2px}' +
      '#crmdr-screen .dr-rate label{font-size:10px;line-height:14px;color:#666;white-space:nowrap}' +
      '#crmdr-screen .dr-acts{margin-top:4px}' +
      /* the correction row gets its own grid: .row's columns left the amount box
         too narrow to read a sale figure */
      '#crmdr-screen .dr-cf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:end}' +
      '#crmdr-screen .dtable .dr-cf input[type=number],#crmdr-screen .dr-cf input{width:100%;min-width:0}' +
      '#crmdr-screen .dr-cf label{display:block;margin-bottom:4px}' +
      '#crmdr-screen .dtable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
      /* button.primary is width:100% in styles.css:38, which inside a table cell
         squeezes the row and clips the label; these two rows keep it inline */
      '#crmdr-screen .dtable button{width:auto;min-width:66px;margin-top:0;margin-inline-start:6px;flex:0 0 auto}' +
      '#crmdr-screen .dtable button.small{padding-inline:12px}';
    document.head.appendChild(st);
  }

  function out(id, msg, bad) {
    var el = document.getElementById('cf-out-' + id);
    if (!el) return;
    el.hidden = false;
    el.className = 'msg ' + (bad ? 'err' : 'ok');
    el.textContent = msg;
  }

  async function paint(host) {
    host = host || S.host;
    if (!host) return;
    ensureStyle();
    host.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    await loadMe();
    if (!S.me) {
      host.innerHTML = '<div class="card" id="crmdr-screen"><p class="msg err">' + T('محتاج تسجيل دخول') + '</p></div>';
      return;
    }
    var res = await loadSales();
    if (res.err) {
      host.innerHTML = '<div class="card" id="crmdr-screen"><h2>' + T('الصفقات المقفولة') + '</h2><p class="msg err">' +
        esc(missing(res.err) ? T('البيعاات مش متاحة على السيرفر') : errText(res.err)) + '</p></div>';
      return;
    }
    var rows = res.rows || [];
    host.innerHTML = '<div class="card" id="crmdr-screen">' +
      '<div id="screen-deals" data-sub="closed">' +
      '<div class="dbar">' +
        '<h2>' + T('الصفقات المقفولة') + ' <span class="tag" data-t="sales-count">' + rows.length + '</span></h2>' +
        '<button type="button" class="ghost small" data-act="refresh">' + T('تحديث') + '</button>' +
      '</div>' +
      '<p class="muted">' + T('الصفقات المقفولة لكل الفريق، والتصحيح من هنا') + '</p>' +
      (rows.length
        ? '<div class="dtable-wrap"><table class="dtable" data-testid="closed-deals"><thead><tr>' +
            '<th>' + T('الليد') + '</th><th>' + T('قيمة البيع') + '</th>' +
            '<th>' + T('عمولة البائع اللي قفل') + '</th><th>' + T('عمولة التيم ليدر') + '</th>' +
            '<th>' + T('عمولة الفريلانسر') + '</th><th>' + T('الباقي للشركة') + '</th>' +
            '<th>' + T('التاريخ') + '</th><th>' + T('اللي قفلها') + '</th><th></th><th>' + T('النسبة') + '</th>' +
          '</tr></thead><tbody>' + rows.map(rowHtml).join('') + '</tbody></table></div>'
        : '<p class="muted" data-testid="closed-empty">' + T('مفيش بيعات') + '</p>') +
      '</div>' +
    '</div>';

    host.querySelector('[data-act="refresh"]').addEventListener('click', function () { S.loaded = false; paint(host); });
    host.querySelectorAll('[data-act="save-split"]').forEach(function (b) {
      b.addEventListener('click', function () { return saveSplit(b.dataset.saleSplit, host); });
    });
    host.querySelectorAll('[data-act="correct"]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.open = (S.open === b.dataset.sale) ? '' : b.dataset.sale;
        paint(host);
      });
    });
    host.querySelectorAll('[data-act="close-correct"]').forEach(function (b) {
      b.addEventListener('click', function () { S.open = ''; paint(host); });
    });
    host.querySelectorAll('[data-act="save-correct"]').forEach(function (b) {
      b.addEventListener('click', function () { return saveCorrection(b.dataset.sale, host); });
    });
  }

  /* crm_set_sale_split(p_sale_id, p_split_pct_closing, p_split_pct_tl) writes
     both rates in one call and keeps the old pair in sale_split_history
     (migrations/0114). A team lead or a seller never gets here: the inputs are
     disabled and the button is not rendered, and the function refuses anyway. */
  async function saveSplit(saleId, host) {
    var closeEl = document.querySelector('[data-sale-split="' + saleId + '"][data-side="closing"]');
    var tlEl = document.querySelector('[data-sale-split="' + saleId + '"][data-side="tl"]');
    var close = closeEl ? Number(closeEl.value) : NaN;
    var tl = tlEl ? Number(tlEl.value) : NaN;
    if (!(close >= 0 && close <= 100)) return toast(T('نسبة اللي قفل لازم تكون بين 0 و 100'), true);
    if (!(tl >= 0 && tl <= 100)) return toast(T('نسبة التيم ليدر لازم تكون بين 0 و 100'), true);
    var r = await sb.rpc('crm_set_sale_split', { p_sale_id: saleId, p_split_pct_closing: close, p_split_pct_tl: tl });
    if (r.error) {
      var m = String(r.error.message || '');
      return toast(/صاحب الشركة|الهيد|company_wide|policy|permission/i.test(m)
        ? T('النسب لصاحب الشركة أو الهيد أوف سيلز') : errText(m), true);
    }
    toast(T('النسبة اتحفظت'));
    S.loaded = false;
    return paint(host);
  }

  /* crm_update_sale(p_sale_id, p_amount, p_unit_id, p_freelancer_id, p_sale_date).
     p_freelancer_id is not offered: the design keeps the freelancer off the
     correction form (LLD 6.4 step 10), so null leaves it where it is. */
  async function saveCorrection(saleId, host) {
    var amountEl = document.querySelector('[data-cf="amount"][data-sale="' + saleId + '"]');
    var dateEl = document.querySelector('[data-cf="date"][data-sale="' + saleId + '"]');
    var unitEl = document.querySelector('[data-cf="unit"][data-sale="' + saleId + '"]');
    var amount = amountEl && String(amountEl.value).trim() !== '' ? Number(amountEl.value) : null;
    if (amount !== null && !(amount > 0)) return out(saleId, T('قيمة البيع لازم تكون أكبر من صفر'), true);
    var r = await sb.rpc('crm_update_sale', {
      p_sale_id: saleId,
      p_amount: amount,
      p_unit_id: unitEl && unitEl.value.trim() ? unitEl.value.trim() : null,
      p_freelancer_id: null,
      p_sale_date: dateEl && dateEl.value ? dateEl.value : null
    });
    if (r.error) {
      var m = String(r.error.message || '');
      /* crm_update_sale recomputes commission_closing but not commission_tl
         (migrations/0094:239-241), and the sales_comm_tl check (0114:301) ties
         commission_tl to the amount, so an amount correction is refused until the
         server recomputes the team lead line. The screen says which, never "error". */
      if (/sales_comm_tl|check constraint|23514/i.test(m)) {
        return out(saleId, T('تغيير المبلغ اترفض: عمولة التيم ليدر مش بتتحسب تاني في crm_update_sale (قيد sales_comm_tl)'), true);
      }
      return out(saleId, errText(r.error), true);
    }
    out(saleId, T('اتحفظ'));
    S.open = '';
    S.loaded = false;
    return paint(host);
  }

  /* ---- registration: same contract crm-deals / crm-intake use ------------ */
  function render(host) {
    if (!host) return;
    S.host = host;
    paint(host);
    /* M-CLOSED-01: the closed deals that used to be their own tab live here now. */
    if (typeof window.CRM_CLOSED_DEALS === 'function' && !host.querySelector('[data-merged=closed]')) {
      var box = document.createElement('div');
      box.setAttribute('data-merged', 'closed');
      host.appendChild(box);
      try { window.CRM_CLOSED_DEALS(false, box); } catch (e) {}
    }
  }

  function registerWithShell() {
    if (typeof window.CRM_REGISTER_MODULE !== 'function') return false;
    try {
      return window.CRM_REGISTER_MODULE({
        key: KEY,
        label: LABEL,
        icon: 'bars',
        scope: 'both',
        rail: false,
        render: render
      });
    } catch (e) { return false; }
  }

  /* app.js is a module and deferred, so a classic tag runs before it and
     CRM_REGISTER_MODULE may not exist on the first tick. Wait for the shell. */
  function start() {
    if (registerWithShell()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (registerWithShell()) { clearInterval(t); return; }
      if (tries >= 40) clearInterval(t);
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.CRM_DEALS_RESALE = {
    version: VERSION,
    key: KEY,
    label: LABEL,
    render: render,
    open: function (host) { return render(host); },
    refresh: function () { S.loaded = false; return paint(S.host); },
    net: netOf
  };
})();
