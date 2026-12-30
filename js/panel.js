/* ============================================================================
   js/panel.js  -  the lead panel, declared once (LLD-013, decision 14)
   ----------------------------------------------------------------------------
   One declaration paints three surfaces: the seller's panel (edit mode), the
   manager's lead view and the calendar day list (read mode). The order below is
   the order on the screen:

     1 lead_info   بيانات الليد        always
     2 result      النتيجة             every result ('*')
     3 interest    الاهتمام            interested, meeting_set, future_potential
     4 cil         CIL                 interested, meeting_set
     5 when        المتابعة / الميتنج   interested, meeting_set
     6 meeting     تفاصيل الميتنج      meeting_set, and after a held meeting
     7 note        الملاحظة            always
     8 roleplay    النتيجة والرول بلاي  the follow tab only
     9 sale        البيعة              a lead whose meeting is held
    10 audit       سجل التغييرات       always
    11 history     تاريخ المكالمات      always

   The design's table numbers eight boxes (LLD-875 to LLD-882); the panel the app
   paints carries eleven, the extra three being the change log, the roleplay
   block and the sale block. The design agent corrected the count.

   THE IDS BELONG TO THE APP, NOT TO THIS FILE. A field's key is the database
   column; the id is what app.js binds. FIELD_IDS is that translation, and a
   field not listed keeps f-<key>-<index>. The wrapper ids are the ones
   applyResultVis and the reveal handlers look up (bpr, typelbl, arealbl, cbwrap,
   mtglbl, botherwrap, dpwrap, dpotherwrap, cilbox, rlwrap, notewrap, fnwrap,
   meetbox, salebox, salebody), so the panel is still revealed field by field
   instead of re-rendered.

   In edit mode every box is painted, and the ones showsFor excludes carry
   `hidden`, because the picker reveals them by id (applyResultVis). In read mode
   only the visible boxes are painted; there is no picker there.

   Wiring (not done here; both files belong to other agents):
     - index.html: one <script src="js/panel.js" defer></script> before app.js
     - app.js drawList: replace the inline `data-box` template with
         CRM_PANEL.renderPanel(lead, 'edit', { index: i, surface: 'follow'|'batch', renderers: {...} })
       and the manager lead view and the calendar day list with mode 'read'.
   ========================================================================== */
