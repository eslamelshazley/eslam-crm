/* ============================================================================
   crm-intake.js  -  lead intake, distribution, resale and team coordination
   ----------------------------------------------------------------------------
   Requirements this file serves (H7 lead intake and distribution, H4 resale
   and team coordination):

     O-IMPORT-01.R1/R2   the list: name, vendor, price, kind, labels; a new
                         label created from the import form
     O-IMPORT-02.R1/R2/R3  xlsx / xls / csv, the sheets, every column mapped or
                         ignored, no phone column = refusal, every phone
                         normalised before the duplicate check
     O-IMPORT-03.R1/R2/R5  pasted rows, duplicates dropped by the normalised
                         number, and a report whose five categories add up
     O-IMPORT-04.R1      a client added by hand with a seller and labels
     O-IMPORT-05.R1/R2   what each bought list produced, per hundred leads
     O-DIST-01.R1        unassigned leads in buckets with a count each
     O-DIST-02.R1/R2     route to a seller, return to the pool, in one action
     O-DIST-03.R1/R2     reassign a seller's owned leads, count first, reason
     O-DIST-04.R1        a team lead distributes inside their own team
     O-DIST-05.R1        each seller's load as separate figures, never one
     O-DIST-06.R1        the load cap, one seller at a time, 50 by default
     O-DND-01.R1/R2      the blocked list with its reason, and a manager lifts
     S-RESALE-01.R1/R2   units with code, price, size, rooms, finishing, status
     S-RESALE-02.R1/R3   a unit put up for sale, the code from the server
     S-RESALE-05.R1      a unit's status, kept in the right filter
     S-RESALE-06.R1      the remaining amount derived, never typed
     S-REQ-01.R1         three lists with their counts and an honest empty state
     S-REQ-02.R1/R2      one decision, recorded with its author and time
     S-BCAST-01.R1/R2    a broadcast to the team or to picked people, one
                         recipient row each
     S-BCAST-02.R1       the sender sees who read it
     S-BCAST-03.R1       the unread count for this user

   What this file is not: a second writer of any figure. Every number it shows
   is read from the database at the moment it is shown, and every action goes
   through the function or the table that already owns it (crm_add_lead,
   crm_distribute, crm_reassign, crm_route_by_label, crm_return_to_pool,
   crm_set_dnc). Where the database has no
   way to record something - the reason on a reassignment, for one - the screen
   says so instead of pretending.

   Public surface: window.CRM_INTAKE
     .open(view)   open a section: import | dist | dnd | resale | req | bcast
     .close()
     .refresh()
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
    me: null,
    role: null,
    ready: false,
    view: 'import',
    labels: [],
    sellers: [],
    statuses: [],
    busy: false,
    /* the data strip is the only door to the blocked numbers, so when the screen is
       opened from there it paints without its own copy of the nav */
    stripOnly: false
  };
  var HOST = null;          /* the container the shell hands us */
  var V = {                 /* per-section state, kept across repaints */
    dist: { bucket: 'all', sel: {}, selFrom: '', seller: '', reason: '', target: '' },
    resale: { status: 'all', open: {} },
    dnd: { q: '' },
    bcast: { mode: 'all', picked: {}, busy: false },
    imp: { headers: [], rows: [], map: {}, wb: null, sheet: 0, file: '', busy: false }
  };

  /* ------------------------------------------------------------------ words */
  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }
  var EN = {
    'الاستقبال والتوزيع': 'Intake and distribution',
    'استيراد': 'Import',
    'التوزيع': 'Distribution',
    'الحظر': 'Blocked',
    'ريسيل': 'Resale',
    'الريكوستات': 'Requests',
    'برودكاست': 'Broadcast',
    'لحظة…': 'One moment…',
    'محتاج تسجيل دخول': 'Sign in first',
    'الشاشة دي لصاحب الشركة أو الهيد أوف سيلز أو التيم ليدر.': 'This screen is for the owner, the head of sales or a team lead.',
    'مفيش حاجة هنا': 'Nothing here',
    'الاسم': 'Name',
    'الموبايل': 'Phone',
    'المشروع': 'Project',
    'السيلز': 'Seller',
    'ليبلز': 'Labels',
    'حفظ': 'Save',
    'إلغاء': 'Cancel',
    'رجوع': 'Back',
    'الكل': 'All',
    'محدد': 'selected',
    'اختار الكل': 'Select all',
    'حوّل': 'Assign',
    'رجّع للبول': 'Return to pool',
    'الليدز': 'Leads',
    'الحالة': 'State',
    'التاريخ': 'Date',
    'السبب': 'Reason',
    'اتحفظ': 'Saved',
    'مفيش': 'none',
    'الوحدات': 'Units',
    'السعر': 'Price',
    'المقدم': 'Down payment',
    'الباقي': 'Remaining',
    'المساحة': 'Size',
    'الغرف': 'Rooms',
    'التشطيب': 'Finishing',
    'متاح': 'Available',
    'محجوز': 'Reserved',
    'متباع': 'Sold',
    'مسحوب': 'Withdrawn',
    'طلباتي': 'My requests',
    'مستنية ردك': 'Waiting on you',
    'اللي اترد عليها': 'Answered',
    'وافق': 'Approve',
    'ارفض': 'Decline',
    'ابعث': 'Send',
    'الرسالة': 'Message',
    'التيم كله': 'Whole team',
    'ناس معينة': 'Picked people'
  };
  function T(s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  }
  function num(n) {
    if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '—';
    return Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  function money(n) {
    if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '—';
    var v = Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    return lang() === 'en' ? 'EGP ' + v : v + ' ج.م';
  }
  function day(d) {
    if (!d) return '—';
    var x = new Date(d);
    if (isNaN(x.getTime())) return String(d);
    return x.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' });
  }
  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5200 : 2800);
  }
  function boss() { return S.role === 'owner' || S.role === 'head_of_sales'; }
  function manager() { return boss() || S.role === 'team_lead'; }
  function isSellerOnly() { return S.role === 'seller'; }

  /* the app's own phone rule, copied: an Egyptian local number becomes +20 */
  function normPhone(raw) {
    var s = String(raw || '').replace(/[^\d+]/g, '');
    if (!s) return '';
    if (s.indexOf('00') === 0) s = '+' + s.slice(2);
    if (s.charAt(0) !== '+') {
      if (s.charAt(0) === '0') s = '+20' + s.slice(1);
      else if (s.indexOf('20') === 0) s = '+' + s;
      else s = '+' + s;
    }
    return /^\+\d{8,15}$/.test(s) ? s : '';
  }

  /* ------------------------------------------------------------------ data */
  async function loadMe(force) {
    if (S.ready && S.me && !force) return S.me;
    S.ready = false;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles')
        .select('id, full_name, username, role_code, team_lead_id, active, load_cap')
        .eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) { S.me = null; S.role = null; }
    S.ready = !!S.me;
    return S.me;
  }

  async function loadSellers() {
    var r = await sb.from('profiles')
      .select('id, full_name, username, role_code, team_lead_id, active, load_cap')
      .eq('active', true).order('full_name');
    var all = (r.data || []).filter(function (p) { return p.role_code !== 'owner'; });
    /* a team lead sees their own team only; the database refuses the rest too */
    if (S.role === 'team_lead') all = all.filter(function (p) { return p.team_lead_id === S.me.id; });
    S.sellers = all;
    return all;
  }

  async function loadLabels() {
    var r = await sb.from('labels').select('id, name, kind').order('name');
    S.labels = r.data || [];
    return S.labels;
  }

  async function loadStatuses() {
    if (S.statuses.length) return S.statuses;
    var r = await sb.from('lead_status').select('code, name_ar, sort').order('sort');
    S.statuses = r.data || [];
    return S.statuses;
  }
  function stName(code) {
    var hit = S.statuses.filter(function (s) { return s.code === code; })[0];
    return (hit && hit.name_ar) || code || '—';
  }
  function nameOf(id) {
    if (!id) return '—';
    var hit = S.sellers.filter(function (s) { return s.id === id; })[0];
    if (hit) return hit.full_name || hit.username || '—';
    if (S.me && S.me.id === id) return S.me.full_name || S.me.username || '—';
    return '—';
  }

  /* a select of the sellers in scope, with an empty first row */
  function sellerSelect(id, chosen, first) {
    return '<select id="' + id + '" data-ci="seller">' +
      '<option value="">' + esc(first || 'اختار سيلز…') + '</option>' +
      S.sellers.map(function (s) {
        return '<option value="' + esc(s.id) + '"' + (chosen === s.id ? ' selected' : '') + '>' +
          esc(s.full_name || s.username || '') + '</option>';
      }).join('') + '</select>';
  }
  function labelBoxes(selected) {
    var on = {};
    (selected || []).forEach(function (id) { on[id] = true; });
    if (!S.labels.length) return '<p class="muted">' + T('مفيش ليبلز لسه') + '</p>';
    return '<div class="ci-lbls">' + S.labels.map(function (l) {
      return '<label class="chk"><input type="checkbox" data-implbl="' + esc(l.id) + '"' + (on[l.id] ? ' checked' : '') + '> ' +
        esc(l.name) + ' <span class="tag">' + esc(l.kind || '') + '</span></label>';
    }).join('') + '</div>';
  }

  /* ---------------------------------------------------------------- mount */
  function screenHtml() {
    var tabs = [];
    if (boss()) tabs.push(['import', 'استيراد']);
    if (manager()) tabs.push(['dist', 'التوزيع']);
    if (boss()) tabs.push(['dnd', 'الحظر']);
    tabs.push(['resale', 'ريسيل']);
    tabs.push(['req', 'الريكوستات']);
    tabs.push(['bcast', 'برودكاست']);
    var nav = '';
    if (!S.stripOnly) {
      nav = '<div class="card ci-nav"><div class="sub-tabs">' + tabs.map(function (t) {
        return '<button type="button" class="sub-tab' + (S.view === t[0] ? ' on' : '') + '" data-ciview="' + t[0] + '">' + esc(T(t[1])) + '</button>';
      }).join('') + '</div></div>';
    }
    return nav +
      '<div id="ci-body"><div class="card"><p class="muted">' + T('لحظة…') + '</p></div></div>';
  }

  async function render() {
    if (!HOST) return;
    HOST.innerHTML = screenHtml();
    HOST.querySelectorAll('[data-ciview]').forEach(function (b) {
      b.addEventListener('click', function () { open(b.getAttribute('data-ciview')); });
    });
    var body = HOST.querySelector('#ci-body');
    if (!body) return;
    try {
      if (S.view === 'import') await renderImport(body);
      else if (S.view === 'dist') await renderDist(body);
      else if (S.view === 'dnd') await renderDnd(body);
      else if (S.view === 'resale') await renderResale(body);
      else if (S.view === 'req') await renderReq(body);
      else if (S.view === 'bcast') await renderBcast(body);
    } catch (e) {
      body.innerHTML = '<div class="card"><p class="msg err">' + esc((e && e.message) || e) + '</p></div>';
    }
  }

  async function open(view) {
    await loadMe();
    if (!S.me) { toast(T('محتاج تسجيل دخول'), true); return; }
    S.stripOnly = false;
    if (view) S.view = view;
    var allowed = { import: boss(), dist: manager(), dnd: boss(), resale: true, req: true, bcast: true };
    if (!allowed[S.view]) S.view = 'resale';
    if (!HOST) {
      toast(T('افتح الشاشة من التاب الأول'), true);
      return;
    }
    await render();
  }

  /* 2026-12-30: another module can hand this one a screen. crm-deals.js owns the
     broadcasts tab and app.js still routes the requests rail tab through it, so
     it calls renderInto(host, 'req') instead of painting a second copy of the
     three lists over the same contact_requests rows. */
  async function renderInto(host, view) {
    if (!host) return;
    HOST = host;
    await loadMe();
    if (!S.me) { toast(T('محتاج تسجيل دخول'), true); return; }
    if (view) S.view = view;
    var allowed = { import: boss(), dist: manager(), dnd: boss(), resale: true, req: true, bcast: true };
    if (!allowed[S.view]) S.view = 'req';
    await render();
  }

  /* ------------------------------------------------------- the design's words
     Every function in the design refuses with `refused:<code>`, and i18n.js
     holds err.<code> for it. The strings below are the Arabic values the LLD
     names in 4.0, so a refusal reads the same here as it does everywhere else.
     ---------------------------------------------------------------------- */
  var REFUSE = {
    import_no_phone: 'ظبط عمود الموبايل الأول',
    dup_phone: 'موجود بالفعل',
    over_cap: 'وصلت للحد بتاعك، اقفل شغل الأول',
    not_my_team: 'خارج نطاق فريقك',
    not_yours: 'مش مسموح',
    seller_cannot_lift: 'فك الحظر للإدارة بس',
    second_decision: 'الريكوست ده اترد عليه خلاص',
    bcast_empty: 'اكتب الرسالة الأول',
    bcast_no_pick: 'اختار حد على الأقل',
    cooling: 'الليد في فترة تبريد، جرّب بعدين',
    second_sale: 'فيه بيعة متسجلة على الليد ده',
    /* LLD-481, LLD-483, LLD-485, LLD-487: the payout and adjustment refusals,
       in the design's own words, so a module that asks this file for a code
       gets the sentence even when the dictionary is not loaded. */
    payout_voided: 'المستخلص ده ملغي بالفعل',
    adjustment_zero: 'قيمة التسوية مش ينفع تكون صفر',
    nothing_due: 'مفيش مستحقات جديدة في الشهر ده',
    sale_in_payout_month: 'البيعة دي متضمنة في مستخلص شهر سابق. اعكس المستخلص الأول وبعدين انقلها',
    meeting_required: 'حدد معاد الميتنج الأول',
    /* LLD-480: sale_required is "there is no sale on this lead", not a missing
       meeting; the meeting code is meeting_required (LLD-458). */
    sale_required: 'مفيش بيعة على الليد ده'
  };
  /* LLD-037: one place the words for a code live. i18n.js's err.<code> first,
     then the Arabic the LLD names in 4.0; another module asks for a code's words
     here (CRM_INTAKE.refuse) instead of copying the sentence. */
  function refuseWords(code) {
    var c = String(code || '').toLowerCase();
    /* LLD-015: crmTr answers err.<code> in both directions - MAP for English,
       ERR_AR for Arabic - so a code 0187 introduced is readable here without
       this file carrying its Arabic. REFUSE stays the fallback for the codes
       whose wording predates the dictionary. */
    var dict = window.crmTr ? (window.crmTr('err.' + c) || '') : '';
    if (dict && dict !== 'err.' + c) return dict;
    return REFUSE[c] || c;
  }
  function refMsg(err) {
    var raw = (err && (err.message || err.detail || err)) || '';
    var s = String(raw);
    var m = s.match(/refused:([a-z_]+)/i);
    if (m) {
      var code = m[1].toLowerCase();
      var words = refuseWords(code);
      return words && words !== code ? words : s;
    }
    return s || 'حصلت مشكلة';
  }
  function notFound(err) {
    var m = String((err && (err.message || err.detail)) || '');
    return /Could not find the function|PGRST202|42883|does not exist|schema cache/i.test(m);
  }
  /* Call the function the design names. When this database does not have it
     yet, say so once and let the caller take the live path instead of dying. */
  async function callFn(name, args) {
    try {
      var r = await sb.rpc(name, args || {});
      if (r.error && notFound(r.error)) return { missing: true };
      if (r.error) return { error: r.error };
      return { data: r.data };
    } catch (e) {
      return { error: e };
    }
  }

  /* ==========================================================================
     1. IMPORT - a bought list, a pasted sheet, or one client by hand
     ========================================================================== */

  function addClientCard() {
    return '<div class="card">' +
      '<h2>' + T('عميل واحد بإيدك') + '</h2>' +
      '<p class="muted">' + T('الرقم بيتظبط تلقائي، والمكرر والمحظور بيترفضوا. الليد بيروح للسيلز اللي تختاره على طول.') + '</p>' +
      '<label for="ci-ac-name">' + T('الاسم') + '</label>' +
      '<input id="ci-ac-name" type="text" autocomplete="off" placeholder="اسم العميل">' +
      '<div class="row">' +
        '<div><label for="ci-ac-phone">' + T('الموبايل') + '</label><input id="ci-ac-phone" type="tel" dir="ltr" placeholder="01000000000"></div>' +
        '<div><label for="ci-ac-project">' + T('المشروع') + '</label><input id="ci-ac-project" type="text" placeholder="بالم هيلز"></div>' +
      '</div>' +
      (manager() ? '<label for="ci-ac-seller">' + T('السيلز') + '</label>' + sellerSelect('ci-ac-seller', '', 'من غير سيلز — يفضل في البول') : '') +
      '<label>' + T('ليبلز') + '</label>' + labelBoxes([]) +
      '<div class="actions"><button class="primary" type="button" id="ci-ac-go" data-testid="intake-add-client">' + T('ضيف العميل') + '</button></div>' +
      '<p id="ci-ac-out" class="msg" hidden></p>' +
      '</div>';
  }

  function importCard() {
    return '<div class="card">' +
      '<h2>' + T('استيراد لستة') + '</h2>' +
      '<p class="muted">' + T('حط الشيت أو الصق السطور، وهنقرا أول صف عناوين وتظبط كل عمود ينزل على إيه.') + '</p>' +
      '<label for="ci-imp-name">' + T('اسم اللستة') + '</label>' +
      '<input id="ci-imp-name" type="text" data-testid="intake-list-name" data-f="name" placeholder="ملاك بالم هيلز — ديسمبر">' +
      '<div class="row">' +
        '<div><label for="ci-imp-vendor">' + T('البائع') + '</label><input id="ci-imp-vendor" type="text" data-f="vendor" placeholder="اسم اللي جبتها منه"></div>' +
        '<div><label for="ci-imp-price">' + T('السعر') + '</label><input id="ci-imp-price" type="number" min="0" data-f="price" placeholder="اختياري"></div>' +
      '</div>' +
      '<label for="ci-imp-kind">' + T('الداتا دي إيه؟') + '</label>' +
      '<select id="ci-imp-kind" data-f="kind">' +
        '<option value="list">لستة مشترية</option>' +
        '<option value="campaign">حملة (كامبين)</option>' +
        '<option value="project">ملاك مشروع</option>' +
        '<option value="segment">شريحة</option>' +
      '</select>' +
      '<label>' + T('ليبلز على كل الليدز المستوردة') + '</label>' +
      '<div class="ci-lblnew">' +
        '<input id="ci-lbl-name" type="text" placeholder="اسم ليبل جديد" autocomplete="off">' +
        '<select id="ci-lbl-kind">' +
          '<option value="list">لستة</option><option value="campaign">حملة</option>' +
          '<option value="project">مشروع</option><option value="segment">شريحة</option>' +
        '</select>' +
        '<button class="ghost small" type="button" id="ci-lbl-add" data-act="label-create-inline">+ ليبل جديد</button>' +
      '</div>' +
      '<div id="ci-imp-labels">' + labelBoxes([]) + '</div>' +
      '<label for="ci-imp-file">' + T('ملف Excel أو CSV') + '</label>' +
      '<input id="ci-imp-file" type="file" data-testid="intake-file" accept=".csv,.xlsx,.xls,.xlsm,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">' +
      '<div id="ci-imp-sheets"></div>' +
      '<p class="muted" id="ci-imp-info" hidden></p>' +
      '<label for="ci-imp-text">' + T('أو الصق السطور هنا') + '</label>' +
      '<textarea id="ci-imp-text" rows="4" data-f="paste" placeholder="اسم, 01000000000, بالم هيلز, ملاك"></textarea>' +
      '<div id="ci-map" data-t="mapping"></div>' +
      '<div class="actions">' +
        '<button class="primary" type="button" id="ci-imp-go" data-testid="intake-import">' + T('استورد') + '</button>' +
      '</div>' +
      '<p id="ci-imp-out" class="msg" data-t="report" hidden></p>' +
      '</div>';
  }

  /* ---- the sheet reader -------------------------------------------------- */
  var IMP_FIELDS = [['', 'تجاهل'], ['name', 'الاسم'], ['phone', 'الموبايل'], ['project', 'المشروع'],
    ['area', 'المنطقة'], ['type', 'نوع الوحدة'], ['budget', 'البادجت'], ['pay', 'الدفع'],
    ['label', 'الليبل'], ['note', 'ملاحظة']];
  /* the loose list runs in order and the strong one first: a header like
     "Client Number" must land on the phone, not on the name */
  var IMP_STRONG = [
    ['note', /(request|inquir|enquir|complain|comment|remark|feedback|ملاحظ|استفسار|استعلام|طلب|شكوى|تعليق)/i],
    ['phone', /(phone|mobile|mobi|tel|msisdn|whatsapp|number|موبايل|محمول|تليفون|هاتف|جوال|رقم)/i]
  ];
  var IMP_GUESS = [
    ['phone', /(phone|mobile|tel|msisdn|موبايل|محمول|تليفون|هاتف|رقم|جوال)/i],
    ['name', /(name|client|lead|اسم|عميل)/i],
    ['project', /(project|compound|مشروع|كمبوند)/i],
    ['area', /(area|district|region|منطقة|منطقه|حي)/i],
    ['type', /(type|نوع)/i],
    ['budget', /(budget|price|ميزانيه|ميزانية|بادجت|سعر)/i],
    ['pay', /(pay|cash|install|دفع|تقسيط|كاش)/i],
    ['label', /(label|tag|list|ليبل|تاج|لستة|لسته)/i],
    ['note', /(note|comment|remark|ملاحظة|ملاحظه|ملاحظات|تعليق)/i]
  ];

  function splitRow(line) {
    var out = [], cur = '', q = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (ch === '"') {
        if (q && line.charAt(i + 1) === '"') { cur += '"'; i++; } else q = !q;
      } else if (!q && (ch === ',' || ch === ';' || ch === '\t')) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }
  function cleanCell(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  /* Excel hands a phone back as a number: 01000000201 arrives as 1000000201 */
  function fixPhoneCell(v) {
    var s = cleanCell(v).replace(/[\s\-]/g, '');
    if (/^\d+(\.\d+)?[eE]\+?\d+$/.test(s)) { var n = Number(s); if (isFinite(n)) s = n.toFixed(0); }
    s = s.replace(/\.0+$/, '');
    if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  }
  function tidyGrid(grid) {
    var rows = (grid || []).map(function (r) { return (Array.isArray(r) ? r : [r]).map(cleanCell); });
    var kept = rows.filter(function (r) { return r.some(function (c) { return c !== ''; }); });
    if (!kept.length) return [];
    var width = Math.max.apply(null, kept.map(function (r) { return r.length; }));
    return kept.map(function (r) {
      return Array.from({ length: width }, function (_, i) { return r[i] || ''; });
    });
  }
  function parseGrid(grid) {
    var g = tidyGrid(grid);
    if (!g.length) return { headers: [], rows: [], positional: false };
    var first = g[0];
    var looksLikeData = first.some(function (c) { return normPhone(fixPhoneCell(c)); });
    if (looksLikeData) {
      return {
        headers: Array.from({ length: first.length }, function (_, i) { return 'عمود ' + (i + 1); }),
        rows: g, positional: true
      };
    }
    return { headers: first, rows: g.slice(1), positional: false };
  }
  function guessMap(headers, positional) {
    var map = {}, used = {};
    headers.forEach(function (h, i) {
      var key = '';
      if (positional) key = i === 0 ? 'name' : i === 1 ? 'phone' : i === 2 ? 'project' : i === 3 ? 'label' : '';
      else {
        var hh = h || '';
        var hit = IMP_STRONG.filter(function (p) { return p[1].test(hh); })[0] ||
          IMP_GUESS.filter(function (p) { return p[1].test(hh); })[0];
        key = hit ? hit[0] : '';
      }
      if (key && used[key]) key = '';
      if (key) used[key] = true;
      map[i] = key;
    });
    return map;
  }
  function drawMap() {
    var box = document.getElementById('ci-map');
    if (!box) return;
    var st = V.imp;
    if (!st.headers.length) { box.innerHTML = ''; return; }
    var sample = st.rows[0] || [];
    var chosen = {};
    Object.keys(st.map).forEach(function (k) { if (st.map[k]) chosen[st.map[k]] = true; });
    box.innerHTML = '<div class="imp-map">' +
      '<h3>' + T('عواميد الشيت') + ' (' + st.headers.length + ')</h3>' +
      '<p class="muted">' + T('اختار كل عمود ينزل على إيه. اللي تسيبه على تجاهل مش هيتخزن.') + '</p>' +
      '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
        '<th>' + T('العمود في الشيت') + '</th><th>' + T('مثال') + '</th><th>' + T('ينزل على') + '</th>' +
      '</tr></thead><tbody>' +
      st.headers.map(function (h, i) {
        var ex = st.map[i] === 'phone' ? fixPhoneCell(sample[i]) : (sample[i] || '');
        return '<tr><td><b>' + esc(h || ('عمود ' + (i + 1))) + '</b></td>' +
          '<td class="muted">' + esc(String(ex).slice(0, 26)) + '</td>' +
          '<td><select data-impcol="' + i + '">' + IMP_FIELDS.map(function (f) {
            return '<option value="' + f[0] + '"' + (st.map[i] === f[0] ? ' selected' : '') + '>' + esc(T(f[1])) + '</option>';
          }).join('') + '</select></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p class="muted">' + st.rows.length + ' ' + T('صف') + ' · ' +
        T('الموبايل') + ' ' + (chosen.phone ? T('متظبط') : T('ناقص')) + '</p>' +
      '</div>';
    box.querySelectorAll('[data-impcol]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var i = Number(sel.getAttribute('data-impcol'));
        var v = sel.value;
        if (v === 'name' || v === 'phone') {
          Object.keys(st.map).forEach(function (k) {
            if (Number(k) !== i && st.map[k] === v) st.map[k] = '';
          });
        }
        st.map[i] = v;
        drawMap();
      });
    });
  }
  function setGrid(grid) {
    var p = parseGrid(grid);
    V.imp.headers = p.headers;
    V.imp.rows = p.rows;
    V.imp.map = guessMap(p.headers, p.positional);
    drawMap();
  }
  function infoLine(msg) {
    var el = document.getElementById('ci-imp-info');
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || '';
  }
  function drawSheets() {
    var box = document.getElementById('ci-imp-sheets');
    if (!box) return;
    var names = V.imp.wb ? V.imp.wb.SheetNames : [];
    box.innerHTML = names.length > 1 ? '<div class="chips imp-sheets"><span class="muted">' + T('الورقة') + ':</span>' +
      names.map(function (n, i) {
        return '<button type="button" class="chip' + (i === V.imp.sheet ? ' on' : '') + '" data-impsheet="' + i + '">' +
          esc(n || ('ورقة ' + (i + 1))) + '</button>';
      }).join('') + '</div>' : '';
    box.querySelectorAll('[data-impsheet]').forEach(function (b) {
      b.addEventListener('click', function () { useSheet(Number(b.getAttribute('data-impsheet'))); });
    });
  }
  function sheetGrid(wb, i) {
    var nm = wb.SheetNames[i];
    var ws = nm ? wb.Sheets[nm] : null;
    if (!ws || !window.XLSX) return [];
    return window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: false }) || [];
  }
  function useSheet(i) {
    if (!V.imp.wb) return;
    V.imp.sheet = i;
    setGrid(sheetGrid(V.imp.wb, i));
    drawSheets();
    infoLine(V.imp.file + ' · ' + V.imp.rows.length + ' ' + T('صف') + ' · ' + (V.imp.wb.SheetNames[i] || ''));
  }
  function decodeText(buf) {
    var utf = new TextDecoder('utf-8').decode(buf);
    if (utf.indexOf('\ufffd') === -1) return utf;
    try { return new TextDecoder('windows-1256').decode(buf); } catch (e) { return utf; }
  }

  /* ---- the budget and payment codes the rest of the app reads ------------- */
  var BANDS = [['under_5', 'أقل من 5 مليون'], ['5_8', '5 – 8 مليون'], ['8_11', '8 – 11 مليون'],
    ['11_13', '11 – 13 مليون'], ['over_13', 'أكتر من 13 مليون'], ['other', 'غير محدد']];
  function budgetCode(v) {
    var t = String(v || '').trim();
    if (!t) return [null, null];
    var hit = BANDS.filter(function (b) { return b[0] === t || b[1] === t; })[0];
    if (hit) return [hit[0], null];
    var n = Number(t.replace(/[^\d.]/g, ''));
    if (n && !isNaN(n)) {
      var m = n > 1000 ? n / 1000000 : n;
      if (m < 5) return ['under_5', null];
      if (m < 8) return ['5_8', null];
      if (m < 11) return ['8_11', null];
      if (m < 13) return ['11_13', null];
      return ['over_13', null];
    }
    return ['other', t];
  }
  function payCode(v) {
    var t = String(v || '').trim();
    if (!t) return null;
    if (/كاش|cash|نقد/i.test(t)) return 'cash';
    if (/قسط|تقسيط|install/i.test(t)) return 'installment';
    return null;
  }

  /* ---- the report: five categories that never overlap and always add up --- */
  async function readAllPhones() {
    /* every phone already in the database, paged: the duplicate check is on
       the normalised number, so this is the only honest source for it */
    var have = {}, dnc = {}, page = 0, PAGE = 1000, capped = false;
    for (;;) {
      var r = await sb.from('leads').select('phone_e164, is_dnc').range(page * PAGE, page * PAGE + PAGE - 1);
      if (r.error) throw r.error;
      var rows = r.data || [];
      rows.forEach(function (x) {
        if (x.phone_e164) {
          have[x.phone_e164] = true;
          if (x.is_dnc) dnc[x.phone_e164] = true;
        }
      });
      if (rows.length < PAGE) break;
      page++;
      if (page >= 20) { capped = true; break; }
    }
    var s = await sb.from('suppression').select('phone_e164');
    if (!s.error) (s.data || []).forEach(function (x) { if (x.phone_e164) dnc[x.phone_e164] = true; });
    return { have: have, dnc: dnc, capped: capped };
  }

  function val(row, field) {
    var out = [];
    Object.keys(V.imp.map).forEach(function (k) {
      if (V.imp.map[k] !== field) return;
      var v = cleanCell(row[Number(k)]);
      if (v) out.push(v);
    });
    return out.join(', ');
  }

  async function runImport(btn, out) {
    if (V.imp.busy) return;
    /* the same element is the refusal and the report: a run starts as the
       report, and only the refusal turns it into [data-t="err"] */
    out.setAttribute('data-t', 'report');
    out.removeAttribute('data-code');
    var listName = (document.getElementById('ci-imp-name').value || '').trim();
    if (!listName) { out.hidden = false; out.className = 'msg err'; out.textContent = T('اكتب اسم اللستة الأول'); return; }
    var phoneMapped = Object.keys(V.imp.map).some(function (k) { return V.imp.map[k] === 'phone'; });
    if (!phoneMapped) {
      out.hidden = false; out.className = 'msg err';
      /* O-IMPORT-02.R2: the refusal is a code and not only words, and it comes
         before the first insert, so nothing is written. */
      out.setAttribute('data-t', 'err');
      out.setAttribute('data-code', 'err.import_no_phone');
      out.textContent = refuseWords('import_no_phone');
      return;
    }
    if (!V.imp.rows.length) {
      out.hidden = false; out.className = 'msg err';
      out.textContent = T('مفيش صفوف — حط ملف أو الصق سطور');
      return;
    }
    V.imp.busy = true;
    btn.disabled = true;
    var was = btn.textContent;
    btn.textContent = T('بيستورد') + '…';
    out.hidden = false; out.className = 'msg'; out.textContent = T('بيقرا الأرقام الموجودة') + '…';
    try {
      var rowsRead = V.imp.rows.length;
      var seen = {}, clean = [], bad = 0, dupFile = 0;
      V.imp.rows.forEach(function (r) {
        var raw = val(r, 'phone');
        var p = normPhone(fixPhoneCell(raw));
        if (!p) { bad++; return; }
        if (seen[p]) { dupFile++; return; }
        seen[p] = true;
        clean.push({
          phone_e164: p, phone_raw: raw,
          name: val(r, 'name'), project: val(r, 'project'), label: val(r, 'label'),
          area: val(r, 'area'), type: val(r, 'type'), budget: val(r, 'budget'),
          pay: val(r, 'pay'), note: val(r, 'note')
        });
      });

      var db = await readAllPhones();
      var dupDb = 0, blocked = 0, fresh = [];
      clean.forEach(function (r) {
        if (db.have[r.phone_e164]) { dupDb++; return; }
        if (db.dnc[r.phone_e164]) { blocked++; return; }
        fresh.push(r);
      });

      var report = {
        rows: rowsRead, added: 0, dup_file: dupFile, dup_db: dupDb, bad: bad, dnd: blocked,
        capped: db.capped
      };

      if (!fresh.length) {
        out.className = 'msg err';
        out.textContent = reportLine(report);
        V.imp.busy = false; btn.disabled = false; btn.textContent = was;
        return;
      }

      /* the list row: name, vendor, price, kind, who imported it */
      var listBody = {
        name: listName,
        vendor: (document.getElementById('ci-imp-vendor').value || '').trim() || null,
        purchased_at: new Date().toISOString().slice(0, 10),
        row_count: rowsRead,
        price: document.getElementById('ci-imp-price').value ? Number(document.getElementById('ci-imp-price').value) : null,
        imported_by: S.me.id
      };
      var kind = (document.getElementById('ci-imp-kind') || {}).value || 'list';
      var made = await sb.from('lists').insert(Object.assign({ kind: kind }, listBody)).select('id').single();
      if (made.error && /kind|column|PGRST204/i.test(made.error.message || '')) {
        made = await sb.from('lists').insert(listBody).select('id').single();
      }
      if (made.error) throw made.error;
      var listId = made.data.id;

      /* labels ticked on the form, plus a per-row label column */
      var picked = [];
      (HOST || document).querySelectorAll('[data-implbl]').forEach(function (cb) { if (cb.checked) picked.push(cb.getAttribute('data-implbl')); });
      var rowLabelIds = {};
      var rowLabels = [];
      fresh.forEach(function (r) { if (r.label && rowLabels.indexOf(r.label) === -1) rowLabels.push(r.label); });
      for (var li = 0; li < rowLabels.length; li++) {
        var nm = rowLabels[li];
        var found = S.labels.filter(function (l) { return l.name === nm; })[0];
        if (found) { rowLabelIds[nm] = found.id; continue; }
        var madeLbl = await sb.from('labels').insert({ name: nm, kind: kind, created_by: S.me.id }).select('id').single();
        if (madeLbl.data) rowLabelIds[nm] = madeLbl.data.id;
      }

      var usedFn = false;
      /* the design's writer: one call and the five categories come back from
         the database. Absent on this database yet, so the loop below stays. */
      var pickedNow = [];
      (HOST || document).querySelectorAll('[data-implbl]').forEach(function (cb) {
        if (cb.checked) pickedNow.push(cb.getAttribute('data-implbl'));
      });
      /* O-IMPORT-01.R1 / the rule's shape: crm_import_rows per 500 rows, so one
         call never carries a whole bought list. The five categories are summed
         across the chunks; a chunk that answers nothing turns the path off and
         the direct loop below does the import. */
      var fr = null;
      for (var ci3 = 0; ci3 < V.imp.rows.length; ci3 += 500) {
        var chunkRows = V.imp.rows.slice(ci3, ci3 + 500).map(function (r) {
          return { name: val(r, 'name'), phone: val(r, 'phone'), project: val(r, 'project'),
            label: val(r, 'label'), area: val(r, 'area'), type: val(r, 'type'),
            budget: val(r, 'budget'), pay: val(r, 'pay'), note: val(r, 'note') };
        });
        var one = await callFn('crm_import_rows', { p_list_id: listId, p_rows: chunkRows, p_labels: pickedNow });
        if (one.missing || one.error || !one.data || one.data.read === undefined) { fr = null; break; }
        if (!fr) fr = { read: 0, added: 0, dup_in_file: 0, dup_in_db: 0, bad_number: 0, blocked: 0 };
        ['read', 'added', 'dup_in_file', 'dup_in_db', 'bad_number', 'blocked'].forEach(function (k) {
          fr[k] = (fr[k] || 0) + (Number(one.data[k]) || 0);
        });
      }
      if (fr) {
        usedFn = true;
        report.rows = fr.read === undefined ? report.rows : fr.read;
        report.added = fr.added || 0;
        report.dup_file = fr.dup_in_file === undefined ? report.dup_file : fr.dup_in_file;
        report.dup_db = fr.dup_in_db === undefined ? report.dup_db : fr.dup_in_db;
        report.bad = fr.bad_number === undefined ? report.bad : fr.bad_number;
        report.dnd = fr.blocked === undefined ? report.dnd : fr.blocked;
      }

      /* O-IMPORT-01.R1 / LLD-1279: a campaign import attributes the campaign it
         came from. leads.source_campaign_id exists (0081:376, and 0092:31 adds
         it where it does not), and the first ticked campaign label is the
         source. The function path leaves it null (0121:99 says so), which is the
         database writer's side. */
      var campId = null;
      picked.forEach(function (id) {
        if (campId) return;
        var lb = (S.labels || []).filter(function (l) { return l.id === id; })[0];
        if (lb && lb.kind === 'campaign') campId = id;
      });

      var added = 0;
      if (!usedFn) {
      for (var i = 0; i < fresh.length; i += 200) {
        var chunk = fresh.slice(i, i + 200);
        var payload = chunk.map(function (r) {
          return {
            full_name: r.name || null,
            phone_e164: r.phone_e164,
            phone_raw: r.phone_raw,
            project: r.project || null,
            list_id: listId,
            source_text: listName,
            source_campaign_id: campId,
            case_owner_id: S.me.id
          };
        });
        var ins = await sb.from('leads').insert(payload).select('id, phone_e164');
        if (ins.error && /case_owner_id|PGRST204|column/i.test(ins.error.message || '')) {
          var plain = payload.map(function (p) { var c = Object.assign({}, p); delete c.case_owner_id; return c; });
          ins = await sb.from('leads').insert(plain).select('id, phone_e164');
        }
        if (ins.error) throw ins.error;
        added += (ins.data || []).length;

        var links = [];
        var byPhone = {};
        chunk.forEach(function (r) { byPhone[r.phone_e164] = r; });
        (ins.data || []).forEach(function (row) {
          var r = byPhone[row.phone_e164];
          var ids = {};
          if (r && r.label && rowLabelIds[r.label]) { ids[rowLabelIds[r.label]] = true; }
          picked.forEach(function (pid) { if (pid) ids[pid] = true; });
          Object.keys(ids).forEach(function (lid) {
            links.push({ lead_id: row.id, label_id: lid, added_by: S.me.id });
          });
        });
        if (links.length) {
          var ll = await sb.from('lead_labels').insert(links);
          if (ll.error) toast(ll.error.message, true);
        }

        /* the columns that live on lead_state, written in groups */
        var groups = {};
        (ins.data || []).forEach(function (row) {
          var r = byPhone[row.phone_e164];
          if (!r) return;
          var b = budgetCode(r.budget);
          var p = payCode(r.pay);
          if (!r.area && !r.type && !b[0] && !b[1] && !p && !r.note) return;
          var key = [r.area, r.type, b[0], b[1], p, r.note].join('|');
          if (!groups[key]) {
            groups[key] = {
              ids: [],
              patch: {
                interest_area: r.area || null,
                interest_type: r.type || null,
                budget_band: b[0],
                budget_other: b[1],
                payment_type: p,
                note: r.note || null,
                updated_by: S.me.id
              }
            };
          }
          groups[key].ids.push(row.id);
        });
        var keys = Object.keys(groups);
        for (var gi = 0; gi < keys.length; gi++) {
          var g = groups[keys[gi]];
          await sb.from('lead_state').update(g.patch).in('lead_id', g.ids);
        }
      }

      report.added = added;
      }
      out.className = 'msg ok';
      out.textContent = reportLine(report);
      V.imp.rows = [];
      V.imp.headers = [];
      V.imp.map = {};
      drawMap();
      drawSheets();
      infoLine('');
      var fileEl = document.getElementById('ci-imp-file');
      if (fileEl) fileEl.value = '';
      var txtEl = document.getElementById('ci-imp-text');
      if (txtEl) txtEl.value = '';
      await loadLabels();
      var lb = document.getElementById('ci-imp-labels');
      if (lb) lb.innerHTML = labelBoxes([]);
    } catch (e) {
      out.className = 'msg err';
      out.textContent = (e && (e.message || e.detail)) || String(e);
    }
    V.imp.busy = false;
    btn.disabled = false;
    btn.textContent = was;
  }

  function reportLine(r) {
    return T('اتضاف') + ' ' + r.added +
      ' · ' + T('مكرر في الملف') + ' ' + r.dup_file +
      ' · ' + T('مكرر في الداتابيز') + ' ' + r.dup_db +
      ' · ' + T('رقم غلط') + ' ' + r.bad +
      ' · ' + T('محظور DND') + ' ' + r.dnd +
      ' · ' + T('اتقرأ') + ' ' + r.rows +
      (r.capped ? ' · ' + T('الفحص وقف عند أول 20 ألف ليد') : '');
  }

  async function renderImport(body) {
    await Promise.all([loadLabels(), loadSellers()]);
    body.innerHTML = addClientCard() + importCard();
    var perf = document.createElement('div');
    perf.innerHTML = perfCard();
    body.appendChild(perf.firstChild);

    /* one client by hand */
    var go = document.getElementById('ci-ac-go');
    if (go) go.addEventListener('click', async function () {
      var out = document.getElementById('ci-ac-out');
      var name = (document.getElementById('ci-ac-name').value || '').trim();
      var phone = normPhone(document.getElementById('ci-ac-phone').value);
      if (!name) { out.hidden = false; out.className = 'msg err'; out.textContent = T('الاسم مطلوب'); return; }
      if (!phone) { out.hidden = false; out.className = 'msg err'; out.textContent = T('رقم التليفون مش مظبوط'); return; }
      var sellerEl = document.getElementById('ci-ac-seller');
      var ownerId = sellerEl ? (sellerEl.value || null) : null;
      var card = go.closest('.card');
      var picked = [];
      if (card) card.querySelectorAll('[data-implbl]').forEach(function (cb) {
        if (cb.checked) picked.push(cb.getAttribute('data-implbl'));
      });
      var project = (document.getElementById('ci-ac-project').value || '').trim() || null;
      go.disabled = true;
      /* the design's add: crm_add_lead with the labels and the seller, so the
         duplicate, the cap and the two result guards are the server's. The
         live function still takes p_phone_e164 and no labels, so that is the
         second attempt, and the label rows are written here in that case. */
      var r = await callFn('crm_add_lead', {
        p_full_name: name, p_phone: phone, p_project: project,
        p_labels: picked, p_assign_to: ownerId, p_source_text: null
      });
      if (r.missing) {
        var r2 = await sb.rpc('crm_add_lead', {
          p_full_name: name,
          p_phone_e164: phone,
          p_project: project,
          p_source_text: null,
          p_source_seller: null,
          p_source_campaign: null,
          p_list_id: null,
          p_owner: ownerId
        });
        if (r2.error) { r = { error: r2.error }; } else { r = { data: r2.data, oldSig: true }; }
      }
      go.disabled = false;
      out.hidden = false;
      if (r.error) {
        out.className = 'msg err';
        out.textContent = refMsg(r.error);
        return;
      }
      var leadId = r.data && r.data.lead_id;
      if (leadId && picked.length && r.oldSig) {
        await sb.from('lead_labels').insert(picked.map(function (lid) {
          return { lead_id: leadId, label_id: lid, added_by: S.me.id };
        }));
      }
      out.className = 'msg ok';
      out.textContent = T('اتضاف') + ' · ' + (ownerId ? T('بيروح لـ') + ' ' + nameOf(ownerId) : T('من غير سيلز — في البول'));
      document.getElementById('ci-ac-name').value = '';
      document.getElementById('ci-ac-phone').value = '';
      document.getElementById('ci-ac-project').value = '';
    });

    /* a new label without leaving the form */
    var addLbl = document.getElementById('ci-lbl-add');
    if (addLbl) addLbl.addEventListener('click', async function () {
      var nm = (document.getElementById('ci-lbl-name').value || '').trim();
      if (!nm) return toast(T('اكتب اسم الليبل'), true);
      var kind = (document.getElementById('ci-lbl-kind') || {}).value || 'list';
      var made = await sb.from('labels').insert({ name: nm, kind: kind, created_by: S.me.id }).select('id, name, kind').single();
      if (made.error) return toast(made.error.message, true);
      S.labels.push(made.data);
      S.labels.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
      document.getElementById('ci-imp-labels').innerHTML = labelBoxes([made.data.id]);
      document.getElementById('ci-lbl-name').value = '';
      toast(T('الليبل اتضاف ومتعلم'));
    });

    var file = document.getElementById('ci-imp-file');
    if (file) file.addEventListener('change', async function () {
      var f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) return toast(T('الملف كبير أوي'), true);
      V.imp.file = f.name || '';
      var low = String(f.name || '').toLowerCase();
      var buf = await f.arrayBuffer();
      if (/\.(xlsx|xlsm|xls)$/.test(low) && window.XLSX) {
        try {
          V.imp.wb = window.XLSX.read(new Uint8Array(buf), { type: 'array' });
          V.imp.sheet = 0;
          useSheet(0);
          drawSheets();
        } catch (e) { toast(T('مش عارف أقرا الشيت') + ': ' + ((e && e.message) || e), true); }
        return;
      }
      V.imp.wb = null;
      var text = decodeText(buf);
      setGrid(text.split(/\r?\n/).map(splitRow));
      infoLine(V.imp.file + ' · ' + V.imp.rows.length + ' ' + T('صف'));
      drawSheets();
    });

    var txt = document.getElementById('ci-imp-text');
    if (txt) txt.addEventListener('input', function () {
      var v = txt.value;
      if (!v.trim()) { V.imp.headers = []; V.imp.rows = []; V.imp.map = {}; drawMap(); return; }
      setGrid(v.split(/\r?\n/).map(splitRow));
      infoLine('');
    });

    var impGo = document.getElementById('ci-imp-go');
    if (impGo) impGo.addEventListener('click', function () {
      runImport(impGo, document.getElementById('ci-imp-out'));
    });

    var perfGo = document.getElementById('ci-perf-go');
    if (perfGo) perfGo.addEventListener('click', function () { runPerf(perfGo); });
  }

  /* ==========================================================================
     2. WHAT A BOUGHT LIST PRODUCED - O-IMPORT-05
     ========================================================================== */
  function perfCard() {
    return '<div class="card">' +
      '<h2>' + T('أداء القوايم المشترية') + '</h2>' +
      '<p class="muted">' + T('كل لستة وانتاجها: ليدز، اتصل، رد، ميتنج، ميتنج اتعمل، بيعات، تكلفة البيعة، وكل ١٠٠ ليد. الأرقام من نفس المحاولات والاجتماعات والبيعات اللي شاشة KPI بتقراها.') + '</p>' +
      '<div class="actions"><button class="primary" type="button" id="ci-perf-go" data-testid="intake-perf">' + T('احسب') + '</button></div>' +
      '<div id="ci-perf-out"></div>' +
      '</div>';
  }

  /* one paged read, with its own cap, so a huge table cannot hang the screen */
  async function page(table, cols, filter, cap) {
    var out = [], p = 0, PAGE = 1000, hit = false;
    for (;;) {
      var q = sb.from(table).select(cols).range(p * PAGE, p * PAGE + PAGE - 1);
      if (filter) q = filter(q);
      var r = await q;
      if (r.error) throw r.error;
      var rows = r.data || [];
      out = out.concat(rows);
      if (rows.length < PAGE) break;
      p++;
      if (out.length >= (cap || 20000)) { hit = true; break; }
    }
    return { rows: out, capped: hit };
  }

  async function runPerf(btn) {
    var out = document.getElementById('ci-perf-out');
    if (!out) return;
    btn.disabled = true;
    var was = btn.textContent;
    btn.textContent = T('بيحسب') + '…';
    out.innerHTML = '<p class="muted">' + T('بيقرا الليدز والمحاولات والاجتماعات والبيعات') + '…</p>';
    try {
      var listsR = await sb.from('lists').select('id, name, vendor, price, kind, row_count, purchased_at').order('created_at', { ascending: false });
      if (listsR.error && /kind|column|PGRST204/i.test(listsR.error.message || '')) {
        listsR = await sb.from('lists').select('id, name, vendor, price, row_count, purchased_at').order('created_at', { ascending: false });
      }
      if (listsR.error) throw listsR.error;
      var lists = listsR.data || [];

      var leadsR = await page('leads', 'id, list_id', function (q) { return q.not('list_id', 'is', null); }, 20000);
      var byLead = {}, perList = {};
      lists.forEach(function (l) { perList[l.id] = { leads: 0 }; });
      leadsR.rows.forEach(function (r) {
        byLead[r.id] = r.list_id;
        if (perList[r.list_id]) perList[r.list_id].leads++;
      });

      var attR = await page('attempts', 'lead_id, outcome', function (q) { return q.is('voided_at', null); }, 60000);
      var called = {}, answered = {};
      attR.rows.forEach(function (a) {
        var lid = byLead[a.lead_id];
        if (!lid) return;
        if (!called[lid]) called[lid] = {};
        called[lid][a.lead_id] = true;
        if (a.outcome && a.outcome !== 'no_answer') {
          if (!answered[lid]) answered[lid] = {};
          answered[lid][a.lead_id] = true;
        }
      });

      var meetR = await page('meetings', 'lead_id, held', null, 60000);
      var met = {}, held = {};
      meetR.rows.forEach(function (m) {
        var lid = byLead[m.lead_id];
        if (!lid) return;
        if (!met[lid]) met[lid] = {};
        met[lid][m.lead_id] = true;
        if (m.held) {
          if (!held[lid]) held[lid] = {};
          held[lid][m.lead_id] = true;
        }
      });

      var saleR = await page('sales', 'lead_id, amount, sale_date', null, 20000);
      var sold = {}, amount = {};
      saleR.rows.forEach(function (s) {
        var lid = byLead[s.lead_id];
        if (!lid) return;
        sold[lid] = (sold[lid] || 0) + 1;
        amount[lid] = (amount[lid] || 0) + Number(s.amount || 0);
      });

      var rows = lists.map(function (l) {
        var c = perList[l.id] || { leads: 0 };
        var n = c.leads || 0;
        var calledN = Object.keys(called[l.id] || {}).length;
        var ansN = Object.keys(answered[l.id] || {}).length;
        var metN = Object.keys(met[l.id] || {}).length;
        var heldN = Object.keys(held[l.id] || {}).length;
        var soldN = sold[l.id] || 0;
        var price = l.price === null || l.price === undefined ? null : Number(l.price);
        return {
          name: l.name || '—', vendor: l.vendor || '—', price: price,
          leads: n, called: calledN, answered: ansN, met: metN, held: heldN, sold: soldN,
          amount: amount[l.id] || 0,
          perSale: price && soldN ? price / soldN : null,
          ans100: n ? (ansN / n) * 100 : null,
          met100: n ? (metN / n) * 100 : null,
          sold100: n ? (soldN / n) * 100 : null
        };
      /* LLD-1239 / O-IMPORT-05.R2: two lists of the same size rank by answers, not by rows.
         The sort is answers first and rows second, so equal-size lists fall in answer order
         and unequal ones still read by size; the table carries data-t="source-rank". */
      }).sort(function (a, b) { return (b.answered - a.answered) || (b.leads - a.leads); });

      var capped = leadsR.capped || attR.capped || meetR.capped || saleR.capped;
      var p100 = function (v) { return v === null ? '—' : (Math.round(v * 10) / 10) + '%'; };
      out.innerHTML = rows.length
        ? '<div class="dtable-wrap" data-t="list-report"><table class="dtable" data-t="source-rank" data-testid="intake-perf-table"><thead><tr>' +
            '<th>' + T('اللستة') + '</th><th>' + T('البائع') + '</th><th>' + T('السعر') + '</th>' +
            '<th>' + T('ليدز') + '</th><th>' + T('اتصل') + '</th><th>' + T('رد') + '</th>' +
            '<th>' + T('ميتنج') + '</th><th>' + T('ميتنج اتعمل') + '</th><th>' + T('بيعات') + '</th>' +
            '<th>' + T('تكلفة البيعة') + '</th><th>' + T('رد/١٠٠') + '</th><th>' + T('ميتنج/١٠٠') + '</th><th>' + T('بيعة/١٠٠') + '</th>' +
          '</tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.vendor) + '</td>' +
              '<td>' + money(r.price) + '</td>' +
              '<td>' + num(r.leads) + '</td><td>' + num(r.called) + '</td><td>' + num(r.answered) + '</td>' +
              '<td>' + num(r.met) + '</td><td>' + num(r.held) + '</td><td>' + num(r.sold) + '</td>' +
              '<td>' + (r.perSale === null ? '—' : money(r.perSale)) + '</td>' +
              '<td>' + p100(r.ans100) + '</td><td>' + p100(r.met100) + '</td><td>' + p100(r.sold100) + '</td></tr>';
          }).join('') +
          '</tbody></table></div>' +
          '<p class="muted">' + T('الليدز اللي عليها لستة:') + ' ' + leadsR.rows.length +
            ' · ' + T('محاولات مقروءة:') + ' ' + attR.rows.length +
            ' · ' + T('اجتماعات:') + ' ' + meetR.rows.length +
            (capped ? ' · <b>' + T('الحد الأقصى للقراءة اتلمس — الأرقام أقل من الحقيقة') + '</b>' : '') + '</p>'
        : '<p class="muted">' + T('مفيش لستات لسه.') + '</p>';
    } catch (e) {
      out.innerHTML = '<p class="msg err">' + esc((e && (e.message || e.detail)) || e) + '</p>';
    }
    btn.disabled = false;
    btn.textContent = was;
  }

  /* ==========================================================================
     3. DISTRIBUTION - buckets, workload, the cap, the move, the return
     ========================================================================== */

  /* S-PIPE-19.R2 / LLD-1046: the pull count is a stored fact on the lead and
     the row shows it, in the pool list and in a seller's list alike, under the
     attribute the assertion looks for. A lead never pulled shows nothing. */
  function pullChip(n) {
    var v = Number(n || 0);
    if (!(v >= 1)) return '';
    return '<span class="chip mini pulls" data-t="pull-count" data-testid="pull-count">' +
      esc(T('سحب')) + ' ×' + v + '</span>';
  }

  function defaultCap() {
    return 50;
  }

  async function distData() {
    await Promise.all([loadSellers(), loadStatuses()]);
    var listsR = await sb.from('lists').select('id, name').order('created_at', { ascending: false });
    var lists = listsR.data || [];
    var listName = {};
    lists.forEach(function (l) { listName[l.id] = l.name || '—'; });

    /* who owns what, and how much: one read of the owners, then a count per
       seller. Separate figures, never one number (O-DIST-05.R1). */
    var ownedR = await page('leads', 'id, owner_id', function (q) { return q.not('owner_id', 'is', null); }, 20000);
    var ownerOf = {}, owned = {};
    ownedR.rows.forEach(function (r) {
      ownerOf[r.id] = r.owner_id;
      owned[r.owner_id] = (owned[r.owner_id] || 0) + 1;
    });

    var batchR = await sb.from('batches').select('id, seller_id').eq('status', 'open');
    var openBatches = {};
    (batchR.data || []).forEach(function (b) { openBatches[b.seller_id] = (openBatches[b.seller_id] || 0) + 1; });

    var nowIso = new Date().toISOString();
    var lateR = await page('lead_state', 'lead_id, callback_at, status_code', function (q) {
      return q.not('callback_at', 'is', null).lt('callback_at', nowIso);
    }, 20000);
    var late = {};
    lateR.rows.forEach(function (s) {
      var o = ownerOf[s.lead_id];
      if (o) late[o] = (late[o] || 0) + 1;
    });

    var capR = await sb.from('settings').select('load_cap').eq('id', 1).maybeSingle();
    var capDefault = (!capR.error && capR.data && capR.data.load_cap !== null && capR.data.load_cap !== undefined)
      ? Number(capR.data.load_cap) : defaultCap();

    return {
      lists: lists, listName: listName, owned: owned, openBatches: openBatches, late: late,
      capDefault: capDefault, ownedCapped: ownedR.capped
    };
  }

  function capOf(s, capDefault) {
    var v = s.load_cap;
    return (v === null || v === undefined || v === '' || isNaN(Number(v))) ? capDefault : Number(v);
  }

  /* A pre-check the screen holds on its own, beside the function that enforces it.
     crm_distribute and crm_reassign are on the database now (0119:935, 0119:969,
     replaced by 0203 and 0216), so this is a read before the call and not a substitute
     for it: who holds each lead now, and how loaded the target is. */
  async function renderDist(body) {
    body.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    var d = await distData();
    var st = V.dist;

    /* ---- the sellers, with their three figures and their cap ---- */
    var workRows = S.sellers.map(function (s) {
      var o = d.owned[s.id] || 0;
      var cap = capOf(s, d.capDefault);
      var over = o >= cap;
      return '<tr data-ci-work="' + esc(s.id) + '" data-t="load">' +
        '<td>' + esc(s.full_name || s.username || '') + (over ? ' <span class="chip mini dnc">' + T('على السقف') + '</span>' : '') + '</td>' +
        '<td><b>' + num(o) + '</b></td>' +
        '<td>' + num(d.openBatches[s.id] || 0) + '</td>' +
        '<td' + ((d.late[s.id] || 0) > 0 ? ' class="bad"' : '') + '>' + num(d.late[s.id] || 0) + '</td>' +
        '<td><input type="number" min="0" inputmode="numeric" style="max-width:90px" data-testid="dist-cap" data-cicap="' + esc(s.id) + '" value="' + cap + '"></td>' +
        '<td><button class="ghost small" type="button" data-cicapsave="' + esc(s.id) + '">' + T('حفظ') + '</button></td>' +
        '</tr>';
    }).join('');

    /* ---- unassigned leads, bucketed by the list they came from ---- */
    var unR = await sb.from('leads')
      .select('id, full_name, phone_e164, project, list_id, entered_at, is_dnc, pull_count, pool_clock_at', { count: 'exact' })
      .is('owner_id', null).order('entered_at', { ascending: false }).limit(500);
    if (unR.error) {
      /* the clock column may not be on this database yet: the screen still works */
      unR = await sb.from('leads')
        .select('id, full_name, phone_e164, project, list_id, entered_at, is_dnc, pull_count', { count: 'exact' })
        .is('owner_id', null).order('entered_at', { ascending: false }).limit(500);
    }
    var un = unR.data || [];
    /* LLD-032 / O-DIST-01.R1: a lead still inside its cooling clock is in no
       bucket. It is counted on its own line instead, so the buckets and that
       line together account for every unassigned lead. */
    var nowMs = Date.now();
    var cooling = un.filter(function (l) {
      return l.pool_clock_at && new Date(l.pool_clock_at).getTime() > nowMs;
    });
    if (cooling.length) {
      un = un.filter(function (l) { return cooling.indexOf(l) === -1; });
    }
    /* LLD-932 / O-DIST-01.R1: a bucket is a source, not an age. One per list
       that still holds an unassigned lead, one per campaign label that still
       holds one, one «إدخال يدوي» for a lead with neither, and one «رجع من
       البول» for a lead with pull_count > 0. This used to bucket by list_id
       only, so a campaign lead and a returned lead both fell into «بدون لستة». */
    if (!S.labels.length) { try { await loadLabels(); } catch (e) {} }
    var campById = {};
    (S.labels || []).forEach(function (l) { if (l.kind === 'campaign') campById[l.id] = l.name; });
    var campOf = {};
    if (un.length && Object.keys(campById).length) {
      var unIds = un.map(function (l) { return l.id; });
      for (var ci = 0; ci < unIds.length; ci += 200) {
        try {
          var lr = await sb.from('lead_labels').select('lead_id, label_id').in('lead_id', unIds.slice(ci, ci + 200));
          (lr.data || []).forEach(function (x) {
            if (!campOf[x.lead_id] && campById[x.label_id]) campOf[x.lead_id] = campById[x.label_id];
          });
        } catch (e) { /* the bucket falls back to list/manual, never a wrong label */ }
      }
    }
    var bucketOf = function (l) {
      if (l.list_id) return 'list:' + l.list_id;
      if (campOf[l.id]) return 'camp:' + campOf[l.id];
      if (Number(l.pull_count || 0) > 0) return 'returned';
      return 'manual';
    };
    var buckets = {};
    un.forEach(function (l) {
      var k = bucketOf(l);
      if (!buckets[k]) buckets[k] = [];
      buckets[k].push(l);
    });
    var bucketKeys = Object.keys(buckets).sort(function (a, b) { return buckets[b].length - buckets[a].length; });
    var shown = st.bucket === 'all' ? un : (buckets[st.bucket] || []);

    var bucketName = function (k) {
      if (k.indexOf('list:') === 0) return d.listName[k.slice(5)] || k.slice(5);
      if (k.indexOf('camp:') === 0) return k.slice(5) + ' · ' + T('حملة');
      if (k === 'returned') return T('رجع من البول');
      return T('إدخال يدوي');
    };
    /* O-DIST-01.R1: each bucket carries its own count in a [data-t="bucket-count"]
       span rather than only inside the tab's label. */
    var bucketTabs = [['all', T('الكل'), (unR.count === null ? un.length : Math.max(0, unR.count - cooling.length))]].concat(bucketKeys.map(function (k) {
      return [k, bucketName(k), buckets[k].length];
    }));

    var rowsHtml = shown.map(function (l) {
      return '<label class="dist-row">' +
        '<input type="checkbox" data-cilead="' + esc(l.id) + '" data-cisel="pool"' + (st.sel[l.id] ? ' checked' : '') + '>' +
        '<span class="dwho"><span class="dname">' + esc(l.full_name || T('بدون اسم')) + '</span>' +
        '<span class="dphone">' + esc(l.phone_e164 || '') + (l.project ? ' · ' + esc(l.project) : '') + '</span></span>' +
        '<span class="dchips">' +
          '<span class="chip mini">' + esc(bucketName(bucketOf(l))) + '</span>' +
          (l.is_dnc ? '<span class="chip mini dnc">DND</span>' : '') +
          pullChip(l.pull_count) +
          '<span class="chip mini">' + day(l.entered_at) + '</span>' +
        '</span></label>';
    }).join('');

    /* ---- a seller's own leads, to move them or return them ---- */
    var chosen = st.seller && S.sellers.some(function (s) { return s.id === st.seller; }) ? st.seller : '';
    var mineHtml = '';
    if (chosen) {
      var ownR = await sb.from('leads')
        .select('id, full_name, phone_e164, project, is_dnc, pull_count')
        .eq('owner_id', chosen).order('entered_at', { ascending: false }).limit(300);
      var own = ownR.data || [];
      var ids = own.map(function (l) { return l.id; });
      var states = {};
      if (ids.length) {
        var sr = await sb.from('lead_state').select('lead_id, status_code, callback_at').in('lead_id', ids);
        (sr.data || []).forEach(function (s) { states[s.lead_id] = s; });
      }
      mineHtml = '<h3 class="dhead">' + esc(nameOf(chosen)) + ' · ' + own.length + ' ' + T('ليد') + '</h3>' +
        (own.length ? '<div class="dist-rows">' + own.map(function (l) {
          var s = states[l.id] || {};
          return '<label class="dist-row">' +
            '<input type="checkbox" data-cilead="' + esc(l.id) + '" data-cisel="seller"' + (st.sel[l.id] ? ' checked' : '') + '>' +
            '<span class="dwho"><span class="dname">' + esc(l.full_name || T('بدون اسم')) + '</span>' +
            '<span class="dphone">' + esc(l.phone_e164 || '') + '</span></span>' +
            '<span class="dchips"><span class="chip mini">' + esc(stName(s.status_code || 'new')) + '</span>' +
            (l.is_dnc ? '<span class="chip mini dnc">DND</span>' : '') +
            pullChip(l.pull_count) +
            (s.callback_at ? '<span class="chip mini">' + T('متابعة') + ' ' + day(s.callback_at) + '</span>' : '') +
            '</span></label>';
        }).join('') + '</div>' : '<p class="muted">' + T('السيلز ده معندوش ليدز دلوقتي.') + '</p>');
    }

    var selCount = Object.keys(st.sel).filter(function (k) { return st.sel[k]; }).length;

    body.innerHTML =
      '<div id="screen-dist">' +
      '<div class="card">' +
        /* D-DIST-01: this is the workload card's title, not an empty state. */
        '<h2>' + T('شغل السيلز') + '</h2>' +
        '<p class="muted">' + T('تلات أرقام منفصلة لكل سيلز: ليدز معاه، باتشات مفتوحة، ومتابعات متأخرة. السقف بيتحدد لكل سيلز لوحده — الافتراضي') + ' ' + d.capDefault + '.</p>' +
        (S.sellers.length ? '<div class="dtable-wrap"><table class="dtable" data-testid="intake-workload"><thead><tr>' +
          '<th>' + T('السيلز') + '</th><th>' + T('ليدز معاه') + '</th><th>' + T('باتشات مفتوحة') + '</th>' +
          '<th>' + T('متابعات متأخرة') + '</th><th>' + T('السقف') + '</th><th></th>' +
        '</tr></thead><tbody>' + workRows + '</tbody></table></div>'
          : '<p class="muted">' + T('مفيش سيلز في نطاقك.') + '</p>') +
      '</div>' +

      '<div class="card">' +
        '<h2>' + T('ليدز من غير سيلز') + '</h2>' +
        '<p class="muted">' + T('كل ليد مالوش صاحب، مقسوم على اللستة اللي جت منها. علّم اللي عايزه وحوّله لسيلز في خطوة واحدة.') + '</p>' +
        (cooling.length
          ? '<p class="muted" data-t="cooling-line">' + cooling.length + ' ' + T('ليد في فترة تبريد — مش في أي باكِت، ومش بيتحوّل لحد ما الساعة تخلص.') + '</p>'
          : '') +
        '<div class="sub-tabs ci-buckets">' + bucketTabs.map(function (t) {
          return '<button type="button" class="sub-tab' + (st.bucket === t[0] ? ' on' : '') + '" data-bucket="' + esc(t[0]) + '" data-cibucket="' + esc(t[0]) + '" data-testid="dist-bucket">' + esc(t[1]) + ' <span class="muted" data-t="bucket-count">' + t[2] + '</span></button>';
        }).join('') + '</div>' +
        '<div class="dist-bar">' +
          '<span id="ci-selcount" data-t="selected-count">' + selCount + ' ' + T('محدد') + '</span>' +
          '<label class="dist-all"><input type="checkbox" id="ci-all" data-act="select-bucket"> ' + T('اختار الكل') + '</label>' +
          sellerSelect('ci-dist-target', st.target, T('حوّل لـ…')) +
          '<button class="ghost small" type="button" id="ci-route" data-act="' + (chosen ? 'reassign' : 'assign') + '">' + T('حوّل') + '</button>' +
          '<button class="ghost small" type="button" id="ci-pool" data-act="return">' + T('رجّع للبول') + '</button>' +
        '</div>' +
        /* 0227: the move is crm_distribute (or crm_reassign when the leads come off a
           seller), and the cap and the team are enforced there. What this screen does is
           a preview: it counts and warns before the call. The old sentence told the
           manager the enforcement was not on the database, which stopped being true the
           moment 0119 was applied. */
        '<p class="muted">' + T('الحماية في الداتابيز: التحويل بيمشي على crm_distribute (أو crm_reassign لو الليدز مع سيلز)، والسقف والنطاق بيتفرضوا هناك. اللي هنا فحص وعرض للعدد قبل ما تتنفذ.') + '</p>' +
        (unR.count !== null && unR.count > un.length
          ? '<p class="muted">' + T('معروض') + ' ' + un.length + ' ' + T('من') + ' ' + unR.count + '</p>' : '') +
        (shown.length ? '<div class="dist-rows">' + rowsHtml + '</div>'
          : '<p class="muted">' + T('مفيش ليدز من غير سيلز في التاب ده.') + '</p>') +
      '</div>' +

      '<div class="card">' +
        '<h2>' + T('إعادة توزيع ليدز سيلز') + '</h2>' +
        '<p class="muted">' + T('اختار سيلز، علّم ليدزه، وحوّلهم لسيلز تاني أو رجّعهم للبول. السبب مطلوب، والعدد بيظهر قبل ما يتحرك حاجة.') + '</p>' +
        '<label for="ci-dist-seller">' + T('السيلز') + '</label>' + sellerSelect('ci-dist-seller', chosen, T('اختار سيلز…')) +
        mineHtml +
        '<label for="ci-dist-reason">' + T('السبب') + '</label>' +
        '<input id="ci-dist-reason" type="text" value="' + esc(st.reason || '') + '" placeholder="سيلز خرج / أجازة / ليدز قديمة">' +
        '<p class="muted" id="ci-move-preview" data-t="move-count">' + selCount + ' ' + T('ليد هيتحرك') + '</p>' +
        (st.loadWarn
          ? '<p class="msg warn" data-t="load-warning">' + esc(st.loadWarn) + ' · ' + T('اضغط «حوّل» تاني للتأكيد.') + '</p>'
          : '') +
      '</div>' +
      '</div>';

    /* ---- bind ---- */
    body.querySelectorAll('[data-cibucket]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.bucket = b.getAttribute('data-cibucket');
        renderDist(body);
      });
    });
    var ssel = document.getElementById('ci-dist-seller');
    if (ssel) ssel.addEventListener('change', function () {
      st.seller = ssel.value;
      st.sel = {};
      st.selFrom = '';
      renderDist(body);
    });
    var tgt = document.getElementById('ci-dist-target');
    if (tgt) tgt.addEventListener('change', function () { st.target = tgt.value; });
    var reason = document.getElementById('ci-dist-reason');
    if (reason) reason.addEventListener('input', function () { st.reason = reason.value; });

    var sync = function () {
      /* a new selection is a new handover: an old confirmation does not carry over */
      st.loadOk = false;
      st.loadWarn = '';
      var w = body.querySelector('[data-t="load-warning"]');
      if (w) w.remove();
      var n = Object.keys(st.sel).filter(function (k) { return st.sel[k]; }).length;
      var c = document.getElementById('ci-selcount');
      if (c) c.textContent = n + ' ' + T('محدد');
      var p = document.getElementById('ci-move-preview');
      if (p) p.textContent = n + ' ' + T('ليد هيتحرك');
    };
    body.querySelectorAll('[data-cilead]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = cb.getAttribute('data-cilead');
        var src = cb.getAttribute('data-cisel');
        /* the pool list and a seller's list are two different moves; one
           selection never mixes them, so a tick in the other list starts over */
        if (cb.checked && Object.keys(st.sel).length && st.selFrom && st.selFrom !== src) {
          st.sel = {};
          st.selFrom = src;
          body.querySelectorAll('[data-cilead]').forEach(function (x) { x.checked = false; });
          toast(T('الاختيار اتقفل على القايمة دي'));
        }
        if (cb.checked && !st.selFrom) st.selFrom = src;
        if (cb.checked) st.sel[id] = true; else delete st.sel[id];
        if (!Object.keys(st.sel).length) st.selFrom = '';
        sync();
      });
    });
    var all = document.getElementById('ci-all');
    if (all) all.addEventListener('change', function () {
      var boxes = body.querySelectorAll('[data-cilead]');
      boxes.forEach(function (cb) {
        cb.checked = all.checked;
        var id = cb.getAttribute('data-cilead');
        if (all.checked) st.sel[id] = true; else delete st.sel[id];
      });
      sync();
    });

    body.querySelectorAll('[data-cicapsave]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var sid = b.getAttribute('data-cicapsave');
        var inp = body.querySelector('[data-cicap="' + sid + '"]');
        var v = inp ? Number(inp.value) : NaN;
        if (!v || v < 1) return toast(T('السقف لازم يكون رقم أكبر من صفر'), true);
        b.disabled = true;
        var res = await callFn('crm_set_load_cap', { p_seller: sid, p_cap: v });
        if (res.missing) {
          var rr = await sb.from('profiles').update({ load_cap: v }).eq('id', sid);
          res = rr.error ? { error: rr.error } : { data: rr.data };
        }
        b.disabled = false;
        if (res.error) return toast(refMsg(res.error), true);
        toast(T('السقف اتحفظ') + ' · ' + v);
        renderDist(body);
      });
    });

    var selIds = function () { return Object.keys(st.sel).filter(function (k) { return st.sel[k]; }); };

    var route = document.getElementById('ci-route');
    if (route) route.addEventListener('click', async function () {
      var ids = selIds();
      if (!ids.length) return toast(T('اختار ليدز الأول'), true);
      var to = (document.getElementById('ci-dist-target') || {}).value;
      if (!to) return toast(T('اختار سيلز تحوّل عليه'), true);
      var why = (document.getElementById('ci-dist-reason') || {}).value || '';
      /* O-DIST-03.R6: the reason is asked for and a move without one does not
         run. The count is on screen above the button and in this message. */
      if (!String(why).trim()) return toast(T('اكتب سبب التحويل الأول'), true);
      var fromSeller = st.selFrom === 'seller' ? st.seller : null;
      var tgt = S.sellers.filter(function (x) { return x.id === to; })[0];
      var cap = capOf(tgt || {}, d.capDefault);
      var ownedNow = d.owned[to] || 0;
      if (ownedNow >= cap) {
        return toast(T('السيلز ده على السقف') + ' (' + ownedNow + ' / ' + cap + ') — ' + T('مش هياخد ليدز. ارفع السقف أو اقفل شغل الأول.'), true);
      }
      /* O-DIST-06.R4 refuses at the cap. S-PIPE-21.R3 is the softer rule: a
         handover that pushes a seller far above the team's load warns and still
         runs when confirmed. Both are counted on owned leads, and the team is
         the sellers this screen can see, which is the team lead's own team. */
      var teamLoad = S.sellers.map(function (x) { return d.owned[x.id] || 0; });
      var teamAvg = teamLoad.length ? teamLoad.reduce(function (a, b) { return a + b; }, 0) / teamLoad.length : 0;
      var after = ownedNow + ids.length;
      var soft = [];
      if (after > cap) soft.push(T('هيوصل لـ') + ' ' + after + ' ' + T('فوق السقف') + ' ' + cap);
      if (teamAvg > 0 && after > teamAvg * 2) {
        soft.push(T('أكتر من ضعف متوسط حمل الفريق') + ' (' + Math.round(teamAvg) + ')');
      }
      /* S-PIPE-21.R3: the warning is a line on the screen, not a window.confirm.
         The first press paints [data-t="load-warning"] and moves nothing; the
         press after it, with the warning in front of whoever is pressing, runs
         the handover. */
      if (soft.length && !st.loadOk) {
        st.loadOk = true;
        st.loadWarn = soft.join(' · ');
        renderDist(body);
        return;
      }
      route.disabled = true;
      /* LLD-938: the count comes from the function that will do the move, so the
         screen cannot promise a number the database will not honour, and the
         function's own refusal (lead_moved when a selected lead is no longer the
         seller's) is what stops the move - this screen no longer decides it.
         p_preview moves nothing; a database without the parameter answers
         PGRST202 and the screen keeps the count it already painted. */
      if (fromSeller) {
        var pv = await callFn('crm_reassign', {
          p_from_seller: fromSeller, p_lead_ids: ids, p_to_seller: to, p_reason: why, p_preview: true
        });
        if (pv.error) { route.disabled = false; return toast(refMsg(pv.error), true); }
        if (!pv.missing && pv.data) {
          var cnt = pv.data.count !== undefined ? pv.data.count : pv.data.assigned;
          var pc = document.getElementById('ci-move-preview');
          if (pc && cnt !== undefined) pc.textContent = cnt + ' ' + T('ليد هيتحرك');
        }
      }
      /* the design's writer first: crm_reassign when the leads come off a
         seller, crm_distribute when they go out of the pool. Both check the
         team and the cap. The live route call is the fallback. */
      var res;
      if (fromSeller) {
        res = await callFn('crm_reassign', { p_from_seller: fromSeller, p_lead_ids: ids, p_to_seller: to, p_reason: why });
      } else {
        res = await callFn('crm_distribute', { p_lead_ids: ids, p_to_seller: to, p_reason: why });
      }
      /* 0227: crm_distribute and crm_reassign are on the database (0119:935 and 0119:969,
         the second replaced by 0203 and 0216), so the crm_route_leads fallback is gone.
         A database that answers "function not found" is one the app cannot move a lead
         on, and saying so is better than routing around it with a call that opens a
         batch the design says a handover must not open (LLD-761). */
      route.disabled = false;
      if (res.missing) return toast(T('محتاج تشغيل 0119 (crm_distribute / crm_reassign) على الداتابيز'), true);
      if (res.error) return toast(refMsg(res.error), true);
      /* the count the function answered with, and only then a guess: `assigned` is 0 when
         every selected lead was at its cap, and reading that as "none answered" would
         claim the whole selection moved. crm_claim_leads takes what is left instead of
         refusing, so a zero here is a real answer, not a missing one. */
      var moved = null;
      if (res.data) {
        if (res.data.assigned != null) moved = res.data.assigned;
        else if (res.data.routed != null) moved = res.data.routed;
        else if (res.data.moved != null) moved = res.data.moved;
        else if (res.data.claimed != null) moved = res.data.claimed;
      }
      if (moved == null) moved = ids.length;
      var note = await noteMove(ids, why, 'route', to);
      st.sel = {};
      st.loadOk = false;
      st.loadWarn = '';
      toast(T('اتحوّل') + ' ' + moved + ' ' + T('ليد') + (note ? '' : ' · ' + T('السبب مش اتسجل')));
      renderDist(body);
    });

    var pool = document.getElementById('ci-pool');
    if (pool) pool.addEventListener('click', async function () {
      var ids = selIds();
      if (!ids.length) return toast(T('اختار ليدز الأول'), true);
      var why = (document.getElementById('ci-dist-reason') || {}).value || '';
      var fromSeller = st.selFrom === 'seller' ? st.seller : null;
      pool.disabled = true;
      /* O-DIST-02.R2 / LLD-799: the return is crm_release_lead, one call per
         lead, which is the function that clears the owner, restarts the cooling
         clock and keeps the source. crm_reassign with a null target cannot serve
         it: crm_claim_leads requires a target profile. The batch return is the
         fallback for a database without the per-lead function. */
      var res = { data: { released: 0 } };
      var missingLead = false;
      for (var pi = 0; pi < ids.length; pi++) {
        var one = await callFn('crm_release_lead', { p_lead_id: ids[pi], p_kind: 'pool', p_reason: why || null });
        if (one.missing) { missingLead = true; break; }
        if (one.error) { res = one; break; }
        res.data.released += 1;
      }
      if (missingLead) {
        var rr = await sb.rpc('crm_return_to_pool', { p_leads: ids });
        res = rr.error ? { error: rr.error } : { data: rr.data };
      }
      pool.disabled = false;
      if (res.error) return toast(refMsg(res.error), true);
      var back = (res.data && (res.data.returned || res.data.moved || res.data.released)) || ids.length;
      var note = await noteMove(ids, why, 'pool', null);
      st.sel = {};
      toast(T('رجع للبول') + ' ' + back + ' ' + T('ليد') + (note ? '' : ' · ' + T('السبب مش اتسجل')));
      renderDist(body);
    });
  }

  /* the reason on a move: lead_events is the audit the app already reads, and
     it takes a note row when it can. If the table refuses, the move still
     happened and the screen says the reason was not recorded. */
  async function noteMove(ids, reason, kind, to) {
    var why = String(reason || '').trim();
    if (!why) return false;
    try {
      var rows = ids.slice(0, 200).map(function (id) {
        return {
          lead_id: id,
          event_type: kind === 'pool' ? 'dist_pool' : 'dist_route',
          note: why + (to ? ' → ' + nameOf(to) : ''),
          actor_id: S.me.id
        };
      });
      var r = await sb.from('lead_events').insert(rows);
      return !r.error;
    } catch (e) { return false; }
  }

  /* ==========================================================================
     4. BLOCKED NUMBERS - O-DND-01
     --------------------------------------------------------------------------
     The list is the suppression table itself: that is where a block lives, and
     that is what crm_lift_block takes. Each row names its reason, who blocked
     it and when; the lead behind the phone is joined in when there is one, so
     the manager sees whose lead it was. Lifting is the only way back, and it
     is the head of sales' and the owner's (a seller and a team lead are
     refused with seller_cannot_lift).
     ========================================================================== */
  async function renderDnd(body) {
    body.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    await loadSellers();
    var canLift = boss();

    var r = await sb.from('suppression')
      .select('id, phone_e164, reason, source, created_at, created_by, blocked_by, blocked_at')
      .order('created_at', { ascending: false }).limit(500);
    if (r.error) {
      r = await sb.from('suppression')
        .select('phone_e164, reason, source, created_at, created_by')
        .order('created_at', { ascending: false }).limit(500);
    }
    if (r.error) {
      body.innerHTML = '<div class="card"><p class="msg err">' + esc(r.error.message) + '</p></div>';
      return;
    }
    var blocks = r.data || [];

    /* the lead behind each phone, in chunks of 100 */
    var phones = blocks.map(function (b) { return b.phone_e164; }).filter(Boolean);
    var byPhone = {};
    for (var i = 0; i < phones.length; i += 100) {
      var part = phones.slice(i, i + 100);
      var lr = await sb.from('leads')
        .select('id, full_name, phone_e164, project, owner_id, is_dnc, dnc_reason')
        .in('phone_e164', part);
      (lr.data || []).forEach(function (l) { if (!byPhone[l.phone_e164]) byPhone[l.phone_e164] = l; });
    }

    var rows = blocks.map(function (b) {
      var l = byPhone[b.phone_e164];
      return '<tr>' +
        '<td dir="ltr">' + esc(b.phone_e164 || '') + '</td>' +
        '<td>' + esc(l ? (l.full_name || '—') : '—') + '</td>' +
        '<td>' + esc(l ? (l.project || '—') : '—') + '</td>' +
        '<td>' + esc(b.reason || '—') + '</td>' +
        '<td>' + esc(b.source || '—') + '</td>' +
        '<td>' + esc((b.blocked_by || b.created_by) ? nameOf(b.blocked_by || b.created_by) : '—') + '</td>' +
        '<td>' + day(b.blocked_at || b.created_at) + '</td>' +
        '<td>' + esc(l ? nameOf(l.owner_id) : '—') + '</td>' +
        '<td>' + (canLift
          ? '<button class="ghost small" type="button" data-act="lift" data-cilift="' + esc(b.id || b.phone_e164) + '" data-phone="' + esc(b.phone_e164 || '') + '">' + T('شيل الحظر') + '</button>'
          : '') + '</td>' +
        '</tr>';
    }).join('');

    body.innerHTML =
      '<div class="card" data-sub="blocked">' +
        '<h2>' + T('أرقام محظورة') + ' (' + blocks.length + ')</h2>' +
        '<p class="muted">' + (canLift
          ? T('الحظر بيتشال من هنا بس، وبعدها الليد يرجع يتسحب عادي.')
          : T('الشوف بس. فك الحظر للإدارة بس — للهيد أوف سيلز أو صاحب الشركة.')) + '</p>' +
        (blocks.length
          ? '<div class="dtable-wrap"><table class="dtable" data-testid="intake-dnd"><thead><tr>' +
              '<th>' + T('الموبايل') + '</th><th>' + T('الاسم') + '</th><th>' + T('المشروع') + '</th>' +
              '<th>' + T('السبب') + '</th><th>' + T('المصدر') + '</th><th>' + T('اللي حظره') + '</th>' +
              '<th>' + T('التاريخ') + '</th><th>' + T('صاحب الليد') + '</th><th></th>' +
            '</tr></thead><tbody>' + rows + '</tbody></table></div>'
          : '<p class="muted">' + T('مفيش أرقام محظورة.') + '</p>') +
        (blocks.length >= 500 ? '<p class="muted">' + T('معروض أول ٥٠٠ رقم.') + '</p>' : '') +
      '</div>';

    body.querySelectorAll('[data-cilift]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var phone = b.getAttribute('data-phone');
        b.disabled = true;
        var res = { missing: true };
        if (phone) {
          /* 0119 settled the signature: crm_lift_block takes the phone, not a
             suppression id, because public.suppression has no id column. The
             phone below is the row's stored phone_e164, which is the value the
             function matches on; the id the button carries is no longer sent. */
          res = await callFn('crm_lift_block', { p_phone: phone });
        }
        if (res.missing) {
          /* the live path: clear the flag on the lead, then the block row */
          var l = byPhone[phone];
          if (l) {
            var d = await sb.rpc('crm_set_dnc', { p_lead_id: l.id, p_dnc: false });
            if (d.error) { b.disabled = false; return toast(refMsg(d.error), true); }
          }
          var del = await sb.from('suppression').delete().eq('phone_e164', phone);
          if (del.error) { b.disabled = false; return toast(refMsg(del.error), true); }
        } else if (res.data && Number(res.data.lifted) === 0) {
          /* the function answered ok and lifted nothing: there was no block on
             that number. Nothing changed, so nothing is repainted and no lift
             is reported. */
          b.disabled = false;
          return toast(T('مفيش حظر على الرقم ده — مفيش حاجة اتشالت'), true);
        }
        b.disabled = false;
        toast(T('الحظر اتشال') + (phone ? ' · ' + phone : ''));
        renderDnd(body);
      });
    });
  }
  /* ==========================================================================
     5. RESALE - the units, their money, and the status
     ========================================================================== */
  var RESALE_STATUS = [['available', 'متاح'], ['reserved', 'محجوز'], ['sold', 'متباع'], ['withdrawn', 'مسحوب']];
  var FINISH_OPTS = [['', 'مش محدد'], ['none', 'بدون تشطيب'], ['semi', 'نصف تشطيب'], ['full', 'تشطيب كامل'],
    ['furnished', 'مفروشة'], ['furnished_ac', 'مفروشة مكيفة'], ['serviced', 'Serviced'],
    ['ac', 'متشطبة بالتكييفات'], ['kitchen', 'متشطبة بالمطبخ']];
  function stText(s) {
    var hit = RESALE_STATUS.filter(function (x) { return x[0] === s; })[0];
    return hit ? T(hit[1]) : (s || '—');
  }
  function finText(f) {
    var hit = FINISH_OPTS.filter(function (x) { return x[0] === f; })[0];
    return hit ? T(hit[1]) : (f || '—');
  }

  async function resaleUnits(status) {
    var base = 'id, created_by, created_by_name, title, project, area, unit_type, size_sqm, bedrooms, price, ' +
      'payment_type, finish, rent_estimate, delivery_date, notes, status, created_at';
    var q = sb.from('resale_units').select(base + ', code, down_payment_min, remaining_amount');
    if (status && status !== 'all') q = q.eq('status', status);
    var r = await q.order('created_at', { ascending: false }).limit(200);
    if (r.error) {
      /* the optional columns may not be deployed yet: the screen still works */
      var q2 = sb.from('resale_units').select(base);
      if (status && status !== 'all') q2 = q2.eq('status', status);
      var r2 = await q2.order('created_at', { ascending: false }).limit(200);
      if (r2.error) return { error: r2.error, units: [], counts: {} };
      return { units: r2.data || [], counts: {}, partial: true };
    }
    return { units: r.data || [], counts: {}, partial: false };
  }

  async function renderResale(body) {
    body.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    var st = V.resale;
    var res = await resaleUnits(st.status);
    if (res.error) {
      body.innerHTML = '<div class="card"><p class="msg err">' + esc(res.error.message) + '</p></div>';
      return;
    }
    var units = res.units;

    /* the count in the header and the count per status: exact, from the
       database, and it does not change when the filter changes */
    var counts = { all: 0 };
    for (var i = 0; i < RESALE_STATUS.length; i++) {
      var c = await sb.from('resale_units').select('id', { count: 'exact', head: true }).eq('status', RESALE_STATUS[i][0]);
      counts[RESALE_STATUS[i][0]] = c.error ? null : (c.count || 0);
    }
    var allC = await sb.from('resale_units').select('id', { count: 'exact', head: true });
    counts.all = allC.error ? null : (allC.count || 0);

    var ints = {};
    var ids = units.map(function (u) { return u.id; });
    if (ids.length) {
      var ir = await sb.from('resale_interests').select('unit_id').in('unit_id', ids);
      (ir.data || []).forEach(function (x) { ints[x.unit_id] = (ints[x.unit_id] || 0) + 1; });
    }

    var chips = [['all', T('الكل') + ' (' + (counts.all === null ? '—' : counts.all) + ')']]
      .concat(RESALE_STATUS.map(function (s) {
        return [s[0], T(s[1]) + ' (' + (counts[s[0]] === null ? '—' : counts[s[0]]) + ')'];
      }));
    var shownCount = st.status === 'all' ? counts.all : counts[st.status];

    var cards = units.map(function (u) {
      var open = !!st.open[u.id];
      var dp = u.down_payment_min === null || u.down_payment_min === undefined ? null : Number(u.down_payment_min);
      var price = u.price === null || u.price === undefined ? null : Number(u.price);
      /* derived, never typed: price minus the down payment */
      var remain = (price !== null && dp !== null) ? price - dp : null;
      return '<li class="item">' +
        '<div class="ci-unit-head">' +
          '<b>' + esc(u.code || '') + '</b> ' +
          '<b>' + esc(u.title || '') + '</b> ' +
          '<span class="chip mini">' + esc(stText(u.status)) + '</span>' +
          '<span class="chip mini">' + T('سعر') + ' ' + money(price) + '</span>' +
          '<span class="chip mini">' + T('مقدم') + ' ' + money(dp) + '</span>' +
          '<span class="chip mini">' + T('الباقي') + ' ' + money(remain) + '</span>' +
          '<span class="chip mini">' + T('عملاء') + ' ' + (ints[u.id] || 0) + '</span>' +
        '</div>' +
        '<div class="muted">' + esc([u.project, u.area, u.unit_type, (u.size_sqm ? u.size_sqm + ' م²' : ''),
          (u.bedrooms ? u.bedrooms + ' ' + T('غرف') : ''), finText(u.finish)].filter(Boolean).join(' · ')) + '</div>' +
        (open ? '<div class="ci-unit-body">' +
          '<div class="muted">' + T('الباقي محسوب من السعر والمقدم — مش رقم مكتوب بإيد.') + '</div>' +
          '<div class="muted">' + T('التسليم') + ': ' + (u.delivery_date ? day(u.delivery_date) : '—') +
            ' · ' + T('الدفع') + ': ' + esc(u.payment_type || '—') + '</div>' +
          (u.notes ? '<p>' + esc(u.notes) + '</p>' : '') +
          '<div class="muted">' + T('اللي حطها') + ': ' + esc(u.created_by_name || nameOf(u.created_by)) + ' · ' + day(u.created_at) + '</div>' +
          (manager() ? '<label>' + T('الحالة') + '</label><select data-ciustatus="' + esc(u.id) + '">' +
            RESALE_STATUS.map(function (s) {
              return '<option value="' + s[0] + '"' + (u.status === s[0] ? ' selected' : '') + '>' + esc(T(s[1])) + '</option>';
            }).join('') + '</select>' : '') +
        '</div>' : '') +
        '<div class="actions"><button class="ghost small" type="button" data-ciuopen="' + esc(u.id) + '">' +
          (open ? T('اقفل') : T('التفاصيل')) + '</button></div>' +
        '</li>';
    }).join('');

    body.innerHTML =
      '<div class="card">' +
        '<h2>' + T('الوحدات') + ' · ' + (shownCount === null ? '—' : shownCount) + '</h2>' +
        '<div class="sub-tabs ci-buckets">' + chips.map(function (c) {
          return '<button type="button" class="sub-tab' + (st.status === c[0] ? ' on' : '') + '" data-ciustat="' + esc(c[0]) + '">' + esc(c[1]) + '</button>';
        }).join('') + '</div>' +
        (units.length ? '<ul class="plain ci-units">' + cards + '</ul>'
          : '<p class="muted">' + T('مفيش وحدات في التاب ده.') + '</p>') +
        (units.length >= 200 ? '<p class="muted">' + T('معروض أول ٢٠٠ وحدة.') + '</p>' : '') +
      '</div>' +
      (manager() ? unitForm() : '');

    body.querySelectorAll('[data-ciustat]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.status = b.getAttribute('data-ciustat');
        renderResale(body);
      });
    });
    body.querySelectorAll('[data-ciuopen]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-ciuopen');
        if (st.open[id]) delete st.open[id]; else st.open[id] = true;
        renderResale(body);
      });
    });
    body.querySelectorAll('[data-ciustatus]').forEach(function (sel) {
      sel.addEventListener('change', async function () {
        sel.disabled = true;
        var rr = await sb.from('resale_units').update({ status: sel.value }).eq('id', sel.getAttribute('data-ciustatus'));
        sel.disabled = false;
        if (rr.error) return toast(rr.error.message, true);
        toast(T('الحالة اتغيرت'));
        renderResale(body);
      });
    });
    var save = document.getElementById('ci-unit-save');
    if (save) save.addEventListener('click', function () { saveUnit(save, body); });
  }

  function unitForm() {
    return '<div class="card">' +
      '<h2>' + T('حط وحدة جديدة') + '</h2>' +
      '<p class="muted">' + T('الكود بيتولد على السيرفر (RS-000n) والاتنين اللي بيتحفظوا في نفس اللحظة بياخدوا كودين مختلفين.') + '</p>' +
      '<label for="ci-u-title">' + T('اسم الوحدة') + '</label>' +
      '<input id="ci-u-title" type="text" placeholder="شقة ٣ غرف — بالم هيلز">' +
      '<div class="row">' +
        '<div><label for="ci-u-project">' + T('المشروع') + '</label><input id="ci-u-project" type="text"></div>' +
        '<div><label for="ci-u-area">' + T('المنطقة') + '</label><input id="ci-u-area" type="text"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ci-u-type">' + T('نوع الوحدة') + '</label><input id="ci-u-type" type="text" placeholder="شقة / فيلا"></div>' +
        '<div><label for="ci-u-size">' + T('المساحة (م²)') + '</label><input id="ci-u-size" type="number" min="0" inputmode="numeric"></div>' +
        '<div><label for="ci-u-beds">' + T('الغرف') + '</label><input id="ci-u-beds" type="number" min="0" inputmode="numeric"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ci-u-price">' + T('السعر') + '</label><input id="ci-u-price" type="number" min="0"></div>' +
        '<div><label for="ci-u-dp">' + T('المقدم') + '</label><input id="ci-u-dp" type="number" min="0"></div>' +
        '<div><label for="ci-u-pay">' + T('الدفع') + '</label><select id="ci-u-pay"><option value="">—</option><option value="cash">كاش</option><option value="installment">تقسيط</option></select></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ci-u-finish">' + T('التشطيب') + '</label><select id="ci-u-finish">' +
          FINISH_OPTS.map(function (f) { return '<option value="' + f[0] + '">' + esc(T(f[1])) + '</option>'; }).join('') +
        '</select></div>' +
        '<div><label for="ci-u-deliver">' + T('التسليم') + '</label><input id="ci-u-deliver" type="date"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label for="ci-u-oname">' + T('اسم صاحب الوحدة') + '</label><input id="ci-u-oname" type="text"></div>' +
        '<div><label for="ci-u-ophone">' + T('تليفون صاحب الوحدة') + '</label><input id="ci-u-ophone" type="tel" dir="ltr"></div>' +
      '</div>' +
      '<label for="ci-u-notes">' + T('ملاحظات') + '</label><textarea id="ci-u-notes" rows="2"></textarea>' +
      '<div class="actions"><button class="primary" type="button" id="ci-unit-save" data-testid="intake-unit-save">' + T('حط الوحدة') + '</button></div>' +
      '<p id="ci-unit-out" class="msg" hidden></p>' +
      '</div>';
  }

  async function saveUnit(btn, body) {
    var out = document.getElementById('ci-unit-out');
    var val = function (id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    var title = val('ci-u-title');
    if (!title) { out.hidden = false; out.className = 'msg err'; out.textContent = T('اكتب اسم الوحدة'); return; }
    btn.disabled = true;
    var payload = {
      created_by: S.me.id,
      created_by_name: S.me.full_name || S.me.username || '',
      title: title,
      project: val('ci-u-project') || null,
      area: val('ci-u-area') || null,
      unit_type: val('ci-u-type') || null,
      size_sqm: val('ci-u-size') ? Number(val('ci-u-size')) : null,
      bedrooms: val('ci-u-beds') ? Number(val('ci-u-beds')) : null,
      price: val('ci-u-price') ? Number(val('ci-u-price')) : null,
      payment_type: val('ci-u-pay') || null,
      down_payment_min: val('ci-u-dp') ? Number(val('ci-u-dp')) : null,
      finish: val('ci-u-finish') || null,
      delivery_date: val('ci-u-deliver') || null,
      notes: val('ci-u-notes') || null,
      status: 'available'
    };
    var made = await sb.from('resale_units').insert(payload).select('id').single();
    if (made.error && /down_payment_min|column|PGRST204/i.test(made.error.message || '')) {
      var p2 = Object.assign({}, payload);
      delete p2.down_payment_min;
      made = await sb.from('resale_units').insert(p2).select('id').single();
    }
    btn.disabled = false;
    out.hidden = false;
    if (made.error) { out.className = 'msg err'; out.textContent = made.error.message; return; }

    var unitId = made.data.id;
    var oname = val('ci-u-oname');
    var oraw = val('ci-u-ophone');
    if (oname || oraw) {
      var ophone = oraw ? (normPhone(oraw) || oraw) : null;
      var eo = await sb.from('resale_unit_owner').insert({
        unit_id: unitId, owner_name: oname || null, owner_phone: ophone, added_by: S.me.id
      });
      if (eo.error) toast(eo.error.message, true);
    }
    var code = '';
    var cr = await sb.from('resale_units').select('code').eq('id', unitId).maybeSingle();
    if (!cr.error && cr.data) code = cr.data.code || '';
    out.className = 'msg ok';
    out.textContent = T('الوحدة اتحطت') + (code ? ' · ' + code : '');
    renderResale(body);
  }

  /* ==========================================================================
     6. REQUESTS - three lists, one decision, the number behind it
     ========================================================================== */
  var REQ_TXT = { pending: 'مستني', approved: 'اتوافق', declined: 'اترفض' };
  function reqTxt(s) { return T(REQ_TXT[s] || s || '—'); }

  async function renderReq(body) {
    body.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    await loadSellers();
    var r = await sb.from('contact_requests')
      .select('id, unit_id, requester_id, requester_name, lister_id, status, created_at, decided_by, decided_by_name, decided_at, reminded_at, remind_count')
      .order('created_at', { ascending: false }).limit(300);
    if (r.error) {
      body.innerHTML = '<div class="card"><p class="msg err">' + esc(r.error.message) + '</p></div>';
      return;
    }
    var rows = r.data || [];
    var ids = [];
    rows.forEach(function (x) { if (ids.indexOf(x.unit_id) === -1) ids.push(x.unit_id); });
    var units = {}, owners = {};
    if (ids.length) {
      var ur = await sb.from('resale_units').select('id, title, created_by_name').in('id', ids);
      (ur.data || []).forEach(function (u) { units[u.id] = u; });
      var or = await sb.from('resale_unit_owner').select('unit_id, owner_name, owner_phone').in('unit_id', ids);
      (or.data || []).forEach(function (o) { owners[o.unit_id] = o; });
    }

    /* D-REQ-01: an approval releases the owner's number for that unit, and it stays
       released - a later request on the same unit that was declined must not put the
       number back behind "hidden until approval". */
    var approvedUnits = {};
    rows.forEach(function (x) { if (x.status === 'approved') approvedUnits[x.unit_id] = true; });

    var mine = rows.filter(function (x) { return x.requester_id === S.me.id; });
    var waiting = rows.filter(function (x) { return x.status === 'pending' && (boss() || x.lister_id === S.me.id); });
    var answered = rows.filter(function (x) { return x.status !== 'pending'; });

    var item = function (x, canDecide) {
      var u = units[x.unit_id] || {};
      var ow = owners[x.unit_id] || {};
      var approved = x.status === 'approved' || approvedUnits[x.unit_id] === true;
      /* the owner's number is released by a yes and by nothing else - and a yes already
         given for this unit keeps it released */
      var phone = approved ? (ow.owner_phone || '—') : T('مخفي لحد الموافقة');
      return '<li class="item">' +
        '<div class="ci-unit-head"><b>' + esc(u.title || '—') + '</b>' +
          '<span class="chip mini">' + esc(reqTxt(x.status)) + '</span>' +
          '<span class="chip mini">' + day(x.created_at) + '</span></div>' +
        '<div class="muted">' + T('الطالب') + ': ' + esc(x.requester_name || nameOf(x.requester_id)) +
          ' · ' + T('اللي حاطط الوحدة') + ': ' + esc(u.created_by_name || nameOf(x.lister_id)) + '</div>' +
        '<div class="muted">' + T('تليفون صاحب الوحدة') + ': <span dir="ltr">' + esc(phone) + '</span></div>' +
        (x.status !== 'pending' && x.decided_at
          ? '<div class="muted">' + T('اتقرر') + ': ' + esc(reqTxt(x.status)) + ' · ' + esc(x.decided_by_name || nameOf(x.decided_by)) + ' · ' + day(x.decided_at) + '</div>'
          : '') +
        (canDecide && x.status === 'pending'
          ? '<div class="actions">' +
            /* LLD-1134: the case presses [data-act="decide"]; the two buttons
               stay apart by their own hooks, which is what the click handlers read. */
            '<button class="primary small" type="button" data-act="decide" data-ciok="' + esc(x.id) + '">' + T('وافق') + '</button>' +
            '<button class="ghost small" type="button" data-act="decide" data-cino="' + esc(x.id) + '">' + T('ارفض') + '</button>' +
            '</div>'
          : '') +
        /* LLD-776 / S-REQ-02: the requester can nudge, through the database's
           own reminder function (remind_contact_request, 0133:709), which
           records reminded_at and remind_count so a nudge is not sent twice. */
        (x.status === 'pending' && x.requester_id === S.me.id
          ? '<div class="actions">' +
            '<button class="ghost small" type="button" data-cirem="' + esc(x.id) + '">' + T('فكّر صاحب الوحدة') + '</button>' +
            '</div>'
          : '') +
        '</li>';
    };

    /* S-RESALE-04.R1: the screen the item names, and each of the three lists
       under its own key, so a pending request can be read in [data-list="waiting"]
       and followed to [data-list="answered"]. */
    body.innerHTML =
      '<div id="screen-requests">' +
      '<div class="card" data-list="waiting">' +
        '<h2>' + T('مستنية ردك') + ' (' + waiting.length + ')</h2>' +
        (waiting.length ? '<ul class="plain">' + waiting.map(function (x) { return item(x, true); }).join('') + '</ul>'
          : '<p class="muted">' + T('مفيش طلبات مستنية منك.') + '</p>') +
      '</div>' +
      '<div class="card" data-list="mine">' +
        '<h2>' + T('طلباتي') + ' (' + mine.length + ')</h2>' +
        (mine.length ? '<ul class="plain">' + mine.map(function (x) { return item(x, false); }).join('') + '</ul>'
          : '<p class="muted">' + T('مفيش طلبات طلبتها.') + '</p>') +
      '</div>' +
      '<div class="card" data-list="answered">' +
        '<h2>' + T('اللي اترد عليها') + ' (' + answered.length + ')</h2>' +
        (answered.length ? '<ul class="plain">' + answered.map(function (x) { return item(x, false); }).join('') + '</ul>'
          : '<p class="muted">' + T('مفيش طلبات اترد عليها.') + '</p>') +
      '</div>' +
      '</div>';

    var decide = async function (id, status, btn) {
      btn.disabled = true;
      var approve = status === 'approved';
      /* the design's decision first: it records the author and the time and
         refuses a second decision with second_decision. The guarded update is
         the live path, and it refuses a second decision the same way. */
      var res = await callFn('crm_decide_request', { p_request_id: id, p_approve: approve });
      if (res.missing) {
        var upd = await sb.from('contact_requests').update({
          status: status,
          decided_by: S.me.id,
          decided_by_name: S.me.full_name || S.me.username || '',
          decided_at: new Date().toISOString()
        }).eq('id', id).eq('status', 'pending').select('id');
        if (upd.error) { btn.disabled = false; return toast(refMsg(upd.error), true); }
        if (!upd.data || !upd.data.length) { res = { error: { message: 'refused:second_decision' } }; }
      }
      btn.disabled = false;
      if (res.error) return toast(refMsg(res.error), true);
      toast(approve ? T('اتوافق') : T('اترفض'));
      renderReq(body);
    };
    body.querySelectorAll('[data-ciok]').forEach(function (b) {
      b.addEventListener('click', function () { decide(b.getAttribute('data-ciok'), 'approved', b); });
    });
    body.querySelectorAll('[data-cino]').forEach(function (b) {
      b.addEventListener('click', function () { decide(b.getAttribute('data-cino'), 'declined', b); });
    });
    body.querySelectorAll('[data-cirem]').forEach(function (b) {
      b.addEventListener('click', async function () {
        b.disabled = true;
        var res = await callFn('remind_contact_request', { p_id: b.getAttribute('data-cirem') });
        b.disabled = false;
        if (res.missing) return toast(T('التذكير مش متاح على الداتابيز لسه'), true);
        if (res.error) return toast(refMsg(res.error), true);
        toast(T('اتبعت تذكير لصاحب الوحدة'));
        renderReq(body);
      });
    });
  }

  /* ==========================================================================
     7. BROADCAST - one message, one row per person, who read it
     ========================================================================== */
  async function bcastRecipients() {
    if (!manager()) return [];
    var r = await sb.from('profiles').select('id, full_name, username, role_code, team_lead_id, active').eq('active', true);
    var all = (r.data || []).filter(function (p) { return p.id !== S.me.id; });
    if (S.role === 'team_lead') return all.filter(function (p) { return p.team_lead_id === S.me.id; });
    return all;
  }

  async function renderBcast(body) {
    body.innerHTML = '<div class="card"><p class="muted">' + T('لحظة…') + '</p></div>';
    var st = V.bcast;
    var recips = await bcastRecipients();
    var recIds = {};
    recips.forEach(function (p) { recIds[p.id] = true; });
    Object.keys(st.picked).forEach(function (id) { if (!recIds[id]) delete st.picked[id]; });

    var mineR = await sb.from('broadcast_recipients').select('broadcast_id, read_at').eq('user_id', S.me.id);
    var myRec = {};
    (mineR.data || []).forEach(function (x) { myRec[x.broadcast_id] = x.read_at; });

    var q = sb.from('broadcasts')
      .select('id, sender_id, sender_name, body, audience, recipient_count, created_at')
      .order('created_at', { ascending: false }).limit(100);
    var br = await q;
    if (br.error) {
      body.innerHTML = '<div class="card"><p class="msg err">' + esc(br.error.message) + '</p></div>';
      return;
    }
    var rows = (br.data || []).filter(function (b) {
      if (manager()) return true;
      return !!myRec[b.id] || b.sender_id === S.me.id;
    });

    /* opening the screen is opening the message: the badge clears */
    var unread = rows.filter(function (b) { return myRec[b.id] !== undefined && !myRec[b.id]; }).map(function (b) { return b.id; });
    if (unread.length) {
      var now = new Date().toISOString();
      var up = await sb.from('broadcast_recipients').update({ read_at: now }).eq('user_id', S.me.id).in('broadcast_id', unread);
      if (!up.error) unread.forEach(function (id) { myRec[id] = now; });
    }

    var readCount = {};
    if (rows.length) {
      var rr = await sb.from('broadcast_recipients')
        .select('broadcast_id, read_at').in('broadcast_id', rows.map(function (b) { return b.id; }));
      (rr.data || []).forEach(function (x) {
        if (x.read_at) readCount[x.broadcast_id] = (readCount[x.broadcast_id] || 0) + 1;
      });
    }

    var pickedN = Object.keys(st.picked).filter(function (k) { return st.picked[k]; }).length;
    var targetN = st.mode === 'pick' ? pickedN : recips.length;

    body.innerHTML =
      (manager() ? '<div class="card">' +
        '<h2>' + T('رسالة للتيم') + '</h2>' +
        '<label for="ci-bc-body">' + T('الرسالة') + '</label>' +
        '<textarea id="ci-bc-body" rows="3" data-testid="intake-bc-body" placeholder="' + T('اكتب الرسالة اللي عايز تبعتها') + '"></textarea>' +
        '<div class="sub-tabs ci-buckets">' +
          '<button type="button" class="sub-tab' + (st.mode === 'all' ? ' on' : '') + '" data-cibcmode="all">' + T('التيم كله') + '</button>' +
          '<button type="button" class="sub-tab' + (st.mode === 'pick' ? ' on' : '') + '" data-cibcmode="pick">' + T('ناس معينة') + '</button>' +
        '</div>' +
        (st.mode === 'pick' ? '<div class="ci-people">' + (recips.length ? recips.map(function (p) {
          return '<label class="chk"><input type="checkbox" data-cibcpick="' + esc(p.id) + '"' + (st.picked[p.id] ? ' checked' : '') + '> ' +
            esc(p.full_name || p.username || '') + '</label>';
        }).join('') : '<span class="muted">' + T('مفيش حد في الفريق') + '</span>') + '</div>' : '') +
        '<p class="muted">' + T('هتوصل لـ') + ' ' + targetN + ' · ' +
          (st.mode === 'pick' ? T('المختارين') : (S.role === 'owner' || S.role === 'head_of_sales' ? T('كل الشركة') : T('فريقك'))) + '</p>' +
        '<div class="actions"><button class="primary" type="button" id="ci-bc-send" data-testid="intake-bc-send"' +
          (targetN ? '' : ' disabled') + '>' + T('ابعث') + '</button></div>' +
        '<p id="ci-bc-out" class="msg" hidden></p>' +
      '</div>' : '') +
      '<div class="card">' +
        '<h2>' + T('البرودكاستس') + ' (' + rows.length + ')</h2>' +
        (rows.length ? '<ul class="plain">' + rows.map(function (b) {
          var total = b.recipient_count || 0;
          var seen = readCount[b.id] || 0;
          var isMine = myRec[b.id] !== undefined;
          return '<li class="item">' +
            '<div class="ci-unit-head"><b>' + esc(b.sender_name || nameOf(b.sender_id)) + '</b>' +
              '<span class="chip mini">' + day(b.created_at) + '</span>' +
              (isMine ? '<span class="chip mini' + (myRec[b.id] ? ' ok' : '') + '">' + (myRec[b.id] ? T('مقروء') : T('جديد')) + '</span>' : '') +
            '</div>' +
            '<p>' + esc(b.body) + '</p>' +
            ((manager() || b.sender_id === S.me.id)
              ? '<div class="muted">' + T('فتحها') + ' ' + seen + ' ' + T('من') + ' ' + total + '</div>' : '') +
            '</li>';
        }).join('') + '</ul>' : '<p class="muted">' + T('مفيش برودكاستس لسه.') + '</p>') +
      '</div>';

    body.querySelectorAll('[data-cibcmode]').forEach(function (b) {
      b.addEventListener('click', function () { st.mode = b.getAttribute('data-cibcmode'); renderBcast(body); });
    });
    body.querySelectorAll('[data-cibcpick]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = cb.getAttribute('data-cibcpick');
        if (cb.checked) st.picked[id] = true; else delete st.picked[id];
        var n = Object.keys(st.picked).filter(function (k) { return st.picked[k]; }).length;
        var sendBtn = document.getElementById('ci-bc-send');
        if (sendBtn) sendBtn.disabled = n === 0;
        var box = body.querySelector('.ci-buckets');
        if (box && box.parentNode) {
          var meta = box.parentNode.querySelector('.muted');
          if (meta) meta.textContent = T('هتوصل لـ') + ' ' + n + ' · ' + T('المختارين');
        }
      });
    });

    var send = document.getElementById('ci-bc-send');
    if (send) send.addEventListener('click', async function () {
      var out = document.getElementById('ci-bc-out');
      var txtEl = document.getElementById('ci-bc-body');
      var txt = (txtEl && txtEl.value || '').trim();
      if (!txt) { out.hidden = false; out.className = 'msg err'; out.textContent = T('اكتب الرسالة الأول'); return; }
      var targets = st.mode === 'pick' ? recips.filter(function (p) { return st.picked[p.id]; }) : recips;
      if (!recips.length) { out.hidden = false; out.className = 'msg err'; out.textContent = T('مفيش حد في الفريق'); return; }
      if (!targets.length) { out.hidden = false; out.className = 'msg err'; out.textContent = T('اختار حد على الأقل'); return; }
      if (st.busy) return;
      st.busy = true;
      send.disabled = true;
      var audience = st.mode === 'pick' ? 'pick' : (S.role === 'team_lead' ? 'team' : 'all');
      /* the design's writer first: it checks the sender's scope, refuses an
         empty message and an empty pick, and writes one row per person. */
      var res = await callFn('crm_send_broadcast', {
        p_audience: audience,
        p_body: txt,
        p_user_ids: st.mode === 'pick' ? targets.map(function (p) { return p.id; }) : null
      });
      if (res.missing) {
        var made = await sb.from('broadcasts').insert({
          sender_id: S.me.id,
          sender_name: S.me.full_name || S.me.username || '',
          body: txt,
          audience: audience,
          recipient_count: targets.length
        }).select('id').single();
        if (made.error) {
          st.busy = false; send.disabled = false;
          out.hidden = false; out.className = 'msg err'; out.textContent = refMsg(made.error);
          return;
        }
        var rec = await sb.from('broadcast_recipients').insert(targets.map(function (p) {
          return { broadcast_id: made.data.id, user_id: p.id };
        }));
        if (rec.error) {
          st.busy = false; send.disabled = false;
          out.hidden = false; out.className = 'msg err';
          out.textContent = T('الرسالة اتحفظت بس صفوف المستلمين فشلت') + ': ' + rec.error.message;
          return;
        }
      }
      st.busy = false; send.disabled = false;
      st.picked = {};
      toast(T('البرودكاست اتبعت') + ' · ' + targets.length);
      renderBcast(body);
    });
  }

  /* ==========================================================================
     MOUNTING
     --------------------------------------------------------------------------
     The shell owns the frame. It asks for a module by calling
     CRM_REGISTER_MODULE with a key, a label and a render function, and this
     file paints into whatever container that render receives. If the shell on
     the page does not have that registration point yet, the file falls back to
     the older way: a sub-tab on the pipeline strip and its own screen in the
     pane, which is how crm-freelancers.js and crm-export.js mount.
     ========================================================================== */
  /* M-INTAKE-01: the distribution screen hosts this module now, so the shell always
     mounts it. Left false, the fallback would inject the tab back into the pipeline
     strip - the tab the merge removes. */
  var MOUNTED_BY_SHELL = true;

  function paneEl() { return document.querySelector('.pane .panel'); }
  function tabStrip() { return document.querySelector('.leads-nav .sub-tabs'); }

  function legacyHost() {
    var pane = paneEl();
    if (!pane) return null;
    var host = document.getElementById('ci-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'ci-screen';
      host.className = 'ci-screen';
      pane.appendChild(host);
    }
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.classList.contains('leads-nav');
      if (!keep) el.style.display = 'none';
    });
    return host;
  }

  function legacyClose() {
    var host = document.getElementById('ci-screen');
    var pane = paneEl();
    if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    document.querySelectorAll('[data-ciopen]').forEach(function (b) { b.classList.remove('on'); });
    HOST = null;
  }

  function injectTab() {
    if (MOUNTED_BY_SHELL) return;
    var strip = tabStrip();
    if (!strip || !S.role) return;
    strip.classList.add('crmfree-strip');
    var b = strip.querySelector('[data-ciopen]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-ciopen', 'intake');
      b.textContent = T('الاستقبال والتوزيع');
      strip.appendChild(b);
    } else {
      b.textContent = T('الاستقبال والتوزيع');
    }
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ciopen]') : null;
    if (!b) return;
    e.preventDefault();
    document.querySelectorAll('[data-ciopen]').forEach(function (x) { x.classList.add('on'); });
    HOST = legacyHost();
    open('import');
  }, true);

  /* LLD-719 / O-DND-01.R3: the data sub-tab strip carries the blocked numbers.
     crm-freelancers.js puts the button in the strip it builds; this file owns the
     screen, so it answers the press by painting into the same pane.

     O-DND-01.R4: it used to paint into the whole pane, which deleted the data strip
     along with the screen - one press of "blocked numbers" and the other data tabs
     were gone. It now keeps the same shape as the freelancers and export screens:
     a host of its own, the strip left standing, the rest of the pane hidden. */
  function openFromDataStrip() {
    var pane = document.querySelector('.pane .panel');
    if (!pane) return;
    var host = pane.querySelector(':scope > #ci-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'ci-screen';
      pane.appendChild(host);
    }
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.id === 'crmfree-data-strip' || el.id === 'crmadmin-strip' || el.classList.contains('leads-nav');
      if (!keep) el.style.display = 'none';
    });
    host.style.display = '';
    markStripDnd();
    S.stripOnly = true;
    renderInto(host, 'dnd');
  }

  function markStripDnd() {
    var strip = document.querySelector('#crmfree-data-strip .sub-tabs');
    if (!strip) return;
    strip.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('on'); });
    var d = strip.querySelector('[data-sub="dnd"]');
    if (d) d.classList.add('on');
  }

  /* picking any other data tab takes this screen with it, so it is not left behind
     for the next screen's close to restore */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#crmfree-data-strip .sub-tab, [data-crmadmin="open"]') : null;
    if (!b || b.getAttribute('data-sub') === 'dnd') return;
    var host = document.getElementById('ci-screen');
    if (host) host.remove();
  }, true);

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-sub="dnd"]') : null;
    if (!b) return;
    e.preventDefault();
    openFromDataStrip();
  }, true);

  function boot() {
    loadMe().then(function () { injectTab(); });
    var pending = false;
    var mo = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; injectTab(); });
    });
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    setInterval(injectTab, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) injectTab(); });
    window.addEventListener('focus', injectTab);
  }

  function registerWithShell() {
    if (typeof window.CRM_REGISTER_MODULE !== 'function') return false;
    try {
      window.CRM_REGISTER_MODULE({
        key: 'intake',
        label: 'الاستقبال والتوزيع',
        icon: 'inbox',
        scope: 'both',
        rail: false,
        render: function (container) {
          MOUNTED_BY_SHELL = true;
          HOST = container;
          loadMe().then(function () { return open(S.view); });
        }
      });
      return true;
    } catch (e) { return false; }
  }

  /* app.js is a module and modules are deferred, so a classic tag placed after
     it still runs first and CRM_REGISTER_MODULE may not exist yet. Wait for
     the shell, and only fall back to the pipeline strip when it never comes. */
  function start() {
    if (registerWithShell()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (registerWithShell()) { clearInterval(t); return; }
      /* D-BOOT-01: this used to give up after ten seconds. app.js is a module and on a
         slow phone it can land later than that, and a module that stopped asking never
         registered - the screen that needs it then sat on its placeholder for ever. It
         keeps asking; the fallback still runs once, at the old ten seconds. */
      if (tries === 40 && !MOUNTED_BY_SHELL) boot();
    }, 250);
  }
  /* M-INTAKE-01: no registration with the shell and no fallback tab - drawDist calls
     CRM_INTAKE.renderInto directly. */

  window.CRM_INTAKE = {
    version: '20261230-01',
    open: function (view) { return open(view); },
    renderInto: function (host, view) { return renderInto(host, view); },
    close: function () { if (!MOUNTED_BY_SHELL) legacyClose(); },
    refresh: function () { return loadMe(true).then(function () { if (HOST) return render(); }); },
    view: function () { return S.view; },
    /* LLD-037: the words for a refusal code, so no second module keeps a copy. */
    refuse: function (code) { return refuseWords(code); }
  };
})();
