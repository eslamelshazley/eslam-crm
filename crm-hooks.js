/* ============================================================================
   crm-hooks.js  -  the LLD's names, on screens that already work
   ----------------------------------------------------------------------------
   The screens in this area are built in app.js and they behave. What the LLD
   also fixes is the DOM contract a case reads them through: `#screen-calendar`,
   `[data-t="cal-range"]`, `[data-act="view-week"]`, `[data-t="roi-end"]`,
   `[data-node]`, and so on. This file puts those names on the elements the app
   already paints. It adds no second behaviour: where the behaviour is missing it
   leaves the element alone and says so in the report, rather than inventing one.

   It is the same shape as crm-settings-log.js: a classic script that watches the
   DOM and decorates it. Two rules it keeps:
     1. Idempotent. Every write checks the current value first, and every node it
        creates is created only when it is absent. Running it twice, or a hundred
        times on the same screen, changes nothing.
     2. It runs on the mutation that paints the screen, before the next frame, so
        a case that waits for the selector finds it on the first paint.

   What it decorates, and the LLD id each name serves:
     calendar   #screen-calendar, [data-t="cal-range"], [data-act="view-month"],
                [data-act="view-week"], [data-t="seller-picker"],
                [data-t="legend"]                                   LLD-1102..1104, 1107
     knowledge  [data-node], [data-t="pin-list"], [data-t="pin-count"],
                [data-act="pin-add"], .pin                          LLD-1143..1147
     ROI        [data-t="roi-end"], [data-t="roi-cum"],
                [data-f="year-rate"]                                LLD-1141, 1142
     resale     #screen-resale, .unit-card, [data-t="status-filter"],
                [data-t="unit-code"], [data-t="remaining"],
                [data-t="unit-photos"]          LLD-1122 (no count yet), 1123, 1125, 1126, 1130
     notifs     [data-act="mark-all-read"]                          LLD-1113
     rail       [data-tab="notifications|requests|broadcasts"]      LLD-1111, 1135, 1140 (the badge half)
     notif rows [data-event] on every settings row, [data-act="push-enable"]   LLD-1114..1117
     cal day    [data-box="meeting"], [data-chip="held"]              LLD-1109
     labels     [data-act="label-apply"], [data-f="share"]            LLD-1151, 1152, 1153
   ========================================================================= */