(function (root) {
  'use strict';

  var ALL = '*';

  /* the id the app binds for a field key; everything else is f-<key>-<index> */
  var FIELD_IDS = {
    status_code: 'f-status',
    budget_band: 'f-budget',
    payment_type: 'f-pay',
    down_payment_code: 'f-dp',
    interest_type: 'f-type',
    interest_area: 'f-area',
    callback_at: 'f-callback',
    meeting_at: 'f-mtg',
    is_dnc: 'dnc',
    note: 'f-note',
    future_note: 'f-fnote',
    budget_other: 'f-budget-other',
    down_payment_other: 'f-dp-other',
    rp_dev: 'rp-dev',
    rp_with: 'rp-with'
  };

  /* the data-f a field carries where the design's selector is not the column
     key: O-KPI/A-UI-03 name [data-f="result"] for the status picker, whose
     column is status_code. The id and the key underneath do not change. */
  var DATA_F = {
    status_code: 'result',
    /* LLD-1327: the design names the field, and one field can sit on more than
       one control. The lead's source is three of them (free text, the seller who
       brought it, the campaign), so all three carry data-f="source" and get the
       same explanation; the column each one reads stays its own key underneath.
       The down payment is the design's `down_payment`, which the column calls
       down_payment_code. */
    source_text: 'source',
    source_seller: 'source',
    source_campaign: 'source',
    down_payment_code: 'down_payment'
  };

  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function codeOf(lead) {
    return (lead && ((lead.state && lead.state.status_code) || lead.status_code)) || 'new';
  }
  function isMeet(lead) { return codeOf(lead) === 'meeting_set'; }
  function heldMeeting(lead) { return !!(lead && lead.meeting && lead.meeting.held); }
  function notMeet(lead) { return !isMeet(lead); }
  function budgetOther(lead) { return !!lead && !!lead.state && lead.state.budget_band === 'other'; }
  function installment(lead) { return !!lead && !!lead.state && lead.state.payment_type === 'installment'; }
  function downOther(lead) { return installment(lead) && !!lead.state && lead.state.down_payment_code === 'other'; }
  function followSurface(lead, ctx) { return !!ctx && ctx.surface === 'follow'; }
  /* the meeting details are locked until the meeting is marked held, which is
     what the template's `locked` class says and what the mlock line explains */
  function meetingLocked(lead) { return !heldMeeting(lead); }
  function wantsCallback(lead) {
    var c = codeOf(lead);
    return c === 'interested' || c === 'future_potential';
  }

  /* A field is { key, labelAr, labelEn, kind, from, options, when, wrap,
     labelId, labelSpanId, attrs }.
     kind:         text | number | select | textarea | datetime | date | check | labels
     from:         lead | state | meeting
     options:      the name of an option list the caller passes in opts.options
     when:         a predicate over (lead, ctx). A field whose `when` is false is
                   NOT painted; use wrap.hidden instead when the app reveals it by id
     wrap:         { id, cls, hidden } — the wrapper the app reveals by id
     labelId:      the id app.js writes a label's text into (typelbl, mtglbl)
     labelSpanId:  the id of a span inside the label (cblbl)
     attrs:        function (index) returning extra attributes (the data-budget,
                   data-pay and data-dp the reveal handlers read)
     A box may also carry:
     wrapAll:      { id, cls, attrs } around the whole body (cilbox, meetbox, salebox)
     body:         function (lead, mode, opts, i) -> html for a box with no fields
     after:        function (lead, mode, opts, i) -> html after the fieldset */
  var PANEL_BOXES = [
    {
      n: 1, id: 'lead_info', titleAr: 'بيانات الليد', titleEn: 'Lead details',
      showsFor: [ALL], readOnly: true, custom: 'lead_info',
      fields: [
        { key: 'full_name', labelAr: 'الاسم', labelEn: 'Name', kind: 'text', from: 'lead' },
        { key: 'phone_e164', labelAr: 'الموبايل', labelEn: 'Mobile', kind: 'text', from: 'lead' },
        { key: 'source_text', labelAr: 'المصدر', labelEn: 'Source', kind: 'text', from: 'lead' },
        { key: 'source_seller', labelAr: 'سيلز المصدر', labelEn: 'Source seller', kind: 'text', from: 'lead' },
        { key: 'source_campaign', labelAr: 'الكامبين', labelEn: 'Campaign', kind: 'text', from: 'lead' },
        { key: 'logged_by', labelAr: 'اتسجل بواسطة', labelEn: 'Logged by', kind: 'text', from: 'lead' },
        { key: 'freelancer', labelAr: 'الفريلانسر', labelEn: 'Freelancer', kind: 'text', from: 'lead' },
        { key: 'labels', labelAr: 'ليبلز', labelEn: 'Labels', kind: 'labels', from: 'lead' }
      ]
    },
    {
      n: 2, id: 'result', titleAr: 'النتيجة', titleEn: 'Result',
      /* A-UI-03.R1: the picker never hides on a lead the seller owns, in a
         batch or not, so this box is on every result. */
      showsFor: [ALL],
      fields: [
        { key: 'status_code', labelAr: 'النتيجة', labelEn: 'Result', kind: 'select', from: 'state', options: 'statuses' },
        { key: 'is_dnc', labelAr: 'DND — مش يتكلم تانى', labelEn: 'DND — do not call again', kind: 'check', from: 'lead' }
      ],
      /* the future-interest note and the new-unit button sit under the result
         today, and both are revealed by id */
      after: function (lead, mode, opts, i) {
        var en = opts.lang === 'en';
        return '<div class="fld" id="fnwrap-' + i + '"' + (codeOf(lead) === 'future_potential' || (lead && lead.future_note) ? '' : ' hidden') + '>' +
            '<label for="f-fnote-' + i + '">' + esc(en ? 'Future interest note' : 'نوت الاهتمام المستقبلي') + '</label>' +
            '<textarea id="f-fnote-' + i + '" data-f="future_note" rows="4">' + esc(lead && lead.future_note) + '</textarea>' +
          '</div>' +
          '<div class="fld rl-add-wrap" id="rlwrap-' + i + '"' + (codeOf(lead) === 'has_resale' ? '' : ' hidden') + '>' +
            '<button class="primary small" type="button" data-rl-add="' + i + '" data-act="new-unit">' + esc(en ? 'Add a unit' : 'حط وحدة جديدة') + '</button>' +
          '</div>';
      }
    },
    {
      n: 3, id: 'interest', titleAr: 'الاهتمام', titleEn: 'Interest',
      showsFor: ['interested', 'meeting_set', 'future_potential'],
      fields: [
        /* budget and payment share one row today, so they share one wrapper id */
        { key: 'budget_band', labelAr: 'البادجت', labelEn: 'Budget', kind: 'select', from: 'state', options: 'budget',
          attrs: function (i) { return { 'data-budget': i }; }, wrap: { id: 'bpr', cls: 'row' } },
        { key: 'payment_type', labelAr: 'الدفع', labelEn: 'Payment', kind: 'select', from: 'state', options: 'pay',
          attrs: function (i) { return { 'data-pay': i }; }, wrap: { id: 'bpr' } },
        { key: 'budget_other', labelAr: 'البادجت بالتفصيل', labelEn: 'Budget details', kind: 'text', from: 'state',
          wrap: { id: 'botherwrap', hidden: function (lead) { return !budgetOther(lead); } } },
        { key: 'down_payment_code', labelAr: 'المقدم', labelEn: 'Down payment', kind: 'select', from: 'state', options: 'down',
          attrs: function (i) { return { 'data-dp': i }; },
          wrap: { id: 'dpwrap', hidden: function (lead) { return !installment(lead); } } },
        { key: 'down_payment_other', labelAr: 'المقدم بالتفصيل', labelEn: 'Down payment details', kind: 'text', from: 'state',
          wrap: { id: 'dpotherwrap', hidden: function (lead) { return !downOther(lead); } } },
        { key: 'interest_type', labelAr: 'مهتم بإيه', labelEn: 'Interested in', kind: 'text', from: 'state', labelId: 'typelbl' },
        { key: 'interest_area', labelAr: 'المنطقة أو الكومباوند', labelEn: 'Area or compound', kind: 'text', from: 'state', labelId: 'arealbl' }
      ]
    },
    {
      n: 4, id: 'cil', titleAr: 'CIL', titleEn: 'CIL',
      showsFor: ['interested', 'meeting_set'], custom: 'cil',
      wrapAll: { id: 'cilbox', cls: 'fld' },
      fields: [
        { key: 'needs_cil', labelAr: 'محتاج CIL', labelEn: 'Needs CIL', kind: 'check', from: 'state' },
        { key: 'cil_mail', labelAr: 'نص الميل', labelEn: 'Mail text', kind: 'textarea', from: 'state' },
        { key: 'photo_path', labelAr: 'الصورة', labelEn: 'Photo', kind: 'text', from: 'state' },
        { key: 'cil_sent', labelAr: 'CIL اتبعت', labelEn: 'CIL sent', kind: 'check', from: 'state' }
      ]
    },
    {
      n: 5, id: 'when', titleAr: 'المتابعة', titleEn: 'Follow-up',
      /* one slot, the title follows the result: a follow-up time for a
         follow-up, the meeting time for a meeting commitment */
      titleFor: function (lead) { return isMeet(lead) ? ['الميتنج', 'Meeting'] : null; },
      showsFor: ['interested', 'meeting_set'],
      fields: [
        { key: 'callback_at', labelAr: 'معاد المكالمة الجاية', labelEn: 'Next call time', kind: 'datetime', from: 'state',
          wrap: { id: 'cbwrap', hidden: function (lead) { return !wantsCallback(lead); } }, labelSpanId: 'cblbl' },
        { key: 'meeting_at', labelAr: 'معاد الاجتماع', labelEn: 'Meeting time', kind: 'datetime', from: 'lead',
          wrap: { id: 'mtgwrap', hidden: function (lead) { return !isMeet(lead); } }, labelId: 'mtglbl' }
      ],
      /* the save step sits under the time today, and the sale result hides it */
      after: function (lead, mode, opts, i) {
        if (mode === 'read') return '';
        return '<div class="savebar"><button class="primary" id="save-' + i + '" data-act="save-result" data-save="' + i + '">' +
          esc(opts.lang === 'en' ? 'Save' : 'سجّل') + '</button></div>';
      }
    },
    {
      n: 6, id: 'meeting', titleAr: 'تفاصيل الميتنج', titleEn: 'Meeting details',
      showsFor: ['meeting_set'], alsoWhen: heldMeeting, custom: 'meeting',
      testid: 'meetbox',
      cls: function (lead) { return 'meetbox' + (meetingLocked(lead) ? ' locked' : ''); },
      wrapAll: {
        id: 'meetbox',
        cls: function (lead) { return 'fld meetbox-in' + (meetingLocked(lead) ? ' locked' : ''); },
        attrs: function (lead) { return { 'data-held': heldMeeting(lead) ? '1' : '0' }; }
      },
      fields: [
        { key: 'approach_code', labelAr: 'الطريقة', labelEn: 'Approach', kind: 'select', from: 'meeting', options: 'approach' },
        { key: 'developer_name', labelAr: 'اسم المطور', labelEn: 'Developer name', kind: 'text', from: 'meeting' },
        { key: 'project_name', labelAr: 'اسم المشروع', labelEn: 'Project name', kind: 'text', from: 'meeting' },
        { key: 'place_code', labelAr: 'مكان الميتنج', labelEn: 'Meeting place', kind: 'select', from: 'meeting', options: 'place' },
        { key: 'direct_sales_name', labelAr: 'اسم الدايركت سيلز اللي عمل الميتنج', labelEn: 'Direct sales who set the meeting', kind: 'text', from: 'meeting' },
        { key: 'feedback', labelAr: 'فيدباك الميتنج', labelEn: 'Meeting feedback', kind: 'textarea', from: 'meeting' }
      ]
    },
    {
      n: 7, id: 'note', titleAr: 'الملاحظة', titleEn: 'Note',
      showsFor: [ALL],
      fields: [
        { key: 'note', labelAr: 'الملاحظة', labelEn: 'Note', kind: 'textarea', from: 'state', wrap: { id: 'notewrap' } }
      ]
    },
    {
      n: 8, id: 'roleplay', titleAr: 'النتيجة والرول بلاي', titleEn: 'Result and roleplay',
      /* the follow tab only: the batch tab never shows it */
      showsFor: [ALL], when: followSurface,
      fields: [
        { key: 'rp_dev', labelAr: 'رول بلاي مع المطور', labelEn: 'Roleplay with the developer', kind: 'textarea' },
        { key: 'rp_with', labelAr: 'رول بلاي مع أجنت تاني', labelEn: 'Roleplay with another agent', kind: 'select', options: 'people' }
      ]
    },
    {
      n: 9, id: 'sale', titleAr: 'البيعة', titleEn: 'Sale',
      /* only on a lead whose meeting is held */
      showsFor: [ALL], when: heldMeeting,
      wrapAll: { id: 'salebox', cls: 'fld salebox' },
      body: function (lead, mode, opts, i) {
        return '<div id="salebody-' + i + '" data-dlg="sale">' +
          '<button class="ghost small" type="button" data-saleload="' + i + '" data-act="open-sale">' +
          esc(opts.lang === 'en' ? 'Show or record the sale' : 'اعرض أو سجّل البيعة') + '</button></div>';
      },
      fields: []
    },
    {
      n: 10, id: 'audit', titleAr: 'سجل التغييرات', titleEn: 'Change log',
      showsFor: [ALL], custom: 'audit', fields: []
    },
    {
      n: 11, id: 'history', titleAr: 'تاريخ المكالمات', titleEn: 'Call history',
      showsFor: [ALL], custom: 'history',
      /* A-UI-06: on the calendar day list the history is a count, not a list */
      readAs: { calendar: 'count' },
      fields: []
    }
  ];

  /* The hidden block the code carries inside the panel: not one of the boxes. */
  var PANEL_PAST_DEALS = {
    id: 'past_deals', titleAr: 'عمل ديل قبل كدا', titleEn: 'Past deal', hidden: true,
    fields: [
      { key: 'unit_no', labelAr: 'رقم الوحدة', labelEn: 'Unit number', kind: 'text' },
      { key: 'project', labelAr: 'المشروع', labelEn: 'Project', kind: 'text' },
      { key: 'developer', labelAr: 'المطور', labelEn: 'Developer', kind: 'text' },
      { key: 'price', labelAr: 'السعر', labelEn: 'Price', kind: 'number' },
      { key: 'closed_on', labelAr: 'تاريخ الديل', labelEn: 'Deal date', kind: 'date' }
    ]
  };

  /* ---- which boxes a lead shows ------------------------------------------ */

  function boxesFor(lead, mode, ctx) {
    var code = codeOf(lead);
    return PANEL_BOXES.filter(function (b) {
      if (typeof b.when === 'function' && !b.when(lead, ctx || {})) return false;
      if (b.showsFor.indexOf(ALL) >= 0) return true;
      if (b.showsFor.indexOf(code) >= 0) return true;
      return typeof b.alsoWhen === 'function' && b.alsoWhen(lead, ctx || {});
    });
  }

  function titleOf(box, lead, lang) {
    var en = lang === 'en';
    if (typeof box.titleFor === 'function') {
      var over = box.titleFor(lead);
      if (over) return en ? over[1] : over[0];
    }
    return en ? (box.titleEn || box.titleAr) : box.titleAr;
  }

  function idOf(field, i) {
    return (FIELD_IDS[field.key] || ('f-' + field.key)) + '-' + i;
  }

  function valueOf(field, lead) {
    var src = field.from === 'state' ? (lead && lead.state)
      : field.from === 'meeting' ? (lead && lead.meeting)
      : lead;
    var v = src ? src[field.key] : null;
    return v === undefined ? null : v;
  }

  function labelOf(field, lang) {
    return lang === 'en' ? (field.labelEn || field.labelAr) : field.labelAr;
  }

  function optionHtml(list, current, lang, escFn) {
    return (list || []).map(function (o) {
      var v = Array.isArray(o) ? o[0] : o.code;
      var t = Array.isArray(o) ? o[1] : (lang === 'en' ? (o.name_en || o.name_ar) : (o.name_ar || o.code));
      return '<option value="' + escFn(v) + '"' + (String(v) === String(current === null || current === undefined ? '' : current) ? ' selected' : '') + '>' + escFn(t) + '</option>';
    }).join('');
  }

  function attrsHtml(a, escFn) {
    return Object.keys(a || {}).map(function (k) { return ' ' + k + '="' + escFn(a[k]) + '"'; }).join('');
  }

  function labelHtml(field, id, i, label, escFn) {
    var lid = field.labelId ? ' id="' + escFn(field.labelId) + '-' + i + '"' : '';
    var inner = field.labelSpanId
      ? '<span id="' + escFn(field.labelSpanId) + '-' + i + '">' + escFn(label) + '</span>'
      : escFn(label);
    return '<label' + lid + ' for="' + escFn(id) + '">' + inner + '</label>';
  }

  /* one field, in read or edit mode. A-UI-07.R1: an empty field in a box the
     result asks for keeps its label and shows a dash. */
  function fieldHtml(field, lead, mode, opts, i, escFn) {
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var label = labelOf(field, lang);
    var id = idOf(field, i);
    var df = DATA_F[field.key] || field.key;
    var v = valueOf(field, lead);
    var readOnly = mode === 'read' || !!field.readOnly || !!opts.readOnly;

    if (field.kind === 'labels') {
      var chips = opts.labels ? opts.labels(lead) : '';
      return '<div class="ldata-row" data-f="' + escFn(df) + '"><b>' + escFn(label) + '</b> <span>' + (chips || '—') + '</span></div>';
    }
    if (readOnly) {
      var shown = v === null || v === '' ? '—' : escFn(v);
      return '<div class="ldata-row" data-f="' + escFn(df) + '"><b>' + escFn(label) + '</b> <span>' + shown + '</span></div>';
    }
    if (field.kind === 'check') {
      /* LLD-1328: a wrapping label still carries for=, which is the explicit
         shape and the one the explanation marker follows to the control. */
      return '<label class="dnc-toggle" for="' + escFn(id) + '"><input type="checkbox" id="' + escFn(id) + '" data-f="' + escFn(df) + '"' + (v ? ' checked' : '') + '> ' + escFn(label) + '</label>';
    }
    if (field.kind === 'select') {
      var list = (opts.options || {})[field.options] || [];
      var extra = typeof field.attrs === 'function' ? field.attrs(i) : (field.attrs || {});
      return labelHtml(field, id, i, label, escFn) +
        '<select id="' + escFn(id) + '" data-f="' + escFn(df) + '"' + attrsHtml(extra, escFn) + '>' + optionHtml(list, v, lang, escFn) + '</select>';
    }
    if (field.kind === 'textarea') {
      return labelHtml(field, id, i, label, escFn) +
        '<textarea id="' + escFn(id) + '" data-f="' + escFn(df) + '">' + escFn(v) + '</textarea>';
    }
    if (field.kind === 'datetime') {
      return labelHtml(field, id, i, label, escFn) +
        '<input id="' + escFn(id) + '" data-f="' + escFn(df) + '" type="datetime-local" value="' + escFn(opts.toLocalInput ? opts.toLocalInput(v) : v) + '">';
    }
    if (field.kind === 'date') {
      return labelHtml(field, id, i, label, escFn) +
        '<input id="' + escFn(id) + '" data-f="' + escFn(df) + '" type="date" value="' + escFn(v) + '">';
    }
    return labelHtml(field, id, i, label, escFn) +
      '<input id="' + escFn(id) + '" data-f="' + escFn(df) + '" type="' + (field.kind === 'number' ? 'number' : 'text') + '" value="' + escFn(v) + '">';
  }

  /* fields that share one wrapper id (budget and payment) stay in one div, in
     declaration order; a field with no wrapper is painted on its own */
  function fieldsHtml(box, lead, mode, opts, i, escFn) {
    var list = (box.fields || []).filter(function (f) {
      return typeof f.when !== 'function' || f.when(lead, opts);
    });
    var out = '', k = 0;
    while (k < list.length) {
      var f = list[k];
      var wid = f.wrap && f.wrap.id;
      if (!wid) { out += fieldHtml(f, lead, mode, opts, i, escFn); k++; continue; }
      var run = [f], j = k + 1;
      while (j < list.length && list[j].wrap && list[j].wrap.id === wid) { run.push(list[j]); j++; }
      var hidden = typeof f.wrap.hidden === 'function' ? !!f.wrap.hidden(lead) : false;
      var cls = 'fld' + (f.wrap.cls ? ' ' + f.wrap.cls : '');
      var inner = run.map(function (x) {
        var body = fieldHtml(x, lead, mode, opts, i, escFn);
        return f.wrap.cls === 'row' ? '<div>' + body + '</div>' : body;
      }).join('');
      out += '<div class="' + cls + '" id="' + escFn(wid) + '-' + i + '"' + (hidden ? ' hidden' : '') + '>' + inner + '</div>';
      k = j;
    }
    return out;
  }

  /* renderPanel(lead, mode, opts) -> html
     opts: { index, lang, surface, esc, options, labels, toLocalInput, renderers, readOnly }
     opts.renderers[boxId] -> html for the inside of a box whose body is not a
     plain field list (lead_info, cil, meeting, audit, history). The box's own
     wrapper (cilbox, meetbox) is still painted here, around whatever the
     renderer returns, so the id exists either way. */
  function renderPanel(lead, mode, opts) {
    opts = opts || {};
    var escFn = opts.esc || esc;
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var i = opts.index === undefined ? 0 : opts.index;
    var ctx = { surface: opts.surface || 'panel' };
    var visible = boxesFor(lead, mode, ctx).map(function (b) { return b.id; });

    return PANEL_BOXES.map(function (box) {
      var vis = visible.indexOf(box.id) >= 0;
      /* in read mode an excluded box is not painted at all; in edit mode it is
         painted hidden, because the picker reveals it by id */
      if (!vis && mode === 'read') return '';

      var body;
      var renderer = opts.renderers && (opts.renderers[box.id] || (box.custom && opts.renderers[box.custom]));
      if (typeof box.body === 'function') body = box.body(lead, mode, opts, i);
      else if (typeof renderer === 'function') body = renderer(lead, mode, box, i);
      else body = fieldsHtml(box, lead, mode, opts, i, escFn);

      if (box.wrapAll && box.wrapAll.id) {
        var wa = box.wrapAll;
        var wattrs = typeof wa.attrs === 'function' ? wa.attrs(lead) : (wa.attrs || {});
        var wcls = typeof wa.cls === 'function' ? wa.cls(lead) : (wa.cls || 'fld');
        body = '<div class="' + wcls + '" id="' + escFn(wa.id) + '-' + i + '"' + attrsHtml(wattrs, escFn) + '>' + body + '</div>';
      }

      var after = typeof box.after === 'function' ? box.after(lead, mode, opts, i) : '';
      var bcls = 'pbox' + (typeof box.cls === 'function' ? ' ' + box.cls(lead) : '');
      var btestid = box.testid || 'box';
      return '<fieldset class="' + bcls + '" data-testid="' + escFn(btestid) + '" id="pbox-' + escFn(box.id) + '-' + i + '" data-box="' + escFn(box.id) + '"' + (vis ? '' : ' hidden') + '>' +
        '<legend class="pbox-t" data-testid="box-title" data-box-title>' + escFn(titleOf(box, lead, lang)) + '</legend>' +
        body +
        '</fieldset>' + after;
    }).join('');
  }

  root.CRM_PANEL = {
    version: '20261231-02',
    BOXES: PANEL_BOXES,
    PAST_DEALS: PANEL_PAST_DEALS,
    FIELD_IDS: FIELD_IDS,
    boxesFor: boxesFor,
    renderPanel: renderPanel,
    titleOf: titleOf,
    idOf: idOf
  };
})(window);
