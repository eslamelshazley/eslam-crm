/* ============================================================================
   crm-freelancers.js  -  the freelancer module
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
     S-DEAL-01/02   the closed-deals tab and its corrections USED TO LIVE HERE.
                   2026-12-30, the owner's ruling: crm-deals-resale.js owns that
                   screen (it registers as its own module), so this file no
                   longer paints a second one. Nothing that is still here writes
                   a sale: the register, the statement and the add-form hook read
                   and write freelancers only.

   It mounts itself. It does not touch app.js: it adds one sub-tab to the
   pipeline strip and a strip above البيانات, paints its own screen into the
   current pane, and calls the database through the functions migration 99
   created. Every number it shows
   is read back from the database, never computed here except the net, which
   is the same subtraction the functions return.

   Public surface: window.CRM_FREE
     .refresh()                     re-check the role and re-inject the tabs
     .open('freelancers')           open the register screen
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
    free: null,
    /* LLD-228: the company's freelancer rate off the sale price
       (settings.sale_rate_freelancer, live since 0114), used as the starting
       value for a new freelancer's percentage.
       assumption: 1 is the fallback because 0114 gives that column the default
       of 1 and the rule does not state a value. */
    rateFreelancer: null
  };

  var esc = function (v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var money = function (n) {
    var v = Number(n || 0);
    var sign = v < 0 ? '-' : '';
    var num = Math.abs(v).toLocaleString('en-EG', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    return lang() === 'en' ? sign + 'EGP ' + num : sign + num + ' ' + 'ج.م';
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
  /* Every word this module renders goes through T(). Arabic is the key; the
     app's own dictionary is asked first (window.crmTr), then the table below.
     The refusal strings are here too: the database raises them in Arabic and
     they reach the screen as they are. */
  var EN = {
    /* LLD-054 / 057 / 058: the statement's own words. i18n.js is the app's
       dictionary and should carry these too; they are here so English mode does
       not fall back to Arabic for the new lines. */
    'طباعة': 'Print',
    'الملف نزل': 'The file was downloaded',
    'التسويات': 'Adjustments',
    'تسويات': 'Adjustments',
    'مستخلصات ملغية': 'Reversed payouts',
    'مدفوع زيادة': 'Overpaid',
    'بدون سبب': 'No reason',
    'السبب': 'Reason',
    'اتخصمت': 'Applied',
    'مفيش تسويات على الشهر ده.': 'No adjustments on this month.',
    'اعكس المستخلص': 'Reverse the payout',
    'سبب عكس المستخلص': 'Reason for reversing payout',
    'اكتب سبب العكس': 'Write the reason for the reversal',
    'عكس المستخلص': 'Reverse payout',
    'البيع اللي كان فيه هيرجع غير محسوب.': 'The sales it held go back to unpaid.',
    'المستخلص اتلغى': 'The payout was reversed',
    'بيعة اترجعت': 'sale(s) released',
    'تسوية (بالمبلغ، سالب للخصم)': 'Adjustment (amount, negative to deduct)',
    'سبب التسوية': 'Reason for the adjustment',
    'أضف تسوية': 'Add the adjustment',
    'اكتب مبلغ التسوية': 'Write the adjustment amount',
    'التسوية اتسجلت': 'The adjustment was recorded',
    'السبب (اختياري)': 'Reason (optional)',
    'اعكس': 'Reverse',
    'بيعكس': 'Reversing',
    'هيتلغي المستخلص': 'Payout',
    'الشهر وباقي المستخلصات مش هيتأثروا.': 'The month and the other payouts are not touched.',
    'البيع اتقفل': 'Closed deals',
    'الفريلانسرز': 'Freelancers',
    'إجمالي': 'Total',
    'الإجمالي': 'all time',
    'إغلاق': 'Close',
    'إلغاء': 'Cancel',
    'اتحسب': 'Counted',
    'اتدفع': 'Paid',
    'اتعلم مدفوع': 'Marked paid',
    'اعمل مستخلص للشهر': "Create this month's payout",
    'افتح البايبلاين الأول': 'Open the pipeline first',
    'الاسم': 'Name',
    'الباقي': 'Remaining',
    'الباقي للشركة': 'Left to the company',
    'التاريخ': 'Date',
    'التعديل اتحفظ': 'Saved',
    'التليفون': 'Phone',
    'الحالة': 'Status',
    'الشاشة دي لصاحب الشركة أو الهيد أوف سيلز.': 'This screen is for the owner or the head of sales.',
    'الشهر': 'Month',
    'الشهر ده ·': 'this month ·',
    'العمولة': 'Commission',
    'العميل': 'Client',
    'الفريلانسر': 'Freelancer',
    'الفريلانسر اتحفظ': 'Freelancer saved',
    'القيمة': 'Value',
    'اللي قفل': 'Closed by',
    'المستخلص': 'Statement',
    'المستخلص اتعمل': 'Payout created',
    'النسبة': 'Split',
    'النسبة اتغيرت واتسجلت': 'Split changed and recorded',
    'الوحدة': 'Unit',
    'بدون': 'None',
    'بيجيب البيعات': 'Loading sales',
    'بيجيب الفريلانسرز': 'Loading freelancers',
    'بيجيب المستخلص': 'Loading the statement',
    'بيحفظ': 'Saving',
    'بيعة': 'sale',
    'بيعمل': 'Creating',
    'تاريخ البيع': 'Sale date',
    'تعديل': 'Edit',
    'تعديل فريلانسر': 'Edit freelancer',
    'ج.م': 'EGP',
    'حفظ': 'Save',
    'حفظ التعديل': 'Save the correction',
    'حفظ النسبة': 'Save the split',
    'رجوع': 'Back',
    'علّمه مدفوع': 'Mark paid',
    'عمولات فريلانسرز': 'Freelancer commissions',
    'عمولة الشهر': "This month's commission",
    'عمولة الفريلانسر': 'Freelancer commission',
    'عمولة اللي قفل': "Closing seller's commission",
    'عمولة المصدر': "Source seller's commission",
    'عمولته': 'Their commission',
    'فريلانسر': 'Freelancer',
    'فريلانسر جديد': 'New freelancer',
    'قيمة البيع': 'Sale value',
    'لسه': 'Not yet',
    'لكل بيعة': 'per sale',
    'ليدز جابها': 'Leads brought',
    'مبلغ ثابت لكل بيعة': 'Fixed amount per sale',
    'محتاج تسجيل دخول': 'Sign in first',
    'مدفوع': 'Paid',
    'مستخلص': 'Payout',
    'مستني': 'Waiting',
    'مش بيتغيروا من هنا.': 'cannot be changed here.',
    'مصدر الليد': 'Lead source seller',
    'مصدر الليد والفريلانسر ثابتين': 'The source seller and the freelancer are fixed',
    'مفيش بيعات لسه.': 'No sales yet.',
    'مفيش بيعات للفريلانسر ده في الشهر ده.': 'No sales for this freelancer this month.',
    'مفيش فريلانسرز لسه. زوّد واحد بالعمولة اللي بتدفعها له.': 'No freelancers yet. Add one with the commission you pay.',
    'من البيعة': 'of the sale',
    'موقوف': 'Inactive',
    'نسبة اللي قفل (%)': "Closing seller's share (%)",
    'نسبة من البيعة (%)': 'Percentage of the sale (%)',
    'نشط': 'Active',
    'نوع العمولة': 'Commission type',
    'تسجيل الفريلانسر لصاحب الشركة أو الهيد أوف سيلز': 'The freelancer register is for the owner or the head of sales.',
    'الرقم ده لحساب مستخدم، مش فريلانسر': 'This number belongs to a user account, not a freelancer.',
    'رقم التليفون ده مسجل لفريلانسر تاني': 'Another freelancer already has this phone number.',
    'اسم الفريلانسر مطلوب': 'The freelancer name is required.',
    'رقم تليفون الفريلانسر مش مظبوط': 'The freelancer phone number is not valid.',
    'نوع النسبة لازم يكون pct أو fixed': 'The term must be a percentage or a fixed amount.',
    'قيمة النسبة لازم تكون أكبر من صفر': 'The term must be greater than zero.',
    'النسبة المئوية مش أكتر من 100': 'The percentage cannot be more than 100.',
    'الفريلانسر مش موجود': 'The freelancer does not exist.',
    'الفريلانسر مش موجود أو مش نشط': 'The freelancer does not exist or is not active.',
    'الليد مش موجود': 'The lead does not exist.',
    'الليد عليه بيعة مسجلة، الفريلانسر مش بيتغير بعدها': 'This lead has a recorded sale, so its freelancer cannot change.',
    'الليد ده عليه بيعة مسجلة بالفعل': 'This lead already has a recorded sale.',
    'تقسيم البيعة لصاحب الشركة أو مدير المبيعات': 'The split belongs to the owner or the head of sales.',
    'قيمة البيع لازم تكون أكبر من صفر': 'The sale value must be greater than zero.',
    'نسبة البائع لازم تكون بين 0 و 100': 'The split must be between 0 and 100.',
    'البيعة مش موجودة': 'The sale does not exist.',
    'الفريلانسر متسجل على الليد، مش بيتغير وقت البيعة': 'The freelancer is set on the lead and cannot change at the sale.',
    'مستخلص الفريلانسر لصاحب الشركة أو الهيد أوف سيلز': 'The freelancer statement is for the owner or the head of sales.',
    'مفيش مستحقات جديدة في الشهر ده': 'There is nothing new owed this month.',
    'المستخلص ده متعلم مدفوع قبل كده': 'This payout is already marked paid.',
    'المستخلص مش موجود': 'The payout does not exist.',
    'تعليم المستخلص مدفوع لصاحب الشركة أو الهيد أوف سيلز': 'Marking a payout paid is for the owner or the head of sales.',
    'not_allowed': 'Not allowed.',
    'not_authenticated': 'Sign in first.'
  };

  function lang() { return (window.crmLang && window.crmLang() === 'en') ? 'en' : 'ar'; }

  var T = function (s) {
    if (lang() !== 'en') return s;
    var t = window.crmTr ? window.crmTr(s) : s;
    if (t && t !== s) return t;
    return EN[s] || s;
  };

  /* LLD-473: a refusal carries its code beside the words, so a case reads
     data-code instead of the sentence. The code is the one the server sent as
     refused:<code>; a message with none sets no code. */
  var codeOf = function (msg) {
    var m = String((msg && msg.message) || msg || '').match(/refused:([a-z_]+)/i);
    return m ? 'err.' + m[1].toLowerCase() : '';
  };

  /* LLD-481, LLD-483, LLD-485, LLD-487: a refusal is a code, and the words for
     it are the dictionary's err.<code> (i18n.js) or crm-intake's REFUSE map -
     never the raw refused:<code> string. sale_in_payout_month arrives with a
     month placeholder in the detail, so the fixed sentence is what is shown. */
  var refusedCode = function (msg) {
    var m = String((msg && (msg.message || msg.detail)) || msg || '').match(/refused:([a-z_]+)/i);
    return m ? m[1].toLowerCase() : '';
  };

  var refuse = function (code) {
    var c = String(code || '').toLowerCase();
    if (!c) return '';
    if (window.CRM_INTAKE && typeof window.CRM_INTAKE.refuse === 'function') {
      var w = window.CRM_INTAKE.refuse(c);
      if (w && w !== c) return w;
    }
    var dict = window.crmTr ? (window.crmTr('err.' + c) || '') : '';
    if (dict && dict !== 'err.' + c) return dict;
    return '';
  };

  var errText = function (msg) {
    var m = String((msg && msg.message) || msg || '');
    var words = refuse(refusedCode(msg));
    if (words) return words;
    if (lang() !== 'en') return m;
    return EN[m] || m;
  };

  /* a Latin number or date inside an RTL panel keeps its own direction */
  var LTR = function () { return lang() === 'en' ? ' dir="ltr"' : ''; };

  function toast(msg, bad, code) {
    var el = document.getElementById('toast');
    if (!el) { if (bad) console.warn(msg); return; }
    var c = code || (bad ? codeOf(msg) : '');
    if (c) el.setAttribute('data-code', c); else el.removeAttribute('data-code');
    el.textContent = msg;
    el.hidden = false;
    el.className = 'toast' + (bad ? ' err' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, bad ? 5000 : 2600);
  }

  /* LLD-1324: a destructive action asks for confirmation in place, in the row it
     acts on, never in a browser dialog. The button is replaced by one sentence
     that names what goes and what is left alone, the yes carries the action's own
     verb, and the box closes when the action runs or when it is cancelled. Same
     shape as app.js:8709 (inlineConfirm), and it reuses that helper's .iconfirm
     class from styles.css:649 instead of styling a second copy.
     One addition: a reason field, because crm_freelancer_payout_reverse stores
     p_reason and the reversal is the thing a person will have to explain later. */
  function inlineConfirm(host, text, yesLabel, onYes) {
    if (!host) return;
    var old = host.querySelector('.iconfirm');
    if (old) old.remove();
    var box = document.createElement('div');
    box.className = 'iconfirm';
    box.innerHTML = '<p>' + esc(text) + '</p>' +
      '<input type="text" data-f="iconfirm-reason" placeholder="' + esc(T('السبب (اختياري)')) + '">' +
      '<div class="actions">' +
        '<button type="button" class="danger small" data-testid="confirm-yes">' + esc(yesLabel || T('اعكس')) + '</button>' +
        '<button type="button" class="ghost small" data-testid="confirm-no">' + T('إلغاء') + '</button>' +
      '</div>';
    host.appendChild(box);
    var btns = box.querySelectorAll('button');
    var yes = btns[0], no = btns[1];
    var reasonEl = box.querySelector('[data-f="iconfirm-reason"]');
    no.addEventListener('click', function () { box.remove(); });
    yes.addEventListener('click', async function () {
      yes.disabled = true; yes.textContent = T('بيعكس') + '…';
      try {
        await onYes(String((reasonEl && reasonEl.value) || '').trim());
      } finally {
        box.remove();
      }
    });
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

  function wireClose(host) {
    host.querySelectorAll('[data-act="close-screen"]').forEach(function (b) {
      b.addEventListener('click', function () { close(); });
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
    /* LLD-228: the default a new freelancer's percentage starts from is the
       company's freelancer rate. Read once with the register, from the same
       column the sale form reads at app.js:9576.
       assumption: 1 when the row or the column cannot be read, because 0114
       gives that column the default of 1 and the rule does not state a value. */
    var rt = await sb.from('settings').select('sale_rate_freelancer').eq('id', 1).maybeSingle();
    S.rateFreelancer = (!rt.error && rt.data && rt.data.sale_rate_freelancer !== null &&
      rt.data.sale_rate_freelancer !== undefined) ? Number(rt.data.sale_rate_freelancer) : 1;
    return { rows: r.data || [] };
  }

  function termText(f) {
    if (f.term_kind === 'pct') {
      return lang() === 'en' ? pct(f.term_value) + ' of the sale' : pct(f.term_value) + ' ' + T('من البيعة');
    }
    return lang() === 'en' ? money(f.term_value) + ' per sale' : money(f.term_value) + ' ' + T('لكل بيعة');
  }

  function regForm(f) {
    var isEdit = !!f;
    /* LLD-228: a new freelancer on a percentage starts from the company rate;
       an edit always opens on the freelancer's own recorded term. */
    f = f || { name: '', phone_e164: '', term_kind: 'pct',
               term_value: (S.rateFreelancer === null || S.rateFreelancer === undefined) ? '' : S.rateFreelancer,
               active: true };
    return '' +
      '<div class="card" data-form="freelancer">' +
      '<h3 class="dhead">' + (isEdit ? T('تعديل فريلانسر') : T('فريلانسر جديد')) + '</h3>' +
      '<input type="hidden" data-f="id" value="' + esc(f.id || '') + '">' +
      '<div class="row">' +
        '<div><label>' + T('الاسم') + '</label><input data-f="name" value="' + esc(f.name) + '"></div>' +
        '<div><label>' + T('التليفون') + '</label><input data-f="phone" type="tel" inputmode="tel" value="' + esc(f.phone_e164) + '" placeholder="01..."></div>' +
      '</div>' +
      '<div class="row">' +
        '<div><label>' + T('نوع العمولة') + '</label><select data-f="term-kind">' +
          '<option value="pct"' + (f.term_kind === 'pct' ? ' selected' : '') + '>' + T('نسبة من البيعة (%)') + '</option>' +
          '<option value="fixed"' + (f.term_kind === 'fixed' ? ' selected' : '') + '>' + T('مبلغ ثابت لكل بيعة') + '</option>' +
        '</select></div>' +
        '<div><label>' + T('القيمة') + '</label><input data-f="term-value" data-testid="free-term" type="number" min="0.01" step="0.01" value="' + esc(f.term_value) + '"></div>' +
      '</div>' +
      '<label class="chk"><input type="checkbox" data-f="active"' + (f.active ? ' checked' : '') + '> ' + T('نشط') + '</label>' +
      '<div class="actions">' +
        '<button type="button" class="primary small" data-act="save-freelancer" data-testid="free-save">' + T('حفظ') + '</button>' +
        '<button type="button" class="ghost small" data-act="cancel-freelancer">' + T('إلغاء') + '</button>' +
      '</div>' +
      '<p class="msg" data-out hidden></p>' +
      '</div>';
  }

  async function renderFreelancers(host) {
    if (!isWide()) {
      host.innerHTML = '<div class="card"><p class="msg err">' + T('الشاشة دي لصاحب الشركة أو الهيد أوف سيلز.') + '</p></div>';
      return;
    }
    host.innerHTML = '<div class="card"><p class="muted">' + T('بيجيب الفريلانسرز') + '…</p></div>';
    var d = await loadRegister();
    if (d.error) { host.innerHTML = '<div class="card"><p class="msg err">' + esc(errText(d.error)) + '</p></div>'; return; }
    S.freelancers = d.rows;
    host.innerHTML = '' +
      '<div class="card">' +
        '<div class="dbar"><h2>' + T('الفريلانسرز') + '</h2>' +
        '<button type="button" class="primary small" data-act="new-freelancer">+ ' + T('فريلانسر') + '</button>' +
        '<button type="button" class="ghost small" data-act="close-screen">' + T('رجوع') + '</button></div>' +
        (d.rows.length ? '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
          '<th>' + T('الاسم') + '</th><th>' + T('التليفون') + '</th><th>' + T('العمولة') + '</th><th>' + T('الحالة') + '</th><th></th></tr></thead><tbody>' +
          d.rows.map(function (f) {
            return '<tr data-freelancer="' + esc(f.id) + '">' +
              '<td>' + esc(f.name) + '</td>' +
              '<td dir="ltr">' + esc(f.phone_e164) + '</td>' +
              '<td' + LTR() + '>' + esc(termText(f)) + '</td>' +
              '<td>' + (f.active ? T('نشط') : T('موقوف')) + '</td>' +
              '<td>' +
                '<button type="button" class="ghost small" data-act="edit-freelancer" data-id="' + esc(f.id) + '">' + T('تعديل') + '</button> ' +
                '<button type="button" class="ghost small" data-act="statement" data-testid="free-statement" data-id="' + esc(f.id) + '">' + T('المستخلص') + '</button>' +
              '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<p class="muted">' + T('مفيش فريلانسرز لسه. زوّد واحد بالعمولة اللي بتدفعها له.') + '</p>') +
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
    /* LLD-228, the second half: the prefilled number is a percentage, and it
       must not sit in a fixed-amount box where it reads as EGP. Switching the
       kind to a fixed amount clears the box (the number was a percentage, and
       a percentage read as EGP is a wrong payment); switching back to a
       percentage restores the company rate only when the box is empty, so the
       user's own figure is not overwritten by a default. */
    var kindEl = slot.querySelector('[data-f="term-kind"]');
    var valueEl = slot.querySelector('[data-f="term-value"]');
    if (kindEl && valueEl) {
      kindEl.addEventListener('change', function () {
        if (kindEl.value === 'fixed') {
          valueEl.value = '';
        } else if (!String(valueEl.value || '').trim() && S.rateFreelancer !== null && S.rateFreelancer !== undefined) {
          valueEl.value = S.rateFreelancer;
        }
      });
    }
    slot.querySelector('[data-act="cancel-freelancer"]').addEventListener('click', function () { slot.innerHTML = ''; });
    slot.querySelector('[data-act="save-freelancer"]').addEventListener('click', async function () {
      var btn = this; btn.disabled = true; btn.textContent = T('بيحفظ') + '…';
      var r = await sb.rpc('crm_freelancer_save', {
        p_id: val('id') || null,
        p_name: val('name'),
        p_phone: val('phone'),
        p_term_kind: val('term-kind'),
        p_term_value: Number(val('term-value')) || null,
        p_active: !!slot.querySelector('[data-f="active"]').checked
      });
      btn.disabled = false; btn.textContent = T('حفظ');
      if (r.error) { out.hidden = false; out.className = 'msg err'; out.textContent = errText(r.error); return; }
      /* S-FREE / LLD-1253: the save writes its own audit row, because the
         function does not. Best effort: the register is saved either way, and a
         missing audit function leaves the row for the database side. */
      try {
        await sb.rpc('crm_audit_write', {
          p_kind: 'account', p_target_table: 'freelancers',
          p_target_id: (r.data && (r.data.id || r.data.freelancer_id)) || val('id') || null,
          p_field: 'save', p_old: null, p_new: val('name') || null,
          p_meta: { term_kind: val('term-kind'), term_value: Number(val('term-value')) || null }
        });
      } catch (_) {}
      toast(T('الفريلانسر اتحفظ'));
      renderFreelancers(host);
    });
  }

  /* ------------------------------------------------------------------------
     LLD-054: the statement a freelancer is handed. The month's sales, the
     month's adjustments and the month's reversed payouts as their own lines, the
     payouts themselves, and a print and a CSV export so it can leave the screen.
     LLD-057 / LLD-058: the reverse and the adjustment actions live on this card,
     because this is where a payout and its month are on screen together.
     --------------------------------------------------------------------- */
  function csvCell(v) {
    var s = String(v === null || v === undefined ? '' : v);
    /* a cell that opens with = + - @ or a tab is a formula to Excel, so it is
       prefixed with a quote — the same rule the data screen's export uses. */
    if (/^[=+\-@\t]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function downloadText(name, text, mime) {
    var url = URL.createObjectURL(new Blob([text], { type: mime || 'text/csv;charset=utf-8' }));
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  async function renderStatement(host, freelancerId) {
    var slot = host.querySelector('[data-slot="statement"]');
    var month = slot.getAttribute('data-month') || monthKey();
    slot.innerHTML = '<div class="card"><p class="muted">' + T('بيجيب المستخلص') + '…</p></div>';
    var r = await sb.rpc('crm_freelancer_statement', { p_freelancer_id: freelancerId, p_period: month + '-01' });
    if (r.error) { slot.innerHTML = '<div class="card"><p class="msg err">' + esc(errText(r.error)) + '</p></div>'; return; }
    var st = r.data || {};
    var lines = st.sales || [];
    var payouts = st.payouts || [];
    /* 0113 §5: the statement itself returns this month's adjustments
       (adjustments, adjustments_total), excludes voided payouts from `payouts`
       and from `paid`, folds the adjustments into `owed`, and reports `overpaid`
       so a negative remaining is never read as a debt. Everything below reads
       those fields; the screen does no money arithmetic of its own. */
    var hasAdj = Array.isArray(st.adjustments);
    var adjustments = hasAdj ? st.adjustments : [];
    var adjSum = Number(st.adjustments_total || 0);
    var overpaid = Number(st.overpaid || 0);
    slot.setAttribute('data-month', month);

    /* The one thing the function does not return is the payout it voided: 0113
       filters voided payouts out of the statement on purpose. The reversal lines
       are read from the table so a reversed payout still has a line to point at.
       Without 0113 the column does not exist, the read fails, and the block stays
       empty — no made-up history. */
    var reversed = [];
    try {
      var pr = await sb.from('freelancer_payouts')
        .select('id, seq, amount, voided_at, void_reason')
        .eq('freelancer_id', freelancerId).eq('period_month', month + '-01')
        .not('voided_at', 'is', null).order('seq');
      if (!pr.error) reversed = pr.data || [];
    } catch (e) { /* pre-0113 database */ }
    var revSum = reversed.reduce(function (a, x) { return a + Number(x.amount || 0); }, 0);

    slot.innerHTML = '' +
      '<div class="card" data-t="statement">' +
        '<div class="dbar"><h3 class="dhead">' + T('مستخلص') + ' ' + esc(st.name || '') + '</h3>' +
          '<input type="month" data-f="period" value="' + esc(month) + '" aria-label="' + T('الشهر') + '">' +
          '<button type="button" class="ghost small" data-act="print-statement">' + T('طباعة') + '</button>' +
          '<button type="button" class="ghost small" data-act="export-statement">' + T('تصدير') + '</button>' +
          '<button type="button" class="ghost small" data-act="close-statement">' + T('إغلاق') + '</button></div>' +
        '<div class="dbar">' +
          '<div class="tag">' + T('عمولة الشهر') + ' <b data-t="owed">' + money(st.owed) + '</b></div>' +
          '<div class="tag">' + T('اتدفع') + ' <b data-t="paid">' + money(st.paid) + '</b></div>' +
          '<div class="tag">' + T('تسويات') + ' <b data-t="adjustments">' + money(adjSum) + '</b></div>' +
          '<div class="tag">' + T('الباقي') + ' <b data-t="remaining">' + money(st.remaining) + '</b></div>' +
          (overpaid > 0 ? '<div class="tag">' + T('مدفوع زيادة') + ' <b data-t="overpaid">' + money(overpaid) + '</b></div>' : '') +
          '<div class="tag">' + T('ليدز جابها') + ' <b data-t="leads-brought">' + (st.leads_brought_period || 0) + '</b> ' + T('الشهر ده ·') + ' ' + (st.leads_brought || 0) + ' ' + T('الإجمالي') + '</div>' +
        '</div>' +
        (lines.length ? '<div class="dtable-wrap"><table class="dtable"><thead><tr>' +
          '<th>' + T('التاريخ') + '</th><th>' + T('العميل') + '</th><th>' + T('قيمة البيع') + '</th><th>' + T('عمولته') + '</th><th>' + T('مستخلص') + '</th></tr></thead><tbody>' +
          lines.map(function (l) {
            return '<tr><td' + LTR() + '>' + day(l.sale_date) + '</td><td>' + esc(l.lead_name || '') + '</td>' +
              '<td' + LTR() + '>' + money(l.amount) + '</td><td' + LTR() + '>' + money(l.freelancer_commission) + '</td>' +
              '<td>' + (l.payout_id ? T('اتحسب') : T('لسه')) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<p class="muted">' + T('مفيش بيعات للفريلانسر ده في الشهر ده.') + '</p>') +
        (adjustments.length
          ? '<h4 class="dhead">' + T('التسويات') + '</h4><ul class="plain" data-t="adjustment-lines">' + adjustments.map(function (a) {
              return '<li class="item"><b' + LTR() + '>' + money(a.amount) + '</b> · ' + esc(a.reason || T('بدون سبب')) +
                ' <span class="tag">' + day(a.created_at) + '</span>' +
                (a.applied_payout_id ? ' <span class="tag">' + T('اتخصمت') + '</span>' : '') + '</li>';
            }).join('') + '</ul>'
          : (hasAdj ? '<p class="muted" data-t="adjustment-lines">' + T('مفيش تسويات على الشهر ده.') + '</p>' : '')) +
        (reversed.length
          ? '<h4 class="dhead">' + T('مستخلصات ملغية') + '</h4><ul class="plain" data-t="reversal-lines">' + reversed.map(function (x) {
              return '<li class="item"><b>' + T('مستخلص') + ' #' + esc(x.seq) + '</b> · <b' + LTR() + '>' + money(x.amount) + '</b>' +
                ' <span class="tag">' + esc(x.void_reason || T('بدون سبب')) + '</span> <span class="tag">' + day(x.voided_at) + '</span></li>';
            }).join('') + '</ul>'
          : '') +
        (payouts.length ? '<ul class="plain">' + payouts.map(function (p) {
          return '<li class="item" data-payout="' + esc(p.payout_id) + '"><b>' + T('مستخلص') + ' #' + p.seq + '</b> <span>' + money(p.amount) + ' · ' +
            (p.paid_at ? T('مدفوع') + ' ' + day(p.paid_at) : T('مستني')) + '</span> ' +
            (!p.paid_at ? '<button type="button" class="ghost small" data-act="payout-paid" data-testid="free-paid" data-id="' + esc(p.payout_id) + '">' + T('علّمه مدفوع') + '</button>' : '') +
            (!p.paid_at ? '<button type="button" class="ghost small" data-act="payout-reverse" data-testid="free-reverse" data-id="' + esc(p.payout_id) + '" data-seq="' + esc(p.seq) + '" data-amount="' + esc(p.amount) + '">' + T('اعكس المستخلص') + '</button>' : '') +
            '</li>';
        }).join('') + '</ul>' : '') +
        '<div class="actions"><button type="button" class="primary small" data-act="payout">' + T('اعمل مستخلص للشهر') + '</button></div>' +
        '<div class="row" style="margin-top:10px">' +
          '<div><label for="free-adj-amount">' + T('تسوية (بالمبلغ، سالب للخصم)') + '</label>' +
            '<input id="free-adj-amount" type="number" step="0.01" data-f="adj-amount" inputmode="decimal"></div>' +
          '<div><label for="free-adj-reason">' + T('سبب التسوية') + '</label>' +
            '<input id="free-adj-reason" type="text" data-f="adj-reason"></div>' +
          '<div style="display:flex;align-items:end"><button type="button" class="ghost small" data-act="adjustment-add" data-testid="free-adjust">' + T('أضف تسوية') + '</button></div>' +
        '</div>' +
        '<p class="msg" data-out hidden></p>' +
      '</div>';

    var out = slot.querySelector('[data-out]');
    var showErr = function (e) {
      out.hidden = false; out.className = 'msg err'; out.textContent = errText(e);
      var c = codeOf(e);
      if (c) out.setAttribute('data-code', c); else out.removeAttribute('data-code');
    };
    slot.querySelector('[data-act="close-statement"]').addEventListener('click', function () { slot.innerHTML = ''; });
    slot.querySelector('[data-f="period"]').addEventListener('change', function (e) {
      slot.setAttribute('data-month', e.target.value || monthKey());
      renderStatement(host, freelancerId);
    });

    /* LLD-054: the statement leaves the screen — printed on its own, and as a
       CSV of the same lines. Nothing is recomputed for the file: the same
       values the card shows are the ones written out. */
    slot.querySelector('[data-act="print-statement"]').addEventListener('click', function () {
      if (!document.getElementById('crmfree-print')) {
        var ps = document.createElement('style');
        ps.id = 'crmfree-print';
        ps.textContent = '@media print{body *{visibility:hidden}[data-t="statement"],[data-t="statement"] *{visibility:visible}' +
          '[data-t="statement"]{position:absolute;inset-inline-start:0;top:0;width:100%;box-shadow:none}}';
        document.head.appendChild(ps);
      }
      window.print();
    });
    slot.querySelector('[data-act="export-statement"]').addEventListener('click', function () {
      var rows = [[T('مستخلص'), st.name || '', month]];
      rows.push([T('التاريخ'), T('العميل'), T('قيمة البيع'), T('عمولته'), T('مستخلص')]);
      lines.forEach(function (l) { rows.push([l.sale_date, l.lead_name || '', l.amount, l.freelancer_commission, l.payout_id ? T('اتحسب') : T('لسه')]); });
      if (adjustments.length) {
        rows.push([T('التسويات'), T('المبلغ'), T('السبب')]);
        adjustments.forEach(function (a) { rows.push([a.created_at, a.amount, a.reason || '']); });
      }
      if (reversed.length) {
        rows.push([T('مستخلصات ملغية'), '#', T('المبلغ'), T('السبب'), T('التاريخ')]);
        reversed.forEach(function (x) { rows.push(['', x.seq, x.amount, x.void_reason || '', x.voided_at]); });
      }
      rows.push([T('مستخلص'), '#', T('المبلغ'), T('الحالة')]);
      payouts.forEach(function (p) { rows.push(['', p.seq, p.amount, p.paid_at ? T('مدفوع') : T('مستني')]); });
      rows.push([T('عمولة الشهر'), st.owed], [T('اتدفع'), st.paid], [T('تسويات'), adjSum], [T('الباقي'), st.remaining]);
      if (overpaid > 0) rows.push([T('مدفوع زيادة'), overpaid]);
      if (reversed.length) rows.push([T('مستخلصات ملغية'), revSum]);
      downloadText('freelancer-' + (st.name || freelancerId) + '-' + month + '.csv',
        '\ufeff' + rows.map(function (r2) { return r2.map(csvCell).join(','); }).join('\r\n'));
      toast(T('الملف نزل'));
    });

    slot.querySelector('[data-act="payout"]').addEventListener('click', async function () {
      var btn = this; btn.disabled = true; btn.textContent = T('بيعمل') + '…';
      var r2 = await sb.rpc('crm_freelancer_payout', { p_freelancer_id: freelancerId, p_period: month + '-01' });
      btn.disabled = false; btn.textContent = T('اعمل مستخلص للشهر');
      if (r2.error) { showErr(r2.error); return; }
      toast(T('المستخلص اتعمل') + ': ' + money(r2.data && r2.data.amount));
      renderStatement(host, freelancerId);
    });
    slot.querySelectorAll('[data-act="payout-paid"]').forEach(function (b) {
      b.addEventListener('click', async function () {
        b.disabled = true;
        var r3 = await sb.rpc('crm_freelancer_payout_paid', { p_payout_id: b.getAttribute('data-id') });
        b.disabled = false;
        if (r3.error) { showErr(r3.error); return; }
        toast(T('اتعلم مدفوع'));
        renderStatement(host, freelancerId);
      });
    });
    /* LLD-057: crm_freelancer_payout_reverse (0113 §2) voids an unpaid payout and
       releases its sales back to due. It refuses a paid payout on its own — the
       money that left is settled with a clawback on the next month — so a paid
       payout gets no button rather than a button that fails.
       LLD-1324: the confirmation is in the payout's own row, in the rule's shape:
       what goes (this payout and the sales it held), what is left alone (the
       month, the other payouts), and a yes that carries the action's verb. */
    slot.querySelectorAll('[data-act="payout-reverse"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var seq = b.getAttribute('data-seq'), amt = b.getAttribute('data-amount');
        var row = b.closest ? b.closest('li[data-payout]') : b.parentNode;
        inlineConfirm(row,
          T('هيتلغي المستخلص') + ' #' + seq + ' (' + money(amt) + ') والبيع اللي كان فيه هيرجع مستحق. ' +
            T('الشهر وباقي المستخلصات مش هيتأثروا.'),
          T('اعكس المستخلص'),
          async function (reason) {
            b.disabled = true;
            var r4 = await sb.rpc('crm_freelancer_payout_reverse', {
              p_payout_id: b.getAttribute('data-id'), p_reason: reason || null
            });
            b.disabled = false;
            if (r4.error) { showErr(r4.error); return; }
            toast(T('المستخلص اتلغى') + (r4.data && r4.data.released_sales ? ' · ' + r4.data.released_sales + ' ' + T('بيعة اترجعت') : ''));
            renderStatement(host, freelancerId);
          });
      });
    });
    /* LLD-058: a signed adjustment on this month (0113 §3). The next payout of
       the month absorbs it; a negative one is the clawback. */
    slot.querySelector('[data-act="adjustment-add"]').addEventListener('click', async function () {
      var b = this;
      var amtEl = slot.querySelector('[data-f="adj-amount"]');
      var whyEl = slot.querySelector('[data-f="adj-reason"]');
      var amount = Number(String(amtEl.value || '').replace(',', '.'));
      if (!isFinite(amount) || amount === 0) { toast(T('اكتب مبلغ التسوية'), true); return; }
      b.disabled = true;
      var r5 = await sb.rpc('crm_freelancer_adjustment_add', {
        p_freelancer_id: freelancerId, p_amount: amount, p_reason: String(whyEl.value || '').trim() || null, p_period: month + '-01'
      });
      b.disabled = false;
      if (r5.error) { showErr(r5.error); return; }
      toast(T('التسوية اتسجلت'));
      renderStatement(host, freelancerId);
    });
  }

  function paneEl() { return document.querySelector('.pane .panel'); }

  function tabStrip() { return document.querySelector('.leads-nav .sub-tabs'); }

  function injectTabs() {
    injectDataEntry();
    var strip = tabStrip();
    if (!strip || !S.role) return;
    /* the strip is not scrollable in the light theme, so one more tab would
       push the page wider than the phone. One id-scoped rule makes it scroll. */
    strip.classList.add('crmfree-strip');
    /* 2026-12-30: the closed-deals tab is crm-deals-resale.js's. This file used
       to inject [data-sub="closed"] here as well, so the same screen had two
       owners and two writers on `sales`. Removed on the owner's ruling. */
    if (isWide() && !strip.querySelector('[data-sub="freelancers"]')) {
      var f = document.createElement('button');
      f.type = 'button';
      f.className = 'sub-tab';
      f.setAttribute('data-sub', 'freelancers');
      f.setAttribute('data-crmfree', 'freelancers');
      f.textContent = T('الفريلانسرز');
      strip.appendChild(f);
    }
  }

  /* one strip, several screens behind it: whatever is on screen is the tab that is on.
     Each screen restores only what was visible when it opened, so a screen closing does
     not put the data table back on top of the screen the user came from. */
  function markVisible() {
    var box = document.getElementById('crmfree-data-strip');
    var pane = paneEl();
    if (!box || !pane) return;
    var shown = function (id) {
      var el = document.getElementById(id);
      return !!(el && pane.contains(el) && getComputedStyle(el).display !== 'none');
    };
    var on = shown('crmadmin-screen') ? '[data-crmadmin="open"]'
      : shown('crmexport-screen') ? '[data-crmexport]'
        : shown('crmfree-screen') ? '[data-crmfree]'
          : shown('ci-screen') ? '[data-sub="dnd"]' : null;
    box.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.toggle('on', !!on && b.matches(on)); });
  }
  window.CRM_STRIP_MARK = markVisible;

  /* closing a screen puts back what was there when it opened. The screen underneath
     can be gone by then - the blocked numbers remove themselves the moment another
     tab is picked - so when nothing but the strip is left, the data table is what is
     underneath and it comes back. */
  function restorePane(pane, prev, host) {
    if (!pane) return;
    var left = [];
    Array.prototype.forEach.call(pane.children, function (el) {
      if (el === host) return;          /* this one is on its way out */
      var on = (!prev || prev.indexOf(el) >= 0);
      el.style.display = on ? '' : 'none';
      if (on) left.push(el);
    });
    var onlyStrip = left.every(function (el) {
      return el.id === 'crmfree-data-strip' || el.id === 'crmadmin-strip' || el.classList.contains('leads-nav');
    });
    if (onlyStrip) {
      var ob = document.getElementById('owner-body');
      if (ob) ob.style.display = '';
    }
  }
  window.CRM_PANE_RESTORE = restorePane;

  function markTab(view) {
    /* one tab is the current one: the strip is shared with the blocked numbers and
       the export screen, so clearing first keeps a stale "on" from sitting beside it */
    var box = document.getElementById('crmfree-data-strip');
    if (box) box.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('on'); });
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
    var b = strip.querySelector('[data-crmfree="' + view + '"]');
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-tab';
      b.setAttribute('data-sub', view);
      b.setAttribute('data-crmfree', view);
      strip.appendChild(b);
    }
    b.textContent = T(label);
  }

  function injectDataEntry() {
    var host = document.getElementById('data-table');
    var box = document.getElementById('crmfree-data-strip');
    /* the strip carries one button now, so it only exists for a wide role */
    if (!S.role || !host || !isWide()) { if (box) box.remove(); return; }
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
    addBtn(strip, 'freelancers', T('الفريلانسرز'));
    /* LLD-719 / O-DND-01.R3: the blocked numbers are the third data sub-tab.
       crm-intake.js owns that screen and answers the press; this file only puts
       the tab in the strip it already builds, so the button carries no
       data-crmfree and is not routed back here. */
    if (!strip.querySelector('[data-sub="dnd"]')) {
      var dnd = document.createElement('button');
      dnd.type = 'button';
      dnd.className = 'sub-tab';
      dnd.setAttribute('data-sub', 'dnd');
      dnd.textContent = T('أرقام محظورة');
      strip.appendChild(dnd);
    }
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
    /* D-LAYOUT-02: this strip used to be a sideways scroller with the bar hidden, so at
       390px two of its buttons showed and the rest were off screen with nothing to say
       so. It wraps now, and every button is visible. */
    '#app .leads-nav .sub-tabs.crmfree-strip{flex-wrap:wrap;overflow-x:visible}' +
    '#app .leads-nav .sub-tabs.crmfree-strip .sub-tab{padding:7px 11px;font-size:12px}';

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
    if (!pane) { toast(T('افتح البايبلاين الأول'), true); return; }
    await loadMe();
    if (!S.role) { toast(T('محتاج تسجيل دخول'), true); return; }
    var host = document.getElementById('crmfree-screen');
    if (!host) {
      host = document.createElement('div');
      host.id = 'crmfree-screen';
      host.className = 'crmfree-screen';
      pane.appendChild(host);
    }
    S.prev = Array.prototype.filter.call(pane.children, function (el) { return getComputedStyle(el).display !== 'none'; });
    Array.prototype.forEach.call(pane.children, function (el) {
      var keep = el === host || el.classList.contains('leads-nav') || el.id === 'crmfree-data-strip';
      if (!keep) el.style.display = 'none';
    });
    /* another data tab may have hidden this host on its way in */
    host.style.display = '';
    /* the only view this module owns; 'closed' belongs to crm-deals-resale.js */
    if (view !== 'freelancers') view = 'freelancers';
    S.view = view;
    markTab(view);
    await renderFreelancers(host);
  }

  function close() {
    var host = document.getElementById('crmfree-screen');
    var pane = paneEl();
    var ci = document.getElementById('ci-screen');
    if (ci) ci.remove();
    if (window.CRM_PANE_RESTORE) window.CRM_PANE_RESTORE(pane, S.prev, host);
    else if (pane) Array.prototype.forEach.call(pane.children, function (el) { el.style.display = ''; });
    if (host) host.remove();
    if (window.CRM_STRIP_MARK) window.CRM_STRIP_MARK();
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
        /* only while this screen is the one on show: another data tab can be open over
           it, and re-marking ours then put two tabs on at once */
        else if (getComputedStyle(host).display !== 'none') markTab(S.view);
      }
      injectTabs();
      if (window.CRM_STRIP_MARK) window.CRM_STRIP_MARK();
    });
  }

  /* a language switch has to reach the words this module already painted */
  function applyLang() {
    document.querySelectorAll('[data-crmfree]').forEach(function (b) {
      var k = b.getAttribute('data-crmfree');
      b.textContent = T('الفريلانسرز');
    });
    var fh = document.getElementById('crmfree-screen');
    if (S.view && fh && getComputedStyle(fh).display !== 'none') open(S.view);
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

    var lastLang = lang();
    setInterval(function () {
      injectTabs();
      if (lang() !== lastLang) { lastLang = lang(); applyLang(); }
    }, 2500);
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
    return '<label for="' + p + '-fl">' + T('الفريلانسر') + '</label>' +
      '<select id="' + p + '-fl" data-f="freelancer" data-testid="free-pick"><option value="">' + T('بدون') + '</option>' + opts + '</select>';
  }

  async function setLeadFreelancer(leadId, freelancerId) {
    if (!leadId || !freelancerId) return { skipped: true };
    var r = await sb.rpc('crm_lead_set_freelancer', { p_lead_id: leadId, p_freelancer_id: freelancerId });
    if (r.error) { toast(errText(r.error), true); return { error: r.error }; }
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
