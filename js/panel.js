/* ============================================================================
   js/panel.js  -  the lead panel, declared once (LLD-013, decision 14)
   ----------------------------------------------------------------------------
   One declaration paints three surfaces: the seller's panel (edit mode), the
   manager's lead view and the calendar day list (read mode). The order below is
   the order on the screen, and it is the order the LLD numbers:

     1 lead_info   بيانات الليد        always
     2 result      النتيجة             every result ('*')
     3 interest    الاهتمام            interested, meeting_set, future_potential
     4 cil         CIL                 interested, meeting_set
     5 when        المتابعة / الميتنج   interested, meeting_set
     6 meeting     تفاصيل الميتنج      meeting_set, and after a held meeting
     7 note        الملاحظة            always
     8 audit       سجل التغييرات       always
     9 history     تاريخ المكالمات      always

   The design's table numbers eight boxes (LLD-875 to LLD-882). The panel in
   app.js carries a ninth, the change log, between the note and the call
   history; the design agent has corrected the count to nine. The hidden
   past-deals block is not a box: it is PANEL_PAST_DEALS below, kept out of the
   array so the array stays the nine the rule counts.

   What this file does not do: it does not paint the list surfaces itself. The
   change log, the call history, the CIL block, the lead's data rows and the
   label chips are painted by the caller through opts.renderers[boxId]; without
   a renderer the box falls back to its declared fields, which is what a read
   surface wants anyway.

   Wiring (not done here, because both files belong to other agents):
     - index.html: one <script src="js/panel.js" defer></script> before app.js
     - app.js drawList: replace the inline `data-box` template with
         CRM_PANEL.renderPanel(lead, 'edit', { index: i, renderers: {...} })
       and keep the ids: the fields carry id="f-<key>-<i>" and data-f="<key>",
       so the handlers that bind f-status-<i>, f-budget-<i>, f-note-<i> and the
       rest keep working unchanged.
     - app.js manager lead view and the calendar day list: the same call with
       mode 'read'.
   ========================================================================== */
