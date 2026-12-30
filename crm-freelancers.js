/* ============================================================================
   crm-freelancers.js  -  the freelancer module and the closed-deals tab
   ----------------------------------------------------------------------------
   Requirements this file serves:
     O-FREE-01.R1  the register: add, change, deactivate; owner or HOS only
     O-FREE-02.R1  a freelancer on a lead, from the register, locked after a sale
     O-FREE-03.R1  the five figures of a sale, the freelancer's amount its own
     O-FREE-04.R1  a changed term never rewrites a recorded sale
     O-FREE-05.R1  statement per freelancer per month, payout, paid mark
     O-FREE-06.R1  a freelancer is never a user
     S-DEAL-01.R1  one sale per lead, created only by crm_create_sale
     S-DEAL-01.R2  the split is the owner's or the head of sales', recorded
     S-DEAL-02.R1  corrections to a sale; source seller and freelancer fixed
     S-DEAL-02.R2  a team lead sees the split and cannot change it

   It mounts itself. It does not touch app.js: it adds two sub-tabs to the
   pipeline strip, paints its own screen into the current pane, and calls the
   database through the functions migration 99 created. Every number it shows
   is read back from the database, never computed here except the net, which
   is the same subtraction the functions return.

   Public surface: window.CRM_FREE
     .refresh()                     re-check the role and re-inject the tabs
     .open('closed'|'freelancers')  open a screen
     .close()                       close it
     .freelancerSelectHtml(prefix)  a <select> of the register, for the add form
     .setLeadFreelancer(leadId, id) the add-form hook; returns the RPC result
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
    view: null,
    freelancers: [],
    sellers: new Map(),
    closed: null,
    free: null
  };

  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var money = function (n) {
    var v = Number(n || 0);
    var sign = v < 0 ? '-' : '';
    return sign + Math.abs(v).toLocaleString('en-EG', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ج.م';
  };
  var pct = function (n) { return String(Number(n || 0)) + '%'; };
  var day = function (d) {
    if (!d) return '—';
    var x = new Date(d);
    if (isNaN(x.getTime())) return String(d);
    return x.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' });
  };
  var monthKey = function (d) {
    var x = d ? new Date(d) : new Date();
    return x.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }).slice(0, 7);
  };
  var T = function (s) { return window.crmTr ? window.crmTr(s) : s; };

  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) { if (bad) console.warn(msg); return; }
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  function isWide() { return S.role === 'owner' || S.role === 'head_of_sales'; }

  async function loadMe() {
    /* S.ready means "a profile was read", never "we looked once and there was
       no session": caching the signed-out answer is what left a late sign-in
       with no role and no tabs. */
    if (S.ready && S.me) return S.me;
    try {
      var ses = await sb.auth.getSession();
      var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
      if (!uid) { S.me = null; S.role = null; S.ready = false; return null; }
      var r = await sb.from('profiles').select('id, full_name, username, role_code, active').eq('id', uid).maybeSingle();
      S.me = r.data || null;
      S.role = (r.data && r.data.role_code) || null;
    } catch (e) {
      S.me = null; S.role = null;
    }
    S.ready = true;
    return S.me;
  }

  /* ------------------------------------------------------------------------
     Closed deals (S-DEAL-01, S-DEAL-02): a view and correction surface over
     the sale rows crm_create_sale wrote. It never creates one.
     --------------------------------------------------------------------- */
  async function loadClosed() {
    var res = await sb.from('sales').select('*')
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(300);
    if (res.error) return { error: res.error };
    var sales = res.data || [];
    var leadIds = [], unitIds = [];
    sales.forEach(function (s) {
      if (s.lead_id) leadIds.push(s.lead_id);
      if (s.unit_id) unitIds.push(s.unit_id);
    });
    var leads = new Map(), units = new Map();
    if (leadIds.length) {
      var l = await sb.from('leads').select('id, full_name, phone_e164, owner_id').in('id', leadIds);
      (l.data || []).forEach(function (x) { leads.set(x.id, x); });
    }
    if (unitIds.length) {
      var u = await sb.from('resale_units').select('id, code, title').in('id', unitIds);
      (u.data || []).forEach(function (x) { units.set(x.id, x); });
    }
    if (!S.sellers.size) {
      var p = await sb.from('profiles').select('id, full_name, username, role_code');
      (p.data || []).forEach(function (x) { S.sellers.set(x.id, x.full_name || x.username || ''); });
    }
    var fls = await sb.from('freelancers').select('id, name, term_kind, term_value');
    var fl = new Map();
    (fls.data || []).forEach(function (x) { fl.set(x.id, x); });
    return { sales: sales, leads: leads, units: units, fl: fl };
  }

  function sellerName(id) { return id ? (S.sellers.get(id) || '—') : '—'; }

  function closedRow(s, d) {
    var lead = d.leads.get(s.lead_id) || {};
    var unit = d.units.get(s.unit_id) || null;
    var f = s.freelancer_id ? d.fl.get(s.freelancer_id) : null;
    var net = Number(s.amount || 0) - Number(s.commission_closing || 0)
            - Number(s.commission_source || 0) - Number(s.freelancer_commission || 0);
    var wide = isWide();
    var canFix = wide || s.closing_seller_id === (S.me && S.me.id) || lead.owner_id === (S.me && S.me.id);
    return '' +
      '<tr data-sale="' + esc(s.id) + '">' +
        '<td>' + day(s.sale_date) + '</td>' +
        '<td>' + esc(lead.full_name || '—') + '</td>' +
        '<td>' + esc(unit ? (unit.code || unit.title || '') : '—') + '</td>' +
        '<td data-t="amount">' + money(s.amount) + '</td>' +
        '<td>' + esc(sellerName(s.closing_seller_id)) + '</td>' +
        '<td data-t="source-seller">' + esc(sellerName(s.source_seller_id)) + '</td>' +
        '<td data-t="split">' + pct(s.split_pct_closing) + ' / ' + pct(s.split_pct_source) + '</td>' +
        '<td>' + money(s.commission_closing) + '</td>' +
        '<td>' + money(s.commission_source) + '</td>' +
        '<td>' + (f ? esc(f.name) : '—') + '</td>' +
        '<td data-t="freelancer-commission">' + money(s.freelancer_commission) + '</td>' +
        '<td data-t="net-company">' + money(net) + '</td>' +
        '<td>' + (canFix ? '<button type="button" class="ghost small" data-act="fix" data-sale="' + esc(s.id) + '">تعديل</button>' : '') + '</td>' +
      '</tr>';
  }

  function fixForm(s, d) {
    var lead = d.leads.get(s.lead_id) || {};
    var wide = isWide();
    var sellers = [];
    S.sellers.forEach(function (name, id) { sellers.push({ id: id, name: name }); });
    sellers.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    return '' +
      '<div class="card">' +
      '<div class="row">' +
        '<div><label>العميل</label><input data-f="client" value="' + esc(lead.full_name || '') + '"></div>' +
        '<div><label>قيمة البيع</label><input data-f="amount" type="number" min="1" step="0.01" value="' + esc(s.amount) + '"></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label>تاريخ البيع</label><input data-f="sale-date" type="date" value="' + esc(String(s.sale_date || '').slice(0, 10)) + '"></div>' +
        '<div><label>اللي قفل</label><select data-f="closing-seller">' +
          sellers.map(function (x) {
            return '<option value="' + esc(x.id) + '"' + (x.id === s.closing_seller_id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
          }).join('') + '</select></div>' +
      '</div>' +
      (wide ? '<div class="row"><div><label>نسبة اللي قفل (%)</label>' +
        '<input data-f="split" type="number" min="0" max="100" step="0.01" value="' + esc(s.split_pct_closing) + '"></div></div>' : '') +
      '<p class="muted">مصدر الليد والفريلانسر ثابتين: مش بيتغيروا من هنا.</p>' +
      '<div class="actions">' +
        '<button type="button" class="primary small" data-act="save-sale" data-sale="' + esc(s.id) + '">حفظ التعديل</button>' +
        (wide ? '<button type="button" class="ghost small" data-act="save-split" data-sale="' + esc(s.id) + '">حفظ النسبة</button>' : '') +
        '<button type="button" class="ghost small" data-act="cancel-fix">إلغاء</button>' +
      '</div>' +
      '<p class="msg" data-out hidden></p>' +
      '</div>';
  }

  function wireClose(host) {
    host.querySelectorAll('[data-act="close-screen"]').forEach(function (b) {
      b.addEventListener('click', function () { close(); });
    });
  }

  async function renderClosed(host) {
    host.innerHTML = '<div class="card"><p class="muted">بيجيب البيعات…</p></div>';
    var d = await loadClosed();
    if (d.error) { host.innerHTML = '<div class="card"><p class="msg err">' + esc(d.error.message) + '</p></div>'; return; }
    if (!d.sales.length) {
      host.innerHTML = '<div class="card"><h2>البيع اتقفل</h2><p class="muted">مفيش بيعات لسه.</p></div>';
      return;
    }
    var total = d.sales.reduce(function (a, s) { return a + Number(s.amount || 0); }, 0);
    var flTotal = d.sales.reduce(function (a, s) { return a + Number(s.freelancer_commission || 0); }, 0);
    host.innerHTML = '' +
      '<div class="card">' +
        '<h2>البيع اتقفل</h2>' +
        '<div class="dbar"><div class="tag"><b>' + d.sales.length + '</b> بيعة</div>' +
        '<button type="button" class="ghost small" data-act="close-screen">رجوع</button>' +
        '<div class="tag">إجمالي <b>' + money(total) + '</b></div>' +
        '<div class="tag">عمولات فريلانسرز <b>' + money(flTotal) + '</b></div></div>' +
        '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
          '<th>التاريخ</th><th>العميل</th><th>الوحدة</th><th>القيمة</th><th>اللي قفل</th>' +
          '<th>مصدر الليد</th><th>النسبة</th><th>عمولة اللي قفل</th><th>عمولة المصدر</th>' +
          '<th>الفريلانسر</th><th>عمولة الفريلانسر</th><th>الباقي للشركة</th><th></th>' +
        '</tr></thead><tbody>' +
        d.sales.map(function (s) { return closedRow(s, d); }).join('') +
        '</tbody></table></div>' +
        '<div data-slot="fix"></div>' +
      '</div>';

    wireClose(host);
    host.querySelectorAll('[data-act="fix"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-sale');
        var s = d.sales.filter(function (x) { return x.id === id; })[0];
        var slot = host.querySelector('[data-slot="fix"]');
        if (!slot || !s) return;
        slot.innerHTML = fixForm(s, d);
        slot.scrollIntoView({ block: 'nearest' });
        var tr = slot;
        var out = tr.querySelector('[data-out]');
        var val = function (k) { var el = tr.querySelector('[data-f="' + k + '"]'); return el ? el.value : null; };
        tr.querySelector('[data-act="cancel-fix"]').addEventListener('click', function () { slot.innerHTML = ''; });
        tr.querySelector('[data-act="save-sale"]').addEventListener('click', async function () {
          var btn = this; btn.disabled = true; btn.textContent = 'بيحفظ…';
          var r = await sb.rpc('crm_update_sale', {
            p_sale_id: id,
            p_amount: Number(val('amount')) || null,
            p_sale_date: val('sale-date') || null,
            p_closing_seller: val('closing-seller') || null,
            p_client_name: val('client') || null
          });
          btn.disabled = false; btn.textContent = 'حفظ التعديل';
          if (r.error) { out.hidden = false; out.className = 'msg err'; out.textContent = r.error.message; return; }
          toast('التعديل اتحفظ');
          renderClosed(host);
        });
        var splitBtn = tr.querySelector('[data-act="save-split"]');
        if (splitBtn) splitBtn.addEventListener('click', async function () {
          var btn = this; btn.disabled = true; btn.textContent = 'بيحفظ…';
          var r = await sb.rpc('crm_set_sale_split', { p_sale_id: id, p_split_pct_closing: Number(val('split')) });
          btn.disabled = false; btn.textContent = 'حفظ النسبة';
          if (r.error) { out.hidden = false; out.className = 'msg err'; out.textContent = r.error.message; return; }
          toast('النسبة اتغيرت واتسجلت');
          renderClosed(host);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     The register (O-FREE-01, O-FREE-06) and the statement (O-FREE-05).
     Owner and head of sales only; the database refuses anyone else too.
     --------------------------------------------------------------------- */
  async function loadRegister() {
    var r = await sb.from('freelancers')
      .select('id, name, phone_e164, term_kind, term_value, active, created_at, updated_at')
      .order('name');
    if (r.error) return { error: r.error };
    return { rows: r.data || [] };
  }

  function termText(f) {
    return f.term_kind === 'pct' ? pct(f.term_value) + ' من البيعة' : money(f.term_value) + ' لكل بيعة';
  }

  function regForm(f) {
    var isEdit = !!f;
    f = f || { name: '', phone_e164: '', term_kind: 'pct', term_value: '', active: true };
    return '' +
      '<div class="card" data-form="freelancer">' +
      '<h3 class="dhead">' + (isEdit ? 'تعديل فريلانسر' : 'فريلانسر جديد') + '</h3>' +
      '<input type="hidden" data-f="id" value="' + esc(f.id || '') + '">' +
      '<div class="row">' +
        '<div><label>الاسم</label><input data-f="name" value="' + esc(f.name) + '"></div>' +
        '<div><label>التليفون</label><input data-f="phone" type="tel" inputmode="tel" value="' + esc(f.phone_e164) + '" placeholder="01..."></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label>نوع العمولة</label><select data-f="term-kind">' +
          '<option value="pct"' + (f.term_kind === 'pct' ? ' selected' : '') + '>نسبة من البيعة (%)</option>' +
          '<option value="fixed"' + (f.term_kind === 'fixed' ? ' selected' : '') + '>مبلغ ثابت لكل بيعة</option>' +
        '</select></div>' +
        '<div><label>القيمة</label><input data-f="term-value" type="number" min="0.01" step="0.01" value="' + esc(f.term_value) + '"></div>' +
      '</div>' +
      '<label class="chk"><input type="checkbox" data-f="active"' + (f.active ? ' checked' : '') + '> نشط</label>' +
      '<div class="actions">' +
        '<button type="button" class="primary small" data-act="save-freelancer">حفظ</button>' +
        '<button type="button" class="ghost small" data-act="cancel-freelancer">إلغاء</button>' +
      '</div>' +
      '<p class="msg" data-out hidden></p>' +
      '</div>';
  }

  async function renderFreelancers(host) {
    if (!isWide()) {
      host.innerHTML = '<div class="card"><p class="msg err">الشاشة دي لصاحب الشركة أو الهيد أوف سيلز.</p></div>';
      return;
    }
    host.innerHTML = '<div class="card"><p class="muted">بيجيب الفريلانسرز…</p></div>';
    var d = await loadRegister();
    if (d.error) { host.innerHTML = '<div class="card"><p class="msg err">' + esc(d.error.message) + '</p></div>'; return; }
    S.freelancers = d.rows;
    host.innerHTML = '' +
      '<div class="card">' +
        '<div class="dbar"><h2>الفريلانسرز</h2>' +
        '<button type="button" class="primary small" data-act="new-freelancer">+ فريلانسر</button>' +
        '<button type="button" class="ghost small" data-act="close-screen">رجوع</button></div>' +
        (d.rows.length ? '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
          '<th>الاسم</th><th>التليفون</th><th>العمولة</th><th>الحالة</th><th></th></tr></thead><tbody>' +
          d.rows.map(function (f) {
            return '<tr data-freelancer="' + esc(f.id) + '">' +
              '<td>' + esc(f.name) + '</td>' +
              '<td dir="ltr">' + esc(f.phone_e164) + '</td>' +
              '<td>' + esc(termText(f)) + '</td>' +
              '<td>' + (f.active ? 'نشط' : 'موقوف') + '</td>' +
              '<td>' +
                '<button type="button" class="ghost small" data-act="edit-freelancer" data-id="' + esc(f.id) + '">تعديل</button> ' +
                '<button type="button" class="ghost small" data-act="statement" data-id="' + esc(f.id) + '">المستخلص</button>' +
              '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<p class="muted">مفيش فريلانسرز لسه. زوّد واحد بالعمولة اللي بتدفعها له.</p>') +
        '<div data-slot="form"></div>' +
        '<div data-slot="statement"></div>' +
      '</div>';

    wireClose(host);
    var slot = host.querySelector('[data-slot="form"]');
    host.querySelector('[data-act="new-freelancer"]').addEventListener('click', function () {
      slot.innerHTML = regForm(null);
      bindForm(slot, host);
    });
    host.querySelectorAll('[data-act="edit-freelancer"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = S.freelancers.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
        slot.innerHTML = regForm(f);
        bindForm(slot, host);
      });
    });
    host.querySelectorAll('[data-act="statement"]').forEach(function (b) {
      b.addEventListener('click', function () { renderStatement(host, b.getAttribute('data-id')); });
    });
  }

  function bindForm(slot, host) {
    var out = slot.querySelector('[data-out]');
    var val = function (k) { var el = slot.querySelector('[data-f="' + k + '"]'); return el ? el.value : null; };
    slot.querySelector('[data-act="cancel-freelancer"]').addEventListener('click', function () { slot.innerHTML = ''; });
    slot.querySelector('[data-act="save-freelancer"]').addEventListener('click', async function () {
      var btn = this; btn.disabled = true; btn.textContent = 'بيحفظ…';
      var r = await sb.rpc('crm_freelancer_save', {
        p_id: val('id') || null,
        p_name: val('name'),
        p_phone: val('phone'),
        p_term_kind: val('term-kind'),
        p_term_value: Number(val('term-value')) || null,
        p_active: !!slot.querySelector('[data-f="active"]').checked
      });
      btn.disabled = false; btn.textContent = 'حفظ';
      if (r.error) { out.hidden = false; out.className = 'msg err'; out.textContent = r.error.message; return; }
      toast('الفريلانسر اتحفظ');
      renderFreelancers(host);
    });
  }

  async function renderStatement(host, freelancerId) {
    var slot = host.querySelector('[data-slot="statement"]');
    var month = slot.getAttribute('data-month') || monthKey();
    slot.innerHTML = '<div class="card"><p class="muted">بيجيب المستخلص…</p></div>';
    var r = await sb.rpc('crm_freelancer_statement', { p_freelancer_id: freelancerId, p_period: month + '-01' });
    if (r.error) { slot.innerHTML = '<div class="card"><p class="msg err">' + esc(r.error.message) + '</p></div>'; return; }
    var st = r.data || {};
    var lines = st.sales || [];
    var payouts = st.payouts || [];
    slot.setAttribute('data-month', month);
    slot.innerHTML = '' +
      '<div class="card" data-t="statement">' +
        '<div class="dbar"><h3 class="dhead">مستخلص ' + esc(st.name || '') + '</h3>' +
          '<input type="month" data-f="period" value="' + esc(month) + '" aria-label="الشهر">' +
          '<button type="button" class="ghost small" data-act="close-statement">إغلاق</button></div>' +
        '<div class="dbar">' +
          '<div class="tag">عمولة الشهر <b data-t="owed">' + money(st.owed) + '</b></div>' +
          '<div class="tag">اتدفع <b data-t="paid">' + money(st.paid) + '</b></div>' +
          '<div class="tag">الباقي <b data-t="remaining">' + money(st.remaining) + '</b></div>' +
          '<div class="tag">ليدز جابها <b data-t="leads-brought">' + (st.leads_brought_period || 0) + '</b> الشهر ده · ' + (st.leads_brought || 0) + ' الإجمالي</div>' +
        '</div>' +
        (lines.length ? '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
          '<th>التاريخ</th><th>العميل</th><th>قيمة البيع</th><th>عمولته</th><th>مستخلص</th></tr></thead><tbody>' +
          lines.map(function (l) {
            return '<tr><td>' + day(l.sale_date) + '</td><td>' + esc(l.lead_name || '') + '</td>' +
              '<td>' + money(l.amount) + '</td><td>' + money(l.freelancer_commission) + '</td>' +
              '<td>' + (l.payout_id ? 'اتحسب' : 'لسه') + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<p class="muted">مفيش بيعات للفريلانسر ده في الشهر ده.</p>') +
        (payouts.length ? '<ul class="plain">' + payouts.map(function (p) {
          return '<li class="item"><b>مستخلص #' + p.seq + '</b> <span>' + money(p.amount) + ' · ' +
            (p.paid_at ? 'مدفوع ' + day(p.paid_at) : 'مستني') + '</span> ' +
            (p.paid_at ? '' : ' <button type="button" class="ghost small" data-act="payout-paid" data-id="' + esc(p.payout_id) + '">علّمه مدفوع</button>') +
            '</li>';
        }).join('') + '</ul>' : '') +
        '<div class="actions"><button type="button" class="primary small" data-act="payout">اعمل مستخلص للشهر</button></div>' +
        '<p class="msg" data-out hidden></p>' +
      '</div>';

    var out = slot.querySelector('[data-out]');
    slot.querySelector('[data-act="close-statement"]').addEventListener('click', function () { slot.innerHTML = ''; });
    slot.querySelector('[data-f="period"]').addEventListener('change', function (e) {
      slot.setAttribute('data-month', e.target.value || monthKey());
      renderStatement(host, freelancerId);
    });
    slot.querySelector('[data-act="payout"]').addEventListener('click', async function () {
      var btn = this; btn.disabled = true; btn.textContent = 'بيعمل…';
      var r2 = await sb.rpc('crm_freelancer_payout', { p_freelancer_id: freelancerId, p_period: month + '-01' });
      btn.disabled = false; btn.textContent = 'اعمل مستخلص للشهر';
      if (r2.error) { out.hidden = false; out.className = 'msg err'; out.textContent = r2.error.message; return; }
      toast('المستخلص اتعمل: ' + money(r2.data && r2.data.amount));
      renderStatement(host, freelancerId);
    });
    slot.querySelectorAll('[data-act="payout-paid"]').forEach(function (b) {
      b.addEventListener('click', async function () {
        b.disabled = true;
        var r3 = await sb.rpc('crm_freelancer_payout_paid', { p_payout_id: b.getAttribute('data-id') });
        b.disabled = false;
        if (r3.error) { out.hidden = false; out.className = 'msg err'; out.textContent = r3.error.message; return; }
        toast('اتعلم مدفوع');
        renderStatement(host, freelancerId);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Mounting. The app owns app.js, so this file adds its two sub-tabs to the
     pipeline strip and paints into the pane that is already on screen. When
     the app re-renders a tab, the strip is rebuilt and the tabs are re-added.
     --------------------------------------------------------------------- */
  function paneEl() { return document.querySelector('.pane .panel'); }

  function tabStrip() { return document.querySelector('.leads-nav .sub-tabs'); }

  function injectTabs() {
    injectDataEntry();
    var strip = tabStrip();
    if (!strip || !S.role) return;
    /* the strip is not scrollable in the light theme, so two more tabs would
       push the page wider than the phone. One id-scoped rule makes it scroll. */
    strip.classList.add('crmfree-strip');
    if (!strip.querySelector('[data-sub="closed"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-sub', 'closed');
      b.setAttribute('data-crmfree', 'closed');
      b.textContent = 'البيع اتقفل';
      strip.appendChild(b);
    }
    if (isWide() && !strip.querySelector('[data-sub="freelancers"]')) {
      var f = document.createElement('button');
      f.type = 'button';
      f.className = 'sub-tab';
      f.setAttribute('data-sub', 'freelancers');
      f.setAttribute('data-crmfree', 'freelancers');
      f.textContent = 'الفريلانسرز';
      strip.appendChild(f);
    }
  }

  function markTab(view) {
    document.querySelectorAll('[data-crmfree]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-crmfree') === view);
    });
  }

  /* The owner and head-of-sales shell has no pipeline strip: their rail is
     their tabs, and A-AUTH-06.R1 fixes its count at 16 and 10. So the two
     surfaces live inside البيانات, the module that owns the data, as a strip
     of its own above the data table. The seller shell keeps the pipeline
     sub-tabs, which is where the LLD puts closed deals for them. */
  function addBtn(strip, view, label) {
    if (!strip.querySelector('[data-crmfree="' + view + '"]')) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-sub', view);
      b.setAttribute('data-crmfree', view);
      b.textContent = label;
      strip.appendChild(b);
    }
  }

  function injectDataEntry() {
    var host = document.getElementById('data-table');
    var box = document.getElementById('crmfree-data-strip');
    if (!S.role || !host) { if (box) box.remove(); return; }
    var pane = paneEl();
    if (!pane) return;
    if (!box || !document.body.contains(box) || box.parentNode !== pane) {
      if (box) box.remove();
      box = document.createElement('div');
      box.id = 'crmfree-data-strip';
      box.className = 'card leads-nav';
      box.innerHTML = '<div class="sub-tabs crmfree-strip"></div>';
      pane.insertBefore(box, pane.firstChild);
    }
    var strip = box.querySelector('.sub-tabs');
    if (!strip) return;
    addBtn(strip, 'closed', 'البيع اتقفل');
    if (isWide()) addBtn(strip, 'freelancers', 'الفريلانسرز');
  }

  var STYLE = '#crmfree-screen button.primary,#crmfree-screen button.ghost{width:auto;min-width:110px;padding-inline:14px}' +
    '#crmfree-screen .actions button{flex:0 0 auto}' +
    '#crmfree-screen .dbar{align-items:center;gap:8px;flex-wrap:wrap}' +
    '#crmfree-screen .dbar h2,#crmfree-screen .dbar h3{margin:0;flex:1 1 auto;white-space:nowrap}' +
    '#crmfree-screen .dbar input{width:auto;min-width:150px;max-width:200px}' +
    '#crmfree-screen .dbar .tag{flex:0 0 auto}' +
    '#crmfree-screen .dtable th,#crmfree-screen .dtable td{white-space:nowrap}' +
    '#crmfree-screen .dtable-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}' +
    '#crmfree-screen .row{display:flex;gap:12px;flex-wrap:wrap}' +
    '#crmfree-screen .row>div{flex:1 1 220px;min-width:180px}' +
    '#crmfree-screen .chk{display:flex;gap:8px;align-items:center;margin:8px 0}' +
    '#app .leads-nav .sub-tabs.crmfree-strip{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
    '#app .leads-nav .sub-tabs.crmfree-strip::-webkit-scrollbar{display:none}';

  function ensureStyle() {
    if (document.getElementById('crmfree-style')) return;
    var st = document.createElement('style');
    st.id = 'crmfree-style';
    st.textContent = STYLE;
    document.head.appendChild(st);
  }

  async function open(view) {
    ensureStyle();
    var pane = paneEl();
    if (!pane) { toast('افتح البايبلاين الأول', true); return; }
    await loadMe();
    if (!S.role) { toast('محتاج تسجيل دخول', true); return; }
    var host = document.getElementById('crmfree-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'crmfree-screen';
      host.className = 'crmfree-screen';
      pane.appendChild(host);
    }
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.classList.contains('leads-nav') || el.id === 'crmfree-data-strip';
      if (!keep) el.style.display = 'none';
    });
    S.view = view;
    markTab(view);
    if (view === 'closed') await renderClosed(host);
    else if (view === 'freelancers') await renderFreelancers(host);
  }

  function close() {
    var host = document.getElementById('crmfree-screen');
    var pane = paneEl();
    if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    S.view = null;
    var strip = tabStrip();
    if (strip) strip.querySelectorAll('[data-crmfree]').forEach(function (b) { b.classList.remove('on'); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-crmfree]') : null;
    if (!b) return;
    e.preventDefault();
    open(b.getAttribute('data-crmfree'));
  }, true);

  /* the app repaints the strip on every tab change; put ours back */
  var pending = false;
  function scheduleInject() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      if (document.getElementById('crmfree-screen')) {
        var host = document.getElementById('crmfree-screen');
        var pane = paneEl();
        if (!pane || !pane.contains(host)) { S.view = null; }
        else markTab(S.view);
      }
      injectTabs();
    });
  }

  function boot() {
    ensureStyle();

    /* The strip is painted by the app, and when it is painted depends on the
       role: a seller lands on the pipeline, the owner and the head of sales
       land on overview and only paint the strip when the pipeline is opened.
       So nothing here assumes one call is enough:
         - a MutationObserver catches every repaint of the shell,
         - a slow tick catches a repaint the observer missed,
         - a one-off poll waits for the session, then reads the role once,
         - and injectTabs() itself is idempotent, so a double call adds nothing. */
    var mo = new MutationObserver(function () { scheduleInject(); });
    mo.observe(document.body, { childList: true, subtree: true });

    var roleTimer = setInterval(async function () {
      if (S.role) { clearInterval(roleTimer); return; }
      try {
        var ses = await sb.auth.getSession();
        var uid = ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id;
        if (!uid) return;
        await loadMe();
        injectTabs();
        if (S.role) clearInterval(roleTimer);
      } catch (e) { /* keep trying until a session appears */ }
    }, 1000);

    setInterval(function () { injectTabs(); }, 2500);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) injectTabs(); });
    window.addEventListener('focus', function () { injectTabs(); });

    loadMe().then(function () { injectTabs(); });
  }

  /* the add-form hook: one select, and one call after the lead exists */
  function freelancerSelectHtml(prefix) {
    var p = prefix || 'nl';
    var opts = (S.freelancers || []).filter(function (f) { return f.active; }).map(function (f) {
      return '<option value="' + esc(f.id) + '">' + esc(f.name) + ' · ' + esc(termText(f)) + '</option>';
    }).join('');
    return '<label for="' + p + '-fl">الفريلانسر</label>' +
      '<select id="' + p + '-fl" data-f="freelancer"><option value="">بدون</option>' + opts + '</select>';
  }

  async function setLeadFreelancer(leadId, freelancerId) {
    if (!leadId || !freelancerId) return { skipped: true };
    var r = await sb.rpc('crm_lead_set_freelancer', { p_lead_id: leadId, p_freelancer_id: freelancerId });
    if (r.error) { toast(r.error.message, true); return { error: r.error }; }
    return r.data;
  }

  async function primeRegister() {
    await loadMe();
    if (!S.role) return;
    var d = await loadRegister();
    if (!d.error) S.freelancers = d.rows;
  }

  window.CRM_FREE = {
    version: '20261230-01',
    refresh: function () { S.ready = false; return loadMe().then(function () { injectTabs(); }); },
    open: open,
    close: close,
    isWide: isWide,
    me: function () { return S.me; },
    freelancers: function () { return S.freelancers.slice(); },
    primeRegister: primeRegister,
    freelancerSelectHtml: freelancerSelectHtml,
    setLeadFreelancer: setLeadFreelancer
  };

  function safeBoot() {
    try { boot(); } catch (e) { window.__cfErr = String(e && e.stack || e); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeBoot);
  } else {
    safeBoot();
  }
})();