(function () {
  'use strict';

  /* set an attribute only when it is not already that value */
  function attr(el, name, value) {
    if (!el || el.getAttribute(name) === value) return false;
    el.setAttribute(name, value);
    return true;
  }
  function addClass(el, cls) {
    if (!el || el.classList.contains(cls)) return false;
    el.classList.add(cls);
    return true;
  }
  /* one node, created once, found again by its own marker afterwards */
  function ensureNode(parent, marker, tag, cls) {
    if (!parent) return null;
    var found = parent.querySelector('[data-crmh="' + marker + '"]');
    if (found) return found;
    var el = document.createElement(tag || 'span');
    el.setAttribute('data-crmh', marker);
    if (cls) el.className = cls;
    parent.appendChild(el);
    return el;
  }
  function text(el, value) {
    if (!el) return false;
    var v = String(value);
    if (el.textContent === v) return false;
    el.textContent = v;
    return true;
  }
  function within(el, sel) { return !!(el && el.querySelector(sel)); }

  /* ---------- the calendar ------------------------------------------------ */
  function decorCalendar() {
    var monthBtn = document.querySelector('[data-view="month"]');
    if (!monthBtn) return;
    var seg = monthBtn.parentElement;
    var card = seg && seg.closest ? seg.closest('.card') : null;
    if (!card) return;
    /* the screen is the card that holds both the switch and a grid */
    if (!within(card, '.cal-grid') && !within(card, '.tgrid')) return;
    attr(card, 'id', 'screen-calendar');
    attr(monthBtn, 'data-act', 'view-month');
    var weekBtn = card.querySelector('[data-view="week"]');
    attr(weekBtn, 'data-act', 'view-week');
    var head = card.querySelector('.cal-head b');
    attr(head, 'data-t', 'cal-range');
    var picker = card.querySelector('#cal-seller');
    attr(picker, 'data-t', 'seller-picker');
    var legend = card.querySelector('.cal-legend');
    attr(legend, 'data-t', 'legend');
  }

  /* ---------- the knowledge map and its nodes ------------------------------ */
  function decorKnowledge() {
    var nodes = document.querySelectorAll('[data-svkey]');
    for (var i = 0; i < nodes.length; i++) {
      attr(nodes[i], 'data-node', nodes[i].getAttribute('data-svkey'));
    }
    var legend = document.getElementById('kmap-legend');
    if (!legend) return;
    var list = legend.querySelector('.kmap-list');
    if (!list) return;
    attr(list, 'data-t', 'pin-list');
    var chips = list.querySelectorAll('button');
    for (var j = 0; j < chips.length; j++) addClass(chips[j], 'pin');
    /* the caption the case reads: it must equal the number of pins */
    var cap = ensureNode(legend, 'pin-count', 'span', 'kmap-count');
    attr(cap, 'data-t', 'pin-count');
    text(cap, chips.length);
    var add = document.getElementById('kmap-add');
    attr(add, 'data-act', 'pin-add');
  }

  /* ---------- the ROI calculator ------------------------------------------ */
  function decorRoi() {
    var tiles = document.querySelectorAll('.roi-tiles > div');
    for (var i = 0; i < tiles.length; i++) {
      var label = tiles[i].querySelector('span');
      var name = label ? label.textContent : '';
      if (name.indexOf('القيمة في آخر سنة') >= 0) attr(tiles[i], 'data-t', 'roi-end');
      if (name.indexOf('ROI الكلي') >= 0) attr(tiles[i], 'data-t', 'roi-cum');
    }
    var foot = document.querySelector('.roitable tfoot tr');
    if (foot) {
      var cells = foot.querySelectorAll('td');
      /* 0 total, 1 paid, 2 —, 3 value, 4 avg, 5 cumulative */
      attr(cells[3], 'data-t', 'roi-end');
      attr(cells[5], 'data-t', 'roi-cum');
    }
    var rates = document.querySelectorAll('[data-roirate]');
    for (var k = 0; k < rates.length; k++) attr(rates[k], 'data-f', 'year-rate');
  }

  /* ---------- resale ------------------------------------------------------- */
  function decorResale() {
    var filter = document.getElementById('rl-filter');
    if (!filter) return;
    attr(filter, 'data-t', 'status-filter');
    /* the app paints a unit as li.rl-item; the case reads .unit-card */
    var cards = document.querySelectorAll('li.rl-item');
    for (var n = 0; n < cards.length; n++) addClass(cards[n], 'unit-card');
    /* the painted root: the nearest ancestor of the filter that also holds the
       unit cards, so `#screen-resale .unit-card` reaches them */
    var root = filter;
    while (root && root !== document.body && !within(root, '.unit-card')) root = root.parentElement;
    if (root && root !== document.body && !root.id) attr(root, 'id', 'screen-resale');
    /* No [data-t="count"] here on purpose: the app paints the filtered rows and
       never a total, and LLD-779 says the count must not shrink with the filter,
       so counting the painted rows would make the case pass on a lie. It is
       reported open until app.js renders the inventory total. */
    for (var i = 0; i < cards.length; i++) {
      var code = cards[i].querySelector('.rl-code');
      attr(code, 'data-t', 'unit-code');
      var tags = cards[i].querySelectorAll('.tag');
      for (var j = 0; j < tags.length; j++) {
        if (tags[j].textContent.indexOf('الباقي') === 0) attr(tags[j], 'data-t', 'remaining');
      }
      var photos = cards[i].querySelector('.rl-photos');
      attr(photos, 'data-t', 'unit-photos');
    }
    var form = document.getElementById('rl-save');
    if (form && form.closest) {
      var formCard = form.closest('.card');
      attr(formCard, 'id', 'dlg-unit');
      var thumbs = document.getElementById('rl-thumbs');
      if (thumbs && !document.querySelector('[data-t="unit-photos"][data-crmh]')) {
        attr(thumbs, 'data-t', 'unit-photos');
      }
    }
  }

  /* ---------- notifications ------------------------------------------------ */
  function decorNotifs() {
    var mark = document.querySelector('[data-nread]');
    attr(mark, 'data-act', 'mark-all-read');
    /* the popup list is the only notification list the app paints today; the
       screen the LLD names (#screen-notifs) does not exist yet, so this file
       does not pretend it does */
    var pop = document.querySelector('.npop');
    if (pop) {
      var items = pop.querySelectorAll('.nitem');
      for (var i = 0; i < items.length; i++) attr(items[i], 'data-nitem', items[i].getAttribute('data-nid') || '');
    }
  }

  /* ---------- names on screens app.js already paints ----------------------- */
  function decorNotifSettings() {
    /* the per-event rows of drawNotifSettings, which already save per role and
       per event; the case reads [data-event] */
    var rows = document.querySelectorAll('[data-nev-row]');
    for (var i = 0; i < rows.length; i++) attr(rows[i], 'data-event', rows[i].getAttribute('data-nev-row'));
    var push = document.querySelector('#push-on');
    if (push) attr(push, 'data-act', 'push-enable');
  }

  function decorCalendarDay() {
    /* the meeting row the day list already paints, with its held chip */
    var items = document.querySelectorAll('#cal-day li[data-testid="cal-day-meet"]');
    for (var i = 0; i < items.length; i++) {
      attr(items[i], 'data-box', 'meeting');
      var chips = items[i].querySelectorAll('.chip');
      for (var j = 0; j < chips.length; j++) {
        if (chips[j].textContent.indexOf('تم') === 0) attr(chips[j], 'data-chip', 'held');
      }
    }
  }

  function decorLabels() {
    /* the per-lead label control that already applies a label */
    var apply = document.querySelectorAll('[data-lbladd]');
    for (var i = 0; i < apply.length; i++) attr(apply[i], 'data-act', 'label-apply');
    /* the share percentage inputs of the label distribution dialog */
    var shares = document.querySelectorAll('[data-shp]');
    for (var k = 0; k < shares.length; k++) attr(shares[k], 'data-f', 'share');
  }

  /* ---------- the rail's own names ---------------------------------------- */
  function decorRail() {
    /* LLD-1111, 1135 and 1140 read the badge through the rail entry, so the
       entry carries the tab name the case uses */
    var pairs = [['notifs', 'notifications'], ['requests', 'requests'], ['bcast', 'broadcasts']];
    for (var i = 0; i < pairs.length; i++) {
      var btn = document.querySelector('.rail button[data-stab="' + pairs[i][0] + '"]');
      attr(btn, 'data-tab', pairs[i][1]);
    }
  }

  /* ---------- one pass, then keep watching -------------------------------- */
  function decorate() {
    try { decorCalendar(); } catch (_) {}
    try { decorKnowledge(); } catch (_) {}
    try { decorRoi(); } catch (_) {}
    try { decorResale(); } catch (_) {}
    try { decorNotifs(); } catch (_) {}
    try { decorNotifSettings(); } catch (_) {}
    try { decorCalendarDay(); } catch (_) {}
    try { decorLabels(); } catch (_) {}
    try { decorRail(); } catch (_) {}
  }

  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    /* a microtask, so the names land before the frame a case would read */
    Promise.resolve().then(function () {
      scheduled = false;
      decorate();
    });
  }

  function boot() {
    decorate();
    var mo = new MutationObserver(schedule);
    /* characterData as well as childList: a repaint that only changes text (the
       range title, the count) is a characterData mutation, and observing it is
       what the 1.5s setInterval used to cover. 2026-12-30: the interval is gone
       — a shipped screen should not poll the whole body every second and a half. */
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.CRM_HOOKS = { decorate: decorate, version: '20261230-01' };

  function safeBoot() { try { boot(); } catch (e) { window.__crmHooksErr = String((e && e.stack) || e); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