(function (root) {
  'use strict';

  var ALL = '*';

  /* A field is { key, labelAr, labelEn, kind, from, options, when }.
     kind:    text | number | select | textarea | datetime | check | labels | data | list
     from:    lead | state | meeting  (which object the value is read from)
     options: the name of an option list the caller passes in opts.options
     when:    an optional predicate over (lead, ctx); a hidden field is not drawn */
  var PANEL_BOXES = [
    {
      n: 1, id: 'lead_info', titleAr: 'بيانات الليد', titleEn: 'Lead details',
      showsFor: [ALL], readOnly: true,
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
      ]
    },
    {
      n: 3, id: 'interest', titleAr: 'الاهتمام', titleEn: 'Interest',
      showsFor: ['interested', 'meeting_set', 'future_potential'],
      fields: [
        { key: 'budget_band', labelAr: 'البادجت', labelEn: 'Budget', kind: 'select', from: 'state', options: 'budget' },
        { key: 'budget_other', labelAr: 'البادجت بالتفصيل', labelEn: 'Budget details', kind: 'text', from: 'state', when: budgetOther },
        { key: 'payment_type', labelAr: 'الدفع', labelEn: 'Payment', kind: 'select', from: 'state', options: 'pay' },
        { key: 'down_payment_code', labelAr: 'المقدم', labelEn: 'Down payment', kind: 'select', from: 'state', options: 'down', when: installment },
        { key: 'down_payment_other', labelAr: 'المقدم بالتفصيل', labelEn: 'Down payment details', kind: 'text', from: 'state', when: downOther },
        { key: 'interest_type', labelAr: 'مهتم بإيه', labelEn: 'Interested in', kind: 'text', from: 'state' },
        { key: 'interest_area', labelAr: 'المنطقة أو الكومباوند', labelEn: 'Area or compound', kind: 'text', from: 'state' }
      ]
    },
    {
      n: 4, id: 'cil', titleAr: 'CIL', titleEn: 'CIL',
      showsFor: ['interested', 'meeting_set'],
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
        { key: 'callback_at', labelAr: 'معاد المكالمة الجاية', labelEn: 'Next call time', kind: 'datetime', from: 'state', when: notMeet },
        { key: 'meeting_at', labelAr: 'معاد الاجتماع', labelEn: 'Meeting time', kind: 'datetime', from: 'lead', when: isMeet }
      ]
    },
    {
      n: 6, id: 'meeting', titleAr: 'تفاصيل الميتنج', titleEn: 'Meeting details',
      showsFor: ['meeting_set'], alsoWhen: heldMeeting,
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
        { key: 'note', labelAr: 'الملاحظة', labelEn: 'Note', kind: 'textarea', from: 'state' }
      ]
    },
    {
      n: 8, id: 'audit', titleAr: 'سجل التغييرات', titleEn: 'Change log',
      showsFor: [ALL], custom: 'audit',
      fields: []
    },
    {
      n: 9, id: 'history', titleAr: 'تاريخ المكالمات', titleEn: 'Call history',
      showsFor: [ALL], custom: 'history',
      /* A-UI-06: on the calendar day list the history is a count, not a list */
      readAs: { calendar: 'count' },
      fields: []
    }
  ];

  /* The hidden block the code carries inside the panel: not one of the nine. */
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

  /* ---- the showsFor predicates ------------------------------------------- */

  function codeOf(lead) {
    return (lead && ((lead.state && lead.state.status_code) || lead.status_code)) || 'new';
  }
  function isMeet(lead) { return codeOf(lead) === 'meeting_set'; }
  function heldMeeting(lead) { return !!(lead && lead.meeting && lead.meeting.held); }
  function notMeet(lead) { return !isMeet(lead); }
  function budgetOther(lead) { return !!lead && !!lead.state && lead.state.budget_band === 'other'; }
  function installment(lead) { return !!lead && !!lead.state && lead.state.payment_type === 'installment'; }
  function downOther(lead) { return installment(lead) && !!lead.state && lead.state.down_payment_code === 'other'; }

  /* which boxes a lead shows, in the declared order. mode is 'edit' or 'read';
     ctx is { surface: 'panel' | 'manager' | 'calendar' } */
  function boxesFor(lead, mode, ctx) {
    var code = codeOf(lead);
    return PANEL_BOXES.filter(function (b) {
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

  function valueOf(field, lead) {
    var src = field.from === 'state' ? (lead && lead.state)
      : field.from === 'meeting' ? (lead && lead.meeting)
      : lead;
    var v = src ? src[field.key] : null;
    return v === undefined ? null : v;
  }

  function esc(v) {
    return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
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

  /* one field, in read or edit mode. A-UI-07.R1: an empty field in a box the
     result asks for keeps its label and shows a dash. */
  function fieldHtml(field, lead, mode, opts, i, escFn) {
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var label = labelOf(field, lang);
    var id = 'f-' + field.key + '-' + i;
    var v = valueOf(field, lead);
    var readOnly = mode === 'read' || !!field.readOnly || !!opts.readOnly;

    if (field.kind === 'labels') {
      var chips = opts.labels ? opts.labels(lead) : '';
      return '<div class="ldata-row" data-f="' + escFn(field.key) + '"><b>' + escFn(label) + '</b> <span>' + (chips || '—') + '</span></div>';
    }
    if (readOnly) {
      var shown = v === null || v === '' ? '—' : escFn(v);
      return '<div class="ldata-row" data-f="' + escFn(field.key) + '"><b>' + escFn(label) + '</b> <span>' + shown + '</span></div>';
    }
    if (field.kind === 'check') {
      return '<label class="dnc-toggle"><input type="checkbox" id="' + escFn(id) + '" data-f="' + escFn(field.key) + '"' + (v ? ' checked' : '') + '> ' + escFn(label) + '</label>';
    }
    if (field.kind === 'select') {
      var list = (opts.options || {})[field.options] || [];
      return '<label for="' + escFn(id) + '">' + escFn(label) + '</label>' +
        '<select id="' + escFn(id) + '" data-f="' + escFn(field.key) + '">' + optionHtml(list, v, lang, escFn) + '</select>';
    }
    if (field.kind === 'textarea') {
      return '<label for="' + escFn(id) + '">' + escFn(label) + '</label>' +
        '<textarea id="' + escFn(id) + '" data-f="' + escFn(field.key) + '">' + escFn(v) + '</textarea>';
    }
    if (field.kind === 'datetime') {
      return '<label for="' + escFn(id) + '">' + escFn(label) + '</label>' +
        '<input id="' + escFn(id) + '" data-f="' + escFn(field.key) + '" type="datetime-local" value="' + escFn(opts.toLocalInput ? opts.toLocalInput(v) : v) + '">';
    }
    if (field.kind === 'date') {
      return '<label for="' + escFn(id) + '">' + escFn(label) + '</label>' +
        '<input id="' + escFn(id) + '" data-f="' + escFn(field.key) + '" type="date" value="' + escFn(v) + '">';
    }
    return '<label for="' + escFn(id) + '">' + escFn(label) + '</label>' +
      '<input id="' + escFn(id) + '" data-f="' + escFn(field.key) + '" type="' + (field.kind === 'number' ? 'number' : 'text') + '" value="' + escFn(v) + '">';
  }

  /* renderPanel(lead, mode, opts) -> html
     opts: { index, lang, surface, esc, options, labels, toLocalInput, renderers, readOnly }
     opts.renderers[boxId] -> html for a box whose body is a list surface. */
  function renderPanel(lead, mode, opts) {
    opts = opts || {};
    var escFn = opts.esc || esc;
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var i = opts.index === undefined ? 0 : opts.index;
    var visible = boxesFor(lead, mode, { surface: opts.surface || 'panel' });

    return visible.map(function (box) {
      var body;
      if (opts.renderers && typeof opts.renderers[box.id] === 'function') {
        body = opts.renderers[box.id](lead, mode, box);
      } else if (box.custom && opts.renderers && typeof opts.renderers[box.custom] === 'function') {
        body = opts.renderers[box.custom](lead, mode, box);
      } else {
        body = (box.fields || []).filter(function (f) {
          return typeof f.when !== 'function' || f.when(lead, opts);
        }).map(function (f) { return fieldHtml(f, lead, mode, opts, i, escFn); }).join('');
      }
      return '<fieldset class="pbox" data-testid="box" id="pbox-' + escFn(box.id) + '-' + i + '" data-box="' + escFn(box.id) + '">' +
        '<legend class="pbox-t" data-testid="box-title" data-box-title>' + escFn(titleOf(box, lead, lang)) + '</legend>' +
        body +
        '</fieldset>';
    }).join('');
  }

  root.CRM_PANEL = {
    version: '20261231-01',
    BOXES: PANEL_BOXES,
    PAST_DEALS: PANEL_PAST_DEALS,
    boxesFor: boxesFor,
    renderPanel: renderPanel,
    titleOf: titleOf
  };
})(window);
