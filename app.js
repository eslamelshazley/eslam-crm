const { createClient } = window.supabase;

const CFG = window.CRM_CONFIG || {};
const sb = createClient(CFG.url, CFG.anonKey, {
  auth: {
    detectSessionInUrl: false,
    persistSession: true,
    autoRefreshToken: true,
    // iPhone Safari can deadlock on navigator.locks; run auth calls directly.
    lock: function (name, acquireTimeout, fn) { return fn(); },
  },
});
const EMAIL_DOMAIN = '@crm.local';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (d) => (d ? crmDT(d) : '');
/* 0591: عدّاد الوقت المتبقي/الفايت جنب معاد الفولو اب والميتنج */
function cdWords(n, kind) {
  const en = (window.crmLang && window.crmLang() === 'en');
  if (en) {
    const u = kind === 'min' ? (n === 1 ? 'min' : 'mins')
      : kind === 'hr' ? (n === 1 ? 'hr' : 'hrs')
        : (n === 1 ? 'day' : 'days');
    return n + ' ' + u;
  }
  const ar = { min: ['دقيقة', 'دقيقتين', 'دقايق'], hr: ['ساعة', 'ساعتين', 'ساعات'], day: ['يوم', 'يومين', 'أيام'] }[kind];
  if (n === 1) return ar[0];
  if (n === 2) return ar[1];
  if (n >= 3 && n <= 10) return n + ' ' + ar[2];
  return n + ' ' + ar[0];
}
function cdText(iso) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (!t) return '';
  const en = (window.crmLang && window.crmLang() === 'en');
  const diff = t - Date.now();
  const abs = Math.abs(diff);
  if (abs < 60000) return en ? 'now' : 'دلوقتي';
  const mins = Math.round(abs / 60000);
  const kind = mins < 60 ? 'min' : (mins < 1440 ? 'hr' : 'day');
  const n = kind === 'min' ? Math.max(1, mins) : kind === 'hr' ? Math.round(mins / 60) : Math.round(mins / 1440);
  const w = cdWords(n, kind);
  if (diff > 0) return en ? 'in ' + w : 'بعد ' + w;
  return en ? w + ' ago' : 'فات ' + w;
}
function cdHtml(iso) {
  if (!iso) return '';
  const late = new Date(iso).getTime() < Date.now();
  return ` <span class="cd${late ? ' late' : ''}" data-at="${esc(iso)}">${esc(cdText(iso))}</span>`;
}
function paintCountdowns(root) {
  (root || document).querySelectorAll('.cd[data-at]').forEach((el) => {
    const at = el.dataset.at;
    el.textContent = cdText(at);
    el.classList.toggle('late', new Date(at).getTime() < Date.now());
  });
}
setInterval(() => { if (document.querySelector('.cd[data-at]')) paintCountdowns(); }, 30000);
const tr = (s) => (window.crmTr ? window.crmTr(s) : s);

/* O-PERF-01.R1: the stress profile reads these marks to time the first screen, a list page,
   the search and the panel. Each mark is a real timestamp on the device plus a line in the
   page's own hidden element, so a suite can read either the element or window.CRM_PERF. */
const PERF = { marks: [] };
function perfMark(name, extra) {
  try {
    const t = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
    const m = { name: name, at: Math.round(t) };
    if (extra) Object.keys(extra).forEach((k) => { m[k] = extra[k]; });
    PERF.marks.push(m);
    try { if (window.performance && performance.mark) performance.mark('crm:' + name); } catch (_) {}
    let el = document.getElementById('perf-mark');
    if (!el) {
      const wrap = document.createElement('span');
      wrap.innerHTML = '<span id="perf-mark" data-testid="perf-mark" hidden></span>';
      el = wrap.firstElementChild;
      (document.body || document.documentElement).appendChild(el);
    }
    el.setAttribute('data-marks', String(PERF.marks.length));
    el.setAttribute('data-last', name);
    el.setAttribute('data-last-at', String(m.at));
    el.setAttribute('data-total-at', String(Math.round(PERF.marks.reduce((a, x) => a + x.at, 0) / 1000)));
  } catch (_) { /* a mark that cannot be written is not worth a broken screen */ }
}
window.CRM_PERF = {
  marks: () => PERF.marks.slice(),
  reset: () => { PERF.marks.length = 0; },
};
const TT = (s) => (window.crmTr ? window.crmTr(s) : s);
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

let toastTimer;
function toast(msg, isErr = false, code) {
  const t = $('toast');
  /* the server raises codes now, not sentences, so a message that is only a refusal token
     is shown as the dictionary's sentence for that code and carries the code with it */
  const raw = String(msg == null ? '' : msg);
  const m = /(?:^|\s)refused:([a-z_]+)\s*$/i.exec(raw);
  if (m) {
    code = code || 'err.' + m[1];
    msg = (typeof window.crmTr === 'function' ? window.crmTr('err.' + m[1]) : '') || raw;
    if (msg === 'err.' + m[1]) msg = raw;
    isErr = true;
  }
  /* 0688: a refusal carries the code the rules name, and the next toast clears it */
  if (code) t.dataset.code = code; else { delete t.dataset.code; }
  t.textContent = msg;
  t.classList.toggle('err', !!isErr);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
}

/* 0603: توست فيه زرار تراجع — للخطوة اللي بتتسجل بلمسة واحدة */
let undoToastEl = null;
function toastUndo(msg, label, onUndo, ms) {
  if (undoToastEl) { undoToastEl.remove(); undoToastEl = null; }
  const t = $('toast');
  t.hidden = true;
  const box = document.createElement('div');
  box.id = 'undo-toast';
  box.className = 'undo-toast';
  const txt = document.createElement('span');
  txt.textContent = msg;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ghost small';
  btn.setAttribute('data-testid', 'toast-undo');
  /* S-PIPE-06.R1: the undo is a named control, and it lives exactly as long as the window */
  btn.setAttribute('data-act', 'undo');
  btn.textContent = label;
  box.appendChild(txt);
  box.appendChild(btn);
  document.body.appendChild(box);
  undoToastEl = box;
  const close = () => { if (undoToastEl === box) { box.remove(); undoToastEl = null; } };
  const timer = setTimeout(close, ms || 8000);
  btn.addEventListener('click', async () => {
    clearTimeout(timer);
    btn.disabled = true;
    try { await onUndo(); } finally { close(); }
  });
}

function locale() {
  return (window.crmLang && window.crmLang() === 'en') ? 'en-GB' : 'ar-EG';
}

window.crmOnLangChange = function () {
  try {
    if (!me) return;
    if (!$('owner').hidden) { renderOwnerBody(); }
    else if (!$('seller').hidden) { loadSellerTab(sellerState.tab || 'batch'); }
  } catch (e) {}
};

function clearSessionChrome() {
  document.body.classList.remove('authed');
  const n = $('who-name'); if (n) n.textContent = '';
  const av = $('me-av'); if (av) av.textContent = '';
  const b = $('bell-badge'); if (b) { b.hidden = true; b.textContent = ''; }
  const mm = $('me-menu'); if (mm) mm.hidden = true;
  const pu = $('punch'); if (pu) { pu.hidden = true; pu.disabled = false; }
  const q = $('q'); if (q) q.value = '';
  const qr = $('q-res'); if (qr) { qr.hidden = true; qr.textContent = ''; }
  document.querySelectorAll('.pop').forEach((p) => { p.hidden = true; });
  ['owner', 'seller'].forEach((id) => { const el = $(id); if (el) el.textContent = ''; });
}

function show(which) {
  /* 0684: A-AUTH-01/A-SHELL — the login card answers to #screen-login */
  const screenIds = { login: 'screen-login', seller: 'seller', owner: 'owner', loading: 'loading' };
  ['login', 'seller', 'owner', 'loading'].forEach((s) => { const el = $(screenIds[s]); if (el) el.hidden = s !== which; });
  if (which === 'login') clearSessionChrome();
  else if (which === 'owner' || which === 'seller') document.body.classList.add('authed');
}

let me = null;
const isOwnerRole = () => !!me && me.role_code === 'owner';
const isHosRole = () => !!me && me.role_code === 'head_of_sales';
const isTlRole = () => !!me && me.role_code === 'team_lead';
/* بوس = بيشوف شغل الناس كلها: المالك والتيم ليدر وهيد أوف سيلز */
const isBossRole = () => isOwnerRole() || isHosRole() || isTlRole();
const isStaffRole = () => !!me && ['owner', 'head_of_sales', 'team_lead', 'seller'].indexOf(me.role_code) !== -1;
/* 0616: نفس معنى is_company_wide على السيرفر */
const isCompanyWide = () => !!me && ['owner', 'head_of_sales'].indexOf(me.role_code) !== -1;
const money = (v) => (v === null || v === undefined || v === '' || isNaN(Number(v)))
  ? '—' : Number(v).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' ج.م';
let statuses = [];

/* D4: a result whose behaviour is 'block' takes the lead off every callable list. The two
   codes are the fallback for a statuses list that came without the column. */
function statusBlocks(code) {
  const st = (statuses || []).find((s) => s.code === code);
  if (st && st.behaviour) return st.behaviour === 'block';
  return code === 'not_interested' || code === 'broker';
}

/* LLD-997: a panel title lives in one place, so the box that carries it and the menu that
   names it cannot drift apart */
const PANEL_TITLES = { result: 'النتيجة والرول بلاي', sale: 'البيعة' };

/* LLD-112: the table carries both names, so the picker follows the interface language */
function statusName(s) {
  const en = !!(window.crmLang && window.crmLang() === 'en');
  return (en && s && s.name_en) ? s.name_en : ((s && s.name_ar) || '');
}

async function loadStatuses() {
  if (statuses.length) return statuses;
  /* D4 / S-LEAD-21.R1: one table decides what a result does, so the app reads behaviour
     with the rest of the row instead of keeping its own list of blocking codes. A server
     without the column still loads, and the callers fall back to the codes they always used. */
  let { data, error } = await sb.from('lead_status').select('code, name_ar, name_en, sort, behaviour, active').order('sort');
  if (error && /behaviour|active|name_en|column|PGRST204/i.test(error.message || '')) {
    ({ data } = await sb.from('lead_status').select('code, name_ar, sort').order('sort'));
  }
  // The meeting result reads as a commitment, not just "a meeting".
  statuses = (data || []).map((s) => (s.code === 'meeting_set' ? { ...s, name_ar: 'الالتزام بالميتنج' } : s));
  return statuses;
}

let bootTries = 0;

function checkBuild() {
  try {
    const want = window.CRM_BUILD || '';
    const stamp = document.getElementById('build-stamp');
    if (stamp) stamp.textContent = want;
    if (!want) return;
    const have = localStorage.getItem('crm_build');
    if (have === want) return;
    localStorage.setItem('crm_build', want);
    if (have && !sessionStorage.getItem('crm_build_reloaded')) {
      sessionStorage.setItem('crm_build_reloaded', '1');
      location.reload();
    }
  } catch (e) { /* a locked store must never stop boot */ }
}

async function boot() {
  checkBuild();
  show('loading');
  /* LLD-738: the login card must be up within about seven seconds even when the session
     read hangs. The two attempts share that budget: the guard fires at 3.5s and the retry
     gets the other 3.5s. assumption: "about seven seconds" is the whole boot, because the
     rule does not split it between attempts. */
  const guard = setTimeout(() => {
    if (!$('loading').hidden) {
      if (bootTries < 2) { bootTries++; boot(); }
      else { show('login'); }
    }
  }, 3500);

  try {
    const res = await Promise.race([
      sb.auth.getSession(),
      new Promise((r) => setTimeout(() => r({ data: { session: null } }), 3000)),
    ]);
    const session = res && res.data ? res.data.session : null;
    if (!session) { show('login'); return; }
    await afterLogin(session.user.id);
  } catch (e) {
    show('login');
    const m = $('login-msg');
    if (m) { m.hidden = false; m.textContent = 'حصل خطأ فى التحميل، جرب تانى.'; }
  } finally {
    clearTimeout(guard);
  }
}

/* ---------- مسودات: اللي بتكتبه ما يضيعش ---------- */
const DRAFT_KEY = 'crm_drafts';
function draftsAll() {
  try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; }
}
function draftsSave(d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) { /* ignore */ } }
/* A-SHELL-09.R4: a draft is 30 days old at most. A-SHELL-09.R5: one whose lead is no
   longer visible to that user is dropped at the next load. Both need the write time, so a
   draft is {v, t}; a bare string is one written before this and is read as it is. */
const DRAFT_TTL_MS = 30 * 86400000;
function draftGet(k) {
  const d = draftsAll();
  const e = d[k];
  if (e === undefined) return '';
  if (typeof e === 'string') return e;
  if (!e || !e.v) return '';
  if (Date.now() - Number(e.t || 0) > DRAFT_TTL_MS) { delete d[k]; draftsSave(d); return ''; }
  return String(e.v);
}
function draftSet(k, v) { const d = draftsAll(); if (v) d[k] = { v: String(v), t: Date.now() }; else delete d[k]; draftsSave(d); }
/* the lead a draft belongs to, or '' when the draft is not about a lead */
function draftLeadOf(k) {
  const m = String(k).match(/\|note:([0-9a-fA-F-]{36})$/) || String(k).match(/\|unsaved:([0-9a-fA-F-]{36}):/);
  return m ? m[1] : '';
}
/* A-SHELL-09.R4, A-SHELL-09.R5: sweep at load — the 30-day ones go by age, the rest by
   whether the lead behind them is still in this user's scope. */
async function draftSweep() {
  if (!me) return;
  const d = draftsAll();
  const keys = Object.keys(d);
  if (!keys.length) return;
  let dirty = false;
  const mine = new Set();
  keys.forEach((k) => { if (k.indexOf('u:' + me.id + '|') !== 0) return; mine.add(k); });
  const leadIds = new Set();
  keys.forEach((k) => { const id = draftLeadOf(k); if (id) leadIds.add(id); });
  let visible = null;
  if (leadIds.size) {
    const ids = Array.from(leadIds);
    visible = new Set();
    for (let i = 0; i < ids.length; i += 100) {
      const part = ids.slice(i, i + 100);
      const { data } = await sb.from('leads').select('id, owner_id').in('id', part);
      (data || []).forEach((l) => {
        if (isBossRole() || l.owner_id === me.id || (me.role_code === 'team_lead' && ownerState.sellers.some((s) => s.id === l.owner_id && s.team_lead_id === me.id))) visible.add(l.id);
      });
    }
  }
  keys.forEach((k) => {
    const e = d[k];
    const age = (e && typeof e === 'object' && e.t) ? (Date.now() - Number(e.t)) : 0;
    const id = draftLeadOf(k);
    const gone = id && visible ? !visible.has(id) : false;
    if (age > DRAFT_TTL_MS || gone) { delete d[k]; dirty = true; }
  });
  if (dirty) draftsSave(d);
}
function draftClear(k) { draftSet(k, ''); }
function noteDraftKey(leadId) { return 'u:' + (me ? me.id : '') + '|note:' + leadId; }
function draftScope() { const on = document.querySelector('.rail button.on'); return on ? on.dataset.stab : 'main'; }
function fieldDraftKey(el) { return 'u:' + (me ? me.id : '') + '|f:' + draftScope() + ':' + el.id; }
function draftClearField(id) {
  const d = draftsAll();
  const tail = ':' + id;
  Object.keys(d).forEach((k) => { if (k.indexOf('|f:') > 0 && k.slice(-tail.length) === tail) delete d[k]; });
  draftsSave(d);
}
function bindFieldDrafts(root) {
  if (!me) return;
  (root || document).querySelectorAll('textarea[id], input[id]').forEach((el) => {
    if (el.dataset.draftOn) return;
    if (el.readOnly || el.disabled) return;
    if (/^(checkbox|radio|file|date|datetime-local|month|color|range|password)$/.test(el.type)) return;
    if (el.closest('#login')) return;
    if (/\d+$/.test(el.id)) return;
    if (el.id.indexOf('ue-') === 0) return;
    el.dataset.draftOn = '1';
    const k = fieldDraftKey(el);
    if (!el.value) { const v = draftGet(k); if (v) el.value = v; }
    el.addEventListener('input', () => draftSet(k, el.value));
  });
}
let draftTick = null;
const draftMo = new MutationObserver(() => {
  if (draftTick) return;
  draftTick = setTimeout(() => { draftTick = null; bindFieldDrafts(document); }, 80);
});

async function afterLogin(uid) {
  const { data: p, error } = await sb.from('profiles')
    .select('id, full_name, username, role_code, active')
    .eq('id', uid).maybeSingle();

  if (error || !p || p.active === false) {
    await sb.auth.signOut();
    show('login');
    $('login-msg').hidden = false;
    $('login-msg').dataset.code = 'err.inactive';
    $('login-msg').textContent = 'الحساب ده مش مفعّل. كلم صاحب الشركة.';
    return;
  }

  window.__boot && window.__boot.push('profile-ok');
  me = p;
  perfMark('boot', { role: p.role_code });
  /* A-SHELL-09.R4/R5: the sweep is part of the load, so a stale draft never comes back */
  try { draftSweep(); } catch (e) { /* a draft that cannot be swept is still only a draft */ }
  /* 0622: the module mounts itself into the seller pipeline strip, or into its own strip at
     the top of البيانات for the owner and the head of sales. Their body paints after this
     point, so the first look finds nothing: re-check a few times after the paint. The
     module's injection is idempotent, so a repeated call only re-adds what is missing. */
  if (window.CRM_FREE) {
    window.CRM_FREE.refresh().then(() => window.CRM_FREE.primeRegister()).catch(() => {});
    [250, 800, 1600, 2600].forEach((ms) => setTimeout(() => { try { window.CRM_FREE.refresh(); } catch (e) { /* ignore */ } }, ms));
  }
  /* 0613: مسحة ليدز الاختبار اللي اترمت في البول — مرة كل دخول، وبصمت */
  if (['owner', 'head_of_sales', 'team_lead'].indexOf(p.role_code) !== -1) {
    setTimeout(() => {
      try {
        sb.rpc('crm_sweep_test_leads').then((r) => {
          if (r && !r.error && r.data) console.info('crm_sweep_test_leads removed', r.data);
        }, () => {});
      } catch (_) {}
    }, 5000);
  }
  pvStart();
  refreshNotifBadge();
  startReminders();
  const nm = (p.full_name || p.username || '').trim();
  $('who-name').textContent = nm;
  const avEl = document.getElementById('me-av');
  if (avEl) avEl.textContent = initialsOf(nm);
  $('logout').hidden = false;
  if ($('punch') && !$('punch').__bound) { $('punch').__bound = true; $('punch').addEventListener('click', doPunch); }
  if ($('myacct')) $('myacct').hidden = false;
  bindFieldDrafts(document);
  draftMo.observe(document.body, { childList: true, subtree: true });
  if (p.role_code === 'seller' || p.role_code === 'team_lead' || p.role_code === 'head_of_sales') { loadPunchState().catch(() => {}); }

  let savedTab = '';
  try { savedTab = localStorage.getItem('crmtab:' + p.id) || ''; } catch (_) {}
  if (p.role_code === 'owner' || p.role_code === 'team_lead' || p.role_code === 'head_of_sales') {
    if (savedTab && isLeadKey(savedTab)) { ownerState.leadSub = savedTab; ownerState.tab = savedTab; }
    else if (savedTab && OWNER_TABS.some((t) => t[0] === savedTab)) ownerState.tab = savedTab;
    show('owner');
    await renderOwner();
  } else {
    if (savedTab && isLeadKey(savedTab)) { sellerState.leadSub = savedTab; sellerState.tab = 'leads'; }
    else if (savedTab) sellerState.tab = savedTab;
    show('seller');
    await renderSeller();
  }
  setTimeout(maybeShowReqPopup, 600);
}

$('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]') || e.target.querySelector('.primary');
  const username = $('username').value.trim().toLowerCase().replace(/\s+/g, '');
  const password = $('password').value;
  const msg = $('login-msg');
  msg.hidden = true;
  delete msg.dataset.code;
  if (!username || password.length < 6) {
    msg.hidden = false; msg.dataset.code = 'err.short_password'; msg.textContent = 'اكتب اسم المستخدم وباسورد 6 حروف على الأقل.'; return;
  }
  btn.disabled = true; btn.textContent = 'بيدخل…';
  /* 0638: زر مقفول للأبد مش رسالة — لو الدخول علّق، الزر بيرجع ومفيش سكوت */
  const hangGuard = setTimeout(() => {
    btn.disabled = false; btn.textContent = 'دخول';
    msg.hidden = false;
    msg.textContent = 'الدخول واخد وقت أطول من المعتاد. جرّب تاني.';
  }, 20000);
  const { data, error } = await sb.auth.signInWithPassword({ email: username + EMAIL_DOMAIN, password });
  if (error) {
    clearTimeout(hangGuard);
    btn.disabled = false; btn.textContent = 'دخول';
    msg.hidden = false;
    msg.dataset.code = 'err.login_failed';
    msg.textContent = 'اسم المستخدم أو الباسورد غلط.';
    /* O-OPS-02.R1: a wrong password is info, never a fault */
    if (window.CRM_OPS) { try { window.CRM_OPS.fault('login', 'login_failed', { screen: 'login', user: username }, 'info'); } catch (_) {} }
    return;
  }
  $('password').value = '';
  try {
    await afterLogin(data.user.id);
  } catch (err) {
    msg.hidden = false;
    msg.textContent = 'حصل خطأ: ' + (err && err.message ? err.message : err);
  } finally {
    clearTimeout(hangGuard);
    btn.disabled = false; btn.textContent = 'دخول';
  }
});

const myAcctBtn = $('myacct');
if (myAcctBtn) myAcctBtn.addEventListener('click', openMyAccount);

const THEME_KEY = 'crm_theme';
function themeNow() {
  try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (_) { return 'light'; }
}
function setTheme(t) {
  const want = t === 'dark' ? 'dark' : 'light';
  try { localStorage.setItem(THEME_KEY, want); } catch (_) {}
  document.documentElement.setAttribute('data-theme', want);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', want === 'dark' ? '#181d1b' : '#ffffff');
  const b1 = document.getElementById('ma-theme-light');
  const b2 = document.getElementById('ma-theme-dark');
  if (b1) b1.className = want === 'light' ? 'primary small' : 'ghost small';
  if (b2) b2.className = want === 'dark' ? 'primary small' : 'ghost small';
}
if (!document.documentElement.getAttribute('data-theme')) setTheme(themeNow());

async function openMyAccount() {
  let m = document.getElementById('ma-pop');
  if (!m) {
    m = document.createElement('div');
    m.id = 'ma-pop';
    m.className = 'pop';
    m.innerHTML = `<div class="pop-card ma-card" id="screen-account">
      <div class="rl-top"><h2>حسابي</h2><button class="ghost small" id="ma-x" type="button">قفل</button></div>
      <label for="ma-name">الاسم</label>
      <input id="ma-name" readonly>
      <label for="ma-phone">الموبايل</label>
      <input id="ma-phone" data-testid="acct-phone" type="tel" inputmode="tel" autocapitalize="none" placeholder="01...">
      <label for="ma-email">الإيميل</label>
      <input id="ma-email" data-testid="acct-email" type="email" inputmode="email" autocapitalize="none" placeholder="you@company.com">
      <label>الثيم</label>
      <div class="actions" style="display:flex;gap:8px;margin-bottom:8px">
        <button class="ghost small" id="ma-theme-light" data-testid="theme-toggle" type="button">فاتح</button>
        <button class="ghost small" id="ma-theme-dark" data-testid="theme-toggle" type="button">غامق</button>
      </div>
      <p class="muted">الدور والتيم ليدر بيتغيروا من الأونر بس.</p>
      <button class="primary" id="ma-save" data-testid="acct-save" type="button">حفظ</button>
    </div>`;
    document.body.appendChild(m);
    m.querySelector('#ma-x').addEventListener('click', () => { m.hidden = true; });
    m.addEventListener('click', (e) => { if (e.target === m) m.hidden = true; });
    m.querySelector('#ma-save').addEventListener('click', saveMyAccount);
    m.querySelector('#ma-theme-light').addEventListener('click', () => setTheme('light'));
    m.querySelector('#ma-theme-dark').addEventListener('click', () => setTheme('dark'));
  }
  m.hidden = false;
  setTheme(themeNow());
  /* LLD-845: «افتح» is the panel in read mode for a team lead and in edit mode for the
     other two roles. */
  const maRo = !!(me && me.role_code === 'team_lead');
  ['#ma-phone', '#ma-email'].forEach((sel) => { const el = m.querySelector(sel); if (el) el.readOnly = maRo; });
  const maSave = m.querySelector('#ma-save');
  if (maSave) maSave.hidden = maRo;
  m.querySelector('#ma-name').value = me.full_name || me.username || '';
  m.querySelector('#ma-phone').value = '';
  m.querySelector('#ma-email').value = '';
  const { data } = await sb.from('profiles').select('full_name, email, phone_e164').eq('id', me.id).maybeSingle();
  if (data) {
    m.querySelector('#ma-name').value = data.full_name || me.username || '';
    m.querySelector('#ma-phone').value = data.phone_e164 || '';
    m.querySelector('#ma-email').value = data.email || '';
  }
}

async function saveMyAccount() {
  const email = document.getElementById('ma-email').value.trim();
  const rawPhone = document.getElementById('ma-phone').value.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('الإيميل مش صح', true);
  let phone = '';
  if (rawPhone) {
    phone = normalizePhone(rawPhone);
    if (!phone) return toast('الرقم مش صح', true);
  }
  const btn = document.getElementById('ma-save');
  btn.disabled = true;
  const { data, error } = await sb.rpc('crm_update_my_contact', { p_email: email, p_phone: phone, p_raw: rawPhone });
  btn.disabled = false;
  if (error) return toast(error.message, true);
  const res = data || {};
  if (res.ok === false) {
    if (res.error === 'email_taken') return toast('الإيميل ده مستخدم على حساب تاني: ' + (res.who || ''), true);
    if (res.error === 'phone_taken') return toast('الرقم ده مستخدم على حساب تاني', true, 'err.phone_taken');
    if (res.error === 'email_invalid') return toast('الإيميل مش صح', true);
    if (res.error === 'phone_invalid') return toast('الرقم مش صح', true);
    return toast(res.error || 'مش اتحفظ، جرب تاني', true);
  }
  const { data: chk } = await sb.from('profiles').select('full_name, email, phone_e164').eq('id', me.id).maybeSingle();
  const gotEmail = chk ? (chk.email || '') : 'x';
  const gotPhone = chk ? (chk.phone_e164 || '') : 'x';
  if (gotEmail !== (email || '') || gotPhone !== (phone || '')) return toast('مش اتحفظ، جرب تاني', true);
  me.email = chk.email;
  me.phone_e164 = chk.phone_e164;
  draftClearField('ma-phone');
  draftClearField('ma-email');
  toast('اتحفظ');
  const m = document.getElementById('ma-pop');
  if (m) m.hidden = true;
}

/* 0599: الخروج بيمسح كل حاجة المستخدم سابها على الجهاز — شاشات، تاب، مسودات */
function clearUserCache(userId) {
  try { tabScreens.clear(); } catch (_) {}
  /* 0608: الخروج بيمسح كل حاجة بتبدأ بـ crm — شاشات، مسودات، ستاش تابات، فلاتر —
     ويسيب بس اللغة والثيم ونسخة البيلد. القائمة البيضا أسهل تتأكد منها من قائمة سودة
     بتنسى مفتاح كل مرة. */
  const KEEP = { crm_lang: 1, crm_theme: 1, crm_build: 1, crmLang: 1, crmTheme: 1 };
  const sweep = (store) => {
    const kill = [];
    try {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (!k || KEEP[k]) continue;
        if (k.indexOf('crm') === 0) kill.push(k);
      }
    } catch (_) {}
    kill.forEach((k) => { try { store.removeItem(k); } catch (_) {} });
  };
  sweep(localStorage);
  sweep(sessionStorage);
  try { sessionStorage.clear(); } catch (_) {}
  try {
    sellerState.leads = []; sellerState.batch = null; sellerState.names = new Map();
    sellerState.people = []; sellerState.lblOpts = []; sellerState.cilByLead = new Map();
    sellerState.sharedRoles = []; sellerState.shownKey = null;
    ownerState.sellers = []; ownerState.labels = [];
    notifState.list = []; notifState.push = {}; notifState.pop = false;
  } catch (_) {}
  ['seller', 'owner', 'owner-body', 'q-res'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  const np = document.getElementById('notif-pop');
  if (np) np.remove();
  const mp = document.getElementById('reminder');
  if (mp) mp.remove();
  const q = document.getElementById('q');
  if (q) q.value = '';
}

$('logout').addEventListener('click', async () => {
  clearUserCache(me && me.id);
  await sb.auth.signOut();
  pvStop();
  me = null;
  $('who-name').textContent = '';
  $('logout').hidden = true;
  if ($('myacct')) $('myacct').hidden = true;
  const mp = document.getElementById('ma-pop');
  if (mp) mp.hidden = true;
  /* 0684: A-SHELL/A-AUTH — sign-out clears every crm* key except build, lang and theme,
     so nothing typed on this device survives the session (drafts included). */
  try {
    Object.keys(localStorage).filter((k) => /^crm/i.test(k) && !/build|lang|theme/i.test(k))
      .forEach((k) => { try { localStorage.removeItem(k); } catch (_) {} });
  } catch (_) {}
  show('login');
  /* 0608: شاشة ممكن تكون لسه بترسم وقت الخروج، فبتمسح تاني بعد ما الدخول يبان */
  setTimeout(() => { try { clearUserCache(null); } catch (_) {} }, 0);
});

window.addEventListener('pageshow', async (e) => {
  if (!e.persisted) return;
  try {
    const { data } = await sb.auth.getSession();
    if (!(data && data.session)) show('login');
  } catch (_) { show('login'); }
});

document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !me) return;
  try {
    const { data } = await sb.auth.getSession();
    if (!(data && data.session)) show('login');
  } catch (_) {}
});

sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') { pvStop(); show('login'); }
});

/* الهيدر: الأحرف الأولى + قائمة الحساب + الجرس + ⌘K */
function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '•';
  const a = parts[0].charAt(0);
  const b = parts.length > 1 ? parts[1].charAt(0) : '';
  return (a + b).toUpperCase();
}
function bindTopBar() {
  const b = document.getElementById('me-btn');
  const m = document.getElementById('me-menu');
  if (b && m && !b.__bound) {
    b.__bound = true;
    b.addEventListener('click', (e) => { e.stopPropagation(); m.hidden = !m.hidden; });
    document.addEventListener('click', (e) => {
      if (!m.hidden && !m.contains(e.target) && e.target !== b) m.hidden = true;
    });
    m.addEventListener('click', () => { m.hidden = true; });
  }
  const bell = document.getElementById('bell-btn');
  if (bell && !bell.__bound) {
    bell.__bound = true;
    bell.addEventListener('click', (e) => { e.stopPropagation(); toggleNotifPop(); });
  }
  if (!window.__qkBound) {
    window.__qkBound = true;
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        const q = document.getElementById('q');
        if (q) { e.preventDefault(); q.focus(); }
      }
    });
  }
}
bindTopBar();

/* ---------- بحث حقيقي: بيقرا من leads والـ RLS هي اللي بتحدد كل واحد يشوف إيه ---------- */
let qTimer = null;
async function resolveLeadTab(leadId) {
  try {
    if (sellerState.batch) {
      const { data } = await sb.from('batch_leads').select('lead_id')
        .eq('batch_id', sellerState.batch.id).eq('lead_id', leadId).is('closed_at', null).limit(1);
      if (data && data.length) return 'batch';
    }
    const { data: st } = await sb.from('lead_state').select('status_code').eq('lead_id', leadId).maybeSingle();
    if (st && st.status_code === 'interested') return 'follow';
    /* LLD-733: a future-interest lead lives on its own tab and the batch tab filters it
       out, so resolving it to batch would open nothing. */
    if (st && st.status_code === 'future_potential') return 'longterm';
    const { data: mt } = await sb.from('meetings').select('id, held').eq('lead_id', leadId)
      .order('scheduled_at', { ascending: false }).limit(1);
    if (mt && mt.length) return mt[0].held ? 'done' : 'meet';
  } catch (_) {}
  return 'batch';
}

async function openFromSearch(leadId, q) {
  const box = document.getElementById('q-res');
  if (box) { box.hidden = true; box.innerHTML = ''; }
  const wrap = document.querySelector('.search');
  if (wrap) wrap.classList.remove('open');
  /* LLD-733 / LLD-979: a search result opens the lead on the tab that owns it, with that
     tab marked, and a manager gets the same panel they get from the data table. The peek
     card it used to open is gone: it was the only caller and the rule names the panel. */
  const boss = me && (isBossRole());
  if (boss) {
    dataState.q = q || ''; dataState.page = 0;
    ownerState.tab = 'data';
    await renderOwnerBody();
    await openLeadPanelForBoss(leadId);
    return;
  }
  const tab = await resolveLeadTab(leadId);
  const opened = await openLead(tab, leadId, { quiet: true });
  /* LLD-733: a lead the seller can see but whose list does not hold it (a pool lead, or one
     handed over a moment ago) still opens, in the same panel read only, instead of the dead
     end the toast would leave. */
  if (!opened) await openLeadPanelForBoss(leadId);
}

async function runSearch(v) {
  const box = document.getElementById('q-res');
  if (!box) return;
  const safe = String(v).replace(/[%,()]/g, ' ').trim();
  /* A-SHELL-01.R1: the search reads leads from two characters, not from the first */
  if (safe.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = '<div class="q-item q-muted">…</div>';
  const { data, error } = await sb.from('leads')
    .select('id, full_name, phone_e164, project')
    .or('full_name.ilike.%' + safe + '%,phone_e164.ilike.%' + safe + '%,project.ilike.%' + safe + '%')
    .order('entered_at', { ascending: false })
    .limit(8);
  if (error) { box.innerHTML = '<div class="q-item q-muted">' + esc(error.message) + '</div>'; return; }
  if (!data || !data.length) { box.innerHTML = '<div class="q-item q-muted">مفيش نتايج</div>'; return; }
  box.innerHTML = data.map((r) => '<button type="button" class="q-item" data-lead="' + esc(r.id) + '">' +
    '<span class="q-name">' + esc(r.full_name || '—') + '</span>' +
    '<span class="q-meta">' + esc(r.phone_e164 || '') + (r.project ? ' · ' + esc(r.project) : '') + '</span>' +
    '</button>').join('');
  box.querySelectorAll('.q-item[data-lead]').forEach((b) => {
    b.addEventListener('click', () => openFromSearch(b.dataset.lead, safe));
  });
}

function bindHeaderSearch() {
  const inp = document.getElementById('q');
  const box = document.getElementById('q-res');
  const wrap = document.querySelector('.search');
  if (!inp || !box || inp.__bound) return;
  inp.__bound = true;
  if (wrap && !wrap.__bound) {
    wrap.__bound = true;
    wrap.addEventListener('click', () => {
      if (window.matchMedia('(max-width:760px)').matches) { wrap.classList.add('open'); inp.focus(); }
    });
  }
  const close = () => {
    box.hidden = true; box.innerHTML = '';
    if (wrap) wrap.classList.remove('open');
  };
  inp.addEventListener('input', () => {
    clearTimeout(qTimer);
    const v = inp.value.trim();
    if (v.length < 2) { close(); return; }
    qTimer = setTimeout(() => runSearch(v), 220);
  });
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { inp.value = ''; close(); inp.blur(); }
  });
  document.addEventListener('click', (e) => {
    if (box.hidden) return;
    if (!box.contains(e.target) && e.target !== inp && !(wrap && wrap.contains(e.target))) close();
  });
}
bindHeaderSearch();

/* ============ شاشة السيلز ============ */

const sellerState = { batch: null, leads: [], idx: 0, channel: 'call', names: new Map(), tab: 'batch', leadSub: 'batch', cilText: new Map(), lblsAll: null, shownKey: '', limit: 300, limitTab: 'batch' };

/* ===== 0568: التبديل بين التابات فوري =====
   كل شاشة تاب بتتحفظ في الكاش كـ DOM nodes (مش HTML) عشان الليسنرات تفضل شغالة.
   الرجوع لتاب متزار قبل كده بيرجّع الشاشة فورًا، والتحديث بيحصل في الخلفية بهدوء. */
const tabScreens = new Map();
function tabStash(key, el) {
  if (!key || !el) return;
  if (tabScreens.has(key)) tabScreens.delete(key);
  const frag = document.createDocumentFragment();
  while (el.firstChild) frag.appendChild(el.firstChild);
  tabScreens.set(key, frag);
}
function tabRestore(key, el) {
  const frag = key ? tabScreens.get(key) : null;
  if (!frag || !el) return false;
  tabScreens.delete(key);
  while (el.firstChild) el.removeChild(el.firstChild);
  el.appendChild(frag);
  /* 0595: الشاشة اللي بترجع من الكاش بترجع ببوكساتها القديمة — بنرجع نطبقها على النتيجة الحالية */
  try {
    el.querySelectorAll('.ldetail[id^="det-"]').forEach((d) => {
      const i = Number(d.id.slice(4));
      if (!isNaN(i)) applyResultVis(i);
    });
  } catch (_) {}
  return true;
}
function noteRefreshFailed(el) {
  if (!el || el.querySelector('.refresh-fail')) return;
  const d = document.createElement('div');
  d.className = 'card refresh-fail';
  const msg = (window.crmLang && window.crmLang() === 'en')
    ? 'Could not refresh. Showing the last loaded data.'
    : 'تعذّر التحديث. بنعرض آخر بيانات محمّلة.';
  d.innerHTML = '<p class="muted" style="margin:0"></p>';
  d.querySelector('p').textContent = msg;
  el.appendChild(d);
}
async function quietDraw(promise, el, restored) {
  try { await promise; }
  catch (e) {
    if (restored) noteRefreshFailed(el);
  }
}

/* 0674: crm-deals — الريكوستات والبرودكاست بقوا يترسموا من الموديول لما يكون
   محمّل، وبيرجع للنسخة اللي في app.js لو الملف مش موجود أو وقع. نسخة واحدة
   بس على الشاشة، مفيش اتنين. */
function dealsReady() {
  return !!(window.CRM_DEALS && typeof window.CRM_DEALS.render === 'function');
}
function dealsMount(host, sub) {
  if (!host || !dealsReady()) return false;
  try { if (window.CRM_DEALS.state) window.CRM_DEALS.state.tab = sub; } catch (_) {}
  try { window.CRM_DEALS.render(host); } catch (e) { console.error('crm-deals failed:', e); return false; }
  return true;
}

/* ---------- الهيكل: تابات على الجانب ---------- */

const SELLER_TABS = [['leads', 'inbox', 'بايبلاين'], ['cal', 'cal', 'الكالندر'], ['sv', 'pin', 'معرفة'], ['requests', 'bell', 'الريكوستات'], ['bcast', 'mega', 'برودكاستس'], ['notifs', 'bell', 'الإشعارات'], ['tools', 'bars', 'أدوات']];
const TL_TABS = SELLER_TABS.concat([['resale', 'home', 'ريسيل'], ['labels', 'tag', 'إدارة الليبلز'], ['data', 'table', 'البيانات']]);
const OWNER_TABS = [['notifs', 'bell', 'الإشعارات'], ['overview', 'eye', 'نظرة سريعة'], ['kpi', 'bars', 'KPI'], ['data', 'table', 'البيانات'], ['labels', 'tag', 'إدارة الليبلز'], ['import', 'up', 'استيراد'], ['users', 'users', 'المستخدمين'], ['dist', 'users', 'التوزيع'], ['attendance', 'clock', 'الحضور'], ['cal', 'cal', 'الكالندر'], ['sv', 'pin', 'معرفة'], ['leads', 'inbox', 'بايبلاين'], ['resale', 'home', 'ريسيل'], ['requests', 'bell', 'الريكوستات'], ['bcast', 'mega', 'برودكاستس'], ['tools', 'bars', 'أدوات']];

/* 0602: هيد أوف سيلز — تيم ليدر بصلاحية على الشركة كلها، من غير فريق ومن غير سحبة.
   نفس تابات التيم ليدر، زايد KPI والبيانات (بيشوفهم لكل الشركة)، من غير يوزرز
   واستيراد وتوزيع وحضور وبرودكاست. */
/* A-AUTH-06.R3: twelve tabs, the design's ten and the code's ten merged on the eight they
   share. The design's set was missing sv and tools, the code's was missing overview and
   broadcasts; both stay, and the other ten keep their order. */
const HOS_TABS = ['overview', 'leads', 'cal', 'sv', 'resale', 'requests', 'bcast', 'notifs', 'tools', 'labels', 'kpi', 'data']
  .map((k) => TL_TABS.find((t) => t[0] === k) || OWNER_TABS.find((t) => t[0] === k))
  .filter(Boolean);

/* الليدز: تاب واحد في الريل وجواه أربع تابات فرعية */
/* LLD-716: the design's pipeline carries seven sub-tabs, the six the earlier rules name
   plus «مقفولة». The key is the app's, the alias below is the design's. */
const LEAD_KEYS = ['batch', 'longterm', 'follow', 'meet', 'done', 'campaign', 'closed', 'dist'];
const LEAD_SUBS = [['batch', 'الباتش'], ['campaign', 'كامبين ليدز'], ['longterm', 'اهتمام مستقبلي'], ['follow', 'الفولو اب'], ['meet', 'الميتنج'], ['done', 'ميتنج تم'], ['closed', 'مقفولة'], ['dist', 'التوزيع']];
/* 0685: S-PIPE — the rules name the sub-tabs [data-sub="batch|campaign|future|follow|meeting|held"].
   The app's own keys stay as they are; each tab carries both. */
const SUB_ALIAS = { batch: 'batch', campaign: 'campaign', longterm: 'future', follow: 'follow', meet: 'meeting', done: 'held', closed: 'closed' };
function leadsNavInner(active) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  return `<div class="leads-strip">
    <div class="sub-tabs leads-subs">${LEAD_SUBS.filter(([k]) => k !== 'dist' || isBossRole()).map(([k, l]) =>
      `<button type="button" class="sub-tab ${k === active ? 'on' : ''}" data-leadtab="${k}" data-sub="${SUB_ALIAS[k] || k}" data-testid="tab-${k === 'longterm' ? 'future' : k}">${l}</button>`).join('')}</div>
    <button type="button" class="primary lead-add" data-leadadd="1" data-testid="add-client">+ ${T('إضافة عميل')}</button>
  </div>`;
}

/* إضافة عميل من أي تاب في البايبلاين: نفس فورم «إضافة عميل» ونفس قواعد الحفظ */
function openLeadAddPopup() {
  const old = document.getElementById('lead-add-pop');
  if (old) old.remove();
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const d = document.createElement('div');
  d.id = 'lead-add-pop';
  d.setAttribute('data-dlg', 'add-lead');
  d.className = 'pop';
  d.innerHTML = `<div class="pop-card lead-add-card" id="dlg-add-lead">
    <div class="rl-top"><h2>${T('إضافة عميل')}</h2><button type="button" class="rl-plus" id="la-x" aria-label="${T('إلغاء')}">×</button></div>
    <div id="la-body">${leadAddFields('la')}</div>
  </div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  d.querySelector('#la-x').addEventListener('click', close);
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  d.querySelector('#la-body').addEventListener('click', (e) => {
    const go = e.target.closest && e.target.closest('#la-go');
    if (!go) return;
    saveNewLead('la').then(() => {
      if (!document.getElementById('la-out') || document.getElementById('la-out').className.indexOf('ok') < 0) return;
      close();
      if (isBossRole()) renderOwnerBody();
      else loadSellerTab(sellerState.tab || 'batch');
    });
  });
}
/* LLD-1085: the two links write nothing; they set the channel the next save records. */
document.addEventListener('click', (e) => {
  const ch = e.target && e.target.closest ? e.target.closest('[data-act="call"], [data-act="whatsapp"]') : null;
  if (ch) sellerState.channel = ch.dataset.act === 'whatsapp' ? 'whatsapp' : 'call';
});
document.addEventListener('click', (e) => {
  const op = e.target && e.target.closest ? e.target.closest('[data-open-lead]') : null;
  if (op) { e.preventDefault(); openLeadPanelForBoss(op.dataset.openLead); return; }
  const b = e.target && e.target.closest ? e.target.closest('[data-leadadd]') : null;
  if (!b || !me) return;
  openLeadAddPopup();
});
const isLeadKey = (k) => LEAD_KEYS.indexOf(k) >= 0;

const ICONS = {
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  bars: '<svg viewBox="0 0 24 24"><path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/></svg>',
  tag: '<svg viewBox="0 0 24 24"><path d="M20 12.5L12.5 20 4 11.5V4h7.5L20 12.5z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 17V5M6 11l6-6 6 6M4 20h16"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6"/><circle cx="17.5" cy="9" r="2.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  inbox: '<svg viewBox="0 0 24 24"><path d="M4 13h4l1.5 3h5L16 13h4"/><path d="M4 13l2.2-7.2A1.5 1.5 0 017.6 5h8.8a1.5 1.5 0 011.4 1L20 13v5.5a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18.5z"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 1112 0c0 5 1.8 6.5 1.8 6.5H4.2S6 14 6 9z"/><path d="M10 19a2 2 0 004 0"/></svg>',
  table: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 10h18M3 14.5h18M9.5 4.5v15"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.8l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 10l5.9-.9z"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="M4 10.6L12 4l8 6.6V20a1 1 0 01-1 1h-4.2v-6H9.2v6H5a1 1 0 01-1-1z"/></svg>',
  meet: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M9 15.5l2 2 4-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  mega: '<svg viewBox="0 0 24 24"><path d="M3 10.5v3a1.5 1.5 0 001.5 1.5H7l8 4V5.5l-8 4H4.5A1.5 1.5 0 003 10.5z"/><path d="M18 8.5a4.5 4.5 0 010 7"/></svg>',
};

/* 0605: bands don't overlap any more and each one carries its unit, so 8 مليون
   falls in one band only. Both pickers and the data filter read this list. */
const BUDGET_OPTS = [['', 'مش محدد'], ['under_5', 'أقل من 5 مليون'], ['5_8', 'من 5 لأقل من 8 مليون'],
  ['8_11', 'من 8 لأقل من 11 مليون'], ['11_13', 'من 11 لأقل من 13 مليون'], ['over_13', '13 مليون وأكتر'],
  ['unknown', 'مش عارف'], ['other', 'أخرى']];
const PAY_OPTS = [['', 'مش محدد'], ['cash', 'كاش'], ['installment', 'تقسيط'], ['unknown', 'مش عارف']];
const DOWN_OPTS = [['', 'مش محدد'], ['10', '10%'], ['15', '15%'], ['20', '20%'], ['25', '25%'], ['30', '30%'], ['other', 'أخرى']];

function rail(items, active) {
  const railOn = isLeadKey(active) ? 'leads' : active;
  return `<nav class="rail" data-testid="rail">${items.map(([k, ico, lbl]) => `
    <button type="button" data-stab="${k}" class="${k === railOn ? 'on' : ''}">
      <span class="ico">${ICONS[ico] || ''}</span><span class="lbl">${lbl}</span>
    </button>`).join('')}</nav>`;
}

function shell(active, paneHtml, which) {
  setTimeout(() => { markReqBadge(); markBcastBadge(); }, 40);
  const nav = isLeadKey(active) ? `<div class="card leads-nav" id="leads-nav">${leadsNavInner(active)}</div>` : '';
  /* A team lead paints inside the owner shell but owns the ten-tab management rail, not the
     owner's sixteen: the role decides the list, the shell only decides where it paints. */
  const tabs = (me && me.role_code === 'team_lead' && which === 'owner') ? TL_TABS
    : which === 'owner'
      ? ((me && me.role_code === 'head_of_sales') ? HOS_TABS : OWNER_TABS)
      : ((me && me.role_code === 'team_lead') ? TL_TABS : SELLER_TABS);
  return `<div class="shell">${rail(tabs, active)}<div class="pane"><div class="panel">${nav}${paneHtml}</div></div></div>`;
}

async function markReqBadge() {
  try {
    const btn = document.querySelector('.rail button[data-stab="requests"]');
    const bell = document.getElementById('bell-badge');
    /* LLD-780: the requests tab carries the pending contact_requests for this viewer and
       the bell carries the unread notifications. They were one number before, so the rail
       could say 3 for three unread notices while no request was waiting.
       assumption: pending is contact_requests.status = 'pending', the value the requests
       screen filters on, because the rule does not name the column value. */
    const [nq, rq] = await Promise.all([
      sb.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null),
      /* S-REQ-01: the badge is the requests waiting for THIS viewer: a seller is asked to
         decide the requests on their own listings, not the company's */
      (() => {
        let rq = sb.from('contact_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending');
        if (!isBossRole()) rq = rq.eq('lister_id', me.id);
        return rq;
      })(),
    ]);
    const n = nq.error ? 0 : (nq.count || 0);
    const pendingReqs = rq.error ? 0 : (rq.count || 0);
    if (btn) {
      const old = btn.querySelector('.rail-badge');
      if (old) old.remove();
      if (pendingReqs > 0) {
        const sp = document.createElement('span');
        sp.className = 'rail-badge badge';
        sp.textContent = String(pendingReqs);
        btn.appendChild(sp);
      }
    }
    if (bell) { bell.textContent = String(n); bell.hidden = !(n > 0); }
  } catch (e) { /* ignore */ }
}

/* ---------- الحضور: تسجيل من الموقع ---------- */

const cairoDay = (d) => new Date(d || Date.now()).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const cairoHHMM = (iso) => iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' }) : '';
/* 0605: تنسيق واحد للتاريخ في كل الشاشات: يوم/شهر/سنة، والساعة بنظام 24 ساعة، بتوقيت القاهرة */
function crmDay(v) {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Africa/Cairo' });
}
function crmDT(v) {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return '';
  return crmDay(d) + ' · ' + cairoHHMM(d);
}
function crmWeekDay(v) {
  if (!v) return '';
  const d = v instanceof Date ? v : new Date(v);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale(), { weekday: 'short', timeZone: 'Africa/Cairo' });
}
const hhmmMin = (v) => { const p = String(v || '').split(':'); return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0); };

const punchState = { row: null, office: null, busy: false, loaded: false };

function attErrText(err) {
  const m = (err && err.message) || '';
  if (/Could not find the function|PGRST202|does not exist/i.test(m)) return 'لازم ملف 31_attendance.sql يتشغل مرة واحدة في Supabase قبل الحضور.';
  return m || 'مش عارف أسجل';
}

function renderPunchButton() {
  const b = $('punch');
  if (!b || !me) return;
  const staff = me.role_code === 'seller' || me.role_code === 'team_lead' || me.role_code === 'head_of_sales';
  if (!staff) { b.hidden = true; return; }
  b.hidden = false;
  b.classList.remove('out', 'done');
  const r = punchState.row;
  if (r && r.check_out_at) {
    b.textContent = 'خلصت النهاردة ' + cairoHHMM(r.check_out_at);
    b.disabled = true; b.dataset.kind = ''; b.classList.add('done');
    b.removeAttribute('data-testid');
  } else if (r && r.check_in_at) {
    b.textContent = 'تسجيل انصراف';
    b.disabled = false; b.dataset.kind = 'out'; b.classList.add('out');
    /* one control, two states: the testid says which state it is in */
    b.setAttribute('data-testid', 'punch-out');
  } else {
    b.textContent = 'تسجيل حضور';
    b.disabled = false; b.dataset.kind = 'in';
    b.setAttribute('data-testid', 'punch-in');
  }
}

async function loadPunchState() {
  if (!me) return;
  const day = cairoDay();
  const [{ data: cfg }, { data: row }] = await Promise.all([
    sb.from('settings').select('office_label, office_lat, office_lng, office_radius_m, work_start, work_end, batch_size').eq('id', 1).maybeSingle(),
    sb.from('attendance').select('check_in_at, check_out_at').eq('profile_id', me.id).eq('work_day', day).maybeSingle(),
  ]);
  punchState.office = cfg || null;
  punchState.row = row || null;
  punchState.loaded = true;
  renderPunchButton();
}

function doPunch() {
  const b = $('punch');
  if (!b || punchState.busy) return;
  const kind = b.dataset.kind;
  if (!kind) return;
  if (!navigator.geolocation) return toast('المتصفح مش بيدعم تحديد الموقع', true);
  punchState.busy = true;
  const label = b.textContent;
  b.disabled = true;
  b.textContent = 'بحدد موقعك…';

  const fail = (msg, code) => {
    punchState.busy = false;
    b.disabled = false;
    b.textContent = label;
    toast(msg, true, code);
  };

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const { data, error } = await sb.rpc('crm_attendance_punch', { p_kind: kind, p_lat: lat, p_lng: lng });
    if (error) return fail(attErrText(error));
    const r = data || {};
    if (!r.ok) {
      if (r.reason === 'far') return fail('انت بعيد عن ' + (r.office || 'المكتب') + ' بحوالي ' + r.distance + ' متر. لازم تكون في حدود ' + r.radius + ' متر عشان تسجل.', 'err.outside_radius');
      if (r.reason === 'no_office') return fail('موقع المكتب مش متحدد. كلم صاحب الشركة يظبطه من تاب الحضور.');
      if (r.reason === 'no_location') return fail('معرفناش نقرا الموقع', 'err.location_unreadable');
      if (r.reason === 'already_in') return fail('انت مسجل حضور النهاردة قبل كده.');
      if (r.reason === 'no_in') return fail('مسجلتش حضور النهاردة لسه، سجل حضور الأول.');
      if (r.reason === 'already_out') return fail('انت مسجل انصراف النهاردة قبل كده.');
      if (r.reason === 'auth') return fail('لازم تسجل دخول تاني.');
      return fail('مش عارف أسجل، جرّب تاني.');
    }
    punchState.busy = false;
    toast(kind === 'in'
      ? 'اتسجل حضور · ' + r.distance + ' متر من المكتب' + (r.late_min ? ' · متأخر ' + r.late_min + ' دقيقة' : '')
      : 'اتسجل انصراف · ' + r.distance + ' متر من المكتب' + (r.early_min ? ' · بدري ' + r.early_min + ' دقيقة' : ''));
    await loadPunchState();
  }, (err) => {
    if (err && err.code === 1) return fail('لازم تسمح بالوصول للموقع عشان تسجل الحضور.', 'err.location_unreadable');
    fail('معرفناش نقرا الموقع', 'err.location_unreadable');
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
}

/* ---------- بحث حي في القوايم ---------- */

const searchState = {};
const normText = (v) => String(v || '').toLowerCase().replace(/\s+/g, ' ').trim();
function searchMatch(q, text) {
  if (!q) return true;
  const t = normText(text);
  if (t.indexOf(q) >= 0) return true;
  const qd = q.replace(/[^\d]/g, '');
  if (qd.length >= 2) {
    const td = String(text || '').replace(/[^\d]/g, '');
    if (td.indexOf(qd) >= 0) return true;
  }
  return false;
}

function bindSearch(inputId, rowSel, countId, scopeEl) {
  const inp = $(inputId);
  if (!inp) return;
  const root = scopeEl || document;
  const lblSel = document.getElementById(inputId + '-lbl');
  const run = () => {
    const q = normText(inp.value);
    const lv = lblSel ? lblSel.value : '';
    searchState[inputId] = inp.value;
    let n = 0;
    let total = 0;
    root.querySelectorAll(rowSel).forEach((row) => {
      total++;
      const hasLbl = !lv || String(row.dataset.lbls || '').split(' ').indexOf(lv) >= 0;
      const hit = hasLbl && searchMatch(q, row.dataset.search || row.textContent);
      row.style.display = hit ? '' : 'none';
      if (row.dataset.det) {
        const det = document.getElementById(row.dataset.det);
        if (det) det.style.display = hit ? '' : 'none';
      }
      if (hit) n++;
    });
    const c = $(countId);
    if (c) c.textContent = q ? (n + ' من ' + total) : '';
  };
  if (searchState[inputId]) inp.value = searchState[inputId];
  inp.addEventListener('input', run);
  if (lblSel) lblSel.addEventListener('change', run);
  run();
}

function searchRowHtml(id, countId, ph, dataT) {
  return `<div class="searchrow">
    <input id="${id}" type="search" autocomplete="off"${dataT ? ` data-t="${dataT}"` : ''} placeholder="${esc(ph)}">
    <span id="${countId}" class="muted"></span>
  </div>`;
}

/* 0635: فوق تاب المتابعة — كام ميعاد فات، وكام النهاردة، وكام جاي، من نفس الصفوف
   اللي بتترسم تحتها. اللي مالوش ميعاد بيتحسب لوحده عشان المجموع يفضل مساوي للصفوف. */
function followCountsHtml(leads) {
  /* S-PIPE-11: late, today and coming are Cairo days, the same clock the rest of the app
     groups by, so a phone set to another timezone does not bucket a callback on the wrong day */
  const dayOf = (d) => cairoDay(d);
  const today = dayOf(Date.now());
  let late = 0; let due = 0; let coming = 0; let none = 0;
  (leads || []).forEach((l) => {
    const cb = (l.state || {}).callback_at;
    if (!cb) { none++; return; }
    const d = dayOf(cb);
    if (d < today) late++;
    else if (d === today) due++;
    else coming++;
  });
  return `<div class="fbar fcounts" data-testid="follow-counts">
    <span class="tag">${esc(tr('متأخر'))} <b data-testid="follow-late" data-t="late">${late}</b></span>
    <span class="tag">${esc(tr('مستحق النهاردة'))} <b data-testid="follow-due" data-t="due-today">${due}</b></span>
    <span class="tag">${esc(tr('جاي'))} <b data-testid="follow-coming" data-t="coming">${coming}</b></span>
    ${none ? `<span class="tag">${esc(tr('بدون ميعاد'))} <b data-testid="follow-none">${none}</b></span>` : ''}
  </div>`;
}

function bindRail(fn) {
  document.querySelectorAll('.rail button').forEach((b) => {
    b.addEventListener('click', () => fn(b.dataset.stab));
  });
  window.__railSettle = Date.now();
  const center = () => {
    const rail = document.querySelector('.rail');
    const on = document.querySelector('.rail button.on');
    if (!rail || !on) return;
    const rb = rail.getBoundingClientRect();
    const ob = on.getBoundingClientRect();
    if (!rb.width || !ob.width) return;
    if (rail.scrollHeight > rail.clientHeight + 4) {
      const seen = ob.top >= rb.top - 1 && ob.bottom <= rb.bottom + 1;
      if (!seen) {
        const offY = (ob.top - rb.top) - (rb.height - ob.height) / 2;
        rail.scrollTop += offY;
      }
      return;
    }
    if (rail.scrollWidth <= rail.clientWidth + 4) return;
    const seenX = ob.left >= rb.left - 1 && ob.right <= rb.right + 1;
    if (seenX) return;
    const off = (ob.left - rb.left) - (rb.width - ob.width) / 2;
    rail.scrollLeft += off;
  };
  const centerSubs = () => {
    const box = document.querySelector('.leads-nav .sub-tabs');
    const onSub = document.querySelector('.leads-nav .sub-tab.on');
    if (!box || !onSub || box.scrollWidth <= box.clientWidth + 4) return;
    const bb = box.getBoundingClientRect();
    const sb = onSub.getBoundingClientRect();
    if (sb.left >= bb.left - 1 && sb.right <= bb.right + 1) return;
    const off = (sb.left - bb.left) - (bb.width - sb.width) / 2;
    box.scrollLeft += off;
  };
  const go = () => { center(); centerSubs(); };
  requestAnimationFrame(go);
  [80, 240, 600, 1200, 2200].forEach((ms) => setTimeout(go, ms));
  if (!window.__railWatch) {
    window.__railWatch = setInterval(() => {
      if (Date.now() - (window.__railSettle || 0) > 4000) return;
      center();
      centerSubs();
    }, 250);
  }
}

document.addEventListener('click', (e) => {
  const ld = e.target && e.target.closest ? e.target.closest('[data-ldist]') : null;
  if (ld) { openLabelDist(ld.dataset.ldist, () => refreshLabelsScreen()); return; }
  const b = e.target && e.target.closest ? e.target.closest('[data-leadtab]') : null;
  if (!b || !me) return;
  const k = b.dataset.leadtab;
  if (!isLeadKey(k)) return;
  if (k === 'dist' && !isBossRole()) return;
  if (isBossRole()) {
    ownerState.leadSub = k;
    ownerState.tab = k;
    renderOwnerBody();
  } else {
    sellerState.leadSub = k;
    loadSellerTab(k);
  }
});

async function enrich(rows) {
  const ids = rows.map((r) => r.id);
  if (!ids.length) return [];
  const [{ data: states }, { data: meets }, { data: atts }] = await Promise.all([
    sb.from('lead_state').select('lead_id, status_code, callback_at, budget_band, budget_other, down_payment_code, down_payment_other, interest_type, interest_area, payment_type, note, updated_at').in('lead_id', ids),
    sb.from('meetings').select('id, lead_id, scheduled_at, held, result, approach_code, developer_name, project_name, place_code, direct_sales_name, feedback').in('lead_id', ids).order('scheduled_at'),
    sb.from('attempts').select('lead_id, seller_id, outcome, attempted_at, note, channel, batch_id, voided_at').in('lead_id', ids).is('voided_at', null).order('attempted_at', { ascending: false }),
  ]);
  /* 0610: عدد مرات السحب — قراءة لوحدها، فلو العمود لسه مش موجود القوايم بتشتغل عادي */
  let pullMap = new Map();
  try {
    const { data: pc, error: pce } = await sb.from('leads').select('id, pull_count').in('id', ids);
    if (!pce && pc) pullMap = new Map(pc.map((x) => [x.id, x.pull_count]));
  } catch (_) {}

  /* 0629: does this client already have a deal behind them — one call for every phone on
     the screen, and a failure here never stops the list from drawing. */
  let dealMap = new Map();
  try {
    const phones = [...new Set(rows.map((r) => r.phone_e164).filter(Boolean))];
    if (phones.length && sb.rpc) {
      const { data: fl, error: fe } = await sb.rpc('crm_client_deal_flags', { p_phones: phones });
      if (!fe && fl) dealMap = new Map(fl.map((x) => [x.phone, x]));
    }
  } catch (_) {}

  const stMap = new Map((states || []).map((s) => [s.lead_id, s]));
  const mtMap = new Map();
  (meets || []).forEach((m) => { if (!mtMap.has(m.lead_id)) mtMap.set(m.lead_id, m); });
  const attMap = new Map();
  (atts || []).forEach((x) => { if (!attMap.has(x.lead_id)) attMap.set(x.lead_id, []); attMap.get(x.lead_id).push(x); });
  const bid = sellerState.batch ? sellerState.batch.id : null;
  return rows.map((l) => {
    const all = attMap.get(l.id) || [];
    return {
      ...l,
      state: stMap.get(l.id) || {},
      meeting_at: (mtMap.get(l.id) || {}).scheduled_at || null,
      meeting: mtMap.get(l.id) || null,
      attempts: all,
      pull_count: pullMap.has(l.id) ? pullMap.get(l.id) : l.pull_count,
      past_deal: dealMap.get((l.phone_e164 || '').replace(/[^0-9+]/g, '')) || null,
      inBatch: bid ? all.filter((x) => x.batch_id === bid) : [],
    };
  });
}

/* 0603: شاشة بتوقع مالهاش تصفّي الشاشة ولا تتحفظ كآخر تاب — بنرجع للباتش ونقولها */
async function loadSellerTab(tab, opts) {
  const want = tab;
  try {
    await loadSellerTabInner(tab, opts);
    try { if (me && me.id) localStorage.setItem('crmtab:' + me.id, sellerState.tab); } catch (_) {}
  } catch (err) {
    console.error('screen failed:', want, err);
    try { toast('الشاشة دي وقعت، رجّعناك للباتش', true); } catch (_) {}
    try {
      sellerState.tab = 'batch';
      sellerState.leadSub = 'batch';
      localStorage.removeItem('crmtab:' + me.id);
    } catch (_) {}
    try { await loadSellerTabInner('batch', { force: true }); } catch (e2) {
      try {
        const el = document.getElementById('seller');
        if (el) el.innerHTML = '<div class="card"><p class="muted">حصلت مشكلة في الشاشة. جرّب تحدّث الصفحة.</p></div>';
      } catch (_) {}
    }
  }
}

async function loadSellerTabInner(tab, opts) {
  if (!tab || tab === 'leads') tab = sellerState.leadSub || 'batch';
  if (isLeadKey(tab)) sellerState.leadSub = tab;
  sellerState.tab = tab || 'batch';
  /* LLD-1286: 300 rows at a time and the load-more button raises it; changing tab starts
     at 300 again, because the count is per tab and not a preference. */
  if (sellerState.limitTab !== sellerState.tab) { sellerState.limitTab = sellerState.tab; sellerState.limit = 300; }
  const sEl = $('seller');
  const sForce = !!(opts && opts.force);
  const sKey = 'seller:' + sellerState.tab;
  const sSame = sellerState.shownKey === sKey;
  if (sForce) tabScreens.delete(sKey);
  if (!sSame && !sForce && sellerState.shownKey) tabStash(sellerState.shownKey, sEl);
  const sRestored = (!sForce && !sSame) ? tabRestore(sKey, sEl) : false;
  sellerState.shownKey = sKey;
  if (sellerState.tab === 'cal') { await drawCalendar('seller', sRestored); return; }
  if (sellerState.tab === 'longterm') { await drawLongTermSeller(); return; }
  if (sellerState.tab === 'closed') { await drawClosedDeals(sRestored); return; }
  if (sellerState.tab === 'resale') { await drawResale('seller'); return; }
  /* LLD-1223/1225: a team lead gets the data screen on their own rail, painted inside
     the shell like the other seller-side tabs so the rail stays reachable. */
  if (sellerState.tab === 'data') {
    if (!(sRestored && $('seller').querySelector('#data-body'))) {
      $('seller').innerHTML = shell('data', '<div id="data-body"></div>', 'seller');
      bindRail((k) => loadSellerTab(k));
    }
    await drawData($('data-body'));
    return;
  }
  if (sellerState.tab === 'sv') {
    if (!(sRestored && $('seller').querySelector('#sv-body'))) {
      $('seller').innerHTML = shell('sv', '<div id="sv-body"></div>', 'seller');
      bindRail((k) => loadSellerTab(k));
    }
    drawSellerView($('sv-body'));
    return;
  }
  if (sellerState.tab === 'bcast' || sellerState.tab === 'requests') {
    /* 0674: الموديول أولاً، والنسخة القديمة لو الملف مش محمّل */
    if (dealsReady()) {
      const dsub = sellerState.tab === 'requests' ? 'req' : 'bc';
      $('seller').innerHTML = shell(sellerState.tab, '<div id="deals-mount"></div>', 'seller');
      bindRail((k) => loadSellerTab(k));
      if (dealsMount($('deals-mount'), dsub)) return;
    }
    if (sellerState.tab === 'bcast') { await drawBroadcasts('seller'); return; }
    await drawRequests('seller'); return;
  }
  if (sellerState.tab === 'tools') { drawTools('seller', $('seller')); return; }
  if (sellerState.tab === 'notifs') {
    if (!(sRestored && $('seller').querySelector('#notif-body'))) {
      $('seller').innerHTML = shell('notifs', '<div id="notif-body"></div>', 'seller');
      bindRail((k) => loadSellerTab(k));
    }
    if (window.CRM_NOTIFS && typeof window.CRM_NOTIFS.render === 'function') {
      await window.CRM_NOTIFS.render($('notif-body'));
      /* The module paints the list. The per-event settings screen — the one that carries the
         seller's own switches — was reachable only from the owner's path, so a seller had no
         door to it. This is that door: their own settings, and drawNotifSettings paints the
         owner-only role defaults only when the role is owner, so nothing company-wide opens
         here. */
      const nbox = $('notif-body');
      if (nbox && !nbox.querySelector('[data-act="notif-settings"]')) {
        const bar = document.createElement('div');
        bar.className = 'actions';
        bar.innerHTML = `<button class="ghost small" type="button" data-act="notif-settings" data-testid="notif-settings">${esc(tr('إعدادات الإشعارات'))}</button>`;
        nbox.insertBefore(bar, nbox.firstChild);
        bar.querySelector('button').addEventListener('click', async () => {
          nbox.innerHTML = '';
          const host = document.createElement('div');
          nbox.appendChild(host);
          await drawNotifSettings('seller', host);
          const back = document.createElement('div');
          back.className = 'actions';
          back.innerHTML = `<button class="ghost small" type="button">${esc(tr('رجوع'))}</button>`;
          back.querySelector('button').addEventListener('click', () => loadSellerTab('notifs', { force: true }));
          host.insertBefore(back, host.firstChild);
        });
      }
      return;
    }
    await drawNotifSettings('seller', $('notif-body'));
    return;
  }
  if (sellerState.tab === 'labels') { await drawLabelsSeller(); return; }
  const el = sEl;
  if (!sRestored) el.innerHTML = '<div class="card"><p class="muted">بنجهز شغلك…</p></div>';
  await loadStatuses();

  const [profs, { data: batch }] = await Promise.all([
    loadDirectory(),
    sb.from('batches').select('id, size, opened_at').eq('seller_id', me.id).eq('status', 'open').maybeSingle(),
  ]);
  sellerState.names = new Map((profs || []).map((p) => [p.id, p.full_name || p.username || '']));
  sellerState.people = profs || [];
  sellerState.batch = batch;

  let rows = [];
  let doneMt = [];
  if (sellerState.tab === 'batch') {
    const inBatch = new Set();
    sellerState.batchLinks = 0;
    if (batch) {
      const { data: links } = await sb.from('batch_leads')
        .select('lead_id, added_at').eq('batch_id', batch.id).is('closed_at', null)
        .order('added_at').order('lead_id');
      const ids = (links || []).map((l) => l.lead_id);
      /* 0636: عدد السحبة نفسه — قبل ما الليدز اللي اتحركت للمتابعة/الميتنج يتشالوا من التاب */
      sellerState.batchLinks = ids.length;
      ids.forEach((id) => inBatch.add(id));
      if (ids.length) {
        const { data: ls } = await sb.from('leads')
          .select('id, full_name, phone_e164, project, attempt_count, is_dnc, dnc_reason, owner_id, closed_at, closed_by, updated_at, entered_at').in('id', ids);
        const order = new Map(ids.map((id, i) => [id, i]));
        rows = (ls || []).slice().sort((x, y) => order.get(x.id) - order.get(y.id));
      }
    }
    /* 0601: كل ليد ملك البياع لازم يكون له طريق — اللي مش في سحبة مفتوحة
       (ليد اتضاف من «إضافة عميل» أو سحبة اتقفلت) بيظهر هنا بدل ما يفضل مستخبي. */
    const { data: mine } = await sb.from('leads')
      .select('id, full_name, phone_e164, project, attempt_count, is_dnc, dnc_reason, owner_id, closed_at, closed_by, updated_at, entered_at')
      .eq('owner_id', me.id).order('entered_at', { ascending: false }).limit(sellerState.limit || 300);
    const shown = new Set(rows.map((r) => r.id));
    (mine || []).forEach((l) => { if (!shown.has(l.id) && !inBatch.has(l.id)) rows.push(l); });

    /* 0611: الباتش مالوش دعوة بالليدز اللي مشيت لحالها — الفولو والميتنج والاهتمام
       المستقبلي ليهم تاباتهم. الباتش = ليدز السحبة + ليدز البياع اللي لسه من غير نتيجة. */
    const movedOn = new Set();
    if (rows.length) {
      const { data: moved } = await sb.from('lead_state')
        .select('lead_id, status_code')
        .in('lead_id', rows.map((r) => r.id))
        .in('status_code', ['interested', 'meeting_set', 'future_potential', 'showing']);
      (moved || []).forEach((x) => movedOn.add(x.lead_id));
    }
    rows = rows.filter((r) => !movedOn.has(r.id));
    /* LLD-892: one list, newest entered first, batch leads and owned leads alike */
    rows.sort((a, b) => new Date(b.entered_at || 0) - new Date(a.entered_at || 0));
    sellerState.batchTodo = rows.length;
  } else if (sellerState.tab === 'follow') {
    const { data: states } = await sb.from('lead_state').select('lead_id, callback_at')
      .eq('status_code', 'interested').order('callback_at', { ascending: true, nullsFirst: false }).order('lead_id');
    const ids = (states || []).map((s) => s.lead_id);
    if (ids.length) {
      const { data: ls } = await sb.from('leads')
        .select('*')
        .in('id', ids).eq('owner_id', me.id);
      const byId = new Map((ls || []).map((l) => [l.id, l]));
      /* 0635: حالة الليد لازم تروح مع الصف، من غيرها عدد «متأخر / النهاردة / جاي» مش هيتحسب */
      (states || []).forEach((s) => {
        const l = byId.get(s.lead_id);
        if (l) l.state = Object.assign({ status_code: 'interested' }, s);
      });
      rows = ids.map((id) => byId.get(id)).filter(Boolean);
    }
  } else if (sellerState.tab === 'meet') {
    /* 0591: تاب الميتنج = الليدز اللي نتيجتها «الالتزام بالميتنج» بس */
    const { data: states } = await sb.from('lead_state').select('lead_id')
      .eq('status_code', 'meeting_set');
    let ids = (states || []).map((x) => x.lead_id);
    /* S-PIPE-13.R1: a meeting marked held moves its lead to the held tab, so this tab keeps
       only the meetings that have not been held. */
    if (ids.length) {
      const { data: heldRows } = await sb.from('meetings').select('lead_id').in('lead_id', ids).eq('held', true);
      const heldIds = new Set((heldRows || []).map((m) => m.lead_id));
      ids = ids.filter((id) => !heldIds.has(id));
    }
    if (ids.length) {
      const { data: ls } = await sb.from('leads')
        .select('id, full_name, phone_e164, project, attempt_count, is_dnc, dnc_reason, owner_id, closed_at, closed_by, updated_at, entered_at').in('id', ids).eq('owner_id', me.id);
      const byId = new Map((ls || []).map((l) => [l.id, l]));
      rows = ids.map((id) => byId.get(id)).filter(Boolean);
    }
  } else if (sellerState.tab === 'done') {
    const { data: mt } = await sb.from('meetings').select('id, lead_id, scheduled_at, held, result, approach_code, developer_name, project_name, place_code, direct_sales_name, feedback')
      .eq('seller_id', me.id).eq('held', true).order('scheduled_at', { ascending: false }).order('lead_id').limit(300);
    doneMt = mt || [];
    const ids = Array.from(new Set(doneMt.map((m) => m.lead_id).filter(Boolean)));
    if (ids.length) {
      const { data: ls } = await sb.from('leads')
        .select('id, full_name, phone_e164, project, attempt_count, is_dnc, dnc_reason, owner_id, closed_at, closed_by, updated_at, entered_at').in('id', ids);
      const byId = new Map((ls || []).map((l) => [l.id, l]));
      rows = ids.map((id) => byId.get(id)).filter(Boolean);
    }
  } else if (sellerState.tab === 'campaign') {
    const { data: lbls } = await sb.from('labels').select('id, name, kind').eq('kind', 'campaign').order('name');
    const campIds = (lbls || []).map((x) => x.id);
    const nameOfLabel = new Map((lbls || []).map((x) => [x.id, x.name]));
    if (campIds.length) {
      const { data: links } = await sb.from('lead_labels').select('lead_id, label_id').in('label_id', campIds);
      const campOf = new Map();
      (links || []).forEach((x) => { if (!campOf.has(x.lead_id)) campOf.set(x.lead_id, nameOfLabel.get(x.label_id) || ''); });
      const ids = Array.from(campOf.keys());
      if (ids.length) {
        const { data: ls } = await sb.from('leads')
          .select('id, full_name, phone_e164, project, attempt_count, is_dnc, dnc_reason, owner_id, closed_at, closed_by, updated_at, entered_at').in('id', ids).eq('owner_id', me.id);
        rows = (ls || []).map((l) => ({ ...l, camp: campOf.get(l.id) || '' }));
      }
    }
  }

  sellerState.leads = await enrich(rows);
  if (sellerState.tab === 'meet') {
    sellerState.leads.sort((a, b) => {
      const x = a.meeting_at ? new Date(a.meeting_at).getTime() : Infinity;
      const y = b.meeting_at ? new Date(b.meeting_at).getTime() : Infinity;
      return x - y;
    });
  }
  if (sellerState.tab === 'done' && doneMt.length) {
    const doneByLead = new Map();
    doneMt.forEach((m) => { if (m.lead_id && !doneByLead.has(m.lead_id)) doneByLead.set(m.lead_id, m); });
    sellerState.leads.forEach((l) => {
      const m = doneByLead.get(l.id);
      if (m) { l.meeting = { ...(l.meeting || {}), ...m }; l.meeting_at = m.scheduled_at; }
    });
  }
  if (!sellerState.myPhone) {
    const { data: mp } = await sb.from('profiles').select('full_name, phone_e164, phone_raw').eq('id', me.id).maybeSingle();
    sellerState.myPhone = mp || {};
  }
  sellerState.cilByLead = new Map();
  {
    const lids = sellerState.leads.map((l) => l.id);
    if (lids.length) {
      const { data: cils } = await sb.from('lead_cil')
        .select('lead_id, needs_cil, sent_at, photo_path, seller_name')
        .in('lead_id', lids);
      (cils || []).forEach((c) => sellerState.cilByLead.set(c.lead_id, c));
    }
  }
  sellerState.lblsByLead = new Map();
  sellerState.lblOpts = [];
  {
    const lids = sellerState.leads.map((l) => l.id);
    if (lids.length) {
      const { data: ll } = await sb.from('lead_labels').select('lead_id, label_id, labels(name, kind)').in('lead_id', lids);
      const seen = new Map();
      (ll || []).forEach((x) => {
        const nm = (x.labels && x.labels.name) || '';
        if (!sellerState.lblsByLead.has(x.lead_id)) sellerState.lblsByLead.set(x.lead_id, []);
        sellerState.lblsByLead.get(x.lead_id).push({ id: x.label_id, name: nm, kind: (x.labels && x.labels.kind) || '' });
        if (nm) seen.set(x.label_id, nm);
      });
      sellerState.lblOpts = Array.from(seen.entries()).map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
    }
  }
  sellerState.sharedRoles = [];
  if (sellerState.tab === 'follow') {
    const lids = sellerState.leads.map((l) => l.id);
    if (lids.length) {
      const { data: rp } = await sb.from('roleplays')
        .select('id, lead_id, author_id, kind, with_id, result, created_at')
        .in('lead_id', lids).order('created_at', { ascending: false });
      const byLead = new Map();
      (rp || []).forEach((r) => { if (!byLead.has(r.lead_id)) byLead.set(r.lead_id, []); byLead.get(r.lead_id).push(r); });
      sellerState.leads.forEach((l) => { l.roleplays = byLead.get(l.id) || []; });
    }
    const { data: shared } = await sb.from('roleplays')
      .select('id, lead_id, author_id, kind, with_id, result, created_at, leads(full_name, phone_e164)')
      .eq('with_id', me.id).order('created_at', { ascending: false }).limit(30);
    sellerState.sharedRoles = shared || [];
  }
  sellerState.idx = 0;
  drawList();
}

function cilMail(l) {
  const name = (l && l.full_name) || '';
  const phone = String((l && l.phone_e164) || '').replace(/[^\d+]/g, '');
  const owner = (sellerState.people || []).find((p) => p.id === l.owner_id) || {};
  const mine = sellerState.myPhone || {};
  const ownerName = (l.owner_id === me.id ? (me.full_name || me.username || mine.full_name) : (owner.full_name || owner.username))
    || (sellerState.names.get(l.owner_id) || '');
  const ownerPhone = String((l.owner_id === me.id ? (mine.phone_e164 || mine.phone_raw || '') : (owner.phone_e164 || owner.phone_raw || ''))).replace(/[^\d+]/g, '');
  const body = [
    'Dears,',
    '',
    'Kindly Find The Below CIL Details:',
    '',
    'Client Full Name : ' + name,
    'Mobile Number: ' + phone,
    'Email: ',
    'Project name: ' + ((l && l.project) || ''),
    '',
    'Sales Executive: ' + ownerName,
    'Sales Phone number: ' + ownerPhone,
    '',
    'Handled by: Aya Ragab',
  ].join('\n');
  const href = 'mailto:CIL@ced-eg.com'
    + '?cc=' + encodeURIComponent('merna.matta@ced-eg.com,Aya.Ragab@ced-eg.com')
    + '&subject=' + encodeURIComponent('CIL Details')
    + '&body=' + encodeURIComponent(body);
  return { href, body };
}

/* 0618: بيانات الليد — قراءة فقط. المصدر، اللي دخّل الليد، الكامبين، الفريلانسر.
   بتتقرأ عند فتح البانل مرة واحدة، ومفيش أي إدخال فيها. */
async function renderLeadData(i) {
  const box = $('ldata-' + i);
  const lead = sellerState.leads[i];
  if (!box || !lead || box.dataset.done === '1') return;
  const { data, error } = await sb.from('leads')
    .select('id, full_name, phone_e164, source_text, source_seller_id, source_campaign_id, logged_by, freelancer_id')
    .eq('id', lead.id).maybeSingle();
  if (error || !data) { box.hidden = true; return; }

  let camp = '';
  if (data.source_campaign_id) {
    const { data: lb } = await sb.from('labels').select('name').eq('id', data.source_campaign_id).maybeSingle();
    camp = (lb && lb.name) || '';
  }
  let fl = '';
  if (data.freelancer_id) {
    const { data: f } = await sb.from('freelancers').select('name, term_kind, term_value').eq('id', data.freelancer_id).maybeSingle();
    if (f) fl = f.name + (f.term_kind === 'pct' ? ' · ' + f.term_value + '%' : ' · ' + money(f.term_value));
  }
  const who = (id) => (id ? (sellerState.names.get(id) || '—') : '—');
  const row = (k, v, key, fieldKey) => `<li class="ldata-row"><b>${esc(tr(k))}</b>`
    + `<span${fieldKey ? ` data-f="${fieldKey}"` : ''} data-t="${key}"${key === 'phone' ? ' dir="ltr"' : ''}>${esc(v || '—')}</span></li>`;
  box.innerHTML = `<ul class="plain ldata-list">
    ${row('الاسم', data.full_name, 'name')}
    ${row('التليفون', data.phone_e164, 'phone')}
    ${row('المصدر', data.source_text, 'source_text', 'source')}
    ${row('مصدر الليد (سيلز)', who(data.source_seller_id), 'source_seller', 'source')}
    ${row('الكامبين', camp, 'source_campaign', 'source')}
    ${row('اللي دخّل الليد', who(data.logged_by), 'logged_by')}
    <li class="ldata-row"><b>${esc(tr('الفريلانسر'))}</b><span data-t="freelancer" data-f="freelancer">${esc(fl || '—')}</span></li>
    ${row('صاحب الليد', who(lead.owner_id), 'owner')}
  </ul>`;
  box.dataset.done = '1';
}

/* 0629: the client's past deals, read from the same rows the CRM's own sales write, so a
   deal entered by hand and a deal recorded here sit in one list. */
/* 0632: سجل التغييرات على الليد — كل حدث مسجل في lead_events بمن عمله ووقته وإيه اللي اتغير.
   الترتيب من الأحدث، والفلاتر بالشخص وبالتاريخ بتقرأ نفس الصفوف من السيرفر. */
async function renderLeadAudit(i) {
  const list = $('lead-audit-' + i);
  const lead = (sellerState.leads || [])[i];
  if (!list || !lead) return;
  const personSel = $('au-person-' + i);
  const fromEl = $('au-from-' + i);
  const toEl = $('au-to-' + i);
  list.innerHTML = `<li class="item muted">${esc(tr('بيحمّل…'))}</li>`;
  let q = sb.from('lead_events')
    .select('id, event_type, at, actor_id, from_value, to_value, note')
    .eq('lead_id', lead.id)
    .order('at', { ascending: false })
    .limit(200);
  if (personSel && personSel.value) q = q.eq('actor_id', personSel.value);
  /* 0634: الحدود كانت بتتبعت من غير توقيت، فالسيرفر كان بيقراها UTC —
     يعني أول ساعتين من اليوم وأخر ساعتين كانوا بيتحسبوا غلط. */
  if (fromEl && fromEl.value) q = q.gte('at', new Date(fromEl.value + 'T00:00:00').toISOString());
  if (toEl && toEl.value) q = q.lte('at', new Date(toEl.value + 'T23:59:59.999').toISOString());
  const { data, error } = await q;
  if (error) { list.innerHTML = `<li class="item muted">${esc(tr('مش عارف أقرا السجل دلوقتي'))}</li>`; return; }
  const rows = data || [];
  if (!rows.length) { list.innerHTML = `<li class="item muted">${esc(tr('مفيش تغييرات مسجلة'))}</li>`; return; }
  if (personSel && !personSel.dataset.filled) {
    const seen = new Map();
    rows.forEach((r) => { if (r.actor_id) seen.set(r.actor_id, sellerState.names.get(r.actor_id) || '—'); });
    personSel.innerHTML = `<option value="">${esc(tr('الكل'))}</option>`
      + [...seen].map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`).join('');
    personSel.dataset.filled = '1';
  }
  list.innerHTML = rows.map((r) => `<li class="item audit-row" data-event="${esc(r.event_type)}">
      <b>${esc(tr(r.event_type))}</b>
      <span class="tag">${esc(crmDT(r.at))}</span>
      <span class="tag">${esc(sellerState.names.get(r.actor_id) || '—')}</span>
      ${(r.from_value || r.to_value) ? `<br><span class="tag" data-t="audit-change">${esc(r.from_value || '—')} → ${esc(r.to_value || '—')}</span>` : ''}
      ${r.note ? `<br><span class="muted">${esc(r.note)}</span>` : ''}
    </li>`).join('');
}

async function renderPastDeals(i) {
  const box = $('pastdeals-' + i);
  const list = $('pastdeals-list-' + i);
  const lead = (sellerState.leads || [])[i];
  if (!box || !list || !lead || !lead.phone_e164) return;
  let rows = [];
  try {
    const { data, error } = await sb.rpc('crm_client_deals', { p_phones: [lead.phone_e164] });
    if (!error && data) rows = data;
  } catch (_) { rows = []; }
  if (!rows.length) { box.hidden = true; return; }
  box.hidden = false;
  list.innerHTML = rows.map((d) => `<li class="item pastdeal-row" data-past-deal="${esc(d.id)}">
      <b>${esc(d.unit_no || '—')}</b> · ${esc(d.project || '—')} · ${esc(d.developer || '—')}
      <br><span class="tag" data-t="past-deal-price">${esc(money(d.price))}</span>
      <span class="tag">${esc(d.closed_on ? new Date(String(d.closed_on).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo' }) : '—')}</span>
      <span class="tag">${esc(d.closed_by_name || '—')}</span>
      ${d.source === 'crm' ? `<span class="tag">${esc(tr('من الـ CRM'))}</span>` : ''}
    </li>`).join('');
}

function cilBoxHtml(i) {
  const l = (sellerState.leads || [])[i];
  if (!l) return '';
  const c = sellerState.cilByLead.get(l.id) || null;
  const need = !!(c && c.needs_cil);
  const mail = cilMail(l);
  return `<div class="fld cilbox" id="cilbox-${i}">
        <label for="cil-q-${i}">CIL</label>
        <p class="cilq-txt" id="cil-q-${i}">المشروع دا محتاج CIL؟</p>
        <div class="seg seg-wide" role="group" aria-labelledby="cil-q-${i}" data-f="needs_cil" data-testid="cil-need">
          <button class="${need ? 'on' : ''}" type="button" data-cil-need="yes" data-i="${i}" data-testid="cil-yes">آه</button>
          <button class="${c && !c.needs_cil ? 'on' : ''}" type="button" data-cil-need="no" data-i="${i}">لأ</button>
        </div>
        ${need ? `<div class="cil-send">
          ${c.sent_at
            ? `<p class="muted">اتبعت ${esc(fmtDate(c.sent_at))}${c.seller_name ? ' · ' + esc(c.seller_name) : ''}</p>`
            : '<p class="muted">علّم «CIL اتبعت» وارفع صورة منه.</p>'}
          <div class="ciltext">
            <label class="cillbl" for="cil-txt-${i}">تقدر تعدل النص قبل النسخ</label>
            <div class="cilwrap">
              <textarea class="cilta" id="cil-txt-${i}" data-cil-ta="${i}" rows="9" dir="ltr" spellcheck="false" autocomplete="off" placeholder="CIL details">${esc(sellerState.cilText.has(l.id) ? sellerState.cilText.get(l.id) : mail.body)}</textarea>
              <button class="ghost small cilcopy" type="button" data-cil-copy="${i}" data-testid="cil-mail">كوبي</button>
            </div>
          </div>
          ${c.photo_path ? `<a href="#" class="cil-thumb" data-cil-photo="${esc(c.photo_path)}" data-testid="cil-photo"><img alt="CIL" data-cil-img="${esc(c.photo_path)}"></a>` : ''}
          <input type="file" accept="image/*" id="cil-file-${i}">
          <button class="primary small" type="button" data-cil-sent="${i}" data-act="cil-sent" data-testid="cil-sent">CIL اتبعت</button>
        </div>` : ''}
      </div>`;
}

async function signCilThumbs(scopeEl) {
  const imgs = (scopeEl || document).querySelectorAll('[data-cil-img]');
  for (const img of imgs) {
    const p = img.dataset.cilImg;
    if (!p || img.src) continue;
    const { data } = await sb.storage.from('cil').createSignedUrl(p, 3600);
    if (data && data.signedUrl) img.src = data.signedUrl;
  }
}

async function drawLabelsSeller() {
  const el = $('seller');
  if (!el) return;
  el.innerHTML = shell('labels', '<div id="owner-body"></div>', 'seller');
  bindRail((k) => loadSellerTab(k));
  const [{ data: sellers }, { data: labels }] = await Promise.all([
    sb.from('profiles').select('id, full_name, username, role_code, active, team_lead_id').order('full_name'),
    sb.from('labels').select('id, name, kind').order('name'),
  ]);
  ownerState.sellers = sellers || [];
  ownerState.labels = labels || [];
  const box = $('owner-body');
  if (box) await drawLabels(box, () => drawLabelsSeller());
}

async function renderSeller() {
  await loadSellerTab(sellerState.tab || 'batch');
}

/* 0174: a refusal carries code=<name> and, for a close, the blocking lead names in the
   exception's detail. The sentence is still there for anything without a detail, so both
   are read here: the code decides what the refusal means, the names fill the list, and the
   message is the last fallback. */
function refusalOf(error) {
  const message = (error && (error.message || '')) || '';
  const detail = (error && (error.details || error.detail)) || '';
  let code = '';
  let names = [];
  if (detail) {
    let obj = null;
    try { obj = JSON.parse(detail); } catch (_) { obj = null; }
    if (obj && typeof obj === 'object') {
      code = obj.code || obj.refused || '';
      names = obj.leads || obj.names || obj.lead_names || [];
    } else {
      const mc = /(?:code|refused)[=:]([a-z_]+)/i.exec(detail);
      if (mc) code = mc[1];
    }
  }
  if (!code) {
    const mm = /refused:([a-z_]+)/i.exec(message);
    if (mm) code = mm[1];
  }
  return { code, names: Array.isArray(names) ? names : [], message, detail };
}

async function pullBatch() {
  const btn = $('pull');
  if (btn) { btn.disabled = true; btn.textContent = 'بيسحب…'; }
  const { error } = await sb.rpc('pull_batch');
  if (error) {
    const ref = refusalOf(error);
    const raw = ref.message;
    /* S-PIPE-01.R4: an open batch is the refusal the seller can act on, so it gets its own
       sentence and code; anything else keeps the database's text. 0174 names the token
       refused:pull_open_batch, and the older batch_open spelling stays readable. */
    if (ref.code === 'pull_open_batch' || /batch_open|open_batch/.test(raw)) {
      toast(tr('اقفل السحبة الأول'), true, 'err.pull_open_batch');
      /* S-PIPE-01.R4: the way out of the refusal is the close, so the button offers it. */
      if (btn) {
        try {
          const { data: ob } = await sb.from('batches').select('id, size, opened_at')
            .eq('seller_id', me.id).eq('status', 'open').maybeSingle();
          if (ob) sellerState.batch = ob;
        } catch (_) { /* the close button still shows; closeBatch reads the batch itself */ }
        if (btn.parentNode) {
          const nb = document.createElement('button');
          nb.type = 'button';
          nb.className = 'ghost';
          nb.id = 'close';
          nb.setAttribute('data-act', 'close-batch');
          nb.textContent = 'اقفل السحبة';
          nb.addEventListener('click', () => closeBatch());
          btn.parentNode.replaceChild(nb, btn);
        }
      }
    } else {
      toast(raw || 'مش عارف أسحب', true);
    }
    if (btn) { btn.disabled = false; btn.textContent = 'اسحب سحبة'; }
    /* O-OPS-02.R2: a refused pull is only logged; the failed close is the one that notifies */
    if (window.CRM_OPS) window.CRM_OPS.fault('pull', error.message, { screen: 'pipeline', code: (error.code || '') }, 'info');
    return;
  }
  /* LLD-1082 / S-LEAD-14.R2: the pool must never hand a blocked lead to a seller. The
     pool's own conditions are unowned, not DND, not a QA row, and its cooling clock past
     (the same three the pool figure above reads), but the hand-out itself is pull_batch and
     it takes no filter from here. So the guard sits at the boundary: whatever the pull
     returned is read back, and any lead that is blocked goes back to the pool at once and
     the seller is told. assumption: blocked is is_dnc, the flag the DND chip and the pool
     filter both use, because the rule does not name the column. */
  let blockedOut = 0;
  try {
    if (me && me.id) {
      const { data: ob } = await sb.from('batches').select('id').eq('seller_id', me.id).eq('status', 'open').maybeSingle();
      if (ob && ob.id) {
        const { data: links } = await sb.from('batch_leads').select('lead_id').eq('batch_id', ob.id).is('closed_at', null);
        const lids = (links || []).map((x) => x.lead_id).filter(Boolean);
        if (lids.length) {
          const { data: lds } = await sb.from('leads').select('id, is_dnc').in('id', lids).eq('is_dnc', true);
          const bad = (lds || []).map((x) => x.id);
          if (bad.length) {
            /* LLD-710: a single lead's release is crm_release_lead, the function the rule
               names; the bulk array path is the distribution screen's, not this one. */
            let released = 0;
            for (const leadId of bad) {
              const { error: relErr } = await sb.rpc('crm_release_lead', { p_lead_id: leadId, p_kind: 'pool_blocked', p_reason: 'is_dnc' });
              if (!relErr) released++;
            }
            blockedOut = released;
            if (window.CRM_OPS) window.CRM_OPS.fault('pull', 'blocked lead in pull', { screen: 'pipeline', count: blockedOut, code: 'pool_blocked' }, 'fault');
          }
        }
      }
    }
  } catch (_) { /* the pull itself succeeded; the guard is best effort */ }
  if (blockedOut) toast(tr('err.pool_blocked') + ' (' + blockedOut + ')', true);
  toast('تمام، السحبة نزلت');
  await renderSeller();
}

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function canLabelLeads() { return !!me && (isBossRole()); }

/* LLD-716: the closed-deals sub-tab, all four roles. A sale is one row per lead
   (sales_lead_unique) and the read policy is can_view_lead(lead_id), so a seller sees their
   own sales, a team lead the team's and staff every sale: the screen writes no filter of its
   own. The figures are the amount, the three split rates and the commission total, and a
   voided sale stays in the list marked, because its row is history.
   assumption: the correction form the design puts on the row is not here, because that is
   LLD-758's screen and this rule names the list only. */
async function drawClosedDeals(restored, hostEl) {
  /* LLD-716 names all four roles, and the manager rails paint inside #owner-body rather than
     the seller pane, so the host is passed in when there is one. */
  const el = hostEl || $('seller');
  if (!el) return;
  if (hostEl) {
    if (!(restored && el.querySelector('#closed-card'))) {
      el.innerHTML = '<div class="card" id="closed-card"><p class="muted">بيجيب البيعات…</p></div>';
    }
  } else if (!(restored && el.querySelector('#closed-card'))) {
    el.innerHTML = shell('closed', '<div class="card" id="closed-card"><p class="muted">بيجيب البيعات…</p></div>', 'seller');
    bindRail((k) => loadSellerTab(k));
  }
  const card = el.querySelector('#closed-card') || el.querySelector('.card');
  if (!card) return;
  const profs = await loadDirectory();
  sellerState.names = new Map((profs || []).map((x) => [x.id, x.full_name || x.username || '']));
  /* The lead name comes from its own read: sales carries more than one relationship to
     leads, so an embedded select is ambiguous and PostgREST refuses it. */
  const { data: rows, error } = await sb.from('sales')
    .select('id, lead_id, amount, sale_date, closing_seller_id, source_seller_id, split_pct_closing, split_pct_tl, split_pct_source, commission_closing, commission_tl, commission_source, freelancer_commission, voided_at')
    .order('sale_date', { ascending: false }).order('created_at', { ascending: false }).limit(300);
  if (error) {
    card.innerHTML = '<h2>مقفولة</h2><p class="msg err">' + esc(error.message || 'مش عارف أقرا البيعات') + '</p>';
    return;
  }
  const list = rows || [];
  if (!list.length) { card.innerHTML = '<h2>مقفولة</h2><p class="muted">مفيش بيعات</p>'; return; }
  const leadIds = Array.from(new Set(list.map((x) => x.lead_id).filter(Boolean)));
  const leadName = new Map();
  if (leadIds.length) {
    const { data: lds } = await sb.from('leads').select('id, full_name').in('id', leadIds);
    (lds || []).forEach((l) => leadName.set(l.id, l.full_name || ''));
  }
  const who = (id) => (id ? (sellerState.names.get(id) || '—') : '—');
  const total = (x) => Number(x.commission_closing || 0) + Number(x.commission_tl || 0)
    + Number(x.commission_source || 0) + Number(x.freelancer_commission || 0);
  card.innerHTML = `<h2>مقفولة</h2>
    <div class="dtable-wrap"><table class="dtable" data-testid="closed-table"><thead><tr>
      <th>التاريخ</th><th>العميل</th><th>المبلغ</th><th>اللي قفل</th><th>مصدر الليد</th><th>النسب</th><th>العمولة</th><th></th>
    </tr></thead><tbody>${list.map((x) => `<tr data-sale="${esc(x.id)}" data-testid="closed-row"${x.voided_at ? ' class="voided"' : ''}>
      <td dir="ltr">${esc(x.sale_date || '')}</td>
      <td>${esc(leadName.get(x.lead_id) || '—')}</td>
      <td dir="ltr">${esc(money(x.amount))}</td>
      <td>${esc(who(x.closing_seller_id))}</td>
      <td>${esc(who(x.source_seller_id))}</td>
      <td data-t="split" dir="ltr">${esc(String(x.split_pct_closing) + '% / ' + String(x.split_pct_tl) + '% / ' + String(x.split_pct_source) + '%')}</td>
      <td dir="ltr">${esc(money(total(x)))}</td>
      <td>${(isBossRole() && !x.voided_at) ? `<button class="ghost small" type="button" data-deal-edit="${esc(x.id)}" data-testid="deal-edit">${esc(tr('تعديل'))}</button>` : ''}</td>
    </tr>
    ${(isBossRole() && !x.voided_at) ? `<tr class="deal-edit-row" data-edit-for="${esc(x.id)}" hidden><td colspan="8">
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
        <div><label>${esc(tr('قيمة البيع'))}</label><input type="number" min="0" step="1" data-de-amount="${esc(x.id)}" value="${esc(x.amount)}"></div>
        <div><label>${esc(tr('اللي قفل'))}</label><select data-de-seller="${esc(x.id)}">
          ${(() => {
            const pool = (ownerState.sellers || []).filter((sv) => sv.role_code !== 'owner' && sv.role_code !== 'head_of_sales');
            if (!pool.some((sv) => sv.id === x.closing_seller_id)) pool.unshift({ id: x.closing_seller_id, full_name: who(x.closing_seller_id) });
            return pool.map((sv) => `<option value="${esc(sv.id)}"${sv.id === x.closing_seller_id ? ' selected' : ''}>${esc(sv.full_name || sv.username || '')}</option>`).join('');
          })()}
        </select></div>
        <div><label>${esc(tr('تاريخ البيعة'))}</label><input type="date" data-de-date="${esc(x.id)}" value="${esc(x.sale_date || '')}"></div>
        <div><label>${esc(tr('مصدر الليد'))}</label><span class="tag">${esc(who(x.source_seller_id))}</span></div>
        <button class="primary small" type="button" data-de-save="${esc(x.id)}">${esc(tr('حفظ التعديل'))}</button>
      </div>
      <p class="muted">${esc(tr('مصدر الليد مش بيتغير من هنا. تصحيح البيعة بيمشي على crm_update_sale ويسجّل التغيير.'))}</p>
    </td></tr>` : ''}`).join('')}</tbody></table></div>`;

  /* S-DEAL-02.R1: the correction goes through crm_update_sale, the one writer that recomputes
     the commission and records the change; the source seller is text and never an input, so
     the correction cannot move it. */
  card.querySelectorAll('[data-deal-edit]').forEach((b) => b.addEventListener('click', () => {
    const row = card.querySelector('[data-edit-for="' + b.dataset.dealEdit + '"]');
    if (row) row.hidden = !row.hidden;
  }));
  card.querySelectorAll('[data-de-save]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.deSave;
    const amt = card.querySelector('[data-de-amount="' + id + '"]');
    const sel = card.querySelector('[data-de-seller="' + id + '"]');
    const dt = card.querySelector('[data-de-date="' + id + '"]');
    b.disabled = true;
    const { error: de } = await sb.rpc('crm_update_sale', {
      p_sale_id: id,
      p_amount: amt ? Number(amt.value) : null,
      p_closing_seller: sel ? sel.value : null,
      p_sale_date: dt && dt.value ? dt.value : null,
    });
    b.disabled = false;
    if (de) {
      return toast(/could not find the function|PGRST202/i.test(de.message || '')
        ? tr('تصحيح البيعة لسه مش متاح على السيرفر') : de.message, true);
    }
    toast(tr('البيعة اتعدلت'));
    try { drawClosedDeals(true, hostEl); } catch (_) { /* the next open shows it */ }
  }));
}

/* LLD-1081: the DND tick saves on the press itself, not with «سجّل», and a save that
   fails puts the tick and the lead's own DND fields back (S-LEAD-14.R1). The call is
   crm_set_dnc, which writes the flag alone; a server without it keeps the older path
   through crm_save_result, and both are reverted the same way. */
function dncTick(box, i) {
  const lead = (sellerState.leads || [])[i];
  if (!lead) return;
  const want = box.checked;
  const wasDnc = !!lead.is_dnc;
  const wasReason = lead.dnc_reason || null;
  const sel = $('f-status-' + i);
  const status = (sel && sel.value) || (lead.state || {}).status_code || 'new';
  const reason = want ? ((statuses.find((x) => x.code === status) || {}).name_ar || status) : null;
  /* 0644: خط الأساس بيتحرك مع الضغطة نفسها، مش بعد ما النداء يرجع */
  lead.is_dnc = want;
  lead.dnc_reason = reason;
  notePanelWrite(lead.id, (async () => {
  box.disabled = true;
  try {
    let ok = false;
    let err = null;
    const r = await sb.rpc('crm_set_dnc', { p_lead_id: lead.id, p_dnc: want, p_reason: reason });
    if (!r.error && r.data && r.data.ok) ok = true;
    else if (r.error && /does not exist|schema cache|PGRST202|42883|no function matches/i.test(r.error.message || '')) {
      const r2 = await sb.rpc('crm_save_result', {
        p_lead_id: lead.id, p_status: status, p_dnc: want, p_dnc_reason: reason,
        p_batch_id: sellerState.batch ? sellerState.batch.id : null, p_channel: 'call',
      });
      if (!r2.error && r2.data && r2.data.ok) ok = true; else err = r2.error || new Error('rpc');
    } else err = r.error || new Error('rpc');
    if (!ok) throw err || new Error('rpc');
    /* 0638: الصف لازم يورّي الشرائح الجديدة على طول — قبل كده الشريحة مكانتش
       بتتغير غير لما القايمة تترسم من جديد */
    try {
      const cell = document.querySelector('.lrow[data-lead="' + lead.id + '"] .lname');
      const chip = cell ? cell.querySelector('.chip.dnc, .chip.stchip') : null;
      if (chip) {
        const code = (lead.state || {}).status_code || 'new';
        const stName = (statuses.find((x) => x.code === code) || {}).name_ar || '';
        if (want) { chip.className = 'chip mini dnc'; chip.textContent = 'DND · ' + (reason || ''); }
        else { chip.className = 'chip mini stchip'; chip.textContent = stName; chip.hidden = !stName; }
      }
    } catch (_) { /* الشريحة مش موجودة — مش مشكلة */ }
    toast(want ? 'اتسجل: DND' : 'اتسجل: شيلنا DND');
  } catch (e) {
    box.checked = !want;
    lead.is_dnc = wasDnc;
    lead.dnc_reason = wasReason;
    toast((e && e.message) || 'مش عارف أحفظ DND', true);
  } finally { box.disabled = false; }
  })());
}

function drawList(hostEl, opts) {
  /* 0633: the same panel serves the seller's list and the boss's single lead opened from
     البيانات. One code path: the host and the read-only flag are the only differences. */
  const el = hostEl || $('seller');
  const bare = !!(opts && opts.bare);
  const leads = sellerState.leads || [];
  const tab = sellerState.tab || 'batch';
  const ro = !!sellerState.readonly;

  const paint = (html) => {
    /* LLD X2: the pipeline screen carries its declared id on every state it paints. */
    const wrapped = `<div id="screen-pipeline">${html}</div>`;
    el.innerHTML = bare ? wrapped : shell(tab, wrapped, 'seller');
    if (!bare) bindRail((k) => loadSellerTab(k));
    paintCountdowns(el);
    requestAnimationFrame(() => fitChips(el));
  };

  if (!leads.length) {
    if (tab === 'batch') {
      if (!sellerState.batch) {
        paint(`<div class="card empty-card" data-testid="empty-state">
          <div class="empty">
            <div class="empty-art" aria-hidden="true">
              <span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span><span class="spark s4"></span>
              <span class="empty-halo"></span>
              <svg class="empty-ico" viewBox="0 0 64 64"><path d="M16 7h21l11 11v39a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4z"/><path d="M37 7v11h11"/><path d="M24 30h16M24 38h16M24 46h10"/></svg>
              <span class="empty-shadow"></span>
            </div>
            <h1>مفيش سحبة مفتوحة</h1>
            <p class="muted">لما تسحب، بيجيلك عدد ليدز صغير وتشتغل عليهم وتقفلهم قبل السحبة اللي بعدها.</p>
            <button class="primary cta" id="pull" data-act="pull"><span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.2l10 6.8-10 6.8z"/></svg></span>اسحب سحبة</button>
          </div>
        </div>`);
        $('pull').addEventListener('click', pullBatch);
        return;
      }
      /* 0636: سحبة فيها ليدز ومفيش ولا ليد مستني مش «فاضية» — كلهم اتحركوا للمتابعة
         أو الميتنج، والشاشة لازم تقول كده بدل ما تناقض العدد اللي فوق. */
      const linksN = Number(sellerState.batchLinks || 0);
      if (linksN > 0) {
        paint(`<div class="card" data-testid="batch-moved-on">
            <p>${esc(tr('مفيش ليد مستني في السحبة'))} — ${linksN} ${esc(tr('ليد اتحركوا للمتابعة أو الميتنج.'))}</p>
            <p class="muted">${esc(tr('تلاقيهم في تاب المتابعة أو الميتنج.'))}</p>
            <div class="actions"><button class="ghost" id="close" data-act="close-batch">${esc(tr('اقفل السحبة'))}</button></div>
          </div>`);
        $('close').addEventListener('click', closeBatch);
        return;
      }
      paint(`<div class="card"><p>السحبة فاضية.</p><div class="actions"><button class="ghost" id="close" data-act="close-batch">اقفل السحبة</button></div></div>`);
      $('close').addEventListener('click', closeBatch);
      return;
    }
    paint(`<div class="card"><p>${tab === 'follow' ? 'مفيش متابعات' : (tab === 'done' ? 'مفيش ميتنجات اتعملت لسه.' : (tab === 'campaign' ? 'مفيش ليدز جايين من كامبين.' : 'مفيش ميتنجات.'))}</p></div>`);
    return;
  }

  /* 0693: these eight are the design's pickable results, deliberately a literal and not a
     read of lead_status.active. no_answer is excluded because the «مردش» tick writes it and a
     seller must not pick it (LLD-120), and the seven live codes the design does not name
     (busy, not_now, callback, qualified, meeting_held, won, lost) are excluded on purpose.
     Do not replace this list with a filter on the column: the column would offer no_answer. */
  /* LLD-017 / D4: the pickable results are the table's own active rows. A ninth result is an
     insert, and it is pickable the moment it lands; the current code stays pickable even if
     it was deactivated, so an old lead still shows the result it carries. */
  const pickable = (st, cur) => (st.active !== false || st.code === cur);

  const rows = leads.map((l, i) => {
    const s = l.state || {};
    const code = s.status_code || 'new';
    const st = statuses.find((x) => x.code === code) || { name_ar: 'جديد' };
    const answered = code !== 'new';
    const inB = l.inBatch || [];
    const lastOutcome = inB.length ? inB[inB.length - 1].outcome : null;
    const positive = lastOutcome
      ? (lastOutcome === 'interested' || lastOutcome === 'meeting_set')
      : (tab !== 'batch' && (code === 'interested' || code === 'meeting_set'));
    const rowClass = positive ? ' pos' : (lastOutcome ? ' done' : '');
    /* 0688: S-LEAD-13.R3 — the history is grouped by batch, newest batch first, and a lead
       pulled twice shows two groups. Attempts outside any batch form their own group. */
    const histRows = (() => {
      const ats = (l.attempts || []).slice();
      const row = (at) => {
        const stn = (statuses.find((x) => x.code === at.outcome) || {}).name_ar || at.outcome;
        const who = (sellerState.names.get(at.seller_id) || '');
        const when = crmDT(at.attempted_at);
        return `<li class="item hist-row" data-testid="hist-times"><b>${esc(stn)}</b> <span class="tag">${esc(when)}</span><br><span class="tag">${esc(who)}${at.note ? ' · ' + esc(at.note) : ''}</span></li>`;
      };
      const groups = new Map();
      ats.forEach((at) => {
        const k = at.batch_id || 'none';
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(at);
      });
      const newest = (list) => list.reduce((m, a) => {
        const t = a.attempted_at ? new Date(a.attempted_at).getTime() : 0;
        return t > m ? t : m;
      }, 0);
      return [...groups.entries()]
        .sort((a, b) => newest(b[1]) - newest(a[1]))
        .map(([k, list]) => `<li class="hist-group" data-group="${esc(k)}" data-testid="hist-group"><ul class="plain">${list.map(row).join('')}</ul></li>`)
        .join('');
    })();
    const isMeet = code === 'meeting_set';
    return `
    <div class="lrow${rowClass}" data-testid="lead-row" data-row="${i}" data-lead="${esc(l.id)}" data-det="det-${i}" data-lbls="${(sellerState.lblsByLead.get(l.id) || []).map((x) => x.id).join(' ')}" data-search="${esc([l.full_name, l.phone_e164, l.project, l.camp].filter(Boolean).join(' '))}">
      <div class="lcell lname" data-open="${i}">
        <b>${esc(l.full_name || 'بدون اسم')}</b>
        ${l.project ? `<span class="chip mini" data-t="row-project">${esc(l.project)}</span>` : ''}
        <span class="chip mini" data-t="attempt-count" title="${esc(tr('عدد المحاولات'))}">${esc(tr('محاولات') + ' ×' + (l.attempt_count || 0))}</span>
        ${tab === 'follow' && s.callback_at ? `<span class="when">${esc(fmtDate(s.callback_at))}${new Date(s.callback_at).getTime() > Date.now() ? '' : cdHtml(s.callback_at)}</span>` : ''}
        ${tab === 'meet' && l.meeting_at ? `<span class="when">${esc(fmtDate(l.meeting_at))}${cdHtml(l.meeting_at)}</span>` : ''}
        ${tab === 'done' && l.meeting_at ? `<span class="when">${esc(fmtDate(l.meeting_at))}</span>` : ''}
        ${(tab === 'meet' || tab === 'done') && l.meeting ? `<span class="chip mini${l.meeting.held ? ' ok' : ''}">${l.meeting.held ? 'تم' : 'لسه'}</span>` : ''}
        ${tab === 'campaign' && l.camp ? `<span class="chip mini">${esc(l.camp)}</span>` : ''}
        ${sellerState.cilByLead.get(l.id) && sellerState.cilByLead.get(l.id).needs_cil ? `<span class="chip mini${sellerState.cilByLead.get(l.id).sent_at ? ' ok' : ''}" data-chip="cil" data-testid="row-chip-cil">CIL</span>` : ''}
        <span class="lrowlbls" data-testid="row-chips">${(() => {
          const lbs = sellerState.lblsByLead.get(l.id) || [];
          const isCamp = lbs.some((x) => x.kind === 'campaign');
          /* 0592: علامة «حملة» بدل اسم ليبل الكامبين بره تاب الكامبين — نفس عدد الشرائح */
          const mark = (isCamp && tab !== 'campaign') ? `<span class="chip mini camp">${esc(tr('حملة'))}</span>` : '';
          const rest = lbs.filter((x) => x.name && x.name !== l.camp && (tab === 'campaign' || x.kind !== 'campaign'))
            .map((x) => `<span class="chip mini">${esc(x.name)}</span>`).join('');
          return mark + rest;
        })()}</span>
        ${(l.pull_count || 0) >= 1 ? `<span class="chip mini pulls" data-testid="pull-count" data-t="pull-count" title="${esc(tr('مرات السحب'))}">${esc(tr('سحب') + ' ×' + l.pull_count)}</span>` : ''}
        ${(l.past_deal && l.past_deal.has_deal) ? `<span class="chip mini deal-before" data-chip="past-deal" title="${esc(tr('عمل ديل قبل كدا'))}">${esc(tr('ديل سابق'))}${l.past_deal.deal_count > 1 ? ' ×' + l.past_deal.deal_count : ''}</span>` : ''}
        ${l.closed_at ? `<span class="chip mini closed" data-chip="closed">${esc(tr('مقفول'))}</span>` : ''}
        ${(() => {
          /* 0688: S-LEAD-13.R2 — three separate times on every row: the last call (newest
             non-voided attempt), the last result (when the status last changed) and the
             last update (when the lead row itself last changed). A dash when a time is empty. */
          const calls = (l.attempts || []).filter((a) => !a.voided_at && a.attempted_at)
            .map((a) => a.attempted_at).sort();
          const lastCall = calls.length ? calls[calls.length - 1] : null;
          const lastResult = (s && s.updated_at) || null;
          const lastUpdate = l.updated_at || null;
          const fmt = (v) => (v ? crmDT(v) : '—');
          return `<span class="lrow-times" data-testid="row-times">`
            + `<i data-t="last-call" title="${esc(tr('آخر مكالمة'))}">${esc(fmt(lastCall))}</i>`
            + `<i data-t="last-result" title="${esc(tr('آخر نتيجة'))}">${esc(fmt(lastResult))}</i>`
            + `<i data-t="last-update" title="${esc(tr('آخر تحديث'))}">${esc(fmt(lastUpdate))}</i>`
            + `</span>`;
        })()}
        ${l.is_dnc ? `<span class="chip mini dnc" data-testid="row-chip-dnd" data-chip="dnd">DND · ${esc(l.dnc_reason || '')}</span>` : `<span class="chip mini stchip${code === 'future_potential' ? ' future' : ''}" data-chip="result" data-testid="row-chip-result"${answered ? '' : ' hidden'}>${esc(answered ? st.name_ar : '')}</span>`}
      </div>
      <div class="lcell lphone">${esc(l.phone_e164 || '')}</div>
      <div class="lcell lbox yes"><span class="lbox-lbl">رد</span><input type="checkbox" class="cb-yes" data-i="${i}" data-lead="${esc(l.id)}" ${((l.inBatch || []).slice(-1)[0] || {}).outcome && ((l.inBatch || []).slice(-1)[0] || {}).outcome !== 'no_answer' ? 'checked' : ''}></div>
      <div class="lcell lbox no"><span class="lbox-lbl">مردش</span><input type="checkbox" class="cb-no" data-act="no-answer" data-i="${i}" data-lead="${esc(l.id)}" ${((l.inBatch || []).slice(-1)[0] || {}).outcome === 'no_answer' ? 'checked' : ''}></div>
    </div>
    <div class="ldetail" id="det-${i}" data-panel="lead" data-lead="${esc(l.id)}" hidden>
      <div class="fld pastdeals" id="pastdeals-${i}" data-box="past_deals" hidden>
        <h3 class="dhead" data-t="past-deal-title">${esc(tr('عمل ديل قبل كدا'))}</h3>
        <ul class="plain pastdeals-list" id="pastdeals-list-${i}"></ul>
        ${((isCompanyWide() || isTlRole()) && !ro) ? `<div class="actions"><button class="ghost small" type="button" data-dealadd="${i}" data-testid="past-deal-add">${esc(tr('أضف ديل قديم'))}</button></div>
        <div id="pastdeals-form-${i}" hidden>
          <label for="pd-unit-${i}">${esc(tr('رقم الوحدة'))}</label>
          <input id="pd-unit-${i}" data-f="unit_no" type="text">
          <label for="pd-project-${i}">${esc(tr('المشروع'))}</label>
          <input id="pd-project-${i}" data-f="project" type="text">
          <label for="pd-developer-${i}">${esc(tr('المطور'))}</label>
          <input id="pd-developer-${i}" data-f="developer" type="text">
          <label for="pd-price-${i}">${esc(tr('السعر'))}</label>
          <input id="pd-price-${i}" data-f="price" type="number" min="0" step="0.01">
          <label for="pd-date-${i}">${esc(tr('تاريخ الديل'))}</label>
          <input id="pd-date-${i}" data-f="closed_on" type="date">
          <div class="actions"><button class="primary small" type="button" data-dealsave="${i}" data-testid="past-deal-save">${esc(tr('حفظ الديل'))}</button></div>
          <p class="muted" id="pastdeals-out-${i}" hidden></p>
        </div>` : ''}
      </div>
      <fieldset class="pbox" data-testid="box" id="pbox-lead_info-${i}" data-box="lead_info">
        <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('بيانات الليد'))}</legend>
        <div class="lbldetail${canLabelLeads() ? '' : ' ro'}" data-lblrow="${i}">
          <div class="lblchips">${lblChipsHtml(l, canLabelLeads(), i)}</div>
          ${(canLabelLeads() && !ro) ? `<button class="ghost small lbladd" type="button" data-lbladd="${i}" data-act="label-add" data-testid="lbl-add">+ ليبل</button>` : ''}
        </div>
        <div class="ldata" id="ldata-${i}"></div>
      </fieldset>
      <div class="actions">
        <a class="btn" href="tel:${esc(l.phone_e164 || '')}" id="call-${i}" data-act="call" data-testid="call-${i}"><button class="primary small" style="margin:0" type="button">اتصال</button></a>
        <a class="btn" href="https://wa.me/${(l.phone_e164 || '').replace(/[^\d]/g, '')}" data-act="whatsapp" data-testid="wa-${i}" target="_blank" rel="noopener"><button class="ghost small" style="margin:0" type="button">واتساب</button></a>
      </div>

      <fieldset class="pbox" data-testid="box" id="pbox-result-${i}" data-box="result" ${ro ? 'hidden' : ''}>
        <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('النتيجة'))}</legend>
        <select id="f-status-${i}" data-f="result">
          ${statuses.filter((x) => pickable(x, code || 'new')).map((x) => `<option value="${x.code}" ${x.code === (code || 'new') ? 'selected' : ''}>${esc(statusName(x))}</option>`).join('')}
          ${(l.meeting && l.meeting.held) ? `<option value="__sale" data-testid="deal-option">${esc(tr(PANEL_TITLES.sale))}</option>` : ''}
        </select>
        <label class="dnc-toggle" for="dnc-${i}"><input type="checkbox" id="dnc-${i}" data-testid="dnc-${i}" data-f="is_dnc" ${l.is_dnc ? 'checked' : ''}> ${esc(tr('DND — مش يتكلم تانى'))}</label>
      </fieldset>

      <div class="fld" id="fnwrap-${i}" ${(code === 'future_potential' || l.future_note) ? '' : 'hidden'}>
        <label for="f-fnote-${i}">نوت الاهتمام المستقبلي</label>
        <div class="notebox">
          <textarea id="f-fnote-${i}" data-f="future_note" rows="4" placeholder="اكتب نوت عن العميل ده">${esc(l.future_note || '')}</textarea>
          <button class="ghost small" type="button" data-fnote="${i}" data-testid="fnote-save">حفظ النوت</button>
        </div>
      </div>

      <div class="fld rl-add-wrap" id="rlwrap-${i}" ${code === 'has_resale' ? '' : 'hidden'}>
        <button class="primary small" type="button" data-rl-add="${i}" data-act="new-unit">حط وحدة جديدة</button>
      </div>

      <fieldset class="pbox" data-testid="box" id="pbox-interest-${i}" data-box="interest">
      <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('الاهتمام'))}</legend>
      <div class="row" id="bpr-${i}">
        <div>
          <label for="f-budget-${i}">البادجت</label>
          <select id="f-budget-${i}" data-budget="${i}" data-f="budget_band">${BUDGET_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.budget_band || '') ? 'selected' : ''}>${TT(t)}</option>`).join('')}</select>
        </div>
        <div>
          <label for="f-pay-${i}">الدفع</label>
          <select id="f-pay-${i}" data-pay="${i}" data-f="payment_type">${PAY_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.payment_type || '') ? 'selected' : ''}>${t}</option>`).join('')}</select>
        </div>
      </div>

      <div class="fld" id="botherwrap-${i}" ${s.budget_band === 'other' ? '' : 'hidden'}>
        <label for="f-budget-other-${i}">البادجت بالتفصيل</label>
        <input id="f-budget-other-${i}" data-f="budget_other" type="text" value="${esc(s.budget_other || '')}" placeholder="مثال: 6 مليون كاش">
      </div>

      <div class="fld" id="dpwrap-${i}" ${s.payment_type === 'installment' ? '' : 'hidden'}>
        <label for="f-dp-${i}">المقدم</label>
        <select id="f-dp-${i}" data-dp="${i}" data-f="down_payment_code" data-help="down_payment">${DOWN_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.down_payment_code || '') ? 'selected' : ''}>${t}</option>`).join('')}</select>
      </div>

      <div class="fld" id="dpotherwrap-${i}" ${(s.payment_type === 'installment' && s.down_payment_code === 'other') ? '' : 'hidden'}>
        <label for="f-dp-other-${i}">المقدم بالتفصيل</label>
        <input id="f-dp-other-${i}" data-f="down_payment_other" type="text" value="${esc(s.down_payment_other || '')}" placeholder="مثال: 500 ألف">
      </div>

      <label id="typelbl-${i}" for="f-type-${i}">مهتم بإيه</label>
      <input id="f-type-${i}" data-f="interest_type" type="text" value="${esc(s.interest_type || '')}" placeholder="شقة / فيلا / مكتب">

      <label id="arealbl-${i}" for="f-area-${i}">المنطقة أو الكومباوند</label>
      <input id="f-area-${i}" data-f="interest_area" type="text" value="${esc(s.interest_area || '')}" placeholder="مثال: الشيخ زايد">
      </fieldset>
      <fieldset class="pbox" data-testid="box" id="pbox-cil-${i}" data-box="cil" hidden>
        <legend class="pbox-t" data-testid="box-title" data-box-title>CIL</legend>
        ${cilBoxHtml(i)}
      </fieldset>
      <fieldset class="pbox" data-testid="box" id="pbox-when-${i}" data-box="when">
      <legend class="pbox-t" data-testid="box-title" data-box-title id="whenlbl-${i}">${esc(tr('المتابعة'))}</legend>
      <div class="fld" id="cbwrap-${i}" ${(code === 'interested' || code === 'future_potential') ? '' : 'hidden'}>
        <label for="f-callback-${i}"><span id="cblbl-${i}">${code === 'future_potential' ? 'مهتم امتى تقريبًا' : 'معاد المكالمة الجاية'}</span></label>
        <input id="f-callback-${i}" type="datetime-local" value="${toLocalInput(s.callback_at)}">
      </div>

      <div class="fld" id="mtgwrap-${i}" ${isMeet ? '' : 'hidden'}>
        <label for="f-mtg-${i}"><span id="mtglbl-${i}">معاد الاجتماع</span></label>
        <input id="f-mtg-${i}" data-testid="meet-field" data-f="meeting_at" type="datetime-local" value="${toLocalInput(l.meeting_at)}">
      </div>
      </fieldset>
      <div class="savebar" ${ro ? 'hidden' : ''}><button class="primary" id="save-${i}" data-act="save-result" data-save="${i}">${esc(tr('سجّل'))}</button></div>

      ${(() => {
        const x = meetExtras(l.meeting || null);
        const locked = !(l.meeting && l.meeting.held);
        /* LLD-880 / LLD-996: three labelled rows under the meeting time — who, what, the
           outcome, in that order. They carry data-mrow, not data-row: data-row is the lead
           row's index, so a meeting row never matched that selector. */
        return `<fieldset class="pbox meetbox${locked ? ' locked' : ''}" data-testid="meetbox" id="pbox-meeting-${i}" data-box="meeting" ${(isMeet || (l.meeting && l.meeting.held)) ? '' : 'hidden'}>
          <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('تفاصيل الميتنج'))}</legend>
          <div class="fld meetbox-in${locked ? ' locked' : ''}" id="meetbox-${i}" data-held="${(l.meeting && l.meeting.held) ? '1' : '0'}">
          <div class="mrow-wrap" data-testid="meet-rows">
            <div class="ldata-row" data-mrow="who" data-testid="meet-who"><b>${esc(tr('مين'))}</b> <span>${esc(meetApproachName(x.a) || '—')} · ${esc(x.dev || '—')}</span></div>
            <div class="ldata-row" data-mrow="what" data-testid="meet-what"><b>${esc(tr('إيه'))}</b> <span>${esc(x.proj || l.project || '—')} · ${esc(meetPlaceName(x.pl) || '—')}</span></div>
            <div class="ldata-row" data-mrow="outcome" data-testid="meet-outcome"><b>${esc(tr('النتيجة'))}</b> <span>${esc(x.ds || '—')} · ${esc(x.fb || '—')}</span></div>
          </div>
          <label class="dnc-toggle"><input type="checkbox" id="m-done-${i}" data-testid="meet-save" ${(l.meeting && l.meeting.held) ? 'checked' : ''}> الميتنج تم</label>
          <p class="muted mlock" id="mlock-${i}" ${locked ? '' : 'hidden'}>تفاصيل الميتنج مقفولة لحد ما تأكد إن الميتنج تم. علّم على «الميتنج تم» الأول.</p>
          <div id="mfields-${i}" ${locked ? 'hidden' : ''}>
          <label for="m-app-${i}">الطريقة</label>
          <select id="m-app-${i}">${MEET_APPROACH.map(([v, t]) => `<option value="${v}" ${v === x.a ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <label for="m-dev-${i}">اسم المطور</label>
          <input id="m-dev-${i}" type="text" value="${esc(x.dev)}" placeholder="مثال: بالم هيلز">
          <label for="m-proj-${i}">اسم المشروع</label>
          <input id="m-proj-${i}" type="text" value="${esc(x.proj || l.project || '')}" placeholder="مثال: بالم هيلز 2">
          <label for="m-place-${i}">مكان الميتنج</label>
          <select id="m-place-${i}" data-f="meeting_place">${MEET_PLACE.map(([v, t]) => `<option value="${v}" ${v === x.pl ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <label for="m-ds-${i}">اسم الدايركت سيلز اللي عمل الميتنج</label>
          <input id="m-ds-${i}" type="text" value="${esc(x.ds)}" placeholder="اسم الشخص من المطور">
          <label for="m-fb-${i}">فيدباك الميتنج</label>
          <div class="notebox">
            <textarea id="m-fb-${i}" data-f="feedback" data-help="meeting_feedback" rows="3" placeholder="العميل قال إيه في الميتنج">${esc(x.fb)}</textarea>
            <button class="ghost small" type="button" data-msave="${i}">حفظ تفاصيل الميتنج</button>
          </div>
          </div>
          </div>
        </fieldset>`;
      })()}



      <fieldset class="pbox" data-testid="box" id="pbox-note-${i}" data-box="note">
        <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('الملاحظة'))}</legend>
        <div class="fld" id="notewrap-${i}">
          <textarea id="f-note-${i}" data-f="note" placeholder="${esc(tr('أي حاجة تتقال'))}">${esc(s.note || '')}</textarea>
        </div>
      </fieldset>

      ${tab === 'follow' ? `<div class="fld rpbox">
        <h3 class="dhead">${esc(tr(PANEL_TITLES.result))}</h3>
        <p class="muted">نتيجة الرول بلاي مع المطور، والرول بلاي مع أجنت تاني (بيتشير معاه ويشوفها من حسابه).</p>
        <label for="rp-dev-${i}">رول بلاي مع المطور</label>
        <div class="notebox">
          <textarea id="rp-dev-${i}" data-f="roleplay" rows="3" placeholder="النتيجة">${esc(((l.roleplays || []).find((r) => r.kind === 'developer' && r.author_id === me.id) || {}).result || '')}</textarea>
          <button class="ghost small" type="button" data-rpdev="${i}" data-act="roleplay-add" data-testid="rp-dev">حفظ رول بلاي المطور</button>
        </div>
        <label for="rp-with-${i}">رول بلاي مع أجنت تاني</label>
        <select id="rp-with-${i}" data-f="roleplay"><option value="">اختار أجنت…</option>
          ${(sellerState.people || []).filter((p) => p.id !== me.id && p.role_code !== 'owner').map((p) => `<option value="${p.id}">${esc(p.full_name || p.username || '')}</option>`).join('')}
        </select>
        <div class="notebox">
          <textarea id="rp-ag-${i}" rows="3" placeholder="النتيجة"></textarea>
          <button class="ghost small" type="button" data-rpagent="${i}" data-act="roleplay-add" data-testid="rp-agent">حفظ ومشاركة مع الأجنت</button>
        </div>
        ${(l.roleplays || []).length ? `<ul class="plain rplist">${(l.roleplays || []).map((r) => `<li class="item"><b>${r.kind === 'developer' ? 'رول بلاي مع المطور' : 'رول بلاي مع أجنت'}</b>${r.with_id ? ' · ' + esc(sellerState.names.get(r.with_id) || '') : ''}<br><span class="tag">${esc(sellerState.names.get(r.author_id) || '')} · ${esc(crmDT(r.created_at))}</span><br>${esc(r.result || '')}
  ${(r.author_id === me.id || isBossRole()) ? `<div class="actions"><button class="ghost small" type="button" data-rpdel="${r.id}" data-act="roleplay-del" data-testid="rp-del">حذف الرول بلاي</button></div>` : ''}
</li>`).join('')}</ul>` : ''}
      </div>` : ''}

      <div class="fld salebox" id="salebox-${i}" ${(l.meeting && l.meeting.held) ? '' : 'hidden'}>
        <h3 class="dhead">${esc(tr(PANEL_TITLES.sale))}</h3>
        <div id="salebody-${i}" data-dlg="sale"><button class="ghost small" type="button" data-saleload="${i}" data-act="open-sale">${esc(tr('اعرض أو سجّل البيعة'))}</button></div>
      </div>


      <fieldset class="pbox" data-testid="box" id="pbox-audit-${i}" data-box="audit">
        <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('سجل التغييرات'))}</legend>
        <div class="row">
          <div><label for="au-person-${i}">${esc(tr('مين'))}</label>
            <select id="au-person-${i}" data-testid="lead-audit-person"><option value="">${esc(tr('الكل'))}</option></select></div>
          <div><label for="au-from-${i}">${esc(tr('من'))}</label><input id="au-from-${i}" type="date" data-testid="lead-audit-from"></div>
          <div><label for="au-to-${i}">${esc(tr('إلى'))}</label><input id="au-to-${i}" type="date" data-testid="lead-audit-to"></div>
        </div>
        <ul class="plain audit-list" id="lead-audit-${i}" data-t="trail" data-testid="lead-audit"></ul>
      </fieldset>
      <fieldset class="pbox" data-testid="box" id="pbox-history-${i}" data-box="history">
        <legend class="pbox-t" data-testid="box-title" data-box-title>${esc(tr('تاريخ المكالمات'))}<span class="cnt">· ${(l.attempts || []).length}</span></legend>
        <button class="hist-toggle" type="button" data-hist="${i}">${esc(tr('اعرض المكالمات'))}</button>
        <div class="hist" id="hist-${i}" data-testid="hist" hidden>
          ${histRows ? `<ul class="plain">${histRows}</ul>` : '<p class="muted">مفيش مكالمات مسجلة</p>'}
        </div>
      </fieldset>

    </div>`;
  }).join('');

  const sharedCard = (tab === 'follow' && (sellerState.sharedRoles || []).length) ? `<div class="card">
      <h2>رول بلاي مشترك معاك</h2>
      <ul class="plain">
        ${(sellerState.sharedRoles || []).map((r) => `<li class="item">
          <b>${esc(((r.leads || {}).full_name) || 'عميل')}</b> · ${esc(((r.leads || {}).phone_e164) || '')}<br>
          <span class="tag">من ${esc(sellerState.names.get(r.author_id) || '')} · ${esc(crmDT(r.created_at))}</span><br>
          ${esc(r.result || '')}
        </li>`).join('')}
      </ul>
    </div>` : '';

  paint(`${sharedCard}<div class="card">
      <div class="lcounts" data-testid="list-counts">
        <span class="tag" data-testid="batch-count-box">${esc(tr('السحبة'))} <b id="batch-count" data-testid="batch-count" data-t="batch-count">${esc(tr('مفيش ليدز'))}</b></span>
        <span class="tag" data-testid="owned-count-box">${esc(tr('كل ليدزك'))} <b id="owned-count" data-testid="owned-count" data-t="owned-count">${esc(tr('مفيش ليدز'))}</b></span>
        <span class="tag" data-testid="pool-count-box" title="${esc(tr('جاهز للسحب'))}">${esc(tr('في البول'))} <b id="pool-count" data-t="pool-count">—</b></span>
        <span class="tag">${tab === 'batch' ? 'سحبة ' + leads.length + ' ليد' : (tab === 'follow' ? 'متابعة · ' + leads.length : (tab === 'done' ? 'ميتنج تم · ' + leads.length : (tab === 'campaign' ? 'كامبين · ' + leads.length : 'ميتنج · ' + leads.length)))}</span>
        ${leads.length >= (sellerState.limit || 300)
          ? `<button type="button" class="ghost small" id="load-more" data-act="load-more" data-testid="load-more">${esc(tr('هات 300 كمان'))}</button>`
          : ''}
      </div>
      ${tab === 'follow' ? followCountsHtml(leads) : ''}
      ${searchRowHtml('lead-search', 'lead-search-count', 'دوّر بالاسم أو التليفون أو المشروع', 'row-filter')}
      ${(sellerState.lblOpts || []).length ? `<div class="lblfilter"><label for="lead-search-lbl">الليبل</label>
        <select id="lead-search-lbl" data-testid="label-filter"><option value="">كل الليبلز</option>
          ${(sellerState.lblOpts || []).map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}
        </select></div>` : ''}
      <div class="lhead">
        <div class="lcell">الاسم</div>
        <div class="lcell lphone">التليفون</div>
        <div class="lcell lbox">رد</div>
        <div class="lcell lbox">مردش</div>
      </div>
      ${rows}
      ${tab === 'batch' ? `<div class="actions">${sellerState.batch ? '<button class="ghost" id="close" data-act="close-batch">اقفل السحبة</button>' : '<button class="primary" id="pull" data-act="pull">اسحب سحبة</button>'}</div>` : ''}
    </div>`);

  bindSearch('lead-search', '.lrow[data-row]', 'lead-search-count', el);

  /* 0635: الرقمين منفصلين — عدد السحبة المفتوحة، وعدد ليدز السيلز في كل التابات.
     واحد مابيقفش مكان التاني، وكل واحد جنبه اسمه. */
  /* 0691: S-PIPE-20 — the pool figure on the seller's screen, read with the same three
     conditions the overview and pull_batch use: unowned, not DND, not a QA row, and its
     cooling clock either absent or already passed. Cooling leads are not counted. */
  (async () => {
    const pEl = $('pool-count');
    if (!pEl) return;
    try {
      const nowIso = new Date().toISOString();
      const { count } = await sb.from('leads').select('id', { count: 'exact', head: true })
        .is('owner_id', null).eq('is_dnc', false).not('full_name', 'ilike', 'QA %')
        .or('pool_clock_at.is.null,pool_clock_at.lt.' + nowIso);
      pEl.textContent = count == null ? '—' : String(count);
    } catch (_) { pEl.textContent = '—'; }
  })();

  (async () => {
    const bEl = $('batch-count');
    const oEl = $('owned-count');
    if (!bEl && !oEl) return;
    try {
      if (bEl) {
        /* السحبة المفتوحة بتتقرا من التاب بتاعها، ولو إحنا في تاب تاني بنسأل عنها
           بدل ما نحط صفر وهمي */
        let bid = sellerState.batch && sellerState.batch.id;
        if (!bid && me && me.id) {
          const { data: ob } = await sb.from('batches').select('id').eq('seller_id', me.id).eq('status', 'open').limit(1);
          bid = (ob && ob[0] && ob[0].id) || null;
        }
        if (!bid) bEl.textContent = tr('مفيش ليدز');
        else if (tab === 'batch' && sellerState.batch && sellerState.batch.id === bid) {
          bEl.textContent = String(Number(sellerState.batchLinks != null ? sellerState.batchLinks : leads.length));
        }
        else {
          const { count } = await sb.from('batch_leads').select('lead_id', { count: 'exact', head: true })
            .eq('batch_id', bid).is('closed_at', null);
          bEl.textContent = count == null ? tr('مفيش ليدز') : (Number(count) === 0 ? tr('مفيش ليدز') : String(count));
        }
      }
      if (oEl && me && me.id) {
        const { count: owned } = await sb.from('leads').select('id', { count: 'exact', head: true }).eq('owner_id', me.id);
        oEl.textContent = owned == null ? tr('مفيش ليدز') : (Number(owned) === 0 ? tr('مفيش ليدز') : String(owned));
      }
    } catch (_) { /* رقم مش مقروء يقول مفيش ليدز بدل ما يسيب شرطة */ }
  })();

  function hideAll(except) {
    el.querySelectorAll('.ldetail').forEach((d) => { if ((d.dataset.det || d.id) !== 'det-' + except) d.hidden = true; });
  }

  /* LLD-1286: the list is 300 rows at a time and this button asks for the next 300. The cap
     is what the queries read, so raising it and redrawing the tab is the whole change; the
     two figures above the list still come from the database and do not move. */
  const lmBtn = $('load-more');
  if (lmBtn) lmBtn.addEventListener('click', async () => {
    sellerState.limit = (sellerState.limit || 300) + 300;
    await loadSellerTab(sellerState.tab, { force: true });
  });

  el.querySelectorAll('[data-open]').forEach((n) => n.addEventListener('click', async () => {
    const i = Number(n.dataset.open);
    const d = detEl(i);
    if (!d) return;
    if (!d.hidden) { closePanelEl(d); return; }
    hideAll(i);
    /* LLD-1057: the row click is the path the acceptance row walks, so it names the panel
       too, not only openLead. */
    showPanelEl(d, (sellerState.leads[i] || {}).id);
    /* 0595: أول ما البانل يتفتح، البوكسات تتبع النتيجة المحفوظة من غير ما تلمس السلِكت */
    applyResultVis(i);
    renderLeadData(i);
    renderPastDeals(i);
    renderLeadAudit(i);
    ['au-person-', 'au-from-', 'au-to-'].forEach((p) => {
      const f = $(p + i);
      if (f && !f.dataset.wired) { f.dataset.wired = '1'; f.addEventListener('change', () => renderLeadAudit(i)); }
    });
    const lead = sellerState.leads[i];
    restoreUnsaved(i);
    if (!lead || lead.future_note !== undefined) return;
    try {
      const { data } = await sb.from('leads').select('future_note').eq('id', lead.id).maybeSingle();
      lead.future_note = (data && data.future_note) || null;
    } catch (e) { lead.future_note = null; }
    const box = $('f-fnote-' + i);
    if (box && !draftGet(unsavedKey(lead.id, 'note'))) {
      box.value = lead.future_note || '';
      box.dataset.painted = box.value;
    }
    /* 0595: بقى فيه نوت واحد — بوكس الاهتمام المستقبلي مش بيظهر تاني */
    const wrap = $('fnwrap-' + i);
    if (wrap) wrap.hidden = true;
  }));

  el.querySelectorAll('[data-hist]').forEach((b) => b.addEventListener('click', () => {
    const h = $('hist-' + b.dataset.hist);
    if (!h) return;
    h.hidden = !h.hidden;
    b.classList.toggle('open', !h.hidden);
  }));

  /* الدوسة على المربع كله (مش على الـ checkbox بالظبط) تعلّمه برضه — مرة واحدة بس */
  el.querySelectorAll('.lrow .lbox').forEach((cell) => cell.addEventListener('click', (e) => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const inp = cell.querySelector('input');
    if (!inp) return;
    inp.checked = !inp.checked;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }));

  /* 0616: البيعة — الأرقام الخمسة بتيجي من السيرفر، والشاشة مش بتحسب لوحدها */
  el.querySelectorAll('[data-saleload]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.saleload;
    const lead = sellerState.leads[Number(i)];
    if (!lead) { if (btn) btn.dataset.busy = ''; return; }
    const body = $('salebody-' + i);
    body.innerHTML = '<p class="muted">لحظة…</p>';
    const { data: sale, error } = await sb.from('sales').select('*').eq('lead_id', lead.id).maybeSingle();
    if (error && !/does not exist|schema cache|PGRST205|42P01/i.test(error.message || '')) { body.textContent = error.message; return; }
    if (sale) {
      /* 0655: البيعة تلات سطور — البائع، الـTL، الفريلانسر — وبعدهم الباقي للشركة.
         «مصدر الليد» اتشال (0114 بيكتبه صفر)، وnet_to_company بييجي من السيرفر
         بعد ما بيخصم التلاتة، فبنستخدمه لو موجود ونحسب بس لو مش موجود. */
      const tlPct = (sale.split_pct_tl === undefined || sale.split_pct_tl === null) ? null : Number(sale.split_pct_tl);
      const tlAmt = Number(sale.commission_tl || 0);
      const flAmt = Number(sale.freelancer_commission || 0);
      const flPct = (sale.split_pct_freelancer === undefined || sale.split_pct_freelancer === null) ? null : Number(sale.split_pct_freelancer);
      const net = (sale.net_to_company === undefined || sale.net_to_company === null)
        ? Number(sale.amount) - Number(sale.commission_closing) - tlAmt - flAmt
        : Number(sale.net_to_company);
      const voidable = isCompanyWide() && !sale.voided_at;
      body.innerHTML = `<ul class="plain sale-figs">
        <li class="item"><b>قيمة البيع</b><span>${esc(money(sale.amount))}</span></li>
        <li class="item" data-testid="sale-line-closer" data-t="commission-closing"><b>عمولة البائع اللي قفل</b><span>${esc(money(sale.commission_closing))} · ${esc(String(sale.split_pct_closing))}%</span></li>
        <li class="item" data-testid="sale-line-tl"><b>عمولة التيم ليدر</b><span>${tlPct === null ? '—' : esc(money(tlAmt)) + ' · ' + esc(String(tlPct)) + '%'}</span></li>
        <li class="item" data-testid="sale-line-freelancer"><b>عمولة الفريلانسر</b><span>${(flAmt > 0 || flPct !== null) ? esc(money(flAmt)) + (flPct === null ? '' : ' · ' + esc(String(flPct)) + '%') : '—'}</span></li>
        <li class="item" data-testid="sale-line-company"><b>الباقي للشركة</b><span>${esc(money(net))}</span></li>
      </ul>
      ${isCompanyWide() ? `<div class="fld"><label for="sale-split-now-${i}">${esc(tr('نسبة اللي قفل (%)'))}</label>
        <div class="row">
          <input id="sale-split-now-${i}" data-t="split" data-testid="deal-split" type="number" min="0" max="100" step="0.01" value="${esc(String(sale.split_pct_closing))}">
          <input id="sale-splittl-now-${i}" data-testid="deal-split-tl" type="number" min="0" max="100" step="0.01" placeholder="${esc(tr('نسبة التيم ليدر (%)'))}" value="${tlPct === null ? '' : esc(String(tlPct))}">
          <button class="ghost small" type="button" data-splitsave="${i}" data-sale-id="${sale.id}" data-testid="deal-save">${esc(tr('حفظ النسبة'))}</button>
        </div>
        <p class="muted" id="sale-split-out-${i}" hidden></p></div>` : ''}
      ${lead.closed_at ? `<p class="muted" data-t="closed">${esc(tr('الليد مقفول بالبيعة دي'))} · ${esc((sellerState.names.get(lead.closed_by) || '—'))} · ${esc(crmDT(lead.closed_at))}</p>` : ''}
      ${voidable ? `<div class="actions"><button class="ghost small" type="button" data-salevoid="${i}" data-sale-id="${sale.id}" data-testid="deal-void">${esc(tr('الغي البيعة وافتح الليد'))}</button></div>
        <p class="muted" id="salevoid-out-${i}" hidden></p>` : ''}`;
      return;
    }
    await loadSaleRates();
    const { data: fls } = await sb.from('freelancers').select('id, name, term_kind, term_value').eq('active', true).order('name');
    body.innerHTML = `
      <label for="sale-amount-${i}">قيمة البيع</label>
      <input id="sale-amount-${i}" type="number" min="1" step="0.01" inputmode="decimal">
      <!-- 0655: مفيش حقل نسبة في الفورم — crm_create_sale بياخد النسب من
           settings.sale_rate_* لما مش بنبعت p_split_pct_closing / p_split_pct_tl.
           المعدلات بتتعدل من تاب الأدوات (مالك أو هيد بس). -->
      <p class="muted">العمولة من معدلات الإعدادات: <span data-testid="sale-rate-hint">${esc(String(saleRates().closing))}% بائع · ${esc(String(saleRates().tl))}% تيم ليدر · ${esc(String(saleRates().freelancer))}% فريلانسر</span> — من سعر البيعة.</p>
      ${(fls || []).length ? `<label for="sale-fl-${i}">فريلانسر (اختياري)</label>
      <select id="sale-fl-${i}"><option value="">بدون</option>${(fls || []).map((f) => `<option value="${f.id}">${esc(f.name)} · ${f.term_kind === 'pct' ? f.term_value + '%' : money(f.term_value)}</option>`).join('')}</select>` : ''}
      <div class="actions"><button class="primary small" type="button" data-salesave="${i}" data-act="save-sale" data-testid="deal-create">سجّل البيعة</button></div>
      <p class="muted" id="sale-out-${i}" hidden></p>`;
  }));

  el.querySelectorAll('[data-salesave]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.salesave;
    const lead = sellerState.leads[Number(i)];
    if (!lead) return;
    const out = $('sale-out-' + i);
    const amount = Number(($('sale-amount-' + i) || {}).value || 0);
    const splitEl = $('sale-split-' + i);
    const flEl = $('sale-fl-' + i);
    if (!(amount > 0)) { out.hidden = false; out.className = 'msg err'; out.textContent = 'اكتب قيمة بيع أكبر من صفر'; return; }
    b.disabled = true; b.textContent = 'بيسجّل…';
    const { data, error } = await sb.rpc('crm_create_sale', {
      p_lead_id: lead.id,
      p_amount: amount,
      /* 0655: مش بنبعت النسبة — السيرفر بياخدها من settings */
      p_freelancer_id: flEl && flEl.value ? flEl.value : null,
    });
    b.disabled = false; b.textContent = 'سجّل البيعة';
    if (error) {
      out.hidden = false; out.className = 'msg err';
      /* S-DEAL-01.R1: one sale per lead, and the refusal says which rule it hit */
      if (/second_sale|duplicate key|unique|already/i.test(error.message || '')) {
        out.textContent = 'الليد ده عليه بيعة خلاص';
        return toast('الليد ده عليه بيعة خلاص', true, 'err.second_sale');
      }
      out.textContent = /does not exist|schema cache|PGRST202|42883/i.test(error.message || '')
        ? 'تسجيل البيعة لسه مش متاح على السيرفر' : (error.message || 'مش عارف أسجل البيعة');
      return;
    }
    toast('البيعة اتسجلت والليد اتقفل');
    out.hidden = false; out.className = 'msg ok';
    out.textContent = 'الباقي للشركة: ' + money(data && data.net_to_company);
    const reload = document.querySelector('[data-saleload="' + i + '"]');
    if (reload) reload.click();
    /* the sale closes the lead: the panel goes and the list is read again */
    closePanelEl(detEl(i));
    setTimeout(() => { try { loadSellerTab(sellerState.tab || 'batch'); } catch (e) { /* ignore */ } }, 600);
  }));

  el.querySelectorAll('[data-dealadd]').forEach((b) => b.addEventListener('click', () => {
    const f = $('pastdeals-form-' + b.dataset.dealadd);
    if (f) f.hidden = !f.hidden;
  }));

  el.querySelectorAll('[data-dealsave]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.dealsave;
    const lead = (sellerState.leads || [])[Number(i)];
    const out = $('pastdeals-out-' + i);
    if (!lead) return;
    const val = (k) => { const e = $('pd-' + k + '-' + i); return e ? e.value.trim() : ''; };
    const price = val('price') === '' ? null : Number(val('price'));
    if (!val('unit') && !val('project') && !val('developer')) {
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = tr('اكتب على الأقل رقم الوحدة أو المشروع أو المطور'); }
      return;
    }
    b.disabled = true;
    const { error } = await sb.rpc('crm_add_client_deal', {
      p_phone: lead.phone_e164,
      p_unit_no: val('unit') || null,
      p_project: val('project') || null,
      p_developer: val('developer') || null,
      p_price: price,
      p_closed_on: val('date') || null,
      p_lead_id: lead.id,
    });
    b.disabled = false;
    if (error) {
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = error.message || tr('مش عارف أحفظ الديل'); }
      return;
    }
    toast(tr('الديل القديم اتسجل'));
    const f = $('pastdeals-form-' + i);
    if (f) f.hidden = true;
    renderPastDeals(i);
    try { loadSellerTab(sellerState.tab || 'batch'); } catch (e) { /* ignore */ }
  }));

  el.querySelectorAll('[data-splitsave]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.splitsave;
    const out = $('sale-split-out-' + i);
    const input = $('sale-split-now-' + i);
    const pct = Number((input || {}).value);
    if (!(pct >= 0 && pct <= 100)) {
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = tr('النسبة لازم تكون بين 0 و 100'); }
      return;
    }
    b.disabled = true;
    const tlEl = $('sale-splittl-now-' + i);
    const tlPctVal = tlEl && String(tlEl.value).trim() !== '' ? Number(tlEl.value) : null;
    const splitArgs = { p_sale_id: b.dataset.saleId, p_split_pct_closing: pct };
    if (tlPctVal !== null) splitArgs.p_split_pct_tl = tlPctVal;
    let { error } = await sb.rpc('crm_set_sale_split', splitArgs);
    if (error && tlPctVal !== null && /p_split_pct_tl|42883|PGRST202/i.test(error.message || '')) {
      /* دالة قديمة مابتاخدش الـTL — بنحفظ البائع وبنقولها صريح */
      ({ error } = await sb.rpc('crm_set_sale_split', { p_sale_id: b.dataset.saleId, p_split_pct_closing: pct }));
      if (!error) toast(tr('اتحفظت نسبة البائع، ونسبة الـTL محتاجة ملف 0114'), true);
    }
    b.disabled = false;
    if (error) {
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = error.message || 'مش عارف أحفظ النسبة'; }
      return;
    }
    toast(tr('النسبة اتحفظت'));
    const reload = document.querySelector('[data-saleload="' + i + '"]');
    if (reload) reload.click();
  }));

  el.querySelectorAll('[data-salevoid]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.salevoid;
    const lead = sellerState.leads[Number(i)];
    if (!lead) return;
    const out = $('salevoid-out-' + i);
    const reason = window.prompt(tr('سبب إلغاء البيعة؟'));
    if (reason === null) return;
    b.disabled = true;
    const { error } = await sb.rpc('crm_void_sale', { p_sale_id: b.dataset.saleId, p_reason: reason || null });
    b.disabled = false;
    if (error) {
      if (out) { out.hidden = false; out.className = 'msg err'; out.textContent = error.message || 'مش عارف ألغي البيعة'; }
      return;
    }
    toast(tr('البيعة اتلغت والليد اتفتح'));
    setTimeout(() => { try { loadSellerTab(sellerState.tab || 'batch'); } catch (e) { /* ignore */ } }, 500);
  }));

  el.querySelectorAll('.cb-yes').forEach((cb) => cb.addEventListener('change', () => {
    const i = rowIndexOf(cb);
    if (cb.checked) {
      const no = el.querySelector('.cb-no[data-i="' + i + '"]');
      if (no) no.checked = false;
      hideAll(i);
      showPanelEl(detEl(i), (sellerState.leads[i] || {}).id);
    } else {
      closePanelEl(detEl(i));
    }
  }));

  el.querySelectorAll('.cb-no').forEach((cb) => cb.addEventListener('change', () => {
    const i = rowIndexOf(cb);
    if (!cb.checked) {
      const lead = sellerState.leads[i];
      const rec = !!(lead && (lead.inBatch || []).some((x) => x.outcome === 'no_answer'));
      if (rec) { cb.checked = true; toast('مردش متسجل على العميل ده خلاص في السحبة دي', true, 'err.second_no_answer'); }
      return;
    }
    const yes = el.querySelector('.cb-yes[data-i="' + i + '"]');
    if (yes) yes.checked = false;
    closePanelEl(detEl(i));
    markNoAnswer(i, cb);
  }));

  el.querySelectorAll('[data-budget]').forEach((sel) => sel.addEventListener('change', () => {
    const w = $('botherwrap-' + sel.dataset.budget);
    if (w) w.hidden = sel.value !== 'other';
  }));

  el.querySelectorAll('[data-pay]').forEach((sel) => sel.addEventListener('change', () => {
    const i = sel.dataset.pay;
    const w = $('dpwrap-' + i);
    if (w) w.hidden = sel.value !== 'installment';
    if (sel.value !== 'installment') {
      const o = $('dpotherwrap-' + i); if (o) o.hidden = true;
      const d = $('f-dp-' + i); if (d) d.value = '';
      const t = $('f-dp-other-' + i); if (t) t.value = '';
    }
  }));

  el.querySelectorAll('[data-dp]').forEach((sel) => sel.addEventListener('change', () => {
    const o = $('dpotherwrap-' + sel.dataset.dp);
    if (o) o.hidden = sel.value !== 'other';
  }));

  el.querySelectorAll('select[id^="f-status-"]').forEach((sel) => {
    const i = sel.id.replace('f-status-', '');
    sel.addEventListener('change', () => applyResultVis(i));
    applyResultVis(i);
  });

  el.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => saveLead(Number(b.dataset.save), b)));

  /* 0603: الملاحظة بتتحفظ كمسودة لكل ليد — التنقل بين الليدز مبقاش بيضيّعها */
  el.querySelectorAll('textarea[id^="f-note-"]').forEach((box) => {
    const i = Number(box.id.split('f-note-')[1]);
    const lead = (sellerState.leads || [])[i];
    if (!lead) return;
    const k = unsavedKey(lead.id, 'note');
    const dv = draftGet(k);
    if (dv && !box.value) { box.value = dv; box.dataset.painted = dv; }
    box.addEventListener('input', () => draftSet(k, box.value));
  });

  /* 0638: «DND» كان بيحفظ لوحده أول ما تتعلّم، وبعدها «سجّل» بيحفظ تاني — والليد
     بيكون خرج من إيد السيلز في الحفظة الأولى، فالتانية بترجع lead_not_found
     والسيلز بيشوف رسالة فشل على حفظة نجحت. بقى الحفظة واحدة: «سجّل» هي اللي
     بتحفظ الحالة و«DND» مع بعض، مرة واحدة. */
  /* 0638: «DND» بيتحفظ على طول (S-LEAD-14.R1)، بس الحفظة دي مكانت بتمشي على
     crm_save_result كاملة — والحفظة الكاملة بتعيد التوجيه، فليد حالته «جديد»
     كان بيتشال من إيد السيلز لمجرد إنه علّم DND. بعدها «سجّل» بيرجع
     lead_not_found والسيلز بيشوف فشل على حفظة نجحت. بقى للـ DND نداء لوحده
     مابيلمسش الحالة ولا الملكية، ولو مش موجود بنرجع للطريق القديم. */
  el.querySelectorAll('input[id^="dnc-"]').forEach((box) => {
    const i = Number(box.id.split('dnc-')[1]);
    box.addEventListener('change', () => dncTick(box, i));
  });


  el.querySelectorAll('[data-rpdel]').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('.item');
    inlineConfirm(li, 'هيتشال الرول بلاي ده نهائي من عندك ومن عند الأجنت اللي اتعمل معاه. الليد وباقي الرول بلاي مش هيتأثروا.', 'احذف الرول بلاي', async () => {
      const { error } = await sb.from('roleplays').delete().eq('id', b.dataset.rpdel);
      if (error) return toast(rpMsg(error), true);
      await loadSellerTab('follow');
      toast('الرول بلاي اتحذف');
    });
  }));

  el.querySelectorAll('[data-rpdev]').forEach((b) => b.addEventListener('click', async () => {
    const i = Number(b.dataset.rpdev);
    const lead = (sellerState.leads || [])[i];
    const box = $('rp-dev-' + i);
    if (!lead || !box) return;
    const val = box.value.trim();
    if (!val) return toast('اكتب النتيجة الأول', true);
    b.disabled = true;
    const { error } = await sb.from('roleplays').insert({ lead_id: lead.id, author_id: me.id, kind: 'developer', result: val });
    b.disabled = false;
    if (error) return toast(rpMsg(error), true);
    clearUnsaved(lead.id, 'rpdev');
    toast('نتيجة رول بلاي المطور اتحفظت');
    await loadSellerTab('follow');
  }));

  el.querySelectorAll('[data-rpagent]').forEach((b) => b.addEventListener('click', async () => {
    const i = Number(b.dataset.rpagent);
    const lead = (sellerState.leads || [])[i];
    const box = $('rp-ag-' + i);
    const withSel = $('rp-with-' + i);
    if (!lead || !box) return;
    const wid = withSel ? withSel.value : '';
    const val = box.value.trim();
    if (!wid) return toast('اختار الأجنت اللي عملت معاه الرول بلاي', true);
    if (!val) return toast('اكتب النتيجة الأول', true);
    b.disabled = true;
    const { error } = await sb.from('roleplays').insert({ lead_id: lead.id, author_id: me.id, kind: 'agent', with_id: wid, result: val });
    b.disabled = false;
    if (error) return toast(rpMsg(error), true);
    clearUnsaved(lead.id, 'rpagent');
    toast('اتحفظ واتشير مع الأجنت');
    await loadSellerTab('follow');
  }));

  el.querySelectorAll('[data-msave]').forEach((b) => b.addEventListener('click', async () => {
    const i = Number(b.dataset.msave);
    const lead = (sellerState.leads || [])[i];
    const mtg = await ensureMeeting(i, lead);
    if (!mtg) return;
    b.disabled = true; b.textContent = 'بيحفظ…';
    const r = await saveMeetingExtras(mtg, {
      a: $('m-app-' + i).value,
      dev: $('m-dev-' + i).value.trim(),
      proj: $('m-proj-' + i).value.trim(),
      pl: $('m-place-' + i).value,
      ds: $('m-ds-' + i).value.trim(),
      fb: $('m-fb-' + i).value.trim(),
    });
    b.disabled = false; b.textContent = 'حفظ تفاصيل الميتنج';
    if (r.error) return toast(r.error.message, true);
    const fbEl = $('m-fb-' + i);
    if (fbEl) { fbEl.dataset.painted = fbEl.value; clearUnsaved(lead.id, 'mfb'); }
    toast('تفاصيل الميتنج اتحفظت');
  }));

  const cilHint = (msg) => toast(/does not exist|Could not find the table|schema cache/i.test(msg || '')
    ? 'لازم ملف 40_lead_cil.sql يتشغل مرة واحدة في Supabase.'
    : msg, true);

  const cilRetry = async (fn) => {
    let r = await fn();
    if (r && r.error && /jwt|expired|401|refresh/i.test(r.error.message || '')) {
      try { await sb.auth.refreshSession(); } catch (_) {}
      r = await fn();
    }
    return r;
  };

  const redrawCilBox = async (i) => {
    const box = $('cilbox-' + i);
    if (!box) return;
    box.outerHTML = cilBoxHtml(i);
    bindCilBox(i);
    await signCilThumbs(el);
  };

  function bindCilBox(i) {
    const lead = (sellerState.leads || [])[i];
    if (!lead) return;
    const root = el;

    root.querySelectorAll('[data-cil-need]').forEach((b) => {
      if (Number(b.dataset.i) !== i || b.__bound) return;
      b.__bound = true;
      b.addEventListener('click', async () => {
        const want = b.dataset.cilNeed === 'yes';
        b.disabled = true;
        const payload = {
          lead_id: lead.id,
          needs_cil: want,
          seller_id: me.id,
          seller_name: me.full_name || me.username || '',
          updated_at: new Date().toISOString(),
        };
        const r = await cilRetry(() => sb.from('lead_cil').upsert(payload, { onConflict: 'lead_id' }));
        b.disabled = false;
        if (r.error) return cilHint(r.error.message);
        const prev = sellerState.cilByLead.get(lead.id) || {};
        sellerState.cilByLead.set(lead.id, { ...prev, ...payload });
        toast(want ? 'اتسجل إن المشروع محتاج CIL' : 'اتسجل إن المشروع مش محتاج CIL');
        await redrawCilBox(i);
      });
    });

    root.querySelectorAll('[data-cil-sent]').forEach((b) => {
      if (Number(b.dataset.cilSent) !== i || b.__bound) return;
      b.__bound = true;
      b.addEventListener('click', async () => {
        const inp = $('cil-file-' + i);
        const file = inp && inp.files && inp.files[0];
        const prev = sellerState.cilByLead.get(lead.id) || {};
        if (!file && !prev.photo_path) return toast('اختار صورة الـ CIL الأول', true);
        b.disabled = true; b.textContent = 'بيرفع…';
        let path = prev.photo_path || null;
        if (file) {
          const ext = (String(file.name || '').split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
          path = lead.id + '/' + Date.now() + '.' + ext;
          const up = await cilRetry(() => sb.storage.from('cil').upload(path, file, { upsert: true, contentType: file.type || 'image/jpeg' }));
          if (up.error) {
            b.disabled = false; b.textContent = 'CIL اتبعت';
            return cilHint(up.error.message);
          }
        }
        const payload = {
          lead_id: lead.id,
          needs_cil: true,
          seller_id: me.id,
          seller_name: me.full_name || me.username || '',
          sent_at: new Date().toISOString(),
          photo_path: path,
          updated_at: new Date().toISOString(),
        };
        const r = await cilRetry(() => sb.from('lead_cil').upsert(payload, { onConflict: 'lead_id' }));
        b.disabled = false; b.textContent = 'CIL اتبعت';
        if (r.error) return cilHint(r.error.message);
        sellerState.cilByLead.set(lead.id, { ...prev, ...payload });
        toast('اتسجل إن الـ CIL اتبعت');
        await redrawCilBox(i);
      });
    });

    root.querySelectorAll('[data-cil-ta]').forEach((t) => {
      if (t.__bound) return;
      t.__bound = true;
      t.addEventListener('input', () => {
        const ld = (sellerState.leads || [])[Number(t.dataset.cilTa)];
        if (ld) sellerState.cilText.set(ld.id, t.value);
      });
    });

    root.querySelectorAll('[data-cil-copy]').forEach((b) => {
      if (Number(b.dataset.cilCopy) !== i || b.__bound) return;
      b.__bound = true;
      b.addEventListener('click', async () => {
        const ta = document.getElementById('cil-txt-' + i);
        const text = ta ? ta.value : cilMail(lead).body;
        try {
          await navigator.clipboard.writeText(text);
          toast('اتكوبى، الصقه في الإيميل');
        } catch (e) {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); toast('اتكوبى، الصقه في الإيميل'); }
          catch (_) { toast('مش عارف أنسخ، حدد النص وانسخه بإيدك', true); }
          ta.remove();
        }
      });
    });

    root.querySelectorAll('[data-cil-photo]').forEach((a) => {
      if (a.__bound) return;
      a.__bound = true;
      a.addEventListener('click', async (ev) => {
        ev.preventDefault();
        const p = a.dataset.cilPhoto;
        const { data } = await sb.storage.from('cil').createSignedUrl(p, 3600);
        if (data && data.signedUrl) window.open(data.signedUrl, '_blank');
        else toast('مش عارف أفتح الصورة', true);
      });
    });
  }

  for (let ci = 0; ci < (sellerState.leads || []).length; ci++) bindCilBox(ci);
  signCilThumbs(el);

  const runMeetDone = async (cb) => {
      const i = Number(cb.id.split('m-done-')[1]);
      const lead = (sellerState.leads || [])[i];
      const want = cb.checked;
      const mtg = await ensureMeeting(i, lead);
      if (!mtg) { cb.checked = !want; return; }
      cb.disabled = true;
      const { error } = await sb.from('meetings').update({ held: want }).eq('id', mtg.id);
      cb.disabled = false;
      if (error) { cb.checked = !want; return toast(error.message, true); }
      mtg.held = want;
      const fields = $('mfields-' + i);
      const lock = $('mlock-' + i);
      const box = $('meetbox-' + i);
      if (fields) fields.hidden = !want;
      if (lock) lock.hidden = want;
      if (box) box.classList.toggle('locked', !want);
      const chip = el.querySelector('[data-row="' + i + '"] .chip.mini');
      if (chip && /^(تم|لسه|Done|Pending)$/.test((chip.textContent || '').trim())) {
        chip.textContent = want ? 'تم' : 'لسه';
        chip.classList.toggle('ok', want);
      }
      toast(want ? 'الميتنج اتسجل تم، وتفاصيله اتفتحت' : 'الميتنج رجع لسه، وتفاصيله اتقفلت');
  };
  el.querySelectorAll('[id^="m-done-"]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const i0 = Number(cb.id.split('m-done-')[1]);
      const l0 = (sellerState.leads || [])[i0];
      const p = runMeetDone(cb);
      if (l0) notePanelWrite(l0.id, p);
    });
  });
  el.querySelectorAll('.ldetail').forEach((d) => snapPanel(Number(d.id.slice(4))));
  el.querySelectorAll('[id^="f-fnote-"]').forEach((box) => {
    const i = Number(box.id.split('f-fnote-')[1]);
    const lead = (sellerState.leads || [])[i];
    if (!lead) return;
    const k = noteDraftKey(lead.id);
    const dv = draftGet(k);
    if (dv) box.value = dv;
    box.addEventListener('input', () => draftSet(k, box.value));
  });
  const runFnoteSave = async (b) => {
    const i = Number(b.dataset.fnote);
    const lead = sellerState.leads[i];
    const box = $('f-fnote-' + i);
    if (!lead || !box) return;
    const val = box.value.trim();
    const wasNote = lead.future_note || null;
    b.disabled = true;
    /* crm_set_future_note owns the column: no attempt, no state row, and it returns what it
       actually stored after trimming, which is what the screen shows */
    const { data: fnRes, error } = await sb.rpc('crm_set_future_note', { p_lead_id: lead.id, p_note: val || null });
    b.disabled = false;
    if (error) { lead.future_note = wasNote; return toast(error.message, true); }
    lead.future_note = (fnRes && fnRes.future_note) || null;
    box.dataset.painted = box.value;
    clearUnsaved(lead.id, 'note');
    draftClear(noteDraftKey(lead.id));
    toast('النوت اتحفظ');
  };
  el.querySelectorAll('[data-fnote]').forEach((b) => b.addEventListener('click', () => {
    const i0 = Number(b.dataset.fnote);
    const l0 = sellerState.leads[i0];
    const box0 = $('f-fnote-' + i0);
    if (l0 && box0) l0.future_note = box0.value.trim() || null;   /* خط الأساس مع الضغطة */
    const p = runFnoteSave(b);
    if (l0) notePanelWrite(l0.id, p);
  }));
  const closeBtn = $('close');
  if (closeBtn) closeBtn.addEventListener('click', closeBatch);
  const pullBtn = $('pull');
  if (pullBtn) pullBtn.addEventListener('click', pullBatch);
}


/* 0593: تفاصيل الميتنج جزء من النتيجة، فبنعمل صف الميتنج لو لسه مش موجود */
async function ensureMeeting(i, lead) {
  if (!lead) return null;
  if (lead.meeting) return lead.meeting;
  const el = $('f-mtg-' + i);
  const v = el ? el.value : '';
  /* S-LEAD-05.R3: one meeting per lead. The row can exist on the server without being in
     this panel, so it is read first and updated; only a lead with no meeting gets an insert,
     which is what the unique on lead_id is there to enforce. */
  const { data: found } = await sb.from('meetings')
    .select('id, lead_id, scheduled_at, held, result').eq('lead_id', lead.id).maybeSingle();
  if (found) {
    if (v) {
      const isoNew = new Date(v).toISOString();
      if (new Date(found.scheduled_at).getTime() !== new Date(isoNew).getTime()) {
        const { data: upd, error: ue } = await sb.from('meetings')
          .update({ scheduled_at: isoNew }).eq('id', found.id)
          .select('id, lead_id, scheduled_at, held, result').single();
        if (!ue && upd) { lead.meeting = upd; return upd; }
      }
    }
    lead.meeting = found;
    return found;
  }
  if (!v) { toast('حدد معاد الميتنج الأول', true, 'err.meeting_required'); return null; }
  const iso = new Date(v).toISOString();
  const { data, error } = await sb.from('meetings').insert({
    lead_id: lead.id, seller_id: me.id, scheduled_at: iso, kind: 'visit',
  }).select('id, lead_id, scheduled_at, held, result').single();
  if (error) { toast(error.message, true); return null; }
  lead.meeting = data;
  return data;
}

/* 0593: الرسمة المعتمدة — كل نتيجة بتفتح بوكساتها هي بس */
/* 0690: LLD-517 — the third result was added to match the rule (S-LEAD-04.R1):
   future_potential shows the interest box with the other two. */
const RESULT_RICH = ['interested', 'meeting_set', 'future_potential'];
function applyResultVis(i) {
  const sel = $('f-status-' + i);
  if (!sel) return;
  const code = sel.value;
  /* 0624: the sale is the ninth result. It is not a call result: it sits next to the eight,
     only exists on a lead whose meeting is marked held, and while it is chosen the call
     results and their save step aside so nobody records both in one press. */
  if (code === '__sale') {
    ['bpr', 'typelbl', 'f-type', 'arealbl', 'f-area', 'cilbox', 'cbwrap', 'mtgwrap', 'meetbox', 'notewrap', 'fnwrap', 'rlwrap']
      .forEach((k) => { const e = $(k + '-' + i); if (e) e.hidden = true; });
    const sb = $('salebox-' + i);
    if (sb) sb.hidden = false;
    const sv = $('save-' + i);
    if (sv) sv.hidden = true;
    const ld = $('salebody-' + i);
    if (ld && !ld.dataset.loaded) {
      ld.dataset.loaded = '1';
      const btn = ld.querySelector('[data-saleload]');
      if (btn) btn.click();
    }
    return;
  }
  const sv0 = $('save-' + i);
  if (sv0) sv0.hidden = false;
  const sb0 = $('salebox-' + i);
  if (sb0 && !(sb0.dataset.keep === '1')) sb0.hidden = true;
  const rich = RESULT_RICH.indexOf(code) !== -1;
  const isMeet = code === 'meeting_set';
  const show = (id, on) => { const e = $(id); if (e) e.hidden = !on; };
  show('bpr-' + i, rich);
  show('typelbl-' + i, rich);
  show('f-type-' + i, rich);
  show('arealbl-' + i, rich);
  show('f-area-' + i, rich);
  show('cilbox-' + i, rich);
  show('notewrap-' + i, true);
  show('fnwrap-' + i, false);
  /* 0606: الاهتمام المستقبلي بيسأل عن الميعاد في البانل نفسه */
  show('cbwrap-' + i, code === 'interested' || code === 'future_potential');
  const cbl = $('cblbl-' + i);
  if (cbl) cbl.textContent = code === 'future_potential' ? 'مهتم امتى تقريبًا' : 'معاد المكالمة الجاية';
  show('mtgwrap-' + i, isMeet);
  show('rlwrap-' + i, code === 'has_resale');
  const b = $('f-budget-' + i);
  show('botherwrap-' + i, !!(rich && b && b.value === 'other'));
  const p = $('f-pay-' + i);
  const dpOn = !!(rich && p && p.value === 'installment');
  show('dpwrap-' + i, dpOn);
  const d = $('f-dp-' + i);
  show('dpotherwrap-' + i, !!(dpOn && d && d.value === 'other'));
  const mb = $('meetbox-' + i);
  if (mb) {
    const held = mb.dataset.held === '1';
    mb.hidden = !(isMeet || held);
  }
  const lbl = $('mtglbl-' + i);
  if (lbl) lbl.textContent = 'معاد الاجتماع';

  /* 0623: the panel is a stack of titled boxes. Each box shows only when the chosen result
     asks for it, and the box decides, not the individual field: a field inside a shown box
     keeps its own rule (the budget detail only for «أخرى», and so on). */
  const heldMtg = !!(mb && mb.dataset.held === '1');
  const bare = code === 'wrong_number';
  show('pbox-interest-' + i, rich && !bare);
  show('pbox-cil-' + i, code === 'interested' || isMeet);
  show('pbox-when-' + i, code === 'interested' || code === 'future_potential' || isMeet);
  show('pbox-meeting-' + i, isMeet || heldMtg);
  show('pbox-note-' + i, true);
  /* LLD-1058 and LLD-1068: «جديد» shows the note and the DND tick alone, and «رقم غلط»
     shows the note box alone, so neither carries the call history box. */
  show('pbox-history-' + i, code !== 'new' && code !== 'wrong_number');
  const wl = $('whenlbl-' + i);
  if (wl) wl.textContent = tr(isMeet ? 'الميتنج' : 'المتابعة');
}

/* 0640: قايمة «إيه اللي بيتحسب تغيير» في مكان واحد.
   أي حقل جديد يتضاف للبانل لازم يتضاف هنا كمان، وإلا حفظته هتتحسب فاضية
   ومش هتتحفظ — والحقل الجديد ده هو اللي بيكسر الحفظة من غير ما حد ياخد باله.
   kind: text = مقارنة نص بعد trim | date = مقارنة للدقيقة | bool = مربع اختيار */
const SAVE_FIELDS = [
  { id: 'f-status-', kind: 'text', get: (l) => (l.state || {}).status_code || 'new' },
  { id: 'f-budget-', kind: 'text', get: (l) => (l.state || {}).budget_band || '' },
  { id: 'f-budget-other-', kind: 'text', get: (l) => (l.state || {}).budget_other || '' },
  { id: 'f-pay-', kind: 'text', get: (l) => (l.state || {}).payment_type || '' },
  { id: 'f-dp-', kind: 'text', get: (l) => (l.state || {}).down_payment_code || '' },
  { id: 'f-dp-other-', kind: 'text', get: (l) => (l.state || {}).down_payment_other || '' },
  { id: 'f-type-', kind: 'text', get: (l) => (l.state || {}).interest_type || '' },
  { id: 'f-area-', kind: 'text', get: (l) => (l.state || {}).interest_area || '' },
  { id: 'f-note-', kind: 'text', get: (l) => (l.state || {}).note || '' },
  { id: 'f-callback-', kind: 'date', get: (l) => (l.state || {}).callback_at },
  { id: 'f-mtg-', kind: 'date', get: (l) => l.meeting_at || (l.meeting && l.meeting.scheduled_at) },
  { id: 'f-fnote-', kind: 'text', get: (l) => l.future_note || '' },
  { id: 'dnc-', kind: 'bool', get: (l) => !!l.is_dnc },
];

/* 0644: أي كونترول بيكتب لوحده (DND، «الميتنج تم»، زرار النوت) بيسجّل وعده هنا،
   والحفظة بتستناه قبل ما تقارن. من غير كده ضغطة «سجّل» سريعة بعد ضغطة DND بتشوف
   المربع اتعلّم والليد لسه بالقيمة القديمة، فتحسبها تغيير وتسجّل محاولة وترجّع
   الليد البول ورا حظر لسه اتحفظ. */
const panelWrites = new Map();
function notePanelWrite(leadId, p) {
  if (!leadId || !p) return p;
  const prev = panelWrites.get(leadId);
  const chain = prev ? Promise.allSettled([prev, p]).then(() => {}) : Promise.resolve(p).catch(() => {});
  panelWrites.set(leadId, chain);
  const done = () => { if (panelWrites.get(leadId) === chain) panelWrites.delete(leadId); };
  chain.then(done, done);
  return p;
}
async function awaitPanelWrites(leadId) {
  const p = panelWrites.get(leadId);
  if (!p) return;
  /* سقف 8 ثواني: الشبكة الوقفة ما تعلّقش الحفظة */
  await Promise.race([p, new Promise((r) => setTimeout(r, 8000))]);
}

/* 0639: الحفظة الفاضية. «سجّل» من غير أي تغيير مكانتش حفظة — كانت بتسجّل
   نتيجة «جديد» والنتيجة دي بترجّع الليد البول، فالسيلز بيخسر ليده بضغطة
   مالهاش لازمة. الحفظة الفاضية بقت مابتعملش حاجة: مفيش محاولة، مفيش كتابة
   حالة، مفيش إرجاع — البانل بيتقفل وخلاص. */
function saveIsNoop(i) {
  const lead = (sellerState.leads || [])[i];
  if (!lead) return false;
  const norm = (v) => String(v == null ? '' : v).trim();
  const sameMinute = (a, b) => {
    const x = norm(a); const y = norm(b);
    if (!x && !y) return true;
    if (!x || !y) return false;
    const dx = new Date(x); const dy = new Date(y);
    if (isNaN(dx) || isNaN(dy)) return x === y;
    return Math.floor(dx.getTime() / 60000) === Math.floor(dy.getTime() / 60000);
  };
  for (const f of SAVE_FIELDS) {
    const el = document.getElementById(f.id + i);
    if (!el || el.hidden || el.offsetParent === null) continue;   /* مش ظاهر = مش متبعت */
    const cur = f.get(lead);
    if (f.kind === 'bool') { if (!!el.checked !== !!cur) return false; continue; }
    if (f.kind === 'date') { if (!sameMinute(el.value, cur)) return false; continue; }
    if (norm(el.value) !== norm(cur)) return false;
  }
  return true;
}

async function saveLead(i, btn) {
  /* 0638: ضغطة واحدة = حفظة واحدة، حتى لو الحدث وصل مرتين */
  if (btn && btn.dataset.busy === '1') return;
  if (btn) btn.dataset.busy = '1';
  const lead = sellerState.leads[i];
  /* 0587: الحفظ مش مشروط بوجود سحبة مفتوحة — كان بيرجع من غير ما يعمل حاجة */
  if (!lead) return;
  /* 0644: بنستنى أي كتابة طايرة على البانل قبل ما نقرا الحقول ونقارن */
  await awaitPanelWrites(lead.id);
  const statusVal = $('f-status-' + i).value;
  const cbVal = $('f-callback-' + i).value;
  const mtgVal = $('f-mtg-' + i).value;
  const isMeetNow = statusVal === 'meeting_set';
  /* 0593: فولو وميتنج ليهم حقل إجباري واحد على الأقل */
  if (statusVal === 'interested' && !cbVal) { if (btn) btn.dataset.busy = ''; return toast('حدد معاد المكالمة الجاية الأول', true, 'err.callback_required'); }
  if (isMeetNow && !mtgVal) { if (btn) btn.dataset.busy = ''; return toast('حدد معاد الميتنج الأول', true, 'err.meeting_required'); }
  /* 0639: مفيش تغيير = مفيش حفظة */
  if (saveIsNoop(i)) {
    if (btn) btn.dataset.busy = '';
    collapseLeadPanel(i);
    return toast('مفيش تغيير');
  }
  /* 0599: الحفظ كله في نداء واحد — حالة + محاولة + ميتنج في معاملة واحدة */
  const rpcPayload = {
    p_lead_id: lead.id,
    p_status: statusVal,
    p_callback_at: ((statusVal === 'interested' || statusVal === 'future_potential') && cbVal) ? new Date(cbVal).toISOString() : null,
    p_budget: ($('f-budget-' + i) || {}).value || null,
    p_budget_other: (($('f-budget-' + i) || {}).value === 'other') ? (($('f-budget-other-' + i) || {}).value || '').trim() || null : null,
    p_pay: ($('f-pay-' + i) || {}).value || null,
    p_dp: (($('f-pay-' + i) || {}).value === 'installment') ? (($('f-dp-' + i) || {}).value || null) : null,
    p_dp_other: (($('f-dp-' + i) || {}).value === 'other') ? (($('f-dp-other-' + i) || {}).value || '').trim() || null : null,
    p_type: (($('f-type-' + i) || {}).value || '').trim() || null,
    p_area: (($('f-area-' + i) || {}).value || '').trim() || null,
    p_note: (($('f-note-' + i) || {}).value || '').trim() || null,
    p_future_note: statusVal === 'future_potential' ? (($('f-note-' + i) || {}).value || '').trim() || null : null,
    p_mtg_at: (statusVal === 'meeting_set' && mtgVal) ? new Date(mtgVal).toISOString() : null,
    /* LLD-017: block is the behaviour's word for it; the two codes stay as the fallback for
       a statuses list loaded from a server without the column */
    p_dnc: !!($('dnc-' + i) && $('dnc-' + i).checked) || statusBlocks(statusVal),
    p_dnc_reason: (statuses.find((x) => x.code === statusVal) || {}).name_ar || statusVal,
    p_batch_id: sellerState.batch ? sellerState.batch.id : null,
    p_channel: sellerState.channel || 'call',
    /* O-PERF-03.R1 / 0149: the stamp this screen read. A lead with no state row sends null,
       which the function reads as no check. */
    p_expected_updated_at: (lead.state && lead.state.updated_at) || null,
  };
  let rpcOk = false;
  let rpcNote = null;
  try {
    const { data: rpcRes, error: rpcErr } = await sb.rpc('crm_save_result', rpcPayload);
    if (!rpcErr && rpcRes && rpcRes.ok) rpcOk = true;
    else if (rpcErr) {
      rpcNote = rpcErr.message || 'rpc';
      /* O-PERF-03.R1: the row changed after this screen read it. The save stops here on
         purpose: the legacy path below would write over the other person's value, which is
         exactly what the refusal exists to prevent. */
      if (/stale_save/i.test(rpcNote)) {
        if (btn) { btn.disabled = false; btn.dataset.busy = ''; btn.textContent = 'سجّل'; }
        toast(tr('حد تاني عدّل الليد ده، افتحه تاني وشوف آخر قيمة'), true, 'err.stale_save');
        return;
      }
      /* O-PIPE-07.R4 to R6: any other refusal is the server's answer too - a team lead's
         forced write, a lead that moved, a request that is not theirs. Falling through to
         the legacy path would write exactly what the server just refused, so the refusal is
         shown and the save stops. toast translates the code into the dictionary's sentence. */
      if (/refused:|not_yours|lead_moved/i.test(rpcNote)) {
        if (btn) { btn.disabled = false; btn.dataset.busy = ''; btn.textContent = 'سجّل'; }
        toast(rpcNote, true);
        return;
      }
    }
  } catch (e) { rpcNote = String(e && e.message || e); }
  if (rpcOk) {
    btn.disabled = true; btn.textContent = 'بيسجل…';
    lead.attempt_count = (lead.attempt_count || 0) + 1;
    lead.state = { ...(lead.state || {}), status_code: statusVal, callback_at: rpcPayload.p_callback_at, note: rpcPayload.p_note };
    lead.inBatch = [...(lead.inBatch || []), { outcome: statusVal }];
    if (statusVal === 'future_potential') lead.future_note = rpcPayload.p_future_note;
    /* 0640: الحفظة نجحت — فمفيش حقل «متحفظش». المسودات بتتشال والحقل الحالي
       بيبقى خط الأساس، عشان ما نقولش للسيلز إن نوت اتكتب ما اتحفظش وهو اتحفظ. */
    try {
      panelFields(i).forEach(([id]) => draftClearField(id));
      snapPanel(i);
    } catch (_) { /* مسودة مش موجودة — مش مشكلة */ }
    collapseLeadPanel(i);
    toast('اتسجل');
    sellerState.channel = 'call';
    if (statusVal === 'has_resale') { btn.disabled = false; btn.textContent = 'سجّل'; await openResaleForLead(lead); return; }
    if (sellerState.tab === 'batch') drawList(); else await loadSellerTab(sellerState.tab);
    return;
  }
  /* the design has no fallback for a missing or refused crm_save_result: the save fails and
     says so, instead of writing the result through a second path that can half-succeed */
  if (btn) { btn.disabled = false; btn.dataset.busy = ''; btn.textContent = 'سجّل'; }
  toast(rpcNote || 'مش عارف أسجل النتيجة', true);
}

async function markNoAnswer(i, cb) {
  const lead = sellerState.leads[i];
  if (!lead) return;
  const box = cb || null;
  if (box) box.disabled = true;
  const prevState = { code: (lead.state || {}).status_code || 'new', callback_at: (lead.state || {}).callback_at || null };

  /* LLD-747 / LLD-908: one call writes the attempt, releases the lead and sets its cooling,
     and the app writes none of the three itself any more. A refusal is the server's answer,
     so the tick goes back and the dictionary says why: err.second_no_answer when the lead
     already carries a no-answer in this batch (S-PIPE-06.R2), err.attempt_cap at the rolling
     cap (S-PIPE-18.R3). Nothing is swallowed and no second write is attempted. */
  let made = null;
  try {
    const { data, error } = await sb.rpc('crm_mark_no_answer', {
      p_lead_id: lead.id,
      p_batch_id: sellerState.batch ? sellerState.batch.id : null,
    });
    if (error) {
      if (box) { box.checked = false; box.disabled = false; }
      toast(error.message || tr('مش عارف أسجل مردش'), true);
      return;
    }
    made = data || null;
  } catch (e) {
    if (box) { box.checked = false; box.disabled = false; }
    toast((e && e.message) || tr('مش عارف أسجل مردش'), true);
    return;
  }
  if (!made || made.ok !== true) {
    if (box) { box.checked = false; box.disabled = false; }
    toast(tr('مش عارف أسجل مردش'), true);
    return;
  }

  lead.attempt_count = (lead.attempt_count || 0) + 1;
  lead.state = { ...(lead.state || {}), status_code: 'no_answer' };
  lead.inBatch = [...(lead.inBatch || []), { outcome: 'no_answer' }];
  paintNoAnswerRow(i);
  /* 0603: لمسة واحدة على «مردش» بقت ليها تراجع */
  const prev = prevState;
  const attemptId = made.attempt_id;
  toastUndo('اتسجل: مردش', 'تراجع', async () => {
    try {
      /* 0606: الرجوع بقى معاملة واحدة على السيرفر — بتلغي المحاولة وترجّع
         حالة الليد من غير ما تكتب أي محاولة جديدة، فالعدّاد بيرجع زي ما كان */
      let res = null;
      if (attemptId) {
        const { data: rv, error: ev } = await sb.rpc('crm_void_attempt', {
          p_attempt_id: attemptId,
          p_prev_status: prev.code || 'new',
        });
        if (ev && !/does not exist|schema cache|PGRST202|42883|no function matches/i.test(ev.message || '')) throw ev;
        res = rv || null;
      }
      if (!res) {
        /* السيرفر لسه على النسخة القديمة: بنلغي المحاولة لو نقدر، وبنرجّع الحالة بالطريقة القديمة */
        if (attemptId) {
          const { error: ev1 } = await sb.rpc('crm_void_attempt', { p_attempt_id: attemptId });
          if (ev1 && !/does not exist|schema cache|PGRST202|42883|no function matches/i.test(ev1.message || '')) throw ev1;
        }
        await sb.rpc('crm_save_result', {
          p_lead_id: lead.id,
          p_status: prev.code || 'new',
          p_callback_at: prev.callback_at || null,
          p_batch_id: sellerState.batch ? sellerState.batch.id : null,
          p_channel: 'call',
          p_note: 'تراجع عن مردش',
        });
      }
      if (res && res.owner_conflict) toast('المكالمة اتلغت، بس الليد بقى مع سيلز تاني فحالته مارجعتش');
      else toast('رجعنا النتيجة زي ما كانت، والمكالمة اتلغت');
      await loadSellerTab(sellerState.tab || 'batch', { force: true });
    } catch (e) { toast((e && e.message) || 'مش عارف أتراجع', true); }
  });
}

/* الصف بيتعرّف بالليد نفسه مش بترتيبه — الترتيب بيتغيّر مع كل تحميل */
function rowIndexOf(cb) {
  const leadId = cb && cb.dataset ? cb.dataset.lead : null;
  if (!leadId) return Number(cb && cb.dataset ? cb.dataset.i : -1);
  const i = (sellerState.leads || []).findIndex((x) => x.id === leadId);
  return i;
}

/* بعد تسجيل «مردش» بنحدّث صف الليد نفسه بس — من غير ما نعيد رسم القايمة كلها */
function paintNoAnswerRow(i) {
  const row = document.querySelector('.lrow[data-row="' + i + '"]');
  if (!row) return;
  const no = row.querySelector('.cb-no');
  const yes = row.querySelector('.cb-yes');
  if (no) { no.checked = true; no.disabled = false; }
  if (yes) yes.checked = false;
  row.classList.remove('pos');
  row.classList.add('done');
  const nm = row.querySelector('.lname');
  const chip = nm ? nm.querySelector('.stchip') : null;
  if (chip) {
    const st = statuses.find((x) => x.code === 'no_answer') || { name_ar: 'مش بيرد' };
    chip.textContent = st.name_ar;
    chip.hidden = false;
    chip.classList.remove('future');
  }
}

/* LLD-1057: the open panel answers to #lead-panel[data-lead]. One panel is open at a time,
   so the id moves onto it and its own det-<i> id is parked in data-det, which is what every
   lookup below reads; closing puts it back. */
function detEl(i) {
  const byId = document.getElementById('det-' + i);
  if (byId) return byId;
  const open = document.getElementById('lead-panel');
  return (open && open.dataset.det === 'det-' + i) ? open : null;
}
function closePanelEl(d) {
  if (!d) return;
  if (d.dataset.det) { d.id = d.dataset.det; delete d.dataset.det; }
  d.hidden = true;
}
function showPanelEl(d, leadId) {
  if (!d) return;
  d.dataset.det = d.dataset.det || d.id;
  d.id = 'lead-panel';
  d.setAttribute('data-testid', 'lead-panel');
  if (leadId) d.dataset.lead = leadId;
  d.hidden = false;
}

/* ===== 0585: قفل الليد بعد الحفظ، وحماية اللي لسه متحفظش ===== */
function collapseLeadPanel(i) {
  const d = detEl(i);
  if (d) closePanelEl(d);
  const row = document.querySelector('.lrow[data-row="' + i + '"]');
  if (row) row.classList.remove('on', 'sel');
  const hist = document.getElementById('hist-' + i);
  if (hist) hist.hidden = true;
}

/* الحقول اللي ليها زرار حفظ لوحدها. «متحفظش» = قيمته اتغيّرت عن اللي اترسمت بيه،
   وبنحتفظ بالقيمة اللي اترسمت بنفسنا — defaultValue مش مضمون لأن الـ JS بيملا الحقول. */
function panelFields(i) {
  return [['f-note-' + i, 'الملاحظة', 'note'],
          ['f-fnote-' + i, 'النوت', 'note'],
          ['m-fb-' + i, 'تفاصيل الميتنج', 'mfb'],
          ['rp-dev-' + i, 'الرول بلاي مع المطور', 'rpdev'],
          ['rp-ag-' + i, 'الرول بلاي مع الأجنت', 'rpagent']];
}
function unsavedKey(leadId, kind) { return 'u:' + (me ? me.id : '') + '|unsaved:' + leadId + ':' + kind; }

/* القيمة اللي الحقل اترسم/اتفتح بيها = خط الأساس */
function snapPanel(i) {
  /* 0595: أي إعادة رسم للبانل بترجّع البوكسات على النتيجة الحالية */
  try { applyResultVis(i); } catch (_) {}
  panelFields(i).forEach(([id]) => {
    const el = document.getElementById(id);
    if (el) el.dataset.painted = el.value;
  });
}

function panelDirtyLabels(i) {
  const out = [];
  panelFields(i).forEach(([id, label]) => {
    const el = document.getElementById(id);
    if (!el || el.dataset.painted === undefined) return;
    if (el.value !== el.dataset.painted) out.push(label);
  });
  return out;
}

/* بنشيل اللي متحفظش في مسودة الليد نفسه، فمش بيضيع لما البانل يتقفل */
function stashUnsaved(i) {
  const lead = (sellerState.leads || [])[i];
  if (!lead) return [];
  const kept = [];
  panelFields(i).forEach(([id, label, kind]) => {
    const el = document.getElementById(id);
    if (!el || el.dataset.painted === undefined) return;
    if (el.value !== el.dataset.painted && el.value.trim()) {
      draftSet(unsavedKey(lead.id, kind), el.value);
      kept.push(label);
    }
  });
  return kept;
}

function restoreUnsaved(i) {
  const lead = (sellerState.leads || [])[i];
  if (!lead) return;
  panelFields(i).forEach(([id, , kind]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const v = draftGet(unsavedKey(lead.id, kind));
    if (v) { if (el.value !== v) el.value = v; el.dataset.painted = v; }
  });
}

function clearUnsaved(leadId, kind) { if (leadId) draftClear(unsavedKey(leadId, kind)); }

/* ---------- ليبلز الليد: ربط وشيل ليبل موجود ---------- */

/* ===== 0579: شرايط الليبلز في سطر واحد، والباقي "+N" ===== */
function chipRows(root) {
  const out = [];
  (root || document).querySelectorAll('.lrowlbls,.lblchips').forEach((n) => out.push(n));
  return out;
}

function fitChips(root) {
  chipRows(root).forEach((row) => {
    const old = row.querySelector(':scope > .chipmore');
    if (old) old.remove();
    const chips = Array.prototype.slice.call(row.children)
      .filter((c) => c.classList.contains('chip') && !c.classList.contains('chipmore'));
    chips.forEach((c) => { c.style.display = ''; });
    if (!chips.length) return;
    const isDetail = row.classList.contains('lblchips');
    const host = isDetail ? (row.parentElement || row) : (row.closest('.lname') || row.parentElement);
    if (!host) return;
    const cs = getComputedStyle(host);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const hostRect = host.getBoundingClientRect();
    const hostW = host.clientWidth - padL - padR;
    if (hostW <= 0) return;
    let avail = hostW;
    if (isDetail) {
      const addBtn = host.querySelector('.lbladd');
      if (addBtn) {
        const ar = addBtn.getBoundingClientRect();
        const rr0 = row.getBoundingClientRect();
        if (Math.abs(ar.top - rr0.top) < 8) avail = hostW - ar.width - 6;
      }
    } else {
      const rr = row.getBoundingClientRect();
      avail = rr.right - (hostRect.left + padL);
      const kids = Array.prototype.slice.call(host.children);
      const ri = kids.indexOf(row);
      kids.forEach((s, si) => {
        if (s === row) return;
        const sr = s.getBoundingClientRect();
        if (!sr.width) return;
        if (si > ri) { avail -= sr.width + 4; return; }
        if (Math.abs(sr.top - rr.top) < 8 && sr.left < rr.left) avail -= sr.width + 4;
      });
      avail = Math.min(avail, hostW);
    }
    if (avail < 48) avail = 48;
    const gap = 4, RESERVE = 46;
    let total = 0;
    chips.forEach((c, i) => { total += c.offsetWidth + (i ? gap : 0); });
    if (total <= avail) return;
    let w = 0, keep = 0;
    for (let i = 0; i < chips.length; i++) {
      const next = w + chips[i].offsetWidth + (i ? gap : 0);
      if (next + gap + RESERVE > avail) break;
      w = next; keep++;
    }
    if (keep < 1) keep = 1;
    const hidden = chips.length - keep;
    if (hidden <= 0) return;
    chips.forEach((c, i) => { if (i >= keep) c.style.display = 'none'; });
    const more = document.createElement('span');
    more.className = 'chip mini chipmore';
    more.textContent = '+' + hidden;
    more.setAttribute('role', 'button');
    more.tabIndex = 0;
    more.setAttribute('aria-label', hidden + ' ليبل مخفي');
    const open = (e) => { e.stopPropagation(); e.preventDefault(); chipPop(more, chips.slice(keep)); };
    more.addEventListener('click', open);
    more.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); });
    row.appendChild(more);
  });
}

function chipPop(anchor, chips) {
  document.querySelectorAll('.chipmore-pop').forEach((n) => n.remove());
  const p = document.createElement('div');
  p.className = 'chipmore-pop';
  chips.forEach((c) => {
    const s = document.createElement('span');
    s.className = 'chip mini';
    s.textContent = (c.textContent || '').replace(/\s*×\s*$/, '');
    p.appendChild(s);
  });
  document.body.appendChild(p);
  const r = anchor.getBoundingClientRect();
  const w = p.offsetWidth, h = p.offsetHeight;
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
  let left = rtl ? (r.right - w) : r.left;
  if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
  if (left < 8) left = 8;
  let top = r.bottom + 6;
  if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
  p.style.left = left + 'px';
  p.style.top = top + 'px';
  const close = (ev) => { if (!p.contains(ev.target) && ev.target !== anchor) { p.remove(); document.removeEventListener('click', close, true); } };
  setTimeout(() => document.addEventListener('click', close, true), 0);
}

function lblChipsHtml(l, withX, i) {
  const arr = (sellerState.lblsByLead.get(l.id) || []).filter((x) => x.name);
  if (!arr.length) return '<span class="muted lbl-none">مفيش ليبل</span>';
  return arr.map((x) => `<span class="chip mini lblchip">${esc(x.name)}${withX
    ? `<button class="lblx" type="button" data-lbldel="${esc(x.id)}" data-lblrowi="${i}" aria-label="شيل الليبل">×</button>` : ''}</span>`).join('');
}

async function loadLblsAll(force) {
  if (!force && sellerState.lblsAll && sellerState.lblsAll.length) return sellerState.lblsAll;
  const { data, error } = await sb.from('labels').select('id, name, kind').order('name');
  if (error) { toast(error.message, true); return sellerState.lblsAll || []; }
  sellerState.lblsAll = data || [];
  return sellerState.lblsAll;
}

function setLeadLabels(leadId, list) {
  sellerState.lblsByLead.set(leadId, list);
}

function redrawLeadLabels(i) {
  const l = (sellerState.leads || [])[i];
  if (!l) return;
  const box = document.querySelector('[data-lblrow="' + i + '"] .lblchips');
  if (box) box.innerHTML = lblChipsHtml(l, canLabelLeads(), i);
  const rowBox = document.querySelector('[data-row="' + i + '"] .lrowlbls');
  if (rowBox) {
    const lbs = sellerState.lblsByLead.get(l.id) || [];
    const isCamp = lbs.some((x) => x.kind === 'campaign');
    const mark = (isCamp && sellerState.tab !== 'campaign') ? `<span class="chip mini camp">${esc(tr('حملة'))}</span>` : '';
    rowBox.innerHTML = mark + lbs.filter((x) => x.name && x.name !== l.camp && (sellerState.tab === 'campaign' || x.kind !== 'campaign'))
      .map((x) => `<span class="chip mini">${esc(x.name)}</span>`).join('');
  }
  fitChips(document);
}

async function saveLeadLabels(i, wantedIds) {
  if (!canLabelLeads()) { toast('تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس', true, 'err.label_edit'); return false; }
  const l = (sellerState.leads || [])[i];
  if (!l) return false;
  const cur = (sellerState.lblsByLead.get(l.id) || []).slice();
  const curIds = new Set(cur.map((x) => x.id));
  const want = new Set(wantedIds);
  const toAdd = [...want].filter((id) => !curIds.has(id));
  const toDel = [...curIds].filter((id) => !want.has(id));
  if (toAdd.length) {
    const { error } = await sb.from('lead_labels').insert(toAdd.map((id) => ({ lead_id: l.id, label_id: id, added_by: me.id })));
    if (error) { toast(error.message, true); return false; }
  }
  for (const id of toDel) {
    const { error } = await sb.from('lead_labels').delete().eq('lead_id', l.id).eq('label_id', id);
    if (error) { toast(error.message, true); return false; }
  }
  const all = await loadLblsAll();
  const byId = new Map(all.map((x) => [x.id, x]));
  setLeadLabels(l.id, [...want].map((id) => ({ id, name: (byId.get(id) || {}).name || '' })).filter((x) => x.name));
  redrawLeadLabels(i);
  toast('اتحفظت الليبلز');
  return true;
}

async function openLblPickerFor(leadId, onSaved) {
  if (!canLabelLeads()) { toast('تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس', true, 'err.label_edit'); return; }
  const all = await loadLblsAll();
  if (!all.length) return toast('مفيش ليبلز لسه — اعملها من «الليبلز»', true);
  const { data: links } = await sb.from('lead_labels').select('label_id').eq('lead_id', leadId);
  const cur = new Set((links || []).map((x) => x.label_id));
  const old = document.getElementById('lblovl');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'lblovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>ليبلز الليد</h3>
      <p class="muted">علّم الليبلز اللي عايزها على الليد ده.</p>
      <input id="lbl-q" type="search" placeholder="دور بالاسم" autocomplete="off">
      <div class="lbl-list">${all.map((x) => `<label class="lbl-row"><input type="checkbox" value="${esc(x.id)}" ${cur.has(x.id) ? 'checked' : ''}><span>${esc(x.name)}</span><span class="tag">${esc(x.kind || '')}</span></label>`).join('')}</div>
      <div class="actions"><button class="ghost" type="button" id="lbl-cancel">إلغاء</button><button class="primary" type="button" id="lbl-save" data-testid="lbl-save">حفظ</button></div>
    </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.getElementById('lbl-cancel').addEventListener('click', close);
  document.getElementById('lbl-q').addEventListener('input', (e) => {
    const q = e.target.value.trim();
    ov.querySelectorAll('.lbl-row').forEach((r) => { r.hidden = !!q && r.textContent.indexOf(q) < 0; });
  });
  document.getElementById('lbl-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const wanted = [...ov.querySelectorAll('.lbl-list input:checked')].map((c) => c.value);
    const toAdd = wanted.filter((id) => !cur.has(id));
    const toDel = [...cur].filter((id) => !wanted.includes(id));
    let failed = false;
    if (toAdd.length) {
      const { error } = await sb.from('lead_labels').insert(toAdd.map((id) => ({ lead_id: leadId, label_id: id, added_by: me.id })));
      if (error) { toast(error.message, true); failed = true; }
    }
    for (const id of toDel) {
      if (failed) break;
      const { error } = await sb.from('lead_labels').delete().eq('lead_id', leadId).eq('label_id', id);
      if (error) { toast(error.message, true); failed = true; }
    }
    btn.disabled = false;
    if (failed) return;
    let distN = 0;
    let distCap = 0;
    if (toAdd.length) {
      try { const r = await applyLabelDist([leadId], toAdd); distN = r.assigned; distCap = r.capped; } catch (x) {}
    }
    toast(distCap && !distN ? 'اتحفظت الليبلز — كل السيلز على الليبل وصلوا السقف، الليد فضل من غير سيلز'
      : (distN ? 'اتحفظت الليبلز — اتوزّع ' + distN + ' ليد' : 'اتحفظت الليبلز'));
    close();
    if (onSaved) onSaved(wanted);
  });
}

function paintRowLbls(leadId, ids) {
  const box = document.querySelector('[data-rowlbls="' + leadId + '"]');
  if (!box) return;
  const all = sellerState.lblsAll || [];
  const byId = new Map(all.map((x) => [x.id, x]));
  box.innerHTML = ids.map((id) => (byId.get(id) || {}).name)
    .filter(Boolean).map((n) => `<span class="chip mini">${esc(n)}</span>`).join('');
}

async function paintRowLblsMany(leadIds) {
  if (!leadIds.length) return;
  await loadLblsAll();
  const { data } = await sb.from('lead_labels').select('lead_id, label_id').in('lead_id', leadIds);
  const by = new Map();
  (data || []).forEach((x) => { if (!by.has(x.lead_id)) by.set(x.lead_id, []); by.get(x.lead_id).push(x.label_id); });
  leadIds.forEach((id) => paintRowLbls(id, by.get(id) || []));
}

async function openLblPicker(i) {
  if (!canLabelLeads()) { toast('تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس', true, 'err.label_edit'); return; }
  const l = (sellerState.leads || [])[i];
  if (!l) return;
  await openLblPickerFor(l.id, (ids) => {
    const all = sellerState.lblsAll || [];
    const byId = new Map(all.map((x) => [x.id, x]));
    setLeadLabels(l.id, ids.map((id) => ({ id, name: (byId.get(id) || {}).name || '' })).filter((x) => x.name));
    redrawLeadLabels(i);
  });
}

document.addEventListener('click', (e) => {
  const adm = e.target.closest ? e.target.closest('[data-lbladmin]') : null;
  if (adm) {
    e.preventDefault();
    const id = adm.dataset.lbladmin;
    openLblPickerFor(id, (ids) => paintRowLbls(id, ids));
    return;
  }
  const add = e.target.closest ? e.target.closest('[data-lbladd]') : null;
  if (add) { e.preventDefault(); if (!canLabelLeads()) { toast('تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس', true, 'err.label_edit'); return; } openLblPicker(Number(add.dataset.lbladd)); return; }
  const del = e.target.closest ? e.target.closest('[data-lbldel]') : null;
  if (del) {
    e.preventDefault();
    if (!canLabelLeads()) { toast('تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس', true, 'err.label_edit'); return; }
    const i = Number(del.dataset.lblrowi);
    const l = (sellerState.leads || [])[i];
    if (!l) return;
    const wanted = (sellerState.lblsByLead.get(l.id) || []).map((x) => x.id).filter((id) => id !== del.dataset.lbldel);
    saveLeadLabels(i, wanted);
  }
});

function drawLead() {
  const el = $('seller');
  const total = sellerState.leads.length;
  const lead = sellerState.leads[sellerState.idx];
  if (!lead) {
    el.innerHTML = '<div class="card"><h1>خلصت السحبة</h1><p class="muted">اقفلها عشان تفتح اللي بعدها.</p><button class="primary" id="close" data-act="close-batch">اقفل السحبة</button></div>';
    $('close').addEventListener('click', closeBatch);
    return;
  }

  const s = lead.state || {};
  const phone = lead.phone_e164 || '';
  const wa = 'https://wa.me/' + phone.replace(/[^\d]/g, '');
  el.innerHTML = `
    <div class="card">
      <div class="tag">ليد ${sellerState.idx + 1} من ${total} · محاولات: ${lead.attempt_count || 0}</div>
      <h1>${esc(lead.full_name || 'بدون اسم')}</h1>
      <div class="phone">${esc(phone)}</div>
      <div class="chips">
        ${lead.project ? `<span class="chip">${esc(lead.project)}</span>` : ''}
        <span class="chip">${esc((statuses.find((x) => x.code === s.status_code) || {}).name_ar || 'جديد')}</span>
      </div>

      <div class="actions">
        <a class="btn" href="tel:${esc(phone)}" id="call"><button class="primary" style="margin:0">اتصال</button></a>
        <a class="btn" href="${wa}" target="_blank" rel="noopener" id="wa"><button class="ghost" style="margin:0">واتساب</button></a>
      </div>

      <div class="hr"></div>

      <label for="f-status">النتيجة</label>
      <select id="f-status">
        ${statuses.map((x) => `<option value="${x.code}" ${x.code === (s.status_code || 'new') ? 'selected' : ''}>${esc(x.name_ar)}</option>`).join('')}
      </select>

      <div class="fld rl-add-wrap" id="rlwrap" ${s.status_code === 'has_resale' ? '' : 'hidden'}>
        <button class="primary small" type="button" data-rl-add="single">حط وحدة جديدة</button>
      </div>

      <label for="f-callback">معاد المكالمة الجاية</label>
      <input id="f-callback" type="datetime-local" value="${toLocalInput(s.callback_at)}">

      <div class="row">
        <div>
          <label for="f-budget">البادجت</label>
          <select id="f-budget">${BUDGET_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.budget_band || '') ? 'selected' : ''}>${TT(t)}</option>`).join('')}</select>
        </div>
        <div>
          <label for="f-pay">الدفع</label>
          <select id="f-pay">${PAY_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.payment_type || '') ? 'selected' : ''}>${t}</option>`).join('')}</select>
        </div>
      </div>

      <div class="fld" id="botherwrap" ${s.budget_band === 'other' ? '' : 'hidden'}>
        <label for="f-budget-other">البادجت بالتفصيل</label>
        <input id="f-budget-other" type="text" value="${esc(s.budget_other || '')}" placeholder="مثال: 6 مليون كاش">
      </div>

      <div class="fld" id="dpwrap" ${s.payment_type === 'installment' ? '' : 'hidden'}>
        <label for="f-dp">المقدم</label>
        <select id="f-dp">${DOWN_OPTS.map(([v, t]) => `<option value="${v}" ${v === (s.down_payment_code || '') ? 'selected' : ''}>${t}</option>`).join('')}</select>
      </div>

      <div class="fld" id="dpotherwrap" ${(s.payment_type === 'installment' && s.down_payment_code === 'other') ? '' : 'hidden'}>
        <label for="f-dp-other">المقدم بالتفصيل</label>
        <input id="f-dp-other" type="text" value="${esc(s.down_payment_other || '')}" placeholder="مثال: 500 ألف">
      </div>

      <label for="f-type">مهتم بإيه</label>
      <input id="f-type" type="text" value="${esc(s.interest_type || '')}" placeholder="شقة / فيلا / مكتب">

      <label for="f-area">المنطقة أو الكومباوند</label>
      <input id="f-area" type="text" value="${esc(s.interest_area || '')}" placeholder="الشيخ زايد / بالم هيلز">

      <label for="f-note">ملاحظة</label>
      <textarea id="f-note" placeholder="أي حاجة تتقال">${esc(s.note || '')}</textarea>

      <button class="primary" id="save">سجّل</button>
      <div class="actions">
        <button class="ghost" id="skip">رجوع للستة</button>
        <button class="ghost" id="close" data-act="close-batch">اقفل السحبة</button>
      </div>
    </div>`;

  $('f-status').addEventListener('change', (e) => { $('rlwrap').hidden = e.target.value !== 'has_resale'; });
  $('f-budget').addEventListener('change', (e) => { $('botherwrap').hidden = e.target.value !== 'other'; });
  $('f-pay').addEventListener('change', (e) => {
    const inst = e.target.value === 'installment';
    $('dpwrap').hidden = !inst;
    if (!inst) { $('dpotherwrap').hidden = true; $('f-dp').value = ''; $('f-dp-other').value = ''; }
  });
  $('f-dp').addEventListener('change', (e) => { $('dpotherwrap').hidden = e.target.value !== 'other'; });

  $('call').addEventListener('click', () => { sellerState.channel = 'call'; });
  $('wa').addEventListener('click', () => { sellerState.channel = 'whatsapp'; });
  $('skip').addEventListener('click', () => drawList());
  $('close').addEventListener('click', closeBatch);
  $('save').addEventListener('click', saveAttempt);
}

async function saveAttempt() {
  const lead = sellerState.leads[sellerState.idx];
  if (!lead || !sellerState.batch) return;
  const btn = $('save');
  btn.disabled = true; btn.textContent = 'بيسجل…';

  const status = $('f-status').value;
  const cb = $('f-callback').value;
  const bval = $('f-budget').value;
  const pval = $('f-pay').value;
  const dpval = pval === 'installment' ? ($('f-dp').value || null) : null;
  const patch = {
    status_code: status,
    callback_at: cb ? new Date(cb).toISOString() : null,
    budget_band: bval || null,
    budget_other: bval === 'other' ? ($('f-budget-other').value.trim() || null) : null,
    payment_type: pval || null,
    down_payment_code: dpval,
    down_payment_other: dpval === 'other' ? ($('f-dp-other').value.trim() || null) : null,
    interest_type: $('f-type').value.trim() || null,
    interest_area: $('f-area').value.trim() || null,
    note: $('f-note').value.trim() || null,
    updated_by: me.id,
  };

  /* 4.8: one call writes the result, its fields and the attempt together, which is why the
     separate lead_state patch and the separate attempts insert are both gone - two writes
     for one save could record two attempts or half a result. */
  const { data: rpcRes, error: e1 } = await sb.rpc('crm_save_result', {
    p_lead_id: lead.id,
    p_status: status,
    p_callback_at: cb ? new Date(cb).toISOString() : null,
    p_budget: patch.budget_band,
    p_budget_other: patch.budget_other,
    p_pay: patch.payment_type,
    p_dp: patch.down_payment_code,
    p_dp_other: patch.down_payment_other,
    p_type: patch.interest_type,
    p_area: patch.interest_area,
    p_note: patch.note,
    p_future_note: status === 'future_potential' ? patch.note : null,
    p_mtg_at: null,
    p_dnc: !!($('dnc') && $('dnc').checked) || statusBlocks(status),
    p_dnc_reason: (statuses.find((x) => x.code === status) || {}).name_ar || status,
    p_batch_id: sellerState.batch.id,
    p_channel: sellerState.channel || 'call',
    p_expected_updated_at: (lead.state && lead.state.updated_at) || null,
  });
  if (e1) {
    btn.disabled = false; btn.textContent = 'سجّل وروح للي بعده';
    /* a refusal is the server's answer and is shown as the dictionary's sentence */
    return toast(/refused:|not_yours|lead_moved|stale_save/i.test(e1.message || '') ? e1.message : (e1.message || 'مش عارف أسجل النتيجة'), true);
  }
  if (!rpcRes || !rpcRes.ok) { btn.disabled = false; btn.textContent = 'سجّل وروح للي بعده'; return toast('مش عارف أسجل النتيجة', true); }

  toast('اتسجل');
  lead.attempt_count = (lead.attempt_count || 0) + 1;
  lead.state = { ...(lead.state || {}), ...patch };
  lead.inBatch = [...(lead.inBatch || []), { outcome: patch.status_code }];
  if (patch.status_code === 'has_resale') { btn.disabled = false; btn.textContent = 'سجّل وروح للي بعده'; await openResaleForLead(lead); return; }
  if (sellerState.tab === 'batch') drawList(); else await loadSellerTab(sellerState.tab);
}

/* LLD-1039: the refusal names the untouched leads, so the screen keeps them on display
   instead of losing them with the toast. */
function showBlockingLeads(names, fallbackMsg) {
  const host = $('seller') || $('owner-body');
  if (!host) return;
  const pane = host.querySelector('.panel') || host;
  let box = pane.querySelector('[data-t="blocking"]');
  if (!box) {
    box = document.createElement('div');
    box.className = 'card msg err';
    box.setAttribute('data-t', 'blocking');
    pane.insertBefore(box, pane.firstChild);
  }
  /* 0174: the names come from the refusal's detail; the sentence is the fallback */
  const list = Array.isArray(names) ? names.filter(Boolean) : [];
  if (list.length) {
    box.innerHTML = `<b>${esc(tr('الليدز اللي مش متأهلة'))}</b><ul class="plain">${list.map((n) => `<li class="item">${esc(n)}</li>`).join('')}</ul>`;
  } else {
    box.textContent = fallbackMsg || '';
  }
}

async function closeBatch() {
  if (!sellerState.batch) return;
  if (!confirm('تقفل السحبة؟ الليدز اللي مش متأهلة هترجع للبول.')) return;
  const { error } = await sb.rpc('close_batch', { p_batch: sellerState.batch.id });
  if (error) {
    /* 0174: the refusal is a code now - the Arabic sentence it used to carry is gone - and
       the blocking lead names ride in the exception detail. Testing the code is the only
       reading that survives, and the sentence the person sees comes from the dictionary. */
    const ref = refusalOf(error);
    const open = ref.code === 'close_open_leads';
    const text = open ? tr('فيه ليدز لسه ماتعملتش:') : (ref.message || 'مش عارف أقفل السحبة');
    toast(text, true, open ? 'err.close_open_leads' : (ref.code ? 'err.' + ref.code : undefined));
    if (open) showBlockingLeads(ref.names, text);
    if (window.CRM_OPS) window.CRM_OPS.fault('close', error.message, { screen: 'pipeline', batch: sellerState.batch.id, code: (error.code || '') }, 'fault');
    return;
  }
  toast('السحبة اتقفلت');
  sellerState.batch = null;
  sellerState.idx = 0;
  await renderSeller();
}

/* ---------- الكالندر ---------- */

const calState = { ym: null, day: null, seller: 'all', which: 'seller', view: 'month', weekStart: null };

function calMonth() {
  /* S-CAL-01: the grid opens on the Cairo month, the same clock its «today» marker uses */
  const k = calKey(new Date());
  return calState.ym || new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, 1);
}

function weekStartOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const off = (x.getDay() + 1) % 7;
  x.setDate(x.getDate() - off);
  return x;
}

function calWeekStart() {
  if (!calState.weekStart) calState.weekStart = weekStartOf(new Date());
  return calState.weekStart;
}

function calRange() {
  if (calState.view === 'week') {
    const s = calWeekStart();
    return { start: s, end: new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6, 23, 59, 59, 999) };
  }
  const m = calMonth();
  return {
    start: new Date(m.getFullYear(), m.getMonth(), 1, 0, 0, 0, 0),
    end: new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59, 59, 999),
  };
}

async function drawCalendar(which, quiet) {
  calState.which = which || calState.which || 'seller';
  const w = calState.which;
  const target = w === 'owner' ? $('owner-body') : $('seller');
  if (!target) return;
  if (quiet && target.querySelector('#cal-wrap')) {
    /* الكالندر اللي على الشاشة بيفضل زي ما هو لحد ما الجديد يرسم */
  } else {
    /* LLD-1063: the calendar screen answers to #screen-calendar; #cal-wrap stays inside it,
       because paintCal and the quiet redraw both look for it. */
    const pane = '<div id="screen-calendar"><div id="cal-wrap"><div class="card"><p class="muted">بنجهز الكالندر…</p></div></div></div>';
    if (w === 'seller') {
      target.innerHTML = shell('cal', pane, 'seller');
      bindRail((k) => loadSellerTab(k));
    } else {
      target.innerHTML = pane;
    }
  }
  await paintCal();
}

async function calLoad() {
  const { start, end } = calRange();

  let ids = null;
  if (calState.which === 'seller') {
    ids = [me.id];
  } else if (me.role_code === 'team_lead') {
    const { data: team } = await sb.from('profiles').select('id').eq('team_lead_id', me.id);
    ids = [me.id].concat((team || []).map((t) => t.id));
    /* S-CAL-05.R1: a team lead's picker only narrows within the team and themselves */
    if (calState.seller && calState.seller !== 'all' && ids.includes(calState.seller)) ids = [calState.seller];
  } else if (calState.seller && calState.seller !== 'all') {
    ids = [calState.seller];
  }

  let mq = sb.from('meetings').select('id, lead_id, seller_id, scheduled_at, kind, note, held, result')
    .gte('scheduled_at', start.toISOString()).lte('scheduled_at', end.toISOString())
    .order('scheduled_at');
  if (ids) mq = mq.in('seller_id', ids);

  const [{ data: mtg }, { data: sts }, profs] = await Promise.all([
    mq,
    sb.from('lead_state').select('lead_id, callback_at, status_code')
      .not('callback_at', 'is', null)
      .gte('callback_at', start.toISOString()).lte('callback_at', end.toISOString()),
    loadDirectory(),
  ]);

  const leadIds = Array.from(new Set([].concat((mtg || []).map((x) => x.lead_id), (sts || []).map((x) => x.lead_id))));
  let leadMap = new Map();
  if (leadIds.length) {
    const { data: ls } = await sb.from('leads').select('id, full_name, owner_id, phone_e164').in('id', leadIds);
    leadMap = new Map((ls || []).map((l) => [l.id, l]));
  }
  const nameOf = new Map((profs || []).map((p) => [p.id, p.full_name || p.username || '']));

  /* LLD-883: the day list renders a lead's history as a count in read mode, not as a list */
  const histCount = new Map();
  if (leadIds.length) {
    for (let i = 0; i < leadIds.length; i += 100) {
      const { data: at } = await sb.from('attempts').select('lead_id, voided_at').in('lead_id', leadIds.slice(i, i + 100));
      (at || []).forEach((a) => { if (!a.voided_at) histCount.set(a.lead_id, (histCount.get(a.lead_id) || 0) + 1); });
    }
  }

  const ev = [];
  (mtg || []).forEach((x) => {
    ev.push({
      at: x.scheduled_at,
      type: 'meeting',
      lead: (leadMap.get(x.lead_id) || {}).full_name || 'عميل',
      phone: (leadMap.get(x.lead_id) || {}).phone_e164 || '',
      leadId: x.lead_id,
      seller: nameOf.get(x.seller_id) || '',
      sellerId: x.seller_id,
      mtgId: x.id,
      held: x.held === true,
      x: meetExtras(x),
    });
  });
  (sts || []).forEach((x) => {
    if (x.status_code !== 'interested') return;
    const l = leadMap.get(x.lead_id) || {};
    if (ids && !ids.includes(l.owner_id)) return;
    ev.push({
      at: x.callback_at,
      type: 'follow',
      lead: l.full_name || 'عميل',
      phone: l.phone_e164 || '',
      leadId: x.lead_id,
      seller: nameOf.get(l.owner_id) || '',
      sellerId: l.owner_id,
    });
  });

  ev.sort((a, b) => new Date(a.at) - new Date(b.at));
  return { ev };
}

function calKey(d) {
  return new Date(d).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
}

async function paintCal() {
  const wrap = $('cal-wrap');
  if (!wrap) return;
  const view = calState.view || 'month';
  const m = calMonth();
  /* 0645: الكالندر بيفتح على النهارده — يوم متحددش معناه شاشة فاضية لازم
     المستخدم يشغّلها بنفسه عشان تعرفه أي حاجة. بنسيب الاختيار بره الشهر الحالي. */
  if (calState.day == null && view === 'month') {
    /* S-CAL-01: the day the grid opens on is the Cairo day, the same clock the «today» marker
       on the same grid uses, so a device a day behind Cairo does not open on the wrong day */
    const todayK = calKey(new Date());
    const todayParts = todayK.split('-').map(Number);
    if (m.getFullYear() === todayParts[0] && m.getMonth() === todayParts[1] - 1) calState.day = todayParts[2];
  }
  const { ev } = await calLoad();

  const byDay = new Map();
  ev.forEach((e) => {
    const k = calKey(e.at);
    if (!byDay.has(k)) byDay.set(k, []);
    byDay.get(k).push(e);
  });
  const todayKey = calKey(new Date());

  const isOwner = calState.which === 'owner';
  const sellers = leadScopePeople();

  let headTitle = '';
  let bodyHtml = '';

  /* LLD-770: one day list, painted by the month under the grid and by the week under the
     columns, so switching views keeps the day the user picked.
     assumption: in the week view the day list reads calState.day as a day of the month in
     hand, the same value the month grid selects, because the rule gives the week no
     selected date of its own. */
  const calDayBlock = () => {
    const key = calState.day
      ? `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-${String(calState.day).padStart(2, '0')}`
      : null;
    const dayList = key ? (byDay.get(key) || []) : [];
    return `<div id="cal-day" data-testid="cal-day">        ${calState.day ? (dayList.length ? `<ul class="plain">${dayList.map((e) => {
          /* S-CAL-03.R1: the day list opens the lead for every role whose calendar shows it,
             not only for a seller. A manager opens the same panel the data table gives them. */
          const openable = !!e.leadId;
          return `
          <li data-testid="cal-day-meet" class="item${openable ? ' cal-ev-click event' : ''}"${openable ? ` role="button" tabindex="0" data-cal-lead="${esc(e.leadId)}" data-cal-type="${esc(e.type)}" data-lead="${esc(e.leadId)}"` : ''}><b>${esc(cairoHHMM(e.at))}</b> · ${e.type === 'meeting' ? 'ميتنج' : 'فولو'} · <span data-testid="cal-event">${esc(e.lead)}</span><br><span class="tag">${esc(e.seller)}</span><span class="tag" data-t="history-count" data-count="${histCount.get(e.leadId) || 0}">${esc(tr('مكالمات') + ' ' + (histCount.get(e.leadId) || 0))}</span>
            ${e.type !== 'follow' ? `<span class="chip mini${e.held ? ' ok' : ''}">${e.held ? 'تم' : 'لسه'}</span>` : ''}
            ${e.x && (e.x.a || e.x.dev || e.x.pl || e.x.ds || e.x.fb) ? `<div class="mtgsum">${[
              e.x.a ? 'الطريقة: ' + meetApproachName(e.x.a) : '',
              e.x.dev ? 'المطور: ' + esc(e.x.dev) : '',
              e.x.proj ? 'المشروع: ' + esc(e.x.proj) : '',
              e.x.pl ? 'المكان: ' + meetPlaceName(e.x.pl) : '',
              e.x.ds ? 'الدايركت سيلز: ' + esc(e.x.ds) : '',
              e.x.fb ? 'فيدباك: ' + esc(e.x.fb) : '',
            ].filter(Boolean).join(' · ')}</div>` : ''}
          </li>`; }).join('')}</ul>`
          : '<p class="muted">مفيش مواعيد</p>') : '<p class="muted">دوس على يوم تشوف اللي فيه</p>'}
</div>`;
  };

  if (view === 'week') {
    const ws = calWeekStart();
    const we = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 6);
    const wsTxt = ws.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
    const weTxt = we.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
    headTitle = (window.crmLang && window.crmLang() === 'en') ? (wsTxt + ' - ' + weTxt) : ('من ' + wsTxt + ' إلى ' + weTxt);

    const HOUR_H = 56;
    let minH = 8, maxH = 20;
    ev.forEach((e) => {
      const dt = new Date(e.at);
      const h = dt.getHours() + dt.getMinutes() / 60;
      minH = Math.min(minH, Math.floor(h));
      maxH = Math.max(maxH, Math.ceil(h + 1));
    });
    minH = Math.max(0, minH);
    maxH = Math.min(24, maxH);
    if (maxH - minH < 6) maxH = Math.min(24, minH + 6);
    const totalH = (maxH - minH) * HOUR_H;

    const hours = [];
    for (let h = minH; h < maxH; h++) {
      const lbl = new Date(2026, 0, 1, h, 0).toLocaleTimeString(locale(), { hour: 'numeric' });
      hours.push(`<div class="thour" style="height:${HOUR_H}px"><span>${lbl}</span></div>`);
    }
    const lines = [];
    for (let h = 1; h < maxH - minH; h++) lines.push(`<div class="hline" style="top:${h * HOUR_H}px"></div>`);

    const cols = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i);
      const k = calKey(d);
      const list = byDay.get(k) || [];
      const blocks = list.map((e) => {
        const dt = new Date(e.at);
        const startMin = dt.getHours() * 60 + dt.getMinutes();
        const dur = e.type === 'follow' ? 30 : 60;
        const top = ((startMin - minH * 60) / 60) * HOUR_H;
        const height = Math.max(26, (dur / 60) * HOUR_H - 4);
        const typeName = { meeting: 'ميتنج', follow: 'فولو' }[e.type];
        const time = dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
        const who = calState.which !== 'seller' && e.seller ? ' · ' + esc(e.seller) : '';
        const short = height < 40;
        return `<div class="tblock ${e.type}${short ? ' short' : ''}" style="top:${top}px;height:${height}px">
          <b>${time}</b><span>${esc(e.lead)}</span><i>${typeName}${who}</i>
        </div>`;
      }).join('');
      cols.push(`<div class="tcol${k === todayKey ? ' today' : ''}">
        <div class="tcol-head"><b>${d.toLocaleDateString(locale(), { weekday: 'short' })}</b><span>${d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })}</span></div>
        <div class="tcol-body" style="height:${totalH}px">${lines.join('')}${blocks}</div>
      </div>`);
    }
    bodyHtml = `<div class="tgrid"><div class="tgutter"><div class="tgutter-head"></div>${hours.join('')}</div><div class="tcols">${cols.join('')}</div></div>` + calDayBlock();
  } else {
    headTitle = m.toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
    const first = new Date(m.getFullYear(), m.getMonth(), 1);
    const offset = (first.getDay() + 1) % 7;
    const daysInMonth = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const WD = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(2026, 0, 3 + i);
      WD.push(`<span class="wd">${d.toLocaleDateString(locale(), { weekday: 'short' })}</span>`);
    }
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push('<span class="cal-cell blank"></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const list = byDay.get(key) || [];
      const dots = list.slice(0, 4).map((e) => `<i class="dot ${e.type}"></i>`).join('');
      cells.push(`<button type="button" class="cal-cell${key === todayKey ? ' today' : ''}${list.length ? ' has' : ''}${calState.day === d ? ' sel' : ''}" data-day="${d}">
        <span class="dnum">${d}</span><span class="ddots">${dots}</span></button>`);
    }
    const dayKey = calState.day
      ? `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}-${String(calState.day).padStart(2, '0')}`
      : null;
    const dayList = dayKey ? (byDay.get(dayKey) || []) : [];
    bodyHtml = `<div class="cal-grid">${WD.join('')}${cells.join('')}</div>
      <div class="cal-legend" data-t="legend">
        <span><i class="dot meeting" data-testid="cal-dot"></i> ميتنج</span>
        <span><i class="dot follow" data-testid="cal-dot"></i> فولو</span>
      </div>
      ${calDayBlock()}`;
  }

  wrap.innerHTML = `
    <div class="card">
      <div class="seg">
        <button type="button" data-view="month" data-testid="cal-month" class="${view === 'month' ? 'on' : ''}">شهري</button>
        <button type="button" data-view="week" data-act="view-week" class="${view === 'week' ? 'on' : ''}">أسبوعي</button>
      </div>
      <div class="cal-head">
        <button type="button" class="ghost cal-nav" id="cal-prev" data-act="prev" data-testid="cal-prev">›</button>
        <b>${headTitle}</b>
        <button type="button" class="ghost cal-nav" id="cal-next" data-act="next" data-testid="cal-next">‹</button>
      </div>
      ${isOwner ? `
      <div class="kfilters">
        <select id="cal-seller" data-testid="cal-seller" data-t="seller-picker">
          <option value="all" ${calState.seller === 'all' ? 'selected' : ''}>${me.role_code === 'team_lead' ? 'الفريق وأنا' : 'كل البياعين'}</option>
          ${(me.role_code === 'team_lead' ? sellers.filter((s) => s.team_lead_id === me.id) : sellers).map((s) => `<option value="${s.id}" ${calState.seller === s.id ? 'selected' : ''}>${esc(s.full_name || s.username || '')}</option>`).join('')}
        </select>
      </div>` : ''}
      ${bodyHtml}
    </div>`;

  const gridEl = wrap.querySelector('.tgrid');
  const todayCol = gridEl && gridEl.querySelector('.tcol.today');
  if (gridEl && todayCol) {
    try {
      const gr = gridEl.getBoundingClientRect();
      const cr = todayCol.getBoundingClientRect();
      gridEl.scrollLeft += (cr.left - gr.left) - (gr.width - cr.width) / 2;
    } catch (e) {}
  }

  wrap.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
    /* LLD-770: the switch keeps the day the user picked; the two views are two renderings
       of one selected day. */
    calState.view = b.dataset.view;
    paintCal();
  }));

  $('cal-prev').addEventListener('click', () => {
    if (view === 'week') {
      const s = calWeekStart();
      calState.weekStart = new Date(s.getFullYear(), s.getMonth(), s.getDate() - 7);
    } else {
      calState.ym = new Date(m.getFullYear(), m.getMonth() - 1, 1);
      calState.day = null;
    }
    paintCal();
  });
  $('cal-next').addEventListener('click', () => {
    if (view === 'week') {
      const s = calWeekStart();
      calState.weekStart = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7);
    } else {
      calState.ym = new Date(m.getFullYear(), m.getMonth() + 1, 1);
      calState.day = null;
    }
    paintCal();
  });
  wrap.querySelectorAll('.cal-cell[data-day]').forEach((c) => c.addEventListener('click', () => {
    calState.day = Number(c.dataset.day);
    paintCal();
  }));
  wrap.querySelectorAll('#cal-day [data-cal-lead]').forEach((el) => {
    /* a seller's lead is on their own list, so openCalLead finds it there; a manager's is
       not, so the manager path opens the panel by id the way the data screen does */
    const go = () => (calState.which === 'seller'
      ? openCalLead(el.dataset.calLead, el.dataset.calType)
      : openLeadPanelForBoss(el.dataset.calLead));
    el.addEventListener('click', go);
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); go(); }
    });
  });
  const sel = $('cal-seller');
  if (sel) sel.addEventListener('change', (e) => { calState.seller = e.target.value; paintCal(); });
}

/* ---------- جدول البيانات (الأدمن) ---------- */

/* LLD-794: how many filters the empty state is talking about. */
function dataActiveFilters() {
  const keys = ['seller', 'status', 'project', 'budget', 'pay', 'dnd', 'touched'];
  let n = keys.filter((k) => dataState[k] && dataState[k] !== 'all').length;
  if (dataState.q) n++;
  if (dataState.from) n++;
  if (dataState.to) n++;
  if ((dataState.lbls || []).length) n++;
  return n;
}

const dataState = {
  seller: 'all', status: 'all', project: 'all', budget: 'all', pay: 'all',
  dnd: 'all', touched: 'all', q: '', from: '', to: '', lbls: [],
  sort: 'entered_at', dir: 'desc', page: 0, size: 50,
  teamIds: null,   /* LLD-1223: the team a team lead's table is limited to; null for everyone else */
};

const BUDGETS = BUDGET_OPTS.filter(([v]) => v !== '');
const PAYS = [['cash', 'كاش'], ['installment', 'تقسيط'], ['unknown', 'مش عارف']];

function lblFilterTxt() {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const n = (dataState.lbls || []).length;
  return n ? n + ' ' + T('ليبل') : T('كل الليبلز');
}
function syncLblBtn() {
  const b = $('d-lbl');
  if (b) b.textContent = lblFilterTxt();
}

/* فلتر الليبل في جدول البيانات: اختيار متعدد، الليد يظهر لو عليه أي ليبل منهم */
async function openLblFilterPick(after) {
  const all = await loadLblsAll();
  if (!all.length) return toast('مفيش ليبلز لسه — اعملها من «الليبلز»', true);
  const cur = new Set(dataState.lbls || []);
  const old = document.getElementById('lblfovl');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'lblfovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>فلتر الليبل</h3>
      <p class="muted">علّم الليبلز اللي عايز تفلتر بيهم. الليد يظهر لو عليه أي واحد منهم.</p>
      <input id="lblf-q" type="search" placeholder="دور بالاسم" autocomplete="off">
      <div class="lbl-list">${all.map((x) => `<label class="lbl-row"><input type="checkbox" value="${esc(x.id)}" ${cur.has(x.id) ? 'checked' : ''}><span>${esc(x.name)}</span><span class="tag">${esc(x.kind || '')}</span></label>`).join('')}</div>
      <div class="actions"><button class="ghost" type="button" id="lblf-clear">مسح الكل</button><button class="ghost" type="button" id="lblf-cancel">إلغاء</button><button class="primary" type="button" id="lblf-save">تطبيق</button></div>
    </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  document.getElementById('lblf-cancel').addEventListener('click', close);
  document.getElementById('lblf-q').addEventListener('input', (e) => {
    const q = e.target.value.trim();
    ov.querySelectorAll('.lbl-row').forEach((r) => { r.hidden = !!q && r.textContent.indexOf(q) < 0; });
  });
  document.getElementById('lblf-clear').addEventListener('click', () => {
    dataState.lbls = [];
    dataState.page = 0;
    syncLblBtn();
    close();
    if (after) after();
  });
  document.getElementById('lblf-save').addEventListener('click', () => {
    dataState.lbls = [...ov.querySelectorAll('.lbl-list input:checked')].map((c) => c.value);
    dataState.page = 0;
    syncLblBtn();
    close();
    if (after) after();
  });
}

const DATA_FILTERS = [
  ['seller', 'السيلز'],
  ['status', 'الحالة'],
  ['project', 'المشروع'],
  ['lbls', 'الليبل'],
  ['budget', 'البادجت'],
  ['pay', 'الدفع'],
  ['touched', 'اتكلمنا معاه'],
  ['dnd', 'DND'],
  ['from', 'داخل من'],
  ['to', 'داخل لحد'],
  ['q', 'بحث بالاسم أو التليفون'],
];
const DATA_FILTER_DEF = DATA_FILTERS.map((f) => f[0]);

function loadFilterKeys() {
  try {
    const raw = JSON.parse(localStorage.getItem('crm_datafilters') || 'null');
    if (Array.isArray(raw)) return raw.filter((k) => DATA_FILTER_DEF.includes(k));
  } catch (e) {}
  /* 0634: أول مرة الشاشة تتفتح كان مفيش ولا فلتر ظاهر، يعني مفيش خانة بحث خالص.
     الافتراضي بقى خانة البحث، وأي فلتر تاني المستخدم بيضيفه بنفسه. */
  return ['q'];
}
function saveFilterKeys() {
  try { localStorage.setItem('crm_datafilters', JSON.stringify(dataState.filters || [])); } catch (e) {}
}
dataState.filters = loadFilterKeys();

function resetFilterValue(k) {
  const st = dataState;
  if (k === 'lbls') st.lbls = [];
  else if (k === 'q') st.q = '';
  else if (k === 'from') st.from = '';
  else if (k === 'to') st.to = '';
  else st[k] = 'all';
}

/* قائمة «أضف فلتر» */
function openAddFilter(onPick) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const avail = DATA_FILTERS.filter((f) => !(dataState.filters || []).includes(f[0]));
  if (!avail.length) return toast(T('كل الفلاتر ظاهرة خلاص'), true);
  const old = document.getElementById('addfovl');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'addfovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>${T('أضف فلتر')}</h3>
      <p class="muted">${T('اختار الحاجة اللي عايز تفلتر بيها.')}</p>
      <div class="lbl-list">${avail.map((f) => `<button class="ghost addfrow" type="button" data-addf="${f[0]}">${T(f[1])}</button>`).join('')}</div>
      <div class="actions"><button class="ghost" type="button" id="addf-close">${T('إلغاء')}</button></div>
    </div>`;
  document.body.appendChild(ov);
  ov.addEventListener('click', (e) => {
    if (e.target === ov) { ov.remove(); return; }
    if (e.target.id === 'addf-close') { ov.remove(); return; }
    const b = e.target.closest('[data-addf]');
    if (b) { ov.remove(); onPick(b.dataset.addf); }
  });
}

function dataSnapshot() {
  const st = dataState;
  return {
    seller: st.seller, status: st.status, project: st.project, budget: st.budget, pay: st.pay,
    dnd: st.dnd, touched: st.touched, q: st.q || '', from: st.from || '', to: st.to || '',
    lbls: (st.lbls || []).slice(), filters: (st.filters || []).slice(), sort: st.sort, dir: st.dir,
  };
}

function applySnapshot(p) {
  const st = dataState;
  const src = p || {};
  const val = (k, def) => (typeof src[k] === 'string' ? src[k] : def);
  st.seller = val('seller', 'all');
  st.status = val('status', 'all');
  st.project = val('project', 'all');
  st.budget = val('budget', 'all');
  st.pay = val('pay', 'all');
  st.dnd = val('dnd', 'all');
  st.touched = val('touched', 'all');
  st.q = val('q', '');
  st.from = val('from', '');
  st.to = val('to', '');
  st.lbls = Array.isArray(src.lbls) ? src.lbls.filter((x) => typeof x === 'string') : [];
  st.filters = Array.isArray(src.filters) ? src.filters.filter((k) => DATA_FILTER_DEF.includes(k)) : [];
  st.sort = val('sort', 'entered_at');
  st.dir = src.dir === 'asc' ? 'asc' : 'desc';
  st.page = 0;
  saveFilterKeys();
}

/* فلاتر محفوظة لكل مستخدم */
async function openSavedFilters(onApplied) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const old = document.getElementById('sfovl');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'sfovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>${T('فلاتر محفوظة')}</h3>
      <p class="muted">${T('احفظ الفلاتر الحالية باسم، وارجع اختارها بعدين.')}</p>
      <div class="sf-save"><input id="sf-name" type="text" placeholder="${T('اسم الفلتر')}" autocomplete="off"><button class="primary" type="button" id="sf-save">${T('حفظ الفلتر الحالي')}</button></div>
      <div class="lbl-list" id="sf-list"><p class="muted">…</p></div>
      <div class="actions"><button class="ghost" type="button" id="sf-close">${T('إغلاق')}</button></div>
    </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => {
    if (e.target === ov || e.target.id === 'sf-close') close();
  });
  const listBox = document.getElementById('sf-list');
  const paint = async () => {
    const { data, error } = await sb.from('saved_filters').select('id, name, payload').order('name');
    if (error) {
      listBox.innerHTML = `<p class="muted">${T('محتاج تشغيل ملف 42_saved_filters.sql الأول')}</p>`;
      return;
    }
    const rows = data || [];
    if (!rows.length) { listBox.innerHTML = `<p class="muted">${T('مفيش فلاتر محفوظة لسه.')}</p>`; return; }
    listBox.innerHTML = rows.map((r) => `<div class="lbl-row sf-row"><span>${esc(r.name)}</span><span class="sf-btns"><button class="ghost small" type="button" data-sfapply="${r.id}">${T('تطبيق')}</button><button class="ghost small" type="button" data-sfdel="${r.id}">${T('حذف')}</button></span></div>`).join('');
    listBox.querySelectorAll('[data-sfapply]').forEach((b) => b.addEventListener('click', () => {
      const row = rows.find((x) => x.id === b.dataset.sfapply);
      if (!row) return;
      applySnapshot(row.payload || {});
      close();
      if (onApplied) onApplied();
    }));
    listBox.querySelectorAll('[data-sfdel]').forEach((b) => b.addEventListener('click', async () => {
      const { error: derr } = await sb.from('saved_filters').delete().eq('id', b.dataset.sfdel);
      if (derr) return toast(derr.message, true);
      toast(T('اتمسح الفلتر'));
      paint();
    }));
  };
  document.getElementById('sf-save').addEventListener('click', async () => {
    const inp = document.getElementById('sf-name');
    const name = (inp.value || '').trim();
    if (!name) return toast(T('اكتب اسم للفلتر الأول'), true);
    const { error } = await sb.from('saved_filters').upsert({ name, payload: dataSnapshot(), updated_at: new Date().toISOString() }, { onConflict: 'user_id,name' });
    if (error) return toast(error.message, true);
    toast(T('اتحفظ الفلتر'));
    inp.value = '';
    paint();
  });
  paint();
}

async function drawData(body) {
  await loadStatuses();
  await loadLblsAll();
  /* LLD-1223: ownerState.sellers is filled by the owner path only, so a team lead's
     filter list is read here and kept to their own team (profiles.team_lead_id).
     assumption: "their team" is the profiles whose team_lead_id is me.id, plus me,
     because the rule names the team and app.js holds no such list today. */
  let sellers = (ownerState.sellers || []).filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  dataState.teamIds = null;
  if (me && me.role_code === 'team_lead') {
    const { data: teamRows } = await sb.from('profiles')
      .select('id, full_name, username, role_code').eq('team_lead_id', me.id).eq('active', true);
    sellers = (teamRows || []).filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
    dataState.teamIds = sellers.map((s) => s.id).concat([me.id]);
  }
  const { data: projRows } = await sb.from('leads').select('project');
  const projects = Array.from(new Set((projRows || []).map((r) => r.project).filter(Boolean))).sort();
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);

  body.innerHTML = `<div id="screen-data">
    <div class="card">
      <h2>جدول البيانات</h2>
      <p class="muted">كل الليدز من الداتابيز مباشرة، والفلتر بيستعلم الداتابيز مش الشاشة.</p>
      <div class="fbar">
        <button class="primary" id="d-addf" type="button">+ ${T('أضف فلتر')}</button>
        <button class="ghost" id="d-saved" data-testid="filter-save" type="button">${T('فلاتر محفوظة')}</button>
        <button class="ghost" id="d-clear" data-act="clear-filters" data-testid="filter-clear" type="button">${T('مسح الفلاتر')}</button>
      </div>
      <div id="d-frows" class="frows" data-testid="data-filter"></div>
    </div>

    <div id="data-table"></div></div>`;

  const apply = () => { dataState.page = 0; loadDataRows(); };

  const controlHtml = (k) => {
    if (k === 'seller') {
      return `<select id="d-seller">
          <option value="all">${T('كل السيلز')}</option>
          <option value="none" ${dataState.seller === 'none' ? 'selected' : ''}>${T('بدون سيلز')}</option>
          ${sellers.map((s) => `<option value="${s.id}" ${dataState.seller === s.id ? 'selected' : ''}>${esc(s.full_name || s.username || '')}</option>`).join('')}
        </select>`;
    }
    if (k === 'status') {
      return `<select id="d-status"><option value="all">${T('كل الحالات')}</option>${statuses.map((s) => `<option value="${s.code}" ${dataState.status === s.code ? 'selected' : ''}>${esc(s.name_ar)}</option>`).join('')}</select>`;
    }
    if (k === 'project') {
      return `<select id="d-project"><option value="all">${T('كل المشاريع')}</option>${projects.map((pr) => `<option value="${esc(pr)}" ${dataState.project === pr ? 'selected' : ''}>${esc(pr)}</option>`).join('')}</select>`;
    }
    if (k === 'lbls') return `<button class="ghost dbtn" id="d-lbl" type="button">${lblFilterTxt()}</button>`;
    if (k === 'budget') {
      return `<select id="d-budget"><option value="all">${T('أي بادجت')}</option>${BUDGETS.map(([v, t]) => `<option value="${v}" ${dataState.budget === v ? 'selected' : ''}>${T(t)}</option>`).join('')}</select>`;
    }
    if (k === 'pay') {
      return `<select id="d-pay"><option value="all">${T('أي دفع')}</option>${PAYS.map(([v, t]) => `<option value="${v}" ${dataState.pay === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    }
    if (k === 'touched') {
      return `<select id="d-touched"><option value="all">${T('الكل')}</option><option value="yes" ${dataState.touched === 'yes' ? 'selected' : ''}>${T('أيوه، فيه محاولات')}</option><option value="no" ${dataState.touched === 'no' ? 'selected' : ''}>${T('لسه مفيش محاولة')}</option></select>`;
    }
    if (k === 'dnd') {
      return `<select id="d-dnd"><option value="all">${T('الكل')}</option><option value="yes" ${dataState.dnd === 'yes' ? 'selected' : ''}>${T('DND بس')}</option><option value="no" ${dataState.dnd === 'no' ? 'selected' : ''}>${T('من غير DND')}</option></select>`;
    }
    if (k === 'from') return `<input id="d-from" type="date" value="${esc(dataState.from || '')}">`;
    if (k === 'to') return `<input id="d-to" type="date" value="${esc(dataState.to || '')}">`;
    if (k === 'q') return `<input id="d-q" data-f="q" type="text" placeholder="${T('اسم أو 01...')}" autocomplete="off" autocapitalize="none" value="${esc(dataState.q || '')}">`;
    return '';
  };

  let qTimer = null;
  const bindCtl = (k) => {
    if (k === 'seller') { const el = $('d-seller'); if (el) el.addEventListener('change', (e) => { dataState.seller = e.target.value; apply(); }); }
    else if (k === 'status') { const el = $('d-status'); if (el) el.addEventListener('change', (e) => { dataState.status = e.target.value; apply(); }); }
    else if (k === 'project') { const el = $('d-project'); if (el) el.addEventListener('change', (e) => { dataState.project = e.target.value; apply(); }); }
    else if (k === 'budget') { const el = $('d-budget'); if (el) el.addEventListener('change', (e) => { dataState.budget = e.target.value; apply(); }); }
    else if (k === 'pay') { const el = $('d-pay'); if (el) el.addEventListener('change', (e) => { dataState.pay = e.target.value; apply(); }); }
    else if (k === 'touched') { const el = $('d-touched'); if (el) el.addEventListener('change', (e) => { dataState.touched = e.target.value; apply(); }); }
    else if (k === 'dnd') { const el = $('d-dnd'); if (el) el.addEventListener('change', (e) => { dataState.dnd = e.target.value; apply(); }); }
    else if (k === 'from') { const el = $('d-from'); if (el) el.addEventListener('change', (e) => { dataState.from = e.target.value; apply(); }); }
    else if (k === 'to') { const el = $('d-to'); if (el) el.addEventListener('change', (e) => { dataState.to = e.target.value; apply(); }); }
    else if (k === 'lbls') { const el = $('d-lbl'); if (el) el.addEventListener('click', () => openLblFilterPick(apply)); }
    else if (k === 'q') {
      const el = $('d-q');
      if (el) el.addEventListener('input', (e) => {
        dataState.q = e.target.value.trim();
        clearTimeout(qTimer);
        qTimer = setTimeout(apply, 450);
      });
    }
  };

  const renderFilterRows = () => {
    const box = $('d-frows');
    if (!box) return;
    const keys = dataState.filters || [];
    /* O-DATA-07.R1: the search row is on screen at every step, so a profile that never
       saved a filter still gets the box, and a term carried in from the global search is
       visible in it. */
    const shown = keys.includes('q') ? keys : ['q', ...keys];
    box.innerHTML = shown.map((k) => {
      const lbl = (DATA_FILTERS.find((f) => f[0] === k) || ['', k])[1];
      return `<div class="frow" data-fk="${k}">
            <label>${T(lbl)}</label>
            <div class="fctl">${controlHtml(k)}</div>
            <button class="ghost small fx" type="button" data-fdel="${k}" title="${T('شيل')}">×</button>
          </div>`;
    }).join('') + (keys.length ? '' : `<p class="muted fhint">${T('مفيش فلاتر ظاهرة. اضغط «أضف فلتر» واختار اللي عايزه.')}</p>`);
    shown.forEach(bindCtl);
    box.querySelectorAll('[data-fdel]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.fdel;
      resetFilterValue(k);
      dataState.filters = (dataState.filters || []).filter((x) => x !== k);
      dataState.page = 0;
      saveFilterKeys();
      syncLblBtn();
      renderFilterRows();
      loadDataRows();
    }));
  };

  $('d-addf').addEventListener('click', () => openAddFilter((k) => {
    if (!(dataState.filters || []).includes(k)) dataState.filters.push(k);
    saveFilterKeys();
    renderFilterRows();
  }));

  $('d-saved').addEventListener('click', () => openSavedFilters(() => drawData(body)));

  $('d-clear').addEventListener('click', () => {
    Object.assign(dataState, { seller: 'all', status: 'all', project: 'all', budget: 'all', pay: 'all', dnd: 'all', touched: 'all', q: '', from: '', to: '', lbls: [], page: 0 });
    renderFilterRows();
    loadDataRows();
  });

  /* 0634: البحث العام بيوصل هنا وقيمته في dataState.q — لو الفلتر مش ظاهر
     القيمة بتتطبق من غير ما تبان، فبنظهره عشان المستخدم يشوف بيدور على إيه. */
  if (dataState.q && !(dataState.filters || []).includes('q')) {
    dataState.filters = ['q', ...(dataState.filters || [])];
    saveFilterKeys();
  }
  renderFilterRows();
  await loadDataRows();
}

function dataQuery(rng) {
  const st = dataState;
  const needState = st.status !== 'all' || st.budget !== 'all' || st.pay !== 'all';
  const stateSel = needState ? 'lead_state!inner' : 'lead_state';
  const needLbl = (st.lbls || []).length > 0;
  const lblSel = needLbl ? ', lead_labels!inner(label_id)' : '';
  const cols = 'id, full_name, phone_e164, project, owner_id, attempt_count, last_attempt_at, is_dnc, dnc_reason, entered_at, ' +
    stateSel + '(status_code, budget_band, budget_other, down_payment_code, down_payment_other, payment_type, interest_area, interest_type, note, callback_at)' + lblSel;

  let q = sb.from('leads').select(cols, { count: 'exact' });

  /* the owner's number: a QA fixture is not work. is_test is the generated column that is true
     only for a lead named «QA %», so no real lead can match it, and the count on the screen
     stops moving every time the suite runs. The export reads this query too, so the file and
     the number agree. */
  q = q.eq('is_test', false);

  if (st.seller === 'none') q = q.is('owner_id', null);
  else if (st.seller !== 'all') q = q.eq('owner_id', st.seller);
  /* LLD-1223: a team lead's table is their team. drawData sets this per render; the
     leads policy is the second gate, this is the explicit one the rule asks for. */
  if (st.teamIds && st.teamIds.length) q = q.in('owner_id', st.teamIds);

  if (st.status !== 'all') q = q.eq('lead_state.status_code', st.status);
  if (st.budget !== 'all') q = q.eq('lead_state.budget_band', st.budget);
  if (st.pay !== 'all') q = q.eq('lead_state.payment_type', st.pay);

  if (needLbl) q = q.in('lead_labels.label_id', st.lbls);
  if (st.project !== 'all') q = q.eq('project', st.project);
  if (st.dnd === 'yes') q = q.eq('is_dnc', true);
  else if (st.dnd === 'no') q = q.eq('is_dnc', false);
  if (st.touched === 'yes') q = q.gt('attempt_count', 0);
  else if (st.touched === 'no') q = q.eq('attempt_count', 0);

  if (st.from) q = q.gte('entered_at', new Date(st.from + 'T00:00:00').toISOString());
  if (st.to) q = q.lte('entered_at', new Date(st.to + 'T23:59:59').toISOString());

  if (st.q) {
    const safe = st.q.replace(/[%,()]/g, '');
    if (safe) q = q.or('full_name.ilike.%' + safe + '%,phone_e164.ilike.%' + safe + '%');
  }

  const asc = st.dir === 'asc';
  q = q.order(st.sort, { ascending: asc, nullsFirst: false });
  const from = rng ? rng.from : st.page * st.size;
  const to = rng ? rng.to : from + st.size - 1;
  q = q.range(from, to);
  return q;
}

/* كل النتائج المفلترة، مش الصفحة اللي على الشاشة بس */
async function fetchAllDataRows() {
  const chunk = 1000;
  const all = [];
  for (let from = 0; from < 50000; from += chunk) {
    const { data, error } = await dataQuery({ from, to: from + chunk - 1 });
    if (error) throw new Error(error.message);
    const rows = data || [];
    for (const r of rows) all.push(r);
    if (rows.length < chunk) break;
  }
  return all;
}

function csvCell(v) {
  let s = v === null || v === undefined ? '' : String(v);
  /* 0600: أي خلية بتبدأ بـ = + - @ أو تاب أو رجوع لازم تتقفل كنص، عشان Excel
     ماينفذهاش كمعادلة لما الملف يتفتح. الأرقام العادية بتفضل زي ما هي. */
  if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function buildCsv(rows) {
  const T = (s) => (window.crmTr ? window.crmTr(s) : s);
  const names = new Map((ownerState.sellers || []).map((s) => [s.id, s.full_name || s.username || '']));
  /* S-PIPE-19.R2: the row below writes ten values, and the pull count is the one the header
     was missing, so every column after «محاولات» was landing one place to the left. */
  const out = [['العميل', 'التليفون', 'المشروع', 'السيلز', 'الحالة', 'محاولات', 'مرات السحب', 'آخر مكالمة', 'داخل من', 'DND'].map((h) => csvCell(T(h))).join(',')];
  rows.forEach((l) => {
    const s = l.lead_state || {};
    const code = s.status_code || 'new';
    const st = statuses.find((x) => x.code === code) || { name_ar: 'جديد' };
    const extra = [s.interest_area, s.interest_type].filter(Boolean).join(' · ');
    const bud = TT((BUDGETS.find((b) => b[0] === s.budget_band) || [])[1] || '');
    const name = [l.full_name || T('بدون اسم'), extra, bud].filter(Boolean).join(' - ');
    out.push([
      name,
      l.phone_e164 || '',
      l.project || '',
      names.get(l.owner_id) || '',
      T(st.name_ar),
      l.attempt_count || 0,
      l.pull_count || 0,
      l.last_attempt_at ? fmtDate(l.last_attempt_at) : '',
      fmtDate(l.entered_at),
      l.is_dnc ? '✓' : '',
    ].map(csvCell).join(','));
  });
  return out.join('\r\n') + '\r\n';
}

/* O-AUDIT-03.R1: one audit row per export and per print, naming the scope, the filters and
   the row count. Both paths go through it, so the two cannot disagree about the scope. */
async function logExport(rows, via) {
  const au = await sb.rpc('crm_audit_write', {
    p_kind: 'export',
    p_target_table: 'leads',
    p_target_id: null,
    p_field: via || 'export',
    p_old: null,
    p_new: null,
    p_meta: {
      rows: rows.length,
      scope: (me && me.role_code) || '',
      via: via || 'export',
      filters: { seller: dataState.seller, status: dataState.status, project: dataState.project, budget: dataState.budget, pay: dataState.pay, dnd: dataState.dnd, touched: dataState.touched, q: dataState.q, from: dataState.from, to: dataState.to, lbls: dataState.lbls || [], team: dataState.teamIds || null },
    },
  });
  if (au && au.error && !/does not exist|schema cache|PGRST202|42883/i.test(au.error.message || '')) throw au.error;
}

/* O-OPS-04.R2: the print is scoped exactly as the export is — it reads the same query and
   writes the same audit row — so a team lead prints their team and nothing else. */
async function printLeads(btn) {
  if (btn) btn.disabled = true;
  try {
    const rows = await fetchAllDataRows();
    await logExport(rows, 'print');
    const names = new Map((ownerState.sellers || []).map((s) => [s.id, s.full_name || s.username || '']));
    const head = ['العميل', 'التليفون', 'المشروع', 'السيلز', 'الحالة', 'محاولات', 'مرات السحب', 'آخر مكالمة', 'داخل من', 'DND'];
    const body = rows.map((l) => {
      const s = l.lead_state || {};
      const code = s.status_code || 'new';
      const st = statuses.find((x) => x.code === code) || { name_ar: 'جديد' };
      const cells = [
        l.full_name || 'بدون اسم',
        l.phone_e164 || '',
        l.project || '',
        names.get(l.owner_id) || '',
        st.name_ar,
        l.attempt_count || 0,
        l.pull_count || 0,
        l.last_attempt_at ? fmtDate(l.last_attempt_at) : '',
        fmtDate(l.entered_at),
        l.is_dnc ? '✓' : '',
      ];
      return '<tr>' + cells.map((c) => '<td>' + esc(c) + '</td>').join('') + '</tr>';
    }).join('');
    const w = window.open('', '_blank');
    if (!w) { toast('المتصفح منع نافذة الطباعة', true); return; }
    w.document.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8">'
      + '<title>ليدز · ' + esc(String(rows.length)) + '</title>'
      + '<style>body{font-family:system-ui,sans-serif;padding:16px}h1{font-size:16px;margin:0 0 4px}'
      + 'p{color:#555;font-size:12px;margin:0 0 12px}table{width:100%;border-collapse:collapse;font-size:11px}'
      + 'th,td{border:1px solid #ccc;padding:4px 6px;text-align:right}thead th{background:#eee}'
      + '@media print{thead{display:table-header-group}}</style></head><body>'
      + '<h1>ليدز</h1><p>' + esc(String(rows.length)) + ' صف · ' + esc(fmtDate(new Date().toISOString())) + '</p>'
      + '<table><thead><tr>' + head.map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + body + '</tbody></table>'
      + '</body></html>');
    w.document.close();
    w.focus();
    w.print();
  } catch (e) {
    toast((e && e.message) || 'مش عارف أطبع', true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function exportCsv(btn) {
  if (btn) { btn.disabled = true; btn.dataset.lbl = btn.textContent; btn.textContent = 'بيتصدر…'; }
  try {
    const rows = await fetchAllDataRows();
    /* LLD-1222 / O-DATA-04.R3: the file counts the attempts that still stand. leads.attempt_count
       is only ever incremented, so a lead whose one attempt was voided still reads 1 there. */
    try {
      const live = new Map();
      const ids = rows.map((r) => r.id);
      for (let i = 0; i < ids.length; i += 100) {
        const { data: at, error: ae } = await sb.from('attempts').select('lead_id, voided_at').in('lead_id', ids.slice(i, i + 100));
        if (ae) throw ae;
        (at || []).forEach((a) => { if (!a.voided_at) live.set(a.lead_id, (live.get(a.lead_id) || 0) + 1); });
      }
      rows.forEach((r) => { r.attempt_count = live.get(r.id) || 0; });
    } catch (_) { /* the column stands if the attempts cannot be read */ }
    /* O-AUDIT-03.R1: one audit row per export, written before the file, naming the scope,
       the filters and the row count. */
    try {
      await logExport(rows, 'export');
    } catch (e) {
      toast((e && e.message) || 'مش عارف أسجل التصدير', true);
      return;
    }
    const csv = buildCsv(rows);
    const name = 'crm-leads-' + new Date().toISOString().slice(0, 10) + '.csv';
    if (typeof window.__csvHook === 'function') {
      window.__csvHook(csv, name);
    } else {
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }
    toast('تم تصدير ' + rows.length + ' صف');
  } catch (e) {
    toast((e && e.message) || 'مش عارف أصدّر', true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = btn.dataset.lbl || 'تصدير CSV'; }
  }
}

/* ---------- أعمدة جدول البيانات ---------- */
const DATA_COLS = [
  ['full_name', 'العميل'],
  ['phone', 'التليفون'],
  ['project', 'المشروع'],
  ['owner', 'السيلز'],
  ['status', 'الحالة'],
  ['attempt_count', 'محاولات'],
  ['pull_count', 'مرات السحب'],
  ['last_attempt_at', 'آخر مكالمة'],
  ['entered_at', 'داخل من'],
  ['dnd', 'DND'],
  ['labels', 'ليبل'],
];
const DATA_COL_DEF = DATA_COLS.map((c) => c[0]);
const DATA_SORTABLE = { full_name: 1, attempt_count: 1, pull_count: 1, last_attempt_at: 1, entered_at: 1 };

function loadCols() {
  try {
    const raw = JSON.parse(localStorage.getItem('crm_datacols') || 'null');
    if (Array.isArray(raw)) {
      const ok = raw.filter((k) => DATA_COL_DEF.includes(k));
      if (ok.includes('full_name')) return ok;
    }
  } catch (e) {}
  return DATA_COL_DEF.slice();
}
function saveCols() {
  try { localStorage.setItem('crm_datacols', JSON.stringify(dataState.cols)); } catch (e) {}
}
dataState.cols = loadCols();

/* 0633: a boss opens a lead from البيانات and gets the same panel, read only.
   The seller's own list is untouched: this never runs for a seller, and a seller still
   cannot reach a lead outside their batch. */
async function openLeadPanelForBoss(leadId) {
  const prev = { leads: sellerState.leads, tab: sellerState.tab, readonly: sellerState.readonly };
  const { data: row, error } = await sb.from('leads')
    .select('id, full_name, phone_e164, project, owner_id, attempt_count, last_attempt_at, is_dnc, dnc_reason, entered_at, closed_at, closed_by')
    .eq('id', leadId).maybeSingle();
  if (error || !row) {
    /* 0634: الصف كان في الجدول والليد نفسه مش موجود — يعني الليد اتشال أو
       اتنقل بعد ما الصفحة اترسمت. بنقرا الجدول تاني بدل ما نسيب صف ميت. */
    toast(tr('الليد ده مش في الجدول — حدّثت القايمة'), true);
    loadDataRows();
    return;
  }
  const enriched = await enrich([row]);
  let host = document.getElementById('lead-modal');
  if (!host) {
    host = document.createElement('div');
    host.id = 'lead-modal';
    host.className = 'lead-modal';
    document.body.appendChild(host);
  }
  host.innerHTML = '';
  host.hidden = false;
  const bar = document.createElement('div');
  bar.className = 'lead-modal-bar';
  /* O-OPS-04.R3: a request to delete a customer's data is not a user account delete: this
     masks the name and the phone, keeps the lead, its attempts and its meetings, and puts the
     number in the permanent suppression list. It is its own control and its own call. */
  const canAnon = !!(me && (me.role_code === 'owner' || me.role_code === 'head_of_sales'));
  bar.innerHTML = `<button class="ghost small" type="button" id="lead-modal-close">${esc(tr('رجوع'))}</button>`
    + (canAnon ? ` <button class="ghost small" type="button" id="lead-anon" data-testid="data-delete">${esc(tr('امسح بيانات العميل'))}</button>` : '');
  const anonBtn = bar.querySelector('#lead-anon');
  if (anonBtn) anonBtn.addEventListener('click', async () => {
    if (!confirm('هيمسح اسم العميل وتليفونه، ويسيب الليد ومحاولاته وميتنجاته، والرقم يتعمله حظر دائم. نكمل؟')) return;
    anonBtn.disabled = true;
    const { error: aerr } = await sb.rpc('crm_anonymize_lead', { p_lead_id: leadId });
    anonBtn.disabled = false;
    if (aerr) return toast(aerr.message, true);
    toast('اتمسحت بيانات العميل والرقم اتحظر');
    try { host.hidden = true; host.innerHTML = ''; } catch (_) {}
    try { loadDataRows(); } catch (_) {}
  });
  const body = document.createElement('div');
  body.className = 'lead-modal-body';
  host.appendChild(bar);
  host.appendChild(body);
  bar.querySelector('#lead-modal-close').addEventListener('click', () => {
    host.hidden = true;
    host.innerHTML = '';
    sellerState.leads = prev.leads;
    sellerState.tab = prev.tab;
    sellerState.readonly = prev.readonly;
  });
  /* the seller list loader fills these; a boss opening one lead has never run it, so
     they are set here or the panel throws on the first .get() */
  if (!(sellerState.names instanceof Map)) sellerState.names = new Map();
  if (!(sellerState.lblsByLead instanceof Map)) sellerState.lblsByLead = new Map();
  if (!(sellerState.cilByLead instanceof Map)) sellerState.cilByLead = new Map();
  if (!Array.isArray(sellerState.lblOpts)) sellerState.lblOpts = [];
  if (!Array.isArray(sellerState.people)) sellerState.people = [];
  if (!sellerState.batch) sellerState.batch = null;
  try {
    const ids = [row.owner_id, row.closed_by].filter(Boolean);
    if (ids.length) {
      const { data: ppl } = await sb.from('profiles').select('id, full_name, username').in('id', ids);
      (ppl || []).forEach((x) => sellerState.names.set(x.id, x.full_name || x.username || ''));
    }
  } catch (e) { /* a name that cannot be read shows as a dash */ }
  sellerState.leads = enriched;
  sellerState.tab = 'single';
  sellerState.readonly = true;
  drawList(body, { bare: true });
  const det = body.querySelector('#det-0');
  if (det) {
    det.hidden = false;
    applyResultVis(0);
    renderLeadData(0);
    renderPastDeals(0);
    renderLeadAudit(0);
    ['au-person-', 'au-from-', 'au-to-'].forEach((pre) => {
      const f = $(pre + 0);
      if (f && !f.dataset.wired) { f.dataset.wired = '1'; f.addEventListener('change', () => renderLeadAudit(0)); }
    });
  }
}

function dataCell(k, l, names) {
  const s = l.lead_state || {};
  const code = s.status_code || 'new';
  const stt = statuses.find((x) => x.code === code) || { name_ar: 'جديد' };
  if (k === 'full_name') {
    const extra = [s.interest_area, s.interest_type].filter(Boolean).join(' · ');
    const bud = BUD_TXT(s);
    return `<td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b>${extra ? `<span class="tag">${esc(extra)}</span>` : ''}${bud ? `<span class="tag">${esc(bud)}</span>` : ''}`
      + `<button class="ghost small dopen" type="button" data-open-lead="${esc(l.id)}" data-testid="data-open-lead">${esc(tr('افتح'))}</button></td>`;
  }
  if (k === 'phone') return `<td class="dphone">${esc(l.phone_e164 || '')}</td>`;
  if (k === 'project') return `<td>${esc(l.project || '—')}</td>`;
  if (k === 'owner') return `<td>${esc(names.get(l.owner_id) || '—')}${sellerStateBadge(l.owner_id)}</td>`;
  if (k === 'status') return `<td><span class="chip mini${l.is_dnc ? ' dnc' : ''}${code === 'future_potential' ? ' future' : ''}">${esc(stt.name_ar)}</span></td>`;
  if (k === 'attempt_count') return `<td class="num">${l.attempt_count || 0}</td>`;
  if (k === 'pull_count') return `<td class="num" data-t="pull-count">${l.pull_count || 0}</td>`;
  if (k === 'last_attempt_at') return `<td>${l.last_attempt_at ? esc(fmtDate(l.last_attempt_at)) : '—'}</td>`;
  if (k === 'entered_at') return `<td>${esc(fmtDate(l.entered_at))}</td>`;
  if (k === 'dnd') return `<td>${l.is_dnc ? '✓' : ''}</td>`;
  if (k === 'labels') return `<td class="lblcell"><span class="rowlbls" data-rowlbls="${l.id}"></span><button class="ghost small lbladmin" type="button" data-lbladmin="${l.id}">+ ليبل</button></td>`;
  return '<td></td>';
}

function openColPick(after) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const old = document.getElementById('colovl');
  if (old) old.remove();
  const rows = () => DATA_COLS.map((c) => {
    const k = c[0];
    const on = dataState.cols.includes(k);
    const i = dataState.cols.indexOf(k);
    return `<div class="lbl-row col-row" data-col="${k}">
        <input type="checkbox" data-colck="${k}" ${on ? 'checked' : ''} ${k === 'full_name' ? 'disabled' : ''}>
        <span>${T(c[1])}</span>
        <span class="col-mv">
          <button class="ghost small" type="button" data-colup="${k}" ${(!on || i <= 0) ? 'disabled' : ''}>▲</button>
          <button class="ghost small" type="button" data-coldn="${k}" ${(!on || i === dataState.cols.length - 1) ? 'disabled' : ''}>▼</button>
        </span>
      </div>`;
  }).join('');
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'colovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>${T('الأعمدة')}</h3>
      <p class="muted">${T('اختار الأعمدة اللي تظهر في الجدول، ورتّبها بالأسهم.')}</p>
      <div class="lbl-list" id="col-list">${rows()}</div>
      <div class="actions"><button class="ghost" type="button" id="col-reset">${T('الافتراضي')}</button><button class="primary" type="button" id="col-done">${T('تم')}</button></div>
    </div>`;
  document.body.appendChild(ov);
  const repaint = () => { document.getElementById('col-list').innerHTML = rows(); };
  const changed = () => { saveCols(); if (after) after(); };
  ov.addEventListener('click', (e) => {
    if (e.target === ov) { ov.remove(); return; }
    const up = e.target.closest('[data-colup]');
    const dn = e.target.closest('[data-coldn]');
    if (up) {
      const k = up.dataset.colup;
      const i = dataState.cols.indexOf(k);
      if (i > 0) { dataState.cols.splice(i, 1); dataState.cols.splice(i - 1, 0, k); repaint(); changed(); }
      return;
    }
    if (dn) {
      const k = dn.dataset.coldn;
      const i = dataState.cols.indexOf(k);
      if (i >= 0 && i < dataState.cols.length - 1) { dataState.cols.splice(i, 1); dataState.cols.splice(i + 1, 0, k); repaint(); changed(); }
      return;
    }
    if (e.target.id === 'col-reset') { dataState.cols = DATA_COL_DEF.slice(); repaint(); changed(); return; }
    if (e.target.id === 'col-done') { ov.remove(); return; }
  });
  ov.addEventListener('change', (e) => {
    const ck = e.target.closest('[data-colck]');
    if (!ck) return;
    const k = ck.dataset.colck;
    if (k === 'full_name') { ck.checked = true; return; }
    if (ck.checked) { if (!dataState.cols.includes(k)) dataState.cols.push(k); }
    else dataState.cols = dataState.cols.filter((x) => x !== k);
    repaint();
    changed();
  });
}

async function loadDataRows() {
  const out = $('data-table');
  if (!out) return;
  out.innerHTML = '<div class="card"><p class="muted">بيجيب البيانات…</p></div>';

  const { data, error, count } = await dataQuery();
  if (error) {
    out.innerHTML = `<div class="card"><p class="msg err">${esc(error.message)}</p></div>`;
    return;
  }

  const rows = data || [];
  /* 0610: عدد مرات السحب — قراءة لوحدها عشان العمود لو لسه مش موجود الجدول يفضل شغال */
  try {
    const ids = rows.map((r) => r.id);
    if (ids.length) {
      const { data: pc, error: pce } = await sb.from('leads').select('id, pull_count').in('id', ids);
      if (!pce && pc) {
        const m = new Map(pc.map((x) => [x.id, x.pull_count]));
        rows.forEach((r) => { r.pull_count = m.has(r.id) ? m.get(r.id) : 0; });
      }
    }
  } catch (_) {}
  const total = count || 0;
  const pages = Math.max(1, Math.ceil(total / dataState.size));
  const page = dataState.page + 1;
  const names = new Map((ownerState.sellers || []).map((s) => [s.id, s.full_name || s.username || '']));

  const head = (key, label, cls) => `<th class="${cls || ''}" data-sort="${key}"><span>${label}</span>${dataState.sort === key ? `<i class="arw">${dataState.dir === 'asc' ? '▲' : '▼'}</i>` : ''}</th>`;

  out.innerHTML = `
    <div class="card">
      <div class="dbar">
        <div class="tag" data-testid="data-count" data-t="result-count"><b>${total}</b> نتيجة</div>
        <button class="ghost" id="d-cols" data-act="columns" data-testid="col-pick">الأعمدة</button>
        <button class="ghost" id="d-csv" data-act="export" data-testid="export">تصدير CSV</button>
        <button class="ghost" id="d-print" data-act="print" data-testid="print">طباعة</button>
        <select id="d-sort" data-testid="sort" class="dsort">
          <option value="entered_at" ${dataState.sort === 'entered_at' ? 'selected' : ''}>الأحدث دخول</option>
          <option value="last_attempt_at" ${dataState.sort === 'last_attempt_at' ? 'selected' : ''}>آخر مكالمة</option>
          <option value="attempt_count" ${dataState.sort === 'attempt_count' ? 'selected' : ''}>عدد المحاولات</option>
          <option value="full_name" ${dataState.sort === 'full_name' ? 'selected' : ''}>الاسم</option>
        </select>
      </div>

      ${(dataState.lbls || []).length ? `<div class="flblbar">
        <span class="muted">فلتر الليبل:</span>
        ${dataState.lbls.map((id) => {
          const lb = (sellerState.lblsAll || []).find((x) => x.id === id) || { name: id };
          return `<span class="chip mini flbl" data-flbl="${esc(id)}" title="شيل">${esc(lb.name)} ×</span>`;
        }).join('')}
        <button class="ghost small" id="d-lblclear" type="button">مسح الكل</button>
      </div>` : ''}

      <div class="dwrap">
        <table class="dtable">
          <thead>
            <tr>
              ${dataState.cols.map((k) => {
                const lbl = (DATA_COLS.find((c) => c[0] === k) || ['', k])[1];
                return DATA_SORTABLE[k] ? head(k, lbl, k === 'attempt_count' ? 'num' : '') : `<th>${lbl}</th>`;
              }).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((l) => `<tr>${dataState.cols.map((k) => dataCell(k, l, names)).join('')}</tr>`).join('') : `<tr><td colspan="${dataState.cols.length}" class="muted">${esc(tr('مفيش نتائج بالفلاتر دي'))} (${dataActiveFilters()})</td></tr>`}
          </tbody>
        </table>
      </div>

      <div class="dpage">
        <button class="ghost" id="d-prev" ${dataState.page === 0 ? 'disabled' : ''}>السابق</button>
        <span class="tag">صفحة ${page} من ${pages}</span>
        <button class="ghost" id="d-next" data-testid="page-next" ${page >= pages ? 'disabled' : ''}>التالي</button>
      </div>
    </div>`;

  const colsBtn = $('d-cols');
  if (colsBtn) colsBtn.addEventListener('click', () => openColPick(() => loadDataRows()));
  const printBtn = $('d-print');
  if (printBtn) printBtn.addEventListener('click', () => printLeads(printBtn));

  perfMark('data-rows', { rows: rows.length, total: total });
  paintRowLblsMany(rows.map((l) => l.id));

  out.querySelectorAll('[data-flbl]').forEach((c) => c.addEventListener('click', () => {
    dataState.lbls = (dataState.lbls || []).filter((x) => x !== c.dataset.flbl);
    dataState.page = 0;
    syncLblBtn();
    loadDataRows();
  }));
  const lblClear = $('d-lblclear');
  if (lblClear) lblClear.addEventListener('click', () => {
    dataState.lbls = [];
    dataState.page = 0;
    syncLblBtn();
    loadDataRows();
  });

  out.querySelectorAll('[data-sort]').forEach((th) => th.addEventListener('click', () => {
    const k = th.dataset.sort;
    if (dataState.sort === k) dataState.dir = dataState.dir === 'asc' ? 'desc' : 'asc';
    else { dataState.sort = k; dataState.dir = k === 'full_name' ? 'asc' : 'desc'; }
    loadDataRows();
  }));

  $('d-sort').addEventListener('change', (e) => {
    dataState.sort = e.target.value;
    dataState.dir = dataState.sort === 'full_name' ? 'asc' : 'desc';
    loadDataRows();
  });

  $('d-csv').addEventListener('click', (e) => exportCsv(e.currentTarget));
  $('d-prev').addEventListener('click', () => { if (dataState.page > 0) { dataState.page--; loadDataRows(); } });
  $('d-next').addEventListener('click', () => { if (page < pages) { dataState.page++; loadDataRows(); } });
}

/* ---------- الاهتمام المستقبلي ---------- */
const longTermState = { seller: 'all' };

async function longTermRows(sellerId) {
  const { data: states, error } = await sb.from('lead_state')
    .select('lead_id, budget_band, budget_other, down_payment_code, down_payment_other, interest_area, interest_type, payment_type, note, callback_at, updated_at')
    .eq('status_code', 'future_potential')
    .order('updated_at', { ascending: false });
  if (error) return { error };
  const ids = (states || []).map((s) => s.lead_id);
  if (!ids.length) return { rows: [] };

  let q = sb.from('leads')
    .select('id, full_name, phone_e164, project, owner_id, attempt_count, last_attempt_at, is_dnc')
    .in('id', ids);
  if (sellerId && sellerId !== 'all') q = q.eq('owner_id', sellerId);
  const { data: ls, error: e2 } = await q;
  if (e2) return { error: e2 };

  const byId = new Map((ls || []).map((l) => [l.id, l]));
  const rows = (states || []).map((s) => {
    const l = byId.get(s.lead_id);
    return l ? { ...l, state: s } : null;
  }).filter(Boolean);
  /* النوت في عمود لوحده، ولو العمود لسه مش موجود التاب بيفضل شغال من غير نوت */
  try {
    const { data: notes } = await sb.from('leads').select('id, future_note').in('id', rows.map((r) => r.id));
    const noteById = new Map((notes || []).map((n) => [n.id, n.future_note]));
    rows.forEach((r) => { r.future_note = noteById.get(r.id) || null; });
  } catch (e) { /* ignore */ }
  return { rows };
}

const BUD_TXT = (s) => {
  if (!s) return '';
  if (s.budget_band === 'other') return s.budget_other || TT('أخرى');
  return TT((BUDGETS.find((b) => b[0] === s.budget_band) || [])[1] || '');
};

function ltTags(l) {
  const s = l.state || {};
  const when = s.callback_at ? crmDay(s.callback_at) : '';
  return [l.project, s.interest_area, s.interest_type, BUD_TXT(s)]
    .filter(Boolean).map((t) => `<span class="tag">${esc(t)}</span>`).join('') +
    (when ? `<span class="tag lt-when">${esc(TT('مهتم في') + ' ' + when)}</span>` : '');
}

function ltControls(l, i) {
  const when = l.state.callback_at ? new Date(l.state.callback_at).toISOString().slice(0, 10) : '';
  /* the design gives these two controls to the head of sales and the owner; a team lead
     reads the same row without them, and a forced write is the server's to refuse */
  const canEdit = !!(me && (me.role_code === 'owner' || me.role_code === 'head_of_sales'));
  if (!canEdit) {
    return `<div class="ltctl"><div><span class="tag">${esc(tr('الحالة'))}: ${esc(TT('اهتمام مستقبلي'))}</span></div>`
      + (when ? `<div><span class="tag">${esc(TT('مهتم في') + ' ' + when)}</span></div>` : '') + '</div>';
  }
  return `<div class="ltctl">
    <div>
      <label for="lt-st-${i}">الحالة</label>
      <select id="lt-st-${i}" data-lt-status="${i}" data-f="status">
        ${statuses.map((s) => `<option value="${s.code}"${s.code === 'future_potential' ? ' selected' : ''}>${esc(s.name_ar)}</option>`).join('')}
      </select>
    </div>
    <div>
      <label for="lt-dt-${i}">متابعة في</label>
      <input id="lt-dt-${i}" type="date" data-lt-date="${i}" value="${when}">
    </div>
  </div>`;
}

function wireLongTerm(root, rows, reload) {
  /* 0598: الكارت مش بيتفتح لوحده — التعديل بيبان لما تدوس «تعديل» */
  root.querySelectorAll('[data-lt-edit]').forEach((b) => {
    b.addEventListener('click', () => {
      const box = $('lt-edit-' + b.dataset.ltEdit);
      if (!box) return;
      box.hidden = !box.hidden;
      b.textContent = box.hidden ? 'تعديل' : 'قفل';
    });
  });
  root.querySelectorAll('[data-lt-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const l = rows[Number(sel.dataset.ltStatus)];
      const code = sel.value;
      /* 4.8: the status goes through crm_save_result, the design's writer for it; the rest of
         the row's fields travel with it so the save is one call and not a bare status poke */
      const { error } = await sb.rpc('crm_save_result', {
        p_lead_id: l.id,
        p_status: code,
        p_callback_at: (l.state && l.state.callback_at) || null,
        p_note: (l.state && l.state.note) || null,
        p_dnc: statusBlocks(code),
        p_dnc_reason: (statuses.find((x) => x.code === code) || {}).name_ar || code,
        p_batch_id: null,
        p_channel: 'call',
        p_expected_updated_at: (l.state && l.state.updated_at) || null,
      });
      if (error) return toast(error.message, true);
      toast(code === 'future_potential' ? 'فضل اهتمام مستقبلي' : 'خرج من الاهتمام المستقبلي');
      reload();
    });
  });
  root.querySelectorAll('[data-lt-note]').forEach((t) => {
    const l = rows[Number(t.dataset.ltNote)];
    if (!l) return;
    const k = noteDraftKey(l.id);
    const dv = draftGet(k);
    if (dv) t.value = dv;
    t.addEventListener('input', () => draftSet(k, t.value));
  });
  root.querySelectorAll('[data-lt-notesave]').forEach((b) => b.addEventListener('click', async () => {
    const i = Number(b.dataset.ltNotesave);
    const l = rows[i];
    const box = root.querySelector('[data-lt-note="' + i + '"]');
    if (!l || !box) return;
    const val = box.value.trim();
    b.disabled = true;
    const { data: fnRes, error } = await sb.rpc('crm_set_future_note', { p_lead_id: l.id, p_note: val || null });
    b.disabled = false;
    if (error) return toast(error.message, true);
    l.future_note = (fnRes && fnRes.future_note) || null;
    draftClear(noteDraftKey(l.id));
    toast('النوت اتحفظ');
  }));
  root.querySelectorAll('[data-lt-date]').forEach((inp) => {
    inp.addEventListener('change', async () => {
      const l = rows[Number(inp.dataset.ltDate)];
      const v = inp.value;
      /* the date is written by the same function, with the row's status kept as it is */
      const { error } = await sb.rpc('crm_save_result', {
        p_lead_id: l.id,
        p_status: (l.state && l.state.status_code) || 'future_potential',
        p_callback_at: v ? new Date(v + 'T09:00:00').toISOString() : null,
        p_note: (l.state && l.state.note) || null,
        p_dnc: statusBlocks((l.state && l.state.status_code) || 'future_potential'),
        p_dnc_reason: (statuses.find((x) => x.code === ((l.state && l.state.status_code) || 'future_potential')) || {}).name_ar || 'future_potential',
        p_batch_id: null,
        p_channel: 'call',
        p_expected_updated_at: (l.state && l.state.updated_at) || null,
      });
      if (error) return toast(error.message, true);
      toast(v ? 'اتحفظ تاريخ المتابعة' : 'اتشال التاريخ');
    });
  });
}

async function drawLongTermSeller() {
  const el = $('seller');
  const paint = (html) => { el.innerHTML = shell('longterm', html, 'seller'); bindRail((k) => loadSellerTab(k)); };
  /* 0631: the strip says this tab is the open one before anything is read. Two things went
     wrong here: a click that landed before the session was in place threw on me.id and the
     strip never took its active class, and a failed read painted an error card whose text
     was empty when the error carried no message. Both are gone: the tab paints first, the
     session is waited for, and a failure always shows a real sentence with a retry. */
  if (!me || !me.id) {
    paint(`<div class="card"><p class="muted">${esc(tr('بنجهز شغلك…'))}</p></div>`);
    for (let i = 0; i < 20 && (!me || !me.id); i++) await new Promise((r) => setTimeout(r, 150));
    if (!me || !me.id) {
      paint(`<div class="card"><p class="msg err">${esc(tr('الجلسة مش جاهزة، جرّب تاني'))}</p></div>`);
      return;
    }
  }
  paint(`<div class="card"><p class="muted">${esc(tr('بيحمّل…'))}</p></div>`);
  await loadStatuses();
  const { rows, error } = await longTermRows(me.id);
  if (error) {
    const msg = (error && (error.message || error.details || error.hint)) || tr('مش عارف أقرا الليدز دلوقتي');
    paint(`<div class="card"><p class="msg err">${esc(msg)}</p>
      <div class="actions"><button class="ghost small" type="button" data-lt-retry="1">${esc(tr('جرّب تاني'))}</button></div></div>`);
    const rb = el.querySelector('[data-lt-retry]');
    if (rb) rb.addEventListener('click', () => drawLongTermSeller());
    return;
  }
  if (!rows.length) {
    paint(`<div class="card"><h1>اهتمام مستقبلي</h1>
      <p class="muted">مفيش اهتمام مستقبلي. أي ليد تحط حالته "اهتمام مستقبلي" هيظهر في التاب ده ويفضل معاك حتى لو مفيش سحبة مفتوحة.</p></div>`);
    return;
  }
  paint(`
    <div class="card">
      <h1>اهتمام مستقبلي</h1>
      <p class="muted">${rows.length} ليد مؤجل. بيفضلوا معاك، وتقدر تغيّر حالتهم أو تحدد ميعاد متابعة.</p>
      ${searchRowHtml('lt-search', 'lt-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      <ul class="plain">
        ${rows.map((l, i) => `
          <li class="item lt-item">
            <b>${esc(l.full_name || 'بدون اسم')}</b>
            <span class="chip mini future">${esc('اهتمام مستقبلي')}</span>
            ${l.is_dnc ? '<span class="chip mini dnc">DND</span>' : ''}
            <div class="lt-meta"><span class="tag">${esc(l.phone_e164 || '')}</span>${ltTags(l)}</div>
            <div class="lt-meta">
              <span class="tag">محاولات: ${l.attempt_count || 0}</span>
              ${l.last_attempt_at ? `<span class="tag">آخر مكالمة: ${esc(fmtDate(l.last_attempt_at))}</span>` : ''}
            </div>
            ${(l.future_note || l.state.note) ? `<p class="muted lt-note-txt">${esc(l.future_note || l.state.note)}</p>` : ''}
            <div class="actions" style="margin-top:6px"><button class="ghost small" type="button" data-lt-edit="${i}">تعديل</button></div>
            <div class="lt-edit" id="lt-edit-${i}" hidden>
              <div class="lt-note">
                <label for="lt-note-${i}">نوت</label>
                <div class="notebox">
                  <textarea id="lt-note-${i}" rows="2" placeholder="اكتب نوت عن العميل ده" data-lt-note="${i}">${esc(l.future_note || '')}</textarea>
                  <button class="ghost small" type="button" data-lt-notesave="${i}">حفظ النوت</button>
                </div>
              </div>
              ${ltControls(l, i)}
            </div>
          </li>`).join('')}
      </ul>
    </div>`);
  bindSearch('lt-search', 'li.lt-item', 'lt-search-count', el);
  wireLongTerm(el, rows, () => drawLongTermSeller());
}

/* LLD-1328 / LLD-1329 / LLD-1330: the field help. The dictionary lives beside the interface
   dictionary (FIELD_HELP in i18n.js, read through fieldHelp), so a field the design does not
   define has no entry and gets no marker. The marker is one per field, inside the field's own
   label, carrying only the key: no tabindex, no role, no handler of its own, so it cannot take
   focus, cannot submit and cannot change the value. */
function fieldHelpOf(key) {
  try { return (typeof window.fieldHelp === 'function' && window.fieldHelp(key)) || ''; } catch (_) { return ''; }
}

function fieldMarker(key) {
  const m = document.createElement('span');
  m.className = 'fhelp-mark';
  m.setAttribute('data-mark', key);
  m.setAttribute('aria-hidden', 'true');
  m.textContent = '؟';
  m.style.cssText = 'display:inline-block;margin-inline-start:4px;width:14px;height:14px;line-height:14px;'
    + 'text-align:center;border-radius:50%;border:1px solid currentColor;font-size:10px;opacity:.65;cursor:help;'
    + 'vertical-align:middle;user-select:none';
  return m;
}

function fieldMarks(root) {
  const scope = root || document;
  scope.querySelectorAll('label[for]').forEach((lb) => {
    if (lb.querySelector('[data-mark]')) return;
    const ctl = document.getElementById(lb.getAttribute('for'));
    if (!ctl || !ctl.dataset) return;
    /* the design's name wins where it is given; data-f keeps its own meaning where it is
       already taken by a behaviour, and data-help carries the dictionary key beside it */
    const key = ctl.dataset.help || ctl.dataset.f;
    if (!key) return;
    if (!fieldHelpOf(key)) return;
    lb.appendChild(fieldMarker(key));
  });
  /* a read-only row in the lead detail has no label element, only its bold name, so the
     marker goes inside that name: a field that cannot be edited still explains itself */
  scope.querySelectorAll('.ldata-row').forEach((li) => {
    const b = li.querySelector('b');
    const ctl = li.querySelector('[data-f]');
    if (!b || !ctl || b.querySelector('[data-mark]')) return;
    const key = ctl.dataset.help || ctl.dataset.f;
    if (!key || !fieldHelpOf(key)) return;
    b.appendChild(fieldMarker(key));
  });
}

/* LLD-1329: the bubble, shown on the marker's enter and hidden on its leave, and by nothing
   else on a pointer device. It sits beside the marker and is kept inside the viewport, so a
   field at the right edge or the bottom still reads. */
function fieldHelpBubble(mark) {
  let b = mark.querySelector('.fhelp-bubble');
  if (!b) {
    b = document.createElement('span');
    b.className = 'fhelp-bubble';
    b.textContent = fieldHelpOf(mark.dataset.mark);
    b.style.cssText = 'position:fixed;z-index:9999;max-width:260px;padding:6px 8px;border-radius:6px;'
      + 'background:#222;color:#fff;font-size:12px;line-height:1.6;text-align:start;white-space:normal;'
      + 'box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none';
    mark.appendChild(b);
  }
  return b;
}

function fieldHelpPlace(mark) {
  const b = fieldHelpBubble(mark);
  const r = mark.getBoundingClientRect();
  const w = b.offsetWidth || 220;
  const h = b.offsetHeight || 40;
  let left = r.left;
  let top = r.bottom + 6;
  if (left + w > window.innerWidth - 8) left = Math.max(8, r.right - w);
  if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
  b.style.left = Math.round(left) + 'px';
  b.style.top = Math.round(top) + 'px';
}

function fieldHelpHide(mark) {
  const b = mark.querySelector('.fhelp-bubble');
  if (b) b.remove();
}

/* LLD-1330: the tap fallback. A tap on the marker shows the bubble and is swallowed so it
   never reaches the field; a tap anywhere else hides it. A field that is not rendered carries
   no marker, and a read-only field keeps its marker, because its meaning matters more when it
   cannot be edited. */
document.addEventListener('click', (e) => {
  const m = e.target && e.target.closest ? e.target.closest('[data-mark]') : null;
  document.querySelectorAll('[data-mark]').forEach((mark) => { if (!m || mark !== m) fieldHelpHide(mark); });
  if (!m) return;
  e.preventDefault();
  e.stopPropagation();
  fieldHelpPlace(m);
}, true);

document.addEventListener('mouseover', (e) => {
  const m = e.target && e.target.closest ? e.target.closest('[data-mark]') : null;
  if (m) fieldHelpPlace(m);
});
document.addEventListener('mouseout', (e) => {
  const m = e.target && e.target.closest ? e.target.closest('[data-mark]') : null;
  if (m) fieldHelpHide(m);
});

/* LLD-873 / O-USERS-05.R2: a manager sees whose account is not active, beside the seller's
   name, so a list of leads belonging to a stopped account is not read as live work. It is a
   mark, not a filter and not a block: the rows stay exactly where they are. */
function sellerStateBadge(id) {
  if (!id) return '';
  const s = (ownerState.sellers || []).find((x) => x.id === id);
  if (!s || s.active !== false) return '';
  return ` <span class="chip mini dnc" data-t="account-state" data-case="inactive">${esc(tr('حساب موقوف'))}</span>`;
}

/* every paint that adds a field gets its marker, and a field the dictionary does not know
   gets none, so this runs on new nodes rather than at every call site */
try {
  new MutationObserver(() => fieldMarks(document)).observe(document.body, { childList: true, subtree: true });
} catch (_) { /* an old browser without it still marks what the first pass saw */ }

function leadScopePeople() {
  const wide = me.role_code === 'owner' || me.role_code === 'head_of_sales';
  return (ownerState.sellers || []).filter((s) =>
    s.role_code !== 'owner' && s.role_code !== 'head_of_sales' && (wide || s.id === me.id || s.team_lead_id === me.id));
}

function chunkIds(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

/* O-PIPE-02.R1 / O-PIPE-03.R1: how late a row is, in hours and minutes, so a manager reads the
   delay itself instead of working it out from two times on a phone screen. */
function lateFor(iso) {
  const t = iso ? new Date(iso).getTime() : 0;
  if (!t) return '';
  const mins = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (mins < 60) return cdWords(Math.max(1, mins), 'min');
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return cdWords(h, 'hr') + (m ? ' ' + cdWords(m, 'min') : '');
}

/* ---------- الليدز (ادمن): الباتش، الفولو اب، الميتنج ---------- */

async function drawLeadsAdminBatch(body) {
  const people = leadScopePeople();
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));
  /* LLD-816: the limit is the owner's setting, not a constant on the screen */
  const { data: bcfg } = await sb.from('settings').select('batch_age_alert_hours').eq('id', 1).maybeSingle();
  const ageH = (bcfg && bcfg.batch_age_alert_hours) || 48;
  /* LLD-505 / LLD-815: one call carries the batches with their worked and left figures, so the
     joins to suppression, lead_state and attempts happen once, in the database, and the screen
     does not count them a second time. The columns map one to one: size from batches.size,
     worked and left already carrying the joins. */
  const { data: page, error } = await sb.rpc('crm_lead_page', {
    p_tab: 'batches',
    p_scope: isCompanyWide() ? 'company' : 'team',
  });
  const rowsB = (page && Array.isArray(page.rows)) ? page.rows : [];

  const rowsHtml = rowsB.map((b) => {
    const isOpen = (b.state || '') !== 'closed';
    const hoursOpen = b.opened_at ? (Date.now() - new Date(b.opened_at).getTime()) / 3600000 : 0;
    const tooOld = isOpen && hoursOpen > ageH;
    return `<tr data-ref="${esc(b.batch_id)}" data-act="expand-batch" data-testid="mp-batch-row">
      <td class="dname" data-t="batch-seller"><b>${esc(b.seller_name || names.get(b.seller_id) || '—')}</b></td>
      <td class="num" data-t="batch-size">${b.size || 0}</td>
      <td class="num" data-t="batch-worked">${b.worked || 0}</td>
      <td class="num" data-t="batch-left">${b.left || 0}</td>
      <td data-t="batch-state"><span class="chip mini${isOpen ? ' ok' : ''}">${isOpen ? 'مفتوحة' : 'مقفولة'}</span>${tooOld ? `<span class="chip mini dnc" data-chip="late">متأخرة · ${esc(cdWords(Math.max(1, Math.round(hoursOpen / 24)), 'day'))}</span>` : ''}</td>
      <td>${b.opened_at ? esc(fmtDate(b.opened_at)) : '—'}</td>
      <td>${b.closed_at ? esc(fmtDate(b.closed_at)) : '—'}</td>
      <td><button class="ghost small" type="button" data-act="expand-batch">${esc(tr('افتح'))}</button></td>
    </tr>`;
  }).join('');

  body.innerHTML = `<div class="card" data-sub="batches">
    <h2>الباتش</h2>
    <p class="muted">السحبات في نطاقك: الحجم، والليدز اللي اشتغل عليها، وفاضل كام لسه، وحالة كل سحبة.</p>
    ${error ? `<p class="msg err">${esc(error.message)}</p>` : (rowsB.length ? `<div class="dbar"><div class="tag"><b>${rowsB.length}</b> سحبة</div></div>
      <div class="dwrap"><table class="dtable">
        <thead><tr><th>السيلز</th><th>الحجم</th><th>اشتغل</th><th>فاضل</th><th>الحالة</th><th>اتفتحت</th><th>اتقفلت</th><th></th></tr></thead>
        <tbody>${rowsHtml}</tbody></table></div>`
      : '<p class="muted">مفيش سحبات</p>')}
    ${moreRowsHtml('batches', rowsB.length)}
  </div>`;

  /* LLD-805: the row opens the batch's leads under itself, one line each */
  body.querySelectorAll('tr[data-ref]').forEach((row) => row.addEventListener('click', async () => {
    const id = row.dataset.ref;
    const next = row.nextElementSibling;
    if (next && next.classList.contains('batch-expand')) { next.remove(); return; }
    const det = document.createElement('tr');
    det.className = 'batch-expand';
    det.innerHTML = `<td colspan="8" class="muted">بيجيب ليدز السحبة…</td>`;
    row.after(det);
    const { data: links, error: lerr } = await sb.from('batch_leads').select('lead_id, closed_at').eq('batch_id', id);
    if (lerr) { det.innerHTML = `<td colspan="8" class="msg err">${esc(lerr.message)}</td>`; return; }
    const lids = (links || []).map((x) => x.lead_id);
    let leads = [];
    for (const part of chunkIds(lids, 100)) {
      const { data: ls } = await sb.from('leads').select('id, full_name, phone_e164').in('id', part);
      leads = leads.concat(ls || []);
    }
    const byId = new Map(leads.map((l) => [l.id, l]));
    const closed = new Set((links || []).filter((x) => x.closed_at).map((x) => x.lead_id));
    det.innerHTML = `<td colspan="8">${lids.length
      ? `<ul class="plain">${lids.map((lid) => {
        const l = byId.get(lid) || {};
        return `<li class="item" data-lead="${esc(lid)}"><b>${esc(l.full_name || 'بدون اسم')}</b> · ${esc(l.phone_e164 || '')}${closed.has(lid) ? '' : ' · <span class="chip mini">مفتوح</span>'}</li>`;
      }).join('')}</ul>`
      : '<span class="muted">السحبة دي مفيش فيها ليدز</span>'}</td>`;
  }));
}

async function drawLeadsAdminFollow(body) {
  await loadStatuses();
  const people = leadScopePeople();
  const ids = people.map((p) => p.id);
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));
  const stName = (c) => (statuses.find((x) => x.code === c) || {}).name_ar || c || 'جديد';
  let rows = [];
  if (ids.length) {
    const { data: sts } = await sb.from('lead_state')
      .select('lead_id, status_code, callback_at, note')
      .eq('status_code', 'interested')
      .order('callback_at', { ascending: true, nullsFirst: false })
      .limit(adminCap.follow);
    const lids = (sts || []).map((x) => x.lead_id);
    const stMap = new Map((sts || []).map((x) => [x.lead_id, x]));
    if (lids.length) {
      const found = [];
      for (const part of chunkIds(lids, 100)) {
        const { data: ls } = await sb.from('leads')
          .select('id, full_name, phone_e164, project, owner_id, attempt_count, last_attempt_at, is_dnc')
          .in('id', part).in('owner_id', ids);
        (ls || []).forEach((l) => found.push(l));
      }
      const order = new Map(lids.map((id, i) => [id, i]));
      found.sort((a, b) => (order.get(a.id) || 0) - (order.get(b.id) || 0));
      rows = found.map((l) => ({ l, st: stMap.get(l.id) || {} }));
    }
  }
  const now = Date.now();
  const lateCount = new Map();
  rows.forEach(({ l, st }) => {
    if (!(st.callback_at && new Date(st.callback_at).getTime() < now)) return;
    lateCount.set(l.owner_id, (lateCount.get(l.owner_id) || 0) + 1);
  });
  const rowsHtml = rows.map(({ l, st }) => {
    const late = st.callback_at && new Date(st.callback_at).getTime() < now;
    return `<tr data-lead="${esc(l.id)}" data-testid="mp-follow-row">
      <td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b>${l.is_dnc ? '<span class="chip mini dnc">DND</span>' : ''}</td>
      <td class="dphone">${esc(l.phone_e164 || '')}</td>
      <td>${esc(names.get(l.owner_id) || '—')}${sellerStateBadge(l.owner_id)}</td>
      <td>${esc(l.project || '—')}</td>
      <td>${st.callback_at ? (late ? `<span class="chip mini dnc" data-chip="late">${esc(fmtDate(st.callback_at))} · ${esc(tr('متأخر'))} ${esc(lateFor(st.callback_at))}</span>` : esc(fmtDate(st.callback_at))) : '—'}</td>
      <td class="num">${l.attempt_count || 0}</td>
      <td>${l.last_attempt_at ? esc(fmtDate(l.last_attempt_at)) : '—'}</td>
      <td>${esc(String(st.note || '').slice(0, 120) || '—')}</td>
      <td>${esc(stName(st.status_code))}</td>
      <td><button class="ghost small" type="button" data-open-lead="${esc(l.id)}">${esc(tr('افتح'))}</button></td>
    </tr>`;
  }).join('');

  body.innerHTML = `<div class="card" data-sub="follow">
    <h2>الفولو اب</h2>
    <p class="muted">الليدز المهتمة اللي عليها ميعاد متابعة، مرتبة بالأقرب. الأحمر يعني الميعاد عدّى.</p>
    ${rows.length ? `<div class="dbar"><div class="tag"><b>${rows.length}</b> ليد</div>${people.map((p) => `<div class="tag" data-t="late-count" data-seller="${esc(p.id)}">${esc(p.full_name || p.username || '')}: <b>${lateCount.get(p.id) || 0}</b></div>`).join('')}</div>
      ${searchRowHtml('follow-search', 'follow-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      <div class="dwrap"><table class="dtable">
        <thead><tr><th>العميل</th><th>التليفون</th><th>السيلز</th><th>المشروع</th><th>متابعة في</th><th>محاولات</th><th>آخر مكالمة</th><th>ملاحظة</th><th>الحالة</th><th></th></tr></thead>
        <tbody>${rowsHtml}</tbody></table></div>`
      : '<p class="muted">مفيش متابعات</p>'}
    ${moreRowsHtml('follow', rows.length)}
  </div>`;
  bindSearch('follow-search', '.dtable tbody tr', 'follow-search-count', body);
}

async function drawLeadsAdminMeet(body) {
  await loadStatuses();
  const people = leadScopePeople();
  const ids = people.map((p) => p.id);
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));
  let mt = [];
  if (ids.length) {
    const { data } = await sb.from('meetings')
      .select('id, lead_id, seller_id, scheduled_at, held, kind')
      .in('seller_id', ids).gte('scheduled_at', daysAgo(14))
      .order('scheduled_at', { ascending: true }).limit(adminCap.meet);
    mt = data || [];
  }
  const leadIds = Array.from(new Set(mt.map((m) => m.lead_id).filter(Boolean)));
  const leadById = new Map();
  const stateBy = new Map();
  for (const part of chunkIds(leadIds, 100)) {
    const { data: ls } = await sb.from('leads').select('id, full_name, phone_e164, project').in('id', part);
    (ls || []).forEach((l) => leadById.set(l.id, l));
    /* O-PIPE-03.R1: the result on the row is the lead's saved result, not the meeting's own
       blob, so a result changed after the meeting still shows on the meeting's row */
    const { data: sts } = await sb.from('lead_state').select('lead_id, status_code').in('lead_id', part);
    (sts || []).forEach((s) => stateBy.set(s.lead_id, s));
  }
  const stName = (c) => ((statuses.find((x) => x.code === c) || {}).name_ar || '—');
  const now = Date.now();
  const rowsHtml = mt.map((m) => {
    const l = leadById.get(m.lead_id) || {};
    const st = stateBy.get(m.lead_id) || {};
    const when = m.scheduled_at ? new Date(m.scheduled_at).getTime() : 0;
    /* O-PIPE-03.R1: a meeting whose time passed and was not marked held is the one a manager
       chases, so it carries the late chip and the delay beside the held state */
    const late = !m.held && when && when < now;
    return `<tr data-lead="${esc(m.lead_id || '')}" data-testid="mp-meet-row">
      <td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b></td>
      <td class="dphone">${esc(l.phone_e164 || '')}</td>
      <td>${esc(names.get(m.seller_id) || '—')}${sellerStateBadge(m.seller_id)}</td>
      <td>${esc(l.project || '—')}</td>
      <td>${m.scheduled_at ? esc(fmtDate(m.scheduled_at)) : '—'}</td>
      <td>${esc(m.kind === 'visit' ? 'زيارة' : (m.kind === 'online' ? 'مكالمة' : '—'))}</td>
      <td><span class="chip mini${m.held ? ' ok' : ''}" data-chip="held">${m.held ? 'تم' : 'لسه'}</span>${late ? `<span class="chip mini dnc" data-chip="late">${esc(tr('متأخر'))} · ${esc(lateFor(m.scheduled_at))}</span>` : ''}</td>
      <td>${esc(st.status_code ? stName(st.status_code) : '—')}</td>
      <td><button class="ghost small" type="button" data-open-lead="${esc(m.lead_id || '')}">${esc(tr('افتح'))}</button></td>
    </tr>`;
  }).join('');

  body.innerHTML = `<div class="card" data-sub="meeting">
    <h2>الميتنج</h2>
    <p class="muted">ميتنجات الفريق من آخر أسبوعين والجاي، مرتبة بالميعاد، ومعاها النتيجة المسجّلة وحالة الميتنج.</p>
    ${mt.length ? `<div class="dbar"><div class="tag"><b>${mt.length}</b> ميتنج</div></div>
      ${searchRowHtml('meet-search', 'meet-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      <div class="dwrap"><table class="dtable">
        <thead><tr><th>العميل</th><th>التليفون</th><th>السيلز</th><th>المشروع</th><th>الميعاد</th><th>النوع</th><th>الحالة</th><th>النتيجة</th><th></th></tr></thead>
        <tbody>${rowsHtml}</tbody></table></div>`
      : '<p class="muted">مفيش ميتنجات في الفترة دي.</p>'}
    ${moreRowsHtml('meet', mt.length)}
  </div>`;
  bindSearch('meet-search', '.dtable tbody tr', 'meet-search-count', body);
}

async function drawLeadsAdminDone(body) {
  const people = leadScopePeople();
  const ids = people.map((p) => p.id);
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));
  let mt = [];
  if (ids.length) {
    const { data } = await sb.from('meetings')
      .select('id, lead_id, seller_id, scheduled_at, held, result')
      .in('seller_id', ids).eq('held', true)
      .gte('scheduled_at', daysAgo(60))
      .order('scheduled_at', { ascending: false }).limit(adminCap.done);
    mt = data || [];
  }
  const leadIds = Array.from(new Set(mt.map((m) => m.lead_id).filter(Boolean)));
  const leadById = new Map();
  const saleBy = new Map();
  for (const part of chunkIds(leadIds, 100)) {
    const { data: ls } = await sb.from('leads').select('id, full_name, phone_e164, project').in('id', part);
    (ls || []).forEach((l) => leadById.set(l.id, l));
    /* O-PIPE-04.R1: the amount a held meeting produced; a sale voided after the meeting
       leaves the row standing and the money off it */
    const { data: sl } = await sb.from('sales').select('lead_id, amount, voided_by').in('lead_id', part);
    (sl || []).forEach((x) => { if (!x.voided_by) saleBy.set(x.lead_id, x); });
  }
  const rowsHtml = mt.map((m) => {
    const l = leadById.get(m.lead_id) || {};
    const x = meetExtras(m);
    const sale = saleBy.get(m.lead_id);
    return `<tr data-lead="${esc(m.lead_id || '')}" data-testid="mp-done-row">
      <td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b></td>
      <td class="dphone">${esc(l.phone_e164 || '')}</td>
      <td>${esc(names.get(m.seller_id) || '—')}</td>
      <td>${esc(l.project || '—')}</td>
      <td><span class="chip mini ok">${m.scheduled_at ? esc(fmtDate(m.scheduled_at)) : '—'}</span></td>
      <td class="mtdetails">${[
        `<div data-mrow="who"><b>${esc(tr('مين'))}</b> · ${esc(tr('الطريقة'))}: ${esc(meetApproachName(x.a) || '—')} · ${esc(tr('المطور'))}: ${esc(x.dev || '—')}</div>`,
        `<div data-mrow="what"><b>${esc(tr('إيه'))}</b> · ${esc(tr('المشروع'))}: ${esc(x.proj || '—')} · ${esc(tr('المكان'))}: ${esc(meetPlaceName(x.pl) || '—')}</div>`,
        `<div data-mrow="outcome"><b>${esc(tr('النتيجة'))}</b> · ${esc(tr('الدايركت سيلز'))}: ${esc(x.ds || '—')} · ${esc(tr('الفيدباك'))}: ${esc(x.fb || '—')}</div>`,
      ].join('')}</td>
      <td class="num">${sale ? esc(fmtMoney(sale.amount)) : ''}</td>
      <td><button class="ghost small" type="button" data-open-lead="${esc(m.lead_id)}">${esc(tr('افتح'))}</button></td>
    </tr>`;
  }).join('');

  body.innerHTML = `<div class="card" data-sub="held">
    <h2>ميتنج تم</h2>
    <p class="muted">الميتنجات اللي السيلز أكد إنها اتعملت، من آخر 60 يوم، الأحدث الأول.</p>
    ${mt.length ? `<div class="dbar"><div class="tag"><b>${mt.length}</b> ميتنج تم</div></div>
      ${searchRowHtml('done-search', 'done-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      <div class="dwrap"><table class="dtable">
        <thead><tr><th>العميل</th><th>التليفون</th><th>السيلز</th><th>المشروع</th><th>ميعاد الميتنج</th><th>التفاصيل</th><th>البيعة</th><th></th></tr></thead>
        <tbody>${rowsHtml}</tbody></table></div>`
      : '<p class="muted">مفيش ميتنجات اتعملت في الفترة دي.</p>'}
    ${moreRowsHtml('done', mt.length)}
  </div>`;
  bindSearch('done-search', '.dtable tbody tr', 'done-search-count', body);
}

const campState = { label: '', sel: new Set() };

/* O-PERF-01.R2: every list pages, none truncates. The manager lists read a cap and raise it
   with the same control the seller list carries, so a list of 25,000 leads is reachable. */
const adminCap = { batches: 200, follow: 500, meet: 400, done: 400, campaign: 2000 };
function moreRowsHtml(key, shownN) {
  const cap = adminCap[key] || 0;
  if (!cap || shownN < cap) return '';
  return `<div class="actions"><button class="ghost small" type="button" data-act="load-more" data-more="${esc(key)}">${esc(tr('هات كذا كمان'))}</button></div>`;
}
document.addEventListener('click', (e) => {
  const b = e.target && e.target.closest ? e.target.closest('[data-more]') : null;
  if (!b) return;
  const k = b.dataset.more;
  if (!k || !(k in adminCap)) return;
  adminCap[k] += 300;
  try { if (isBossRole()) renderOwnerBody({ force: true }); } catch (_) { /* the list repaints on the next open */ }
});

function campParseLines(text) {
  const out = [];
  String(text || '').split(/\r?\n/).forEach((line) => {
    const raw = line.trim();
    if (!raw) return;
    /* 0589: من غير filter(Boolean) — خلية فاضية في النص كانت بتزحزح اللي بعدها */
    const cells = raw.split(/[\t,;|]+/).map((c) => c.trim());
    if (!cells.length) return;
    let phone = '';
    const rest = [];
    cells.forEach((c) => {
      const digits = c.replace(/[^\d]/g, '');
      if (!phone && digits.length >= 9) phone = c; else rest.push(c);
    });
    if (!phone) return;
    out.push({ phone, name: rest[0] || '', project: rest[1] || '' });
  });
  return out;
}

async function campSellersFor(labelId) {
  const people = leadScopePeople().filter((p) => p.active !== false);
  /* O-PIPE-05.R2: the mode is the campaign's own setting on its routing rows (0121 adds the
     column); a database without it reads as round robin, which is what this screen did before
     the mode existed. The shares are the rows' share_pct. */
  let rt = [];
  const wide = await sb.from('routing')
    .select('label_id, seller_id, priority, daily_cap, active, share_pct, mode')
    .eq('label_id', labelId).eq('active', true).order('priority');
  if (wide.error) {
    const narrow = await sb.from('routing')
      .select('label_id, seller_id, priority, daily_cap, active, share_pct')
      .eq('label_id', labelId).eq('active', true).order('priority');
    rt = narrow.data || [];
  } else rt = wide.data || [];
  const meta = new Map();
  rt.forEach((r, i) => meta.set(r.seller_id, { i, cap: Number(r.daily_cap) || 0, share: Number(r.share_pct) || 0 }));
  const onlyRouted = rt.length > 0;
  const mode = (rt[0] && rt[0].mode) || 'round_robin';
  const sellers = people
    .filter((p) => !onlyRouted || meta.has(p.id))
    .map((p) => {
      const m = meta.get(p.id) || {};
      return {
        id: p.id, name: p.full_name || p.username || '',
        rank: m.i == null ? 999 : m.i, cap: m.cap || 0, share: m.share || 0,
      };
    })
    .sort((a, b) => a.rank - b.rank);
  return { sellers, mode };
}

async function campAutoRoute(labelId, leadIds) {
  const cfg = await campSellersFor(labelId);
  const sellers = cfg.sellers || [];
  const mode = cfg.mode || 'round_robin';
  const queue = (leadIds || []).slice();
  if (!queue.length) return { routed: 0, left: 0, why: 'empty' };
  if (!sellers.length) return { routed: 0, left: queue.length, why: 'nosellers' };
  const { data: owned } = await sb.from('leads').select('owner_id').in('owner_id', sellers.map((s) => s.id));
  const load = new Map();
  (owned || []).forEach((l) => load.set(l.owner_id, (load.get(l.owner_id) || 0) + 1));
  const roomOf = (s) => Math.max(0, (s.cap || 999999) - (load.get(s.id) || 0));
  /* O-PIPE-05.R2 / O-PIPE-05.R6: the mode decides who gets the next lead - one fixed seller,
     the priority order, or the shares the rows carry - and no mode ever hands a lead to a
     seller already at their cap. What does not fit stays in the queue for the pool. */
  const plan = [];
  if (mode === 'fixed') {
    const s = sellers[0];
    if (s) plan.push([s, Math.min(queue.length, roomOf(s))]);
  } else if (mode === 'shares') {
    const total = sellers.reduce((a, s) => a + (s.share || 0), 0);
    if (total > 0) {
      sellers.forEach((s) => {
        const want = Math.floor((queue.length * (s.share || 0)) / total);
        plan.push([s, Math.min(want, roomOf(s))]);
      });
      /* the remainder goes to the biggest share that still has room */
      let left = queue.length - plan.reduce((a, x) => a + x[1], 0);
      sellers.slice().sort((a, b) => (b.share || 0) - (a.share || 0)).forEach((s) => {
        if (left <= 0) return;
        const already = plan.filter((x) => x[0] === s).reduce((a, x) => a + x[1], 0);
        const take = Math.min(left, Math.max(0, roomOf(s) - already));
        if (take > 0) { plan.push([s, take]); left -= take; }
      });
    }
  } else {
    sellers.forEach((s) => {
      const take = Math.min(queue.length, roomOf(s));
      if (take > 0) plan.push([s, take]);
    });
  }
  let routed = 0;
  for (const [s, n] of plan) {
    if (!queue.length || n <= 0) continue;
    const take = queue.splice(0, Math.min(n, queue.length));
    const { error } = await sb.rpc('crm_route_leads', { p_leads: take, p_to: s.id });
    if (error) { queue.unshift(...take); break; }
    routed += take.length;
  }
  return { routed, left: queue.length, why: '' };
}

async function drawLeadsAdminCampaign(body) {
  const people = leadScopePeople();
  const ids = people.map((p) => p.id);
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));
  await loadStatuses();
  const stName = (c) => ((statuses.find((x) => x.code === c) || {}).name_ar || 'جديد');

  let lbls = [];
  const q1 = await sb.from('labels').select('id, name, kind, auto').eq('kind', 'campaign').order('name');
  if (q1.error) {
    const q2 = await sb.from('labels').select('id, name, kind').eq('kind', 'campaign').order('name');
    lbls = q2.data || [];
  } else lbls = q1.data || [];
  const nameOfLabel = new Map(lbls.map((x) => [x.id, x.name]));
  const campIds = lbls.map((x) => x.id);

  let links = [];
  if (campIds.length) {
    const { data } = await sb.from('lead_labels').select('lead_id, label_id').in('label_id', campIds).limit(adminCap.campaign);
    links = data || [];
  }
  const campOf = new Map();
  links.forEach((x) => { if (!campOf.has(x.lead_id)) campOf.set(x.lead_id, x.label_id); });

  const allLeads = [];
  for (const part of chunkIds(Array.from(campOf.keys()), 100)) {
    const { data: ls } = await sb.from('leads')
      .select('id, full_name, phone_e164, project, owner_id, created_at').in('id', part);
    (ls || []).forEach((l) => allLeads.push(l));
  }
  const inScope = allLeads.filter((l) => !l.owner_id || ids.includes(l.owner_id));
  const chosenLabel = campState.label && campIds.includes(campState.label) ? campState.label : '';
  const shown = chosenLabel ? inScope.filter((l) => campOf.get(l.id) === chosenLabel) : inScope;
  /* O-PIPE-05.R2 / O-PIPE-05.R7: the mode is the campaign's own control, painted for the head
     of sales and the owner only. A team lead sees no control, and a forced write is the
     routing trigger's to refuse. */
  const canCampMode = !!(me && (me.role_code === 'owner' || me.role_code === 'head_of_sales'));
  let campMode = 'round_robin';
  if (chosenLabel) {
    try { const cc = await campSellersFor(chosenLabel); campMode = cc.mode || 'round_robin'; } catch (_) { /* the select still paints */ }
  }

  const stByLead = new Map();
  for (const part of chunkIds(shown.map((l) => l.id), 100)) {
    const { data: sts } = await sb.from('lead_state').select('lead_id, status_code').in('lead_id', part);
    (sts || []).forEach((x) => stByLead.set(x.lead_id, x.status_code));
  }
  const unassigned = shown.filter((l) => !l.owner_id).length;

  const sellerOpts = people.map((p) => `<option value="${p.id}">${esc(p.full_name || p.username || '')}</option>`).join('');
  const labelOpts = lbls.map((l) => `<option value="${l.id}"${chosenLabel === l.id ? ' selected' : ''}>${esc(l.name)}</option>`).join('');

  const rowsHtml = shown.map((l) => `<tr>
      <td class="dbox"><input type="checkbox" data-camp-lead="${l.id}" ${campState.sel.has(l.id) ? 'checked' : ''}></td>
      <td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b></td>
      <td class="dphone">${esc(l.phone_e164 || '')}</td>
      <td>${l.owner_id ? esc(names.get(l.owner_id) || '—') + sellerStateBadge(l.owner_id) : '<span class="chip mini dnc">مش موزع</span>'}</td>
      <td>${esc(l.project || '—')}</td>
      <td><span class="chip mini">${esc(nameOfLabel.get(campOf.get(l.id)) || '—')}</span></td>
      <td>${esc(stName(stByLead.get(l.id) || 'new'))}</td>
    </tr>`).join('');

  const autoCards = lbls.map((l) => `<label class="dnc-toggle"><input type="checkbox" data-camp-auto="${l.id}" data-testid="ac-save" ${l.auto ? 'checked' : ''}> ${esc(l.name)}</label>`).join('');

  body.innerHTML = `<div class="card">
    <h2>كامبين ليدز</h2>
    <p class="muted">الليدز اللي جاية من ليبل نوعه «حملة». ارفع ليدز الكامبين هنا، وزّعها واحدة واحدة أو كلها لسيلز، وشغّل التوزيع الأوتوماتيك.</p>
    <div class="row">
      <div>
        <label for="camp-label">الكامبين</label>
        <select id="camp-label" data-testid="camp-label">
          <option value="">كل الكامبينات</option>
          ${labelOpts}
        </select>
        <button class="ghost small" type="button" id="camp-dist">توزيع الليبل</button>
      </div>
      <div>
        <label for="camp-seller">السيلز</label>
        <select id="camp-seller"><option value="">اختار سيلز…</option>${sellerOpts}</select>
      </div>
      ${canCampMode && chosenLabel ? `<div>
        <label for="camp-mode">طريقة التوزيع</label>
        <select id="camp-mode" data-f="route-mode" data-testid="camp-mode">
          <option value="round_robin"${campMode === 'round_robin' ? ' selected' : ''}>بالدور حسب الأولوية</option>
          <option value="fixed"${campMode === 'fixed' ? ' selected' : ''}>سيلز واحد</option>
          <option value="shares"${campMode === 'shares' ? ' selected' : ''}>بالنسب</option>
        </select>
      </div>` : ''}
    </div>
    <div class="actions">
      <button class="primary small" type="button" id="camp-route-sel" data-act="distribute">وزّع المختار</button>
      <button class="ghost small" type="button" id="camp-route-all" data-act="distribute"${unassigned ? '' : ' disabled'}>وزّع الكل غير الموزع</button>
      <span class="tag" data-t="camp-left">${shown.length} ليد · فاضل <b>${unassigned}</b></span>
    </div>
    ${moreRowsHtml('campaign', shown.length)}
  </div>

  <div class="card" data-t="campaign-report">
    <h2>تقرير الكامبين</h2>
    <p class="muted">الليدز اللي دخلت من الكامبين ده، واتسلّم منهم كام، ووصلوا لفين.</p>
    <div class="actions"><button class="primary small" type="button" id="camp-report">اعرض التقرير</button></div>
    <div id="camp-report-out"></div>
  </div>

  <div class="card">
    <h2>ارفع ليدز الكامبين</h2>
    <p class="muted">سطر لكل ليد: رقم الموبايل، الاسم، المشروع (الاسم والمشروع اختياريين). المكرر والمحظور بيتشالوا لوحدهم.</p>
    <label for="camp-up-label">تحت كامبين</label>
    <select id="camp-up-label">
      ${labelOpts}
      <option value="__new">+ كامبين جديد</option>
    </select>
    <div id="camp-up-namewrap" hidden>
      <label for="camp-up-name">اسم الكامبين الجديد</label>
      <input id="camp-up-name" placeholder="حملة ديسمبر — بالم هيلز">
    </div>
    <label for="camp-up-file">ملف Excel أو CSV (اختياري)</label>
    <input id="camp-up-file" type="file" accept=".csv,.xlsx,.xls,.xlsm,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
    <label for="camp-up-text">أو الصق الليدز</label>
    <textarea id="camp-up-text" rows="5" placeholder="01000000001, محمد, بالم هيلز"></textarea>
    <button class="primary" type="button" id="camp-up-go">ارفع الليدز</button>
    <p class="muted" id="camp-up-out" hidden></p>
  </div>

  <div class="card">
    <h2>التوزيع الأوتوماتيك</h2>
    <p class="muted">لو الكامبين شغال عليه، أي ليد بيرفع تحتيه بيتوزع لوحده على السيلز حسب أولويات الليبل والسقف اليومي. لو مفيش سيلز متاح أو الكل وصل السقف، الليد بيفضل في البول مستني ومش بيتوه.</p>
    ${lbls.length ? autoCards : '<p class="muted">مفيش كامبينات مسجلة لسه.</p>'}
  </div>

  <div class="card">
    <div class="tag"><b>${shown.length}</b> ليد كامبين</div>
    ${shown.length ? `${searchRowHtml('camp-search', 'camp-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      <div class="dwrap"><table class="dtable">
        <thead><tr><th class="dbox"><input type="checkbox" id="camp-selall"></th><th>العميل</th><th>التليفون</th><th>السيلز</th><th>المشروع</th><th>الكامبين</th><th>الحالة</th></tr></thead>
        <tbody>${rowsHtml}</tbody></table></div>`
      : '<p class="muted">مفيش ليدز مربوطة بكامبين. ارفع ليدز من فوق، أو اربط ليبل نوعه «حملة» من تاب الليبلز أو من الاستيراد.'}
  </div>`;

  bindSearch('camp-search', '.dtable tbody tr', 'camp-search-count', body);

  const sel0 = $('camp-label');
  if (sel0) sel0.addEventListener('change', (e) => { campState.label = e.target.value; campState.sel = new Set(); renderOwnerBody(); });
  /* O-PIPE-05.R2: the mode is one setting for the campaign, so it is written to every routing
     row that campaign owns, and the rows are what campAutoRoute reads it back from */
  const modeSel = $('camp-mode');
  if (modeSel) modeSel.addEventListener('change', async (e) => {
    const lid = $('camp-label') ? $('camp-label').value : '';
    if (!lid) return;
    const want = e.target.value;
    const { error } = await sb.from('routing').update({ mode: want }).eq('label_id', lid);
    if (error) {
      e.target.value = campMode;
      toast(/split|not_yours|policy|permission/i.test(error.message || '')
        ? 'تغيير طريقة التوزيع للهيد أوف سيلز أو المالك بس' : error.message, true);
      return;
    }
    campMode = want;
    toast('طريقة التوزيع اتغيرت');
  });
  const distBtn = $('camp-dist');
  if (distBtn) distBtn.addEventListener('click', () => {
    const lid = $('camp-label').value;
    if (!lid) return toast('اختار الكامبين الأول', true);
    openLabelDist(lid, () => renderOwnerBody());
  });
  const repBtn = $('camp-report');
  if (repBtn) repBtn.addEventListener('click', async () => {
    const lid = $('camp-label') ? $('camp-label').value : '';
    if (!lid) return toast('اختار الكامبين الأول', true);
    const outEl = $('camp-report-out');
    repBtn.disabled = true; repBtn.textContent = 'بيجيب…';
    /* O-PIPE-05: the campaign's report is crm_campaign_report's, not a count of the rows on
       screen; the keys below are the ones the function returns */
    const { data, error } = await sb.rpc('crm_campaign_report', { p_label: lid });
    repBtn.disabled = false; repBtn.textContent = 'اعرض التقرير';
    if (error) return toast(error.message, true);
    const rep = data || {};
    const LAB = [['leads', 'ليدز'], ['handed_out', 'اتسلّموا'], ['left', 'فاضل'], ['calls', 'مكالمات'],
      ['answered', 'ردّوا'], ['interested', 'مهتمين'], ['meetings', 'ميتنجات'], ['held', 'ميتنج تم'], ['sales', 'بيعات']];
    outEl.innerHTML = '<div class="lt-meta">' + LAB.map(([k, t]) => `<span class="tag">${esc(tr(t))}: <b>${esc(String(rep[k] == null ? 0 : rep[k]))}</b></span>`).join(' ') + '</div>';
  });

  const upl = $('camp-up-label');
  if (upl) upl.addEventListener('change', () => { const w = $('camp-up-namewrap'); if (w) w.hidden = upl.value !== '__new'; });

  body.querySelectorAll('[data-camp-lead]').forEach((cb) => cb.addEventListener('change', () => {
    if (cb.checked) campState.sel.add(cb.dataset.campLead); else campState.sel.delete(cb.dataset.campLead);
  }));
  const all = $('camp-selall');
  if (all) all.addEventListener('change', () => {
    body.querySelectorAll('[data-camp-lead]').forEach((cb) => {
      cb.checked = all.checked;
      if (all.checked) campState.sel.add(cb.dataset.campLead); else campState.sel.delete(cb.dataset.campLead);
    });
  });

  const routeTo = async (list) => {
    const to = ($('camp-seller') || {}).value || '';
    if (!to) return toast('اختار السيلز الأول', true);
    if (!list.length) return toast('مفيش ليدز مختارة', true);
    const { data, error } = await sb.rpc('crm_route_leads', { p_leads: list, p_to: to });
    if (error) return toast(error.message, true);
    const routedN = (data && data.routed) || 0;
    if (routedN) logHandover('route', null, to, routedN, 'campaign');
    campState.sel = new Set();
    toast('اتوزّع ' + routedN + ' ليد');
    renderOwnerBody();
  };
  const bSel = $('camp-route-sel');
  if (bSel) bSel.addEventListener('click', () => routeTo(Array.from(campState.sel)));
  const bAll = $('camp-route-all');
  if (bAll) bAll.addEventListener('click', () => routeTo(shown.filter((l) => !l.owner_id).map((l) => l.id)));

  body.querySelectorAll('[data-camp-auto]').forEach((cb) => cb.addEventListener('change', async () => {
    cb.disabled = true;
    const { error } = await sb.from('labels').update({ auto: cb.checked }).eq('id', cb.dataset.campAuto);
    cb.disabled = false;
    if (error) {
      cb.checked = !cb.checked;
      return toast(/column|auto|PGRST204/i.test(error.message || '') ? 'لازم ملف 35_campaign_auto.sql يتشغل مرة واحدة في Supabase.' : error.message, true);
    }
    toast(cb.checked ? 'التوزيع الأوتوماتيك شغال على الكامبين ده' : 'التوزيع الأوتوماتيك اتوقف');
  }));

  const upFile = $('camp-up-file');
  if (upFile) upFile.addEventListener('change', async () => {
    const f = upFile.files && upFile.files[0];
    if (!f) return;
    const out = $('camp-up-out');
    out.hidden = false; out.className = 'muted';
    if (f.size > 12 * 1024 * 1024) { out.textContent = 'الملف كبير أوي'; return; }
    try {
      const buf = await f.arrayBuffer();
      const head = new Uint8Array(buf.slice(0, 4));
      const zip = head[0] === 0x50 && head[1] === 0x4b;
      const ole = head[0] === 0xd0 && head[1] === 0xcf;
      const isBook = /\.(xlsx|xlsm|xlsb|xls)$/i.test(f.name || '') || zip || ole;
      let lines = [];
      if (isBook) {
        if (!window.XLSX) { out.textContent = 'قارئ الإكسل مش محمّل، اعمل ريفريش.'; return; }
        const wb = window.XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: false, cellText: true });
        const grid = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, blankrows: false }) || [];
        lines = grid.map((r) => (r || []).map((c) => String(c == null ? '' : c).trim()).filter(Boolean).join('\t')).filter(Boolean);
      } else {
        lines = (new TextDecoder('utf-8').decode(buf) || '').replace(/^\ufeff/, '').split(/\r?\n/).filter((x) => x.trim());
      }
      $('camp-up-text').value = lines.slice(0, 500).join('\n');
      const parsed = campParseLines($('camp-up-text').value);
      out.textContent = 'الملف اتقرا: ' + parsed.length + ' سطر فيه أرقام. راجعهم وبعدين ارفع.';
    } catch (e) {
      out.textContent = 'مش عارف أقرا الملف ده.';
    }
  });

  const up = $('camp-up-go');
  if (up) up.addEventListener('click', async () => {
    const picked = $('camp-up-label').value;
    const newName = ($('camp-up-name') || {}).value ? $('camp-up-name').value.trim() : '';
    const text = $('camp-up-text').value;
    const parsed = campParseLines(text);
    const out = $('camp-up-out');
    out.hidden = false; out.className = 'muted';
    if (!parsed.length) { out.textContent = 'مفيش سطور فيها أرقام.'; return; }
    let labelId = picked === '__new' ? '' : picked;
    let labelName = nameOfLabel.get(labelId) || '';
    if (!labelId) {
      if (!newName) { out.textContent = 'اكتب اسم الكامبين الجديد.'; return; }
      const { data: made, error: le } = await sb.from('labels').insert({ name: newName, kind: 'campaign', created_by: me.id }).select('id').single();
      if (le) { out.textContent = le.message; return; }
      labelId = made.id; labelName = newName;
    }
    up.disabled = true; up.textContent = 'بيرفع…';
    const [{ data: existing }, { data: blocked }] = await Promise.all([
      sb.from('leads').select('phone_e164'),
      sb.from('suppression').select('phone_e164'),
    ]);
    const have = new Set((existing || []).map((x) => x.phone_e164));
    const dnc = new Set((blocked || []).map((x) => x.phone_e164));
    const seen = new Set();
    const clean = [];
    /* LLD-834: count what is dropped so the report can say so */
    let dupN = 0, blockedN = 0, badN = 0;
    parsed.forEach((r) => {
      const ph = normalizePhone(r.phone);
      if (!ph) { badN++; return; }
      if (dnc.has(ph)) { blockedN++; return; }
      if (seen.has(ph) || have.has(ph)) { dupN++; return; }
      seen.add(ph);
      clean.push({ ...r, phone_e164: ph });
    });
    if (!clean.length) {
      up.disabled = false; up.textContent = 'ارفع الليدز';
      out.textContent = 'مفيش جديد: كلهم مكررين أو محظورين.';
      return;
    }
    /* S-PIPE-14: leads.logged_by is not null, and it is the caller who imported them */
    const rows = clean.map((r) => ({
      full_name: r.name || null,
      phone_e164: r.phone_e164,
      phone_raw: r.phone,
      project: r.project || null,
      source_text: labelName,
      logged_by: me.id,
    }));
    /* LLD-784: the import belongs to crm_import_rows, which normalises, drops what it finds
       duplicated, writes logged_by from the session and attributes the lead to a `lists` row.
       The campaign is that list: reuse the one carrying its name and create it only when it
       is not there, so a second upload of the same campaign does not make a second list. */
    let listId = null;
    {
      const { data: foundList } = await sb.from('lists').select('id').eq('name', labelName).limit(1);
      listId = (foundList && foundList[0] && foundList[0].id) || null;
      if (!listId) {
        const { data: madeList, error: lerr } = await sb.from('lists')
          .insert({ name: labelName, row_count: clean.length }).select('id').single();
        if (lerr) { up.disabled = false; up.textContent = 'ارفع الليدز'; out.textContent = lerr.message; return; }
        listId = madeList && madeList.id;
      }
    }
    let inserted = null, error = null, impRep = null;
    const viaImp = await sb.rpc('crm_import_rows', {
      p_list_id: listId,
      p_rows: clean.map((r) => ({ phone: r.phone_e164 || r.phone, name: r.name || null, project: r.project || null })),
      p_labels: [labelId],
    });
    if (!viaImp.error && viaImp.data) {
      impRep = viaImp.data;
      inserted = (impRep.lead_ids || []).map((id) => ({ id }));
    } else if (viaImp.error && /does not exist|schema cache|PGRST202|42883|no function matches/i.test(viaImp.error.message || '')) {
      ({ data: inserted, error } = await sb.from('leads').insert(rows).select('id, phone_e164'));
      if (error) {
        const plain = rows.map(({ case_owner_id, ...rest }) => rest);
        ({ data: inserted, error } = await sb.from('leads').insert(plain).select('id, phone_e164'));
      }
    } else {
      error = viaImp.error;
    }
    if (error) { up.disabled = false; up.textContent = 'ارفع الليدز'; out.textContent = error.message; return; }
    const newIds = (inserted || []).map((x) => x.id);
    /* the function applies p_labels itself; the second write is the insert path's only */
    if (!impRep && newIds.length) await sb.from('lead_labels').insert(newIds.map((id) => ({ lead_id: id, label_id: labelId, added_by: me.id })));
    let autoNote = '';
    if (newIds.length) {
      const dr2 = await applyLabelDist(newIds, [labelId]);
      if (dr2.assigned) autoNote = ` واتوزّع ${dr2.assigned} منهم على طول`;
      else if (dr2.capped) autoNote = ' (السيلز على الليبل وصلوا السقف، مستنيين في البول)';
      if (dr2.left) autoNote += ` و${dr2.left} مستنيين في البول مفيش سيلز مؤهل خدهم`;
    }
    up.disabled = false; up.textContent = 'ارفع الليدز';
    /* the report is the function's own counts when it ran, the client's when it did not */
    const dropped = (impRep
      ? [impRep.dup_in_db ? 'مكرر ' + impRep.dup_in_db : '', impRep.dup_in_file ? 'مكرر في الملف ' + impRep.dup_in_file : '',
         impRep.blocked ? 'محظور ' + impRep.blocked : '', impRep.bad_number ? 'رقم غلط ' + impRep.bad_number : '']
      : [dupN ? 'مكرر ' + dupN : '', blockedN ? 'محظور ' + blockedN : '', badN ? 'رقم غلط ' + badN : ''])
      .filter(Boolean).join(' · ');
    out.textContent = `اترفع ${newIds.length} ليد على «${labelName}»${autoNote}.` + (dropped ? ` اتشال ${dropped}.` : '');
    campState.sel = new Set();
    setTimeout(() => renderOwnerBody(), 900);
  });
}

async function drawLongTermAdmin(body) {
  await loadStatuses();
  const sellers = leadScopePeople();
  const filter = longTermState.seller;
  const { rows, error } = await longTermRows(filter);
  const names = new Map((ownerState.sellers || []).map((s) => [s.id, s.full_name || s.username || '']));
  /* the design gives these two controls to the head of sales and the owner; a team lead reads
     the row without them, because a control whose write the server always refuses is a trap */
  const canEdit = !!(me && (me.role_code === 'owner' || me.role_code === 'head_of_sales'));

  body.innerHTML = `
    <div class="card">
      <h2>اهتمام مستقبلي</h2>
      <p class="muted">الليدز اللي حالتها اهتمام مستقبلي. السيلز بيشوف بتاعه، والتيم ليدر بيشوف فريقه.</p>
      <label for="lt-seller">السيلز</label>
      <select id="lt-seller">
        <option value="all">كل السيلز</option>
        ${sellers.map((s) => `<option value="${s.id}"${filter === s.id ? ' selected' : ''}>${esc(s.full_name || s.username || '')}</option>`).join('')}
      </select>
      ${searchRowHtml('ltadmin-search', 'ltadmin-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
    </div>
    <div class="card" data-sub="future">
      ${error ? `<p class="msg err">${esc(error.message)}</p>` : (rows.length ? `
        <div class="dbar"><div class="tag"><b>${rows.length}</b> ليد</div></div>
        <div class="dwrap">
          <table class="dtable">
            <thead><tr><th>العميل</th><th>التليفون</th><th>السيلز</th><th>المشروع</th><th>المنطقة</th><th>البادجت</th><th>آخر مكالمة</th><th>محاولات</th><th>متابعة في</th><th>الحالة</th><th>نوت</th><th></th></tr></thead>
            <tbody>
              ${rows.map((l, i) => `
                <tr>
                  <td class="dname"><b>${esc(l.full_name || 'بدون اسم')}</b>${l.is_dnc ? '<span class="chip mini dnc">DND</span>' : ''}</td>
                  <td class="dphone">${esc(l.phone_e164 || '')}</td>
                  <td>${esc(names.get(l.owner_id) || '—')}${sellerStateBadge(l.owner_id)}</td>
                  <td>${esc(l.project || '—')}</td>
                  <td>${esc(l.state.interest_area || '—')}</td>
                  <td>${esc(BUD_TXT(l.state) || '—')}</td>
                  <td>${l.last_attempt_at ? esc(fmtDate(l.last_attempt_at)) : '—'}</td>
                  <td class="num">${l.attempt_count || 0}</td>
                  <td>${canEdit ? `<input type="date" data-f="when" data-lt-date="${i}" value="${l.state.callback_at ? new Date(l.state.callback_at).toISOString().slice(0, 10) : ''}">` : (l.state.callback_at ? esc(fmtDate(l.state.callback_at)) : '—')}${l.state.callback_at && new Date(l.state.callback_at).getTime() < Date.now() ? ` <span class="chip mini dnc" data-chip="passed">${esc(tr('فات'))}</span>` : ''}</td>
                  <td>${canEdit ? `<select data-f="status" data-lt-status="${i}">
                    ${statuses.map((s) => `<option value="${s.code}"${s.code === 'future_potential' ? ' selected' : ''}>${esc(statusName(s))}</option>`).join('')}
                  </select>` : esc((statuses.find((s) => s.code === (l.state.status_code || '')) || {}).name_ar || '—')}</td>
                  <td class="dnote">${canEdit ? `<textarea rows="2" data-f="note" data-lt-note="${i}" placeholder="اكتب نوت">${esc(l.future_note || '')}</textarea>` : esc(l.future_note || '—')}</td>
                  <td>${canEdit ? `<button class="ghost small" type="button" data-open-lead="${esc(l.id)}" data-testid="mp-future-edit">${esc(tr('تعديل'))}</button>` : ''}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<p class="muted">مفيش ليدز اهتمام مستقبلي.</p>')}
    </div>`;

  $('lt-seller').addEventListener('change', (e) => { longTermState.seller = e.target.value; drawLongTermAdmin(body); });
  bindSearch('ltadmin-search', '.dtable tbody tr', 'ltadmin-search-count', body);
  if (!error) wireLongTerm(body, rows, () => drawLongTermAdmin(body));
}

/* ---------- الريسيل ---------- */
async function openResaleForLead(lead) {
  openResalePopup(lead);
}

/* ---------- ويندو حط وحدة، من غير ما يسيب المكالمة ---------- */
function openResalePopup(lead) {
  const old = document.getElementById('rl-pop');
  if (old) old.remove();
  const popPhotos = [];
  const d = document.createElement('div');
  d.id = 'rl-pop';
  d.className = 'pop';
  /* LLD-1067: the unit form answers to #dlg-unit, the name the acceptance row uses, and
     matches the add-client dialog's own #dlg-add-lead. #rl-pop stays on the outer element,
     which is what replaces an earlier popup. */
  d.innerHTML = `<div class="pop-card rl-pop-card" id="dlg-unit">
    <div class="rl-top">
      <h2>حط وحدة للبيع</h2>
      <button type="button" class="rl-plus" id="rlp-x" aria-label="إلغاء">×</button>
    </div>
    <p class="msg">بتضيف وحدة للعميل ${esc(lead.full_name || lead.phone_e164 || '')}. هتتربط بيه كعميل محتمل على الوحدة.</p>
    <div class="row">
      <div><label for="rlp-title">الوحدة</label><input id="rlp-title" placeholder="شقة 120م - بالم هيلز"></div>
      <div><label for="rlp-project">المشروع</label><input id="rlp-project" placeholder="مثال: بالم هيلز"></div>
      <div><label for="rlp-developer">المطور</label><input id="rlp-developer" placeholder="مثال: بالم هيلز ديفيلوبمنت"></div>
    </div>
    <div class="row">
      <div><label for="rlp-area">المنطقة</label><input id="rlp-area" placeholder="مثال: الشيخ زايد"></div>
      <div><label for="rlp-type">النوع</label><input id="rlp-type" placeholder="شقة / فيلا / مكتب"></div>
    </div>
    <div class="row">
      <div><label for="rlp-size">المساحة (م)</label><input id="rlp-size" type="number" min="0" step="1" placeholder="120"></div>
      <div><label for="rlp-beds">غرف</label><input id="rlp-beds" type="number" min="0" step="1" placeholder="3"></div>
    </div>
    <div class="row">
      <div><label for="rlp-price">السعر</label><input id="rlp-price" type="number" min="0" step="1000" placeholder="2500000"></div>
      <div><label for="rlp-pay">الدفع</label>
        <select id="rlp-pay"><option value="">مش محدد</option>${PAYS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
      </div>
    </div>
    <div class="fld" id="rlp-dpwrap" hidden>
      <label for="rlp-dp">المقدم</label>
      <select id="rlp-dp">${DOWN_OPTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
    </div>
    <div class="fld" id="rlp-dpotherwrap" hidden>
      <label for="rlp-dp-other">المقدم بالتفصيل</label>
      <input id="rlp-dp-other" placeholder="مثال: 500 ألف">
    </div>
    <div class="row" id="rlp-dpamt" hidden>
      <div><label for="rlp-dpmin">أقل مقدم (بالجنيه)</label><input id="rlp-dpmin" type="number" min="0" step="1000" placeholder="500000"></div>
      <div><label for="rlp-remain">الباقي (بالجنيه)</label><input id="rlp-remain" type="number" min="0" step="1000" placeholder="بيتحسب لوحده" readonly></div>
    </div>
    <div class="row">
      <div><label for="rlp-finish">التشطيب</label>
        <select id="rlp-finish">${FINISH_OPTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
      </div>
      <div><label for="rlp-rent">الإيجار المتوقع</label><input id="rlp-rent" type="number" min="0" step="500" placeholder="15000"></div>
    </div>
    <div class="row">
      <div><label for="rlp-deliver">ميعاد التسليم</label><input id="rlp-deliver" type="date"></div>
    </div>
    <h3>بيانات صاحب الوحدة</h3>
    <p class="muted">البيانات دي مش بتظهر لباقي السيلز. أي حد عايز يكلم صاحب الوحدة يبعتلك طلب وانت اللي توافق.</p>
    <div class="row">
      <div><label for="rlp-oname">اسم صاحب الوحدة</label><input id="rlp-oname" placeholder="محمد عبد الله"></div>
      <div><label for="rlp-ophone">موبايل صاحب الوحدة</label><input id="rlp-ophone" type="tel" inputmode="tel" placeholder="01..." autocapitalize="none"></div>
    </div>
    <label for="rlp-photos">صور الوحدة</label>
    <input id="rlp-photos" type="file" accept="image/*" multiple>
    <div class="rl-photos" id="rlp-thumbs"></div>
    <label for="rlp-notes">ملاحظات</label>
    <input id="rlp-notes" placeholder="اختياري">
    <button class="primary" id="rlp-save">حط الوحدة</button>
    <button class="ghost" id="rlp-cancel" type="button">إلغاء</button>
    <p id="rlp-out" class="msg" hidden></p>
  </div>`;
  document.body.appendChild(d);

  const close = () => { d.remove(); };
  d.querySelector('#rlp-x').addEventListener('click', close);
  d.querySelector('#rlp-cancel').addEventListener('click', close);

  const redrawThumbs = () => {
    const box = d.querySelector('#rlp-thumbs');
    if (!box) return;
    box.innerHTML = photoStrip(popPhotos, true);
    box.querySelectorAll('[data-photo-del]').forEach((b) => b.addEventListener('click', () => {
      popPhotos.splice(Number(b.dataset.photoDel), 1);
      redrawThumbs();
    }));
  };
  const rlpRemain = () => {
    const price = Number(d.querySelector('#rlp-price').value || 0);
    const min = Number(d.querySelector('#rlp-dpmin').value || 0);
    const rem = d.querySelector('#rlp-remain');
    if (!rem) return;
    rem.value = price > 0 ? String(Math.max(0, price - min)) : '';
  };
  d.querySelector('#rlp-dpmin').addEventListener('input', rlpRemain);
  d.querySelector('#rlp-price').addEventListener('input', rlpRemain);
  /* S-RESALE-06.R1: the remaining amount is computed from the price, never typed */
  d.querySelector('#rlp-pay').addEventListener('change', (e) => {
    const inst = e.target.value === 'installment';
    d.querySelector('#rlp-dpwrap').hidden = !inst;
    d.querySelector('#rlp-dpamt').hidden = !inst;
    if (!inst) {
      d.querySelector('#rlp-dpotherwrap').hidden = true;
      d.querySelector('#rlp-dp').value = '';
      d.querySelector('#rlp-dp-other').value = '';
      d.querySelector('#rlp-dpmin').value = '';
      const rm = d.querySelector('#rlp-remain');
      rm.value = ''; delete rm.dataset.touched;
    }
  });
  d.querySelector('#rlp-dp').addEventListener('change', (e) => {
    d.querySelector('#rlp-dpotherwrap').hidden = e.target.value !== 'other';
  });
  d.querySelector('#rlp-photos').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    toast('بيرفع الصور…');
    const paths = await uploadResalePhotos(files);
    popPhotos.push.apply(popPhotos, paths);
    redrawThumbs();
    if (paths.length) toast('اترفعت ' + paths.length + ' صورة');
  });

  d.querySelector('#rlp-save').addEventListener('click', async () => {
    const btn = d.querySelector('#rlp-save');
    const out = d.querySelector('#rlp-out');
    const val = (id) => { const e = d.querySelector('#' + id); return e ? e.value.trim() : ''; };
    const title = val('rlp-title');
    if (!title) { out.hidden = false; out.className = 'msg err'; out.textContent = 'اكتب اسم الوحدة'; return; }
    btn.disabled = true; btn.textContent = 'بيحفظ…';
    const { data: madeUnit, error: e } = await sb.from('resale_units').insert({
      created_by: me.id,
      created_by_name: me.full_name || me.username || '',
      title,
      project: val('rlp-project') || null,
      developer: val('rlp-developer') || null,
      area: val('rlp-area') || null,
      unit_type: val('rlp-type') || null,
      size_sqm: val('rlp-size') ? Number(val('rlp-size')) : null,
      bedrooms: val('rlp-beds') ? Number(val('rlp-beds')) : null,
      price: val('rlp-price') ? Number(val('rlp-price')) : null,
      payment_type: val('rlp-pay') || null,
      down_payment_code: val('rlp-pay') === 'installment' ? (val('rlp-dp') || null) : null,
      down_payment_other: (val('rlp-pay') === 'installment' && val('rlp-dp') === 'other') ? (val('rlp-dp-other') || null) : null,
      down_payment_min: (val('rlp-pay') === 'installment' && val('rlp-dpmin')) ? Number(val('rlp-dpmin')) : null,
      remaining_amount: (val('rlp-pay') === 'installment' && val('rlp-remain')) ? Number(val('rlp-remain')) : null,
      finish: val('rlp-finish') || null,
      rent_estimate: val('rlp-rent') ? Number(val('rlp-rent')) : null,
      delivery_date: val('rlp-deliver') || null,
      photos: popPhotos,
      notes: val('rlp-notes') || null,
      status: 'available',
    }).select('id').single();
    btn.disabled = false; btn.textContent = 'حط الوحدة';
    if (e) { out.hidden = false; out.className = 'msg err'; out.textContent = e.message; return; }

    const oname = val('rlp-oname');
    const oraw = val('rlp-ophone');
    const ophone = oraw ? (normalizePhone(oraw) || oraw) : null;
    if (oname || ophone) {
      const { error: eo } = await sb.from('resale_unit_owner').insert({
        unit_id: madeUnit.id, owner_name: oname || null, owner_phone: ophone, added_by: me.id,
      });
      if (eo) toast(eo.message, true);
    }
    if (lead && madeUnit) {
      await sb.from('resale_interests').insert({
        unit_id: madeUnit.id,
        lead_id: lead.id,
        client_name: lead.full_name || null,
        client_phone: lead.phone_e164 || null,
        note: 'ريسيل',
        added_by: me.id,
        added_by_name: me.full_name || me.username || '',
      });
    }
    let popCode = '';
    try {
      const { data: cr } = await sb.from('resale_units').select('code').eq('id', madeUnit.id).maybeSingle();
      popCode = (cr && cr.code) || '';
    } catch (_) {}
    close();
    toast(tr('الوحدة اتحطت واتربطت بالعميل') + (popCode ? ' · ' + popCode : ''));
    await refreshAfterResale(lead ? lead.id : null);
  });
}

document.addEventListener('click', (e) => {
  const t = e.target;
  const b = t && t.closest ? t.closest('[data-rl-add]') : null;
  if (!b) return;
  const key = b.dataset.rlAdd;
  const list = sellerState.leads || [];
  const lead = key === 'single' ? list[sellerState.idx] : list[Number(key)];
  if (lead) openResalePopup(lead);
});

async function refreshAfterResale(leadId) {
  try {
    if (sellerState.tab === 'batch') drawList();
    else await loadSellerTab(sellerState.tab);
  } catch (e) { /* ignore */ }
  if (!leadId) return;
  const idx = (sellerState.leads || []).findIndex((l) => l.id === leadId);
  if (idx >= 0) showPanelEl(detEl(idx), leadId);
}

const resaleState = { status: 'all', open: null, form: false, photos: [], forLead: null };

function fmtMoney(v) {
  if (v === null || v === undefined || v === '') return '';
  const n = Number(v);
  if (!isFinite(n)) return '';
  return n.toLocaleString(locale(), { maximumFractionDigits: 0 }) + (String(locale()).indexOf('en') === 0 ? ' EGP' : ' ج.م');
}

const RESALE_STATUS = [['available', 'متاح'], ['reserved', 'محجوز'], ['sold', 'متباع'], ['withdrawn', 'مسحوب']];
const REQ_TXT = { pending: 'مستني', approved: 'اتوافق', declined: 'اترفض' };
const FINISH_OPTS = [['', 'مش محدد'], ['none', 'بدون تشطيب'], ['semi', 'نصف تشطيب'], ['full', 'تشطيب كامل'], ['furnished', 'مفروشة'], ['furnished_ac', 'مفروشة مكيفة'], ['serviced', 'Serviced'], ['ac', 'متشطبة بالتكييفات'], ['kitchen', 'متشطبة بالمطبخ']];
// قيم قديمة اتشالت من اللستة، بتتعرض زي ما هي على الوحدات القديمة
const FINISH_LEGACY = { super: 'سوبر لوكس', ultra: 'الترا لوكس' };
const FINISH_TXT = (v) => (FINISH_OPTS.find((x) => x[0] === v) || [])[1] || FINISH_LEGACY[v] || '';

function dpTxt(code, other) {
  if (!code) return '';
  if (code === 'other') return other || 'أخرى';
  return code + '%';
}

function fmtDayOnly(v) {
  if (!v) return '';
  return crmDay(v + 'T12:00:00');
}

function resalePhotoUrl(path) {
  return sb.storage.from('resale').getPublicUrl(path).data.publicUrl;
}

async function shrinkPhoto(file, maxDim) {
  try {
    if (!file.type || !file.type.startsWith('image/')) return file;
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale));
    const h = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
    return blob && blob.size < file.size ? blob : file;
  } catch (e) { return file; }
}

async function uploadResalePhotos(files) {
  const paths = [];
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) { toast('الصورة كبيرة أوي', true); continue; }
    const blob = await shrinkPhoto(f, 1400);
    const isJpg = (blob.type || '').includes('jpeg');
    const rawExt = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const ext = isJpg ? 'jpg' : (rawExt || 'jpg');
    const path = me.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    const { error } = await sb.storage.from('resale').upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false });
    if (error) { toast(error.message, true); continue; }
    paths.push(path);
  }
  return paths;
}

function photoStrip(paths, withRemove) {
  if (!paths || !paths.length) return '';
  return paths.map((p, i) => `<span class="rl-thumb">
    <a href="${esc(resalePhotoUrl(p))}" target="_blank" rel="noopener"><img src="${esc(resalePhotoUrl(p))}" alt="" loading="lazy"></a>
    ${withRemove ? `<button type="button" class="rl-thumb-x" data-photo-del="${i}" aria-label="شيل">×</button>` : ''}
  </span>`).join('');
}

async function resaleLoad() {
  let q = sb.from('resale_units')
    .select('id, created_by, created_by_name, title, project, area, unit_type, size_sqm, bedrooms, price, payment_type, finish, rent_estimate, delivery_date, photos, notes, status, created_at')
    .order('created_at', { ascending: false });
  if (resaleState.status !== 'all') q = q.eq('status', resaleState.status);
  const { data: units, error } = await q;
  if (error) return { error };

  let ints = [], owners = [], reqs = [];
  const ids = (units || []).map((u) => u.id);
  if (ids.length) {
    const { data } = await sb.from('resale_interests')
      .select('id, unit_id, lead_id, client_name, client_phone, note, added_by, added_by_name, created_at')
      .in('unit_id', ids).order('created_at', { ascending: false });
    ints = data || [];
    const [ow, rq] = await Promise.all([
      sb.from('resale_unit_owner').select('unit_id, owner_name, owner_phone, owner_note').in('unit_id', ids),
      sb.from('contact_requests')
        .select('id, unit_id, requester_id, requester_name, lister_id, status, created_at, decided_by, decided_by_name, decided_at, reminded_at, remind_count')
        .in('unit_id', ids).order('created_at', { ascending: false }),
    ]);
    owners = ow.data || [];
    reqs = rq.data || [];
    /* crm_decide_request records the decider by id, so the name is read from profiles */
    const dIds = [...new Set(reqs.filter((r) => r.decided_by && !r.decided_by_name).map((r) => r.decided_by))];
    if (dIds.length) {
      const { data: ppl } = await sb.from('profiles').select('id, full_name, username').in('id', dIds);
      const dn = new Map((ppl || []).map((p) => [p.id, p.full_name || p.username || '']));
      reqs.forEach((r) => { if (!r.decided_by_name && r.decided_by) r.decided_by_name = dn.get(r.decided_by) || ''; });
    }
  }
  // الكود في كويري لوحده، عشان لو المايجريشن لسه ما اتشغّلش الشاشة تفضل شغالة
  const codes = new Map();
  if (ids.length) {
    const { data: cw } = await sb.from('resale_units').select('id, code').in('id', ids);
    (cw || []).forEach((r) => codes.set(r.id, r.code));
  }
  (units || []).forEach((u) => { u.code = codes.get(u.id) || ''; });
  // المقدم في كويري لوحده، عشان لو الأعمدة لسه ما نزلتش الشاشة تفضل شغالة
  const dps = new Map();
  if (ids.length) {
    let dpRows = null;
    const wide = await sb.from('resale_units')
      .select('id, down_payment_code, down_payment_other, down_payment_min, remaining_amount').in('id', ids);
    if (wide.error) {
      const narrow = await sb.from('resale_units')
        .select('id, down_payment_code, down_payment_other').in('id', ids);
      dpRows = narrow.data;
    } else {
      dpRows = wide.data;
    }
    (dpRows || []).forEach((r) => dps.set(r.id, r));
  }
  return { units: units || [], ints, owners, reqs, dps };
}

function resaleUnitCard(u, ints, i, ctx) {
  const open = resaleState.open === u.id;
  const mine = u.created_by === me.id;
  const canEdit = mine || isBossRole();
  ctx = ctx || {};
  const ownerInfo = ctx.owner || null;
  const myReq = ctx.myReq || null;
  const unitReqs = ctx.reqs || [];
  const canSeeOwner = canEdit || (myReq && myReq.status === 'approved');
  const ownerLine = canSeeOwner
    ? `<div class="lt-meta rl-owner">
        <span class="tag ok">صاحب الوحدة: ${esc((ownerInfo && ownerInfo.owner_name) || '—')}</span>
        ${ownerInfo && ownerInfo.owner_phone ? `<a class="tag" href="tel:${esc(ownerInfo.owner_phone)}">${esc(ownerInfo.owner_phone)}</a>` : ''}
        ${ownerInfo && ownerInfo.owner_note ? `<span class="tag">${esc(ownerInfo.owner_note)}</span>` : ''}
      </div>`
    : (myReq && myReq.status === 'pending')
      ? `<div class="lt-meta">
          <span class="chip mini">مستني موافقة من: ${esc(u.created_by_name || '—')}</span>
          <span class="tag">طلب: ${esc(fmtDate(myReq.created_at))}</span>
          ${myReq.remind_count ? `<span class="tag">فكّرته ${esc(myReq.remind_count)} مرة</span>` : ''}
        </div>
        <div class="lt-meta"><button class="ghost rl-remind" type="button" data-rl-remind="${myReq.id}">فكّره</button></div>`
      : `<div class="lt-meta">
          ${myReq && myReq.status === 'declined' ? '<span class="chip mini dnc">الطلب اترفض</span>' : ''}
          <button class="ghost rl-req" type="button" data-rl-req="${u.id}">${myReq ? 'اطلب تاني' : 'اطلب بيانات صاحب الوحدة'}</button>
        </div>`;
  const st = (RESALE_STATUS.find((s) => s[0] === u.status) || ['', u.status])[1];
  const bits = [u.project, u.area, u.unit_type, u.size_sqm ? u.size_sqm + ' م' : '', u.bedrooms ? u.bedrooms + ' غرف' : '', FINISH_TXT(u.finish)]
    .filter(Boolean).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
  const dp = ctx.dp || null;
  const extra = [
    (dp && dp.down_payment_code) ? `<span class="tag">المقدم: ${esc(dpTxt(dp.down_payment_code, dp.down_payment_other))}</span>` : '',
    (dp && dp.down_payment_min) ? `<span class="tag">أقل مقدم: ${esc(fmtMoney(dp.down_payment_min))}</span>` : '',
    (dp && dp.remaining_amount) ? `<span class="tag">الباقي: ${esc(fmtMoney(dp.remaining_amount))}</span>` : '',
    u.rent_estimate ? `<span class="tag">إيجار متوقع: ${esc(fmtMoney(u.rent_estimate))}</span>` : '',
    u.delivery_date ? `<span class="tag">تسليم: ${esc(fmtDayOnly(u.delivery_date))}</span>` : '',
  ].join('');
  return `<li class="item rl-item">
    <div class="rl-head" data-rl-open="${u.id}">
      <b>${esc(u.title)}</b>
      ${u.code ? `<span class="tag rl-code">${esc(u.code)}</span>` : ''}
      <span class="chip mini${u.status === 'available' ? '' : ' dnc'}">${esc(st)}</span>
      ${u.price ? `<span class="tag">${esc(fmtMoney(u.price))}</span>` : ''}
      <span class="tag">${ints.length} عميل محتمل</span>
    </div>
    <div class="lt-meta">${bits}</div>
    ${extra ? `<div class="lt-meta">${extra}</div>` : ''}
    <div class="lt-meta">
      <span class="tag">حاططها: ${esc(u.created_by_name || '—')}</span>
      <span class="tag">${esc(fmtDate(u.created_at))}</span>
    </div>
    ${ownerLine}
    ${u.photos && u.photos.length ? `<div class="rl-photos">${photoStrip(u.photos, false)}</div>` : ''}
    ${u.notes ? `<p class="muted">${esc(u.notes)}</p>` : ''}
    ${open ? `
      <div class="rl-open">
        ${canEdit ? `<div class="ltctl">
          <div>
            <label for="rl-st-${i}">حالة الوحدة</label>
            <select id="rl-st-${i}" data-rl-status="${u.id}">
              ${RESALE_STATUS.map(([v, t]) => `<option value="${v}"${v === u.status ? ' selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
        </div>` : ''}
        ${canEdit ? `<label for="rl-addph-${i}">ضيف صور</label>
        <input id="rl-addph-${i}" type="file" accept="image/*" multiple data-rl-addphotos="${u.id}">` : ''}
        ${canEdit ? `<h3>بيانات صاحب الوحدة</h3>
        <div class="row">
          <div><label for="rl-own-${i}">اسم صاحب الوحدة</label><input id="rl-own-${i}" value="${esc((ownerInfo && ownerInfo.owner_name) || '')}" placeholder="محمد عبد الله"></div>
          <div><label for="rl-owp-${i}">موبايل صاحب الوحدة</label><input id="rl-owp-${i}" type="tel" inputmode="tel" autocapitalize="none" value="${esc((ownerInfo && ownerInfo.owner_phone) || '')}" placeholder="01..."></div>
        </div>
        <button class="ghost" type="button" data-rl-ownsave="${u.id}" data-i="${i}">حفظ بيانات صاحب الوحدة</button>
        <h3>طلبات بيانات صاحب الوحدة</h3>
        ${unitReqs.length ? `<ul class="plain">${unitReqs.map((r) => `<li class="item">
          <b>${esc(r.requester_name || '—')}</b>
          <span class="chip mini${r.status === 'approved' ? ' ok' : r.status === 'declined' ? ' dnc' : ''}">${esc(REQ_TXT[r.status] || r.status)}</span>
          <br><span class="tag">طلب: ${esc(fmtDate(r.created_at))}</span>
          ${r.status === 'pending'
            ? `<div class="actions"><button class="primary" type="button" data-rl-ok="${r.id}">وافق</button><button class="ghost" type="button" data-rl-no="${r.id}">ارفض</button></div>`
            : `<br><span class="tag">${esc(REQ_TXT[r.status] || r.status)}: ${esc(r.decided_by_name || '—')} · ${esc(fmtDate(r.decided_at))}</span>`}
        </li>`).join('')}</ul>` : '<p class="muted">مفيش طلبات على الوحدة دي.</p>'}` : ''}
        <h3>عملاء محتملين</h3>
        ${ints.length ? `<ul class="plain">${ints.map((c) => `
          <li class="item">
            <b>${esc(c.client_name || 'بدون اسم')}</b> <span class="tag">${esc(c.client_phone || '')}</span>
            ${c.note ? `<br><span class="tag">${esc(c.note)}</span>` : ''}
            <br><span class="tag">${esc(c.added_by_name || '—')} · ${esc(fmtDate(c.created_at))}</span>
          </li>`).join('')}</ul>` : '<p class="muted">مفيش عملاء على الوحدة دي.</p>'}
        <div class="rl-add">
          <div class="row">
            <div><label for="rl-cn-${i}">اسم العميل</label><input id="rl-cn-${i}" placeholder="أحمد محمد"></div>
            <div><label for="rl-cp-${i}">موبايله</label><input id="rl-cp-${i}" type="tel" inputmode="tel" placeholder="01..." autocapitalize="none"></div>
          </div>
          <label for="rl-note-${i}">ملاحظة</label>
          <input id="rl-note-${i}" placeholder="اختياري">
          <button class="primary" data-rl-attach="${u.id}" data-i="${i}" data-testid="rl-add">ضيف العميل</button>
        </div>
      </div>` : ''}
  </li>`;
}

async function drawResale(which, body) {
  const el = which === 'seller' ? $('seller') : body;
  const paint = (html) => {
    if (which === 'seller') { el.innerHTML = shell('resale', html, 'seller'); bindRail((k) => loadSellerTab(k)); }
    else el.innerHTML = html;
  };
  const { units, ints, owners, reqs, dps, error } = await resaleLoad();
  /* LLD-1122 and LLD-779: the figure is the whole inventory and does not move when the
     status filter narrows the list, so a filtered view never reads as a smaller inventory. */
  const { count: unitTotal } = await sb.from('resale_units').select('id', { count: 'exact', head: true });
  const inventory = (unitTotal === null || unitTotal === undefined) ? units.length : unitTotal;
  if (error) {
    paint(`<div class="card"><p class="msg err">${esc(error.message)}</p></div>`);
    return;
  }
  const byUnit = new Map();
  ints.forEach((c) => { if (!byUnit.has(c.unit_id)) byUnit.set(c.unit_id, []); byUnit.get(c.unit_id).push(c); });
  const ownerByUnit = new Map();
  (owners || []).forEach((o) => ownerByUnit.set(o.unit_id, o));
  const reqsByUnit = new Map();
  const myReqByUnit = new Map();
  (reqs || []).forEach((r) => {
    if (!reqsByUnit.has(r.unit_id)) reqsByUnit.set(r.unit_id, []);
    reqsByUnit.get(r.unit_id).push(r);
    if (r.requester_id === me.id && !myReqByUnit.has(r.unit_id)) myReqByUnit.set(r.unit_id, r);
  });
  const isBoss = isBossRole();
  const waiting = (reqs || []).filter((r) => r.status === 'pending' && (isBoss || r.lister_id === me.id));

  paint(`
    <div class="card" id="screen-resale">
      <div class="rl-top">
        <div class="rl-top-txt">
          <h1>ريسيل</h1>
          <p class="muted">وحدات للبيع من كل السيلز. أي حد يحط وحدة، وكل الناس تشوفها وتحط عليها عميل محتمل.</p>
        </div>
        <button type="button" class="primary rl-add" id="rl-new">${resaleState.form ? 'إلغاء' : 'حط وحدة جديدة'}</button>
      </div>
      <div class="row">
        <div>
          <label for="rl-filter">اعرض</label>
          <select id="rl-filter">
            <option value="all"${resaleState.status === 'all' ? ' selected' : ''}>كل الوحدات</option>
            ${RESALE_STATUS.map(([v, t]) => `<option value="${v}"${resaleState.status === v ? ' selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="tag" data-t="count"><b>${inventory}</b> وحدة${resaleState.status === 'all' ? '' : ' · ' + units.length + ' معروضين'}${resaleState.status === 'all' ? '' : ' من ' + inventory}</div>
      </div>
    </div>

    ${waiting.length ? `<div class="card rl-wait">
      <h2>طلبات مستنية موافقتك (${waiting.length})</h2>
      <ul class="plain">${waiting.map((r) => {
        const wu = units.find((x) => x.id === r.unit_id);
        return `<li class="item">
          <b>${esc(r.requester_name || '—')}</b> <span class="tag">${esc(wu ? wu.title : '')}</span>
          <br><span class="tag">طلب: ${esc(fmtDate(r.created_at))}</span>
          <div class="actions"><button class="primary" type="button" data-rl-ok="${r.id}">وافق</button><button class="ghost" type="button" data-rl-no="${r.id}">ارفض</button></div>
        </li>`;
      }).join('')}</ul>
    </div>` : ''}

    ${resaleState.form ? `<div class="card">
      <h2>حط وحدة للبيع</h2>
      ${resaleState.forLead ? `<p class="msg">بتضيف وحدة للعميل ${esc(resaleState.forLead.name || resaleState.forLead.phone)}. هتتربط بيه كعميل محتمل على الوحدة.</p>` : ''}
      <div class="row">
        <div><label for="rl-title">الوحدة</label><input id="rl-title" placeholder="شقة 120م - بالم هيلز"></div>
        <div><label for="rl-project">المشروع</label><input id="rl-project" placeholder="مثال: بالم هيلز"></div>
        <div><label for="rl-developer">المطور</label><input id="rl-developer" placeholder="مثال: بالم هيلز ديفيلوبمنت"></div>
      </div>
      <div class="row">
        <div><label for="rl-area">المنطقة</label><input id="rl-area" placeholder="مثال: الشيخ زايد"></div>
        <div><label for="rl-type">النوع</label><input id="rl-type" placeholder="شقة / فيلا / مكتب"></div>
      </div>
      <div class="row">
        <div><label for="rl-size">المساحة (م)</label><input id="rl-size" type="number" min="0" step="1" placeholder="120"></div>
        <div><label for="rl-beds">غرف</label><input id="rl-beds" type="number" min="0" step="1" placeholder="3"></div>
      </div>
      <div class="row">
        <div><label for="rl-price">السعر</label><input id="rl-price" type="number" min="0" step="1000" placeholder="2500000"></div>
        <div><label for="rl-pay">الدفع</label>
          <select id="rl-pay"><option value="">مش محدد</option>${PAYS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
        </div>
      </div>
      <div class="fld" id="rl-dpwrap" hidden>
        <label for="rl-dp">المقدم</label>
        <select id="rl-dp">${DOWN_OPTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
      </div>
      <div class="fld" id="rl-dpotherwrap" hidden>
        <label for="rl-dp-other">المقدم بالتفصيل</label>
        <input id="rl-dp-other" placeholder="مثال: 500 ألف">
      </div>
      <div class="row" id="rl-dpamt" hidden>
        <div><label for="rl-dpmin">أقل مقدم (بالجنيه)</label><input id="rl-dpmin" type="number" min="0" step="1000" placeholder="500000"></div>
        <div><label for="rl-remain">الباقي (بالجنيه)</label><input id="rl-remain" type="number" min="0" step="1000" placeholder="بيتحسب لوحده" readonly></div>
      </div>
      <div class="row">
        <div><label for="rl-finish">التشطيب</label>
          <select id="rl-finish">${FINISH_OPTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
        </div>
        <div><label for="rl-rent">الإيجار المتوقع</label><input id="rl-rent" type="number" min="0" step="500" placeholder="15000"></div>
      </div>
      <div class="row">
        <div><label for="rl-deliver">ميعاد التسليم</label><input id="rl-deliver" type="date"></div>
      </div>
      <h3>بيانات صاحب الوحدة</h3>
      <p class="muted">البيانات دي مش بتظهر لباقي السيلز. أي حد عايز يكلم صاحب الوحدة يبعتلك طلب وانت اللي توافق.</p>
      <div class="row">
        <div><label for="rl-oname">اسم صاحب الوحدة</label><input id="rl-oname" placeholder="محمد عبد الله"></div>
        <div><label for="rl-ophone">موبايل صاحب الوحدة</label><input id="rl-ophone" type="tel" inputmode="tel" placeholder="01..." autocapitalize="none"></div>
      </div>
      <label for="rl-photos">صور الوحدة</label>
      <input id="rl-photos" type="file" accept="image/*" multiple>
      <div class="rl-photos" id="rl-thumbs">${photoStrip(resaleState.photos, true)}</div>
      <label for="rl-notes">ملاحظات</label>
      <input id="rl-notes" placeholder="اختياري">
      <button class="primary" id="rl-save">حط الوحدة</button>
      <p id="rl-out" class="msg" hidden></p>
    </div>` : ''}

    <div class="card">
      <h2>الوحدات (${units.length})</h2>
      ${units.length ? `<ul class="plain">${units.map((u, i) => resaleUnitCard(u, byUnit.get(u.id) || [], i, { owner: ownerByUnit.get(u.id), myReq: myReqByUnit.get(u.id), reqs: reqsByUnit.get(u.id) || [], dp: dps.get(u.id) })).join('')}</ul>`
        : '<p class="muted">مفيش وحدات معروضة. أول واحدة تحطها هتظهر هنا لكل السيلز.</p>'}
    </div>`);

  $('rl-new').addEventListener('click', () => { resaleState.form = !resaleState.form; resaleState.photos = []; if (!resaleState.form) resaleState.forLead = null; drawResale(which, body); });

  const photoInput = $('rl-photos');
  if (photoInput) {
    const redrawThumbs = () => {
      const box = $('rl-thumbs');
      if (!box) return;
      box.innerHTML = photoStrip(resaleState.photos, true);
      box.querySelectorAll('[data-photo-del]').forEach((b) => b.addEventListener('click', () => {
        resaleState.photos.splice(Number(b.dataset.photoDel), 1);
        redrawThumbs();
      }));
    };
    photoInput.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      toast('بيرفع الصور…');
      const paths = await uploadResalePhotos(files);
      resaleState.photos = resaleState.photos.concat(paths);
      redrawThumbs();
      if (paths.length) toast('اترفعت ' + paths.length + ' صورة');
    });
  }

  el.querySelectorAll('[data-rl-addphotos]').forEach((inp) => {
    inp.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const unitId = inp.dataset.rlAddphotos;
      const unit = units.find((x) => x.id === unitId);
      toast('بيرفع الصور…');
      const paths = await uploadResalePhotos(files);
      if (!paths.length) return;
      const merged = (unit && unit.photos ? unit.photos : []).concat(paths);
      const { error: e2 } = await sb.from('resale_units').update({ photos: merged }).eq('id', unitId);
      if (e2) return toast(e2.message, true);
      toast('اترفعت ' + paths.length + ' صورة');
      drawResale(which, body);
    });
  });
  $('rl-filter').addEventListener('change', (e) => { resaleState.status = e.target.value; drawResale(which, body); });

  const rlPay = $('rl-pay');
  if (rlPay) {
    const rlRemain = () => {
      const price = Number($('rl-price').value || 0);
      const min = Number($('rl-dpmin').value || 0);
      const rem = $('rl-remain');
      if (!rem) return;
      rem.value = price > 0 ? String(Math.max(0, price - min)) : '';
    };
    $('rl-dpmin').addEventListener('input', rlRemain);
    $('rl-price').addEventListener('input', rlRemain);
    /* S-RESALE-06.R1: computed, never typed */
    rlPay.addEventListener('change', (e) => {
      const inst = e.target.value === 'installment';
      $('rl-dpwrap').hidden = !inst;
      $('rl-dpamt').hidden = !inst;
      if (!inst) {
        $('rl-dpotherwrap').hidden = true;
        $('rl-dp').value = '';
        $('rl-dp-other').value = '';
        $('rl-dpmin').value = '';
        const rm = $('rl-remain');
        rm.value = ''; delete rm.dataset.touched;
      }
    });
    $('rl-dp').addEventListener('change', (e) => { $('rl-dpotherwrap').hidden = e.target.value !== 'other'; });
  }

  const saveBtn = $('rl-save');
  if (saveBtn) saveBtn.addEventListener('click', async () => {
    const title = $('rl-title').value.trim();
    if (!title) return toast('اكتب اسم الوحدة', true);
    const btn = $('rl-save');
    btn.disabled = true; btn.textContent = 'بيحفظ…';
    const out = $('rl-out');
    const { data: madeUnit, error: e } = await sb.from('resale_units').insert({
      created_by: me.id,
      created_by_name: me.full_name || me.username || '',
      title,
      project: $('rl-project').value.trim() || null,
      developer: ($('rl-developer') || {}).value ? $('rl-developer').value.trim() || null : null,
      area: $('rl-area').value.trim() || null,
      unit_type: $('rl-type').value.trim() || null,
      size_sqm: $('rl-size').value ? Number($('rl-size').value) : null,
      bedrooms: $('rl-beds').value ? Number($('rl-beds').value) : null,
      price: $('rl-price').value ? Number($('rl-price').value) : null,
      payment_type: $('rl-pay').value || null,
      down_payment_code: $('rl-pay').value === 'installment' ? ($('rl-dp').value || null) : null,
      down_payment_other: ($('rl-pay').value === 'installment' && $('rl-dp').value === 'other') ? ($('rl-dp-other').value.trim() || null) : null,
      down_payment_min: ($('rl-pay').value === 'installment' && $('rl-dpmin').value) ? Number($('rl-dpmin').value) : null,
      remaining_amount: ($('rl-pay').value === 'installment' && $('rl-remain').value) ? Number($('rl-remain').value) : null,
      finish: $('rl-finish').value || null,
      rent_estimate: $('rl-rent').value ? Number($('rl-rent').value) : null,
      delivery_date: $('rl-deliver').value || null,
      photos: resaleState.photos,
      notes: $('rl-notes').value.trim() || null,
      status: 'available',
    }).select('id').single();
    btn.disabled = false; btn.textContent = 'حط الوحدة';
    if (e) { out.hidden = false; out.className = 'msg err'; out.textContent = e.message; return; }

    if (madeUnit) {
      const oname = $('rl-oname').value.trim();
      const oraw = $('rl-ophone').value.trim();
      const ophone = oraw ? (normalizePhone(oraw) || oraw) : null;
      if (oname || ophone) {
        const { error: eo } = await sb.from('resale_unit_owner').insert({
          unit_id: madeUnit.id,
          owner_name: oname || null,
          owner_phone: ophone,
          added_by: me.id,
        });
        if (eo) toast(eo.message, true);
      }
    }

    if (resaleState.forLead && madeUnit) {
      const fl = resaleState.forLead;
      await sb.from('resale_interests').insert({
        unit_id: madeUnit.id,
        lead_id: fl.id,
        client_name: fl.name || null,
        client_phone: fl.phone || null,
        note: 'ريسيل',
        added_by: me.id,
        added_by_name: me.full_name || me.username || '',
      });
      resaleState.forLead = null;
    }
    let newCode = '';
    try {
      const { data: cr } = await sb.from('resale_units').select('code').eq('id', madeUnit.id).maybeSingle();
      newCode = (cr && cr.code) || '';
    } catch (_) {}
    toast(tr('الوحدة اتحطت') + (newCode ? ' · ' + newCode : ''));
    resaleState.open = null;
    resaleState.form = false;
    resaleState.photos = [];
    drawResale(which, body);
  });

  el.querySelectorAll('[data-rl-open]').forEach((h) => {
    h.addEventListener('click', () => {
      const id = h.dataset.rlOpen;
      resaleState.open = resaleState.open === id ? null : id;
      drawResale(which, body);
    });
  });

  el.querySelectorAll('[data-rl-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      const { error: e } = await sb.from('resale_units').update({ status: sel.value }).eq('id', sel.dataset.rlStatus);
      if (e) return toast(e.message, true);
      toast('اتغيرت حالة الوحدة');
      drawResale(which, body);
    });
  });

  el.querySelectorAll('[data-rl-attach]').forEach((b) => {
    b.addEventListener('click', async () => {
      const i = b.dataset.i;
      const unitId = b.dataset.rlAttach;
      const name = $('rl-cn-' + i).value.trim();
      const raw = $('rl-cp-' + i).value.trim();
      const note = $('rl-note-' + i).value.trim();
      if (!name && !raw) return toast('اكتب اسم العميل أو رقمه', true);
      let phone = '';
      if (raw) {
        phone = normalizePhone(raw);
        if (!phone) return toast('الرقم مش صح', true);
      }
      let lead_id = null;
      if (phone) {
        const { data: found } = await sb.from('leads').select('id').eq('phone_e164', phone).maybeSingle();
        if (found) lead_id = found.id;
      }
      b.disabled = true; b.textContent = 'بيضيف…';
      const { error: e } = await sb.from('resale_interests').insert({
        unit_id: unitId,
        lead_id,
        client_name: name || null,
        client_phone: phone || raw || null,
        note: note || null,
        added_by: me.id,
        added_by_name: me.full_name || me.username || '',
      });
      b.disabled = false; b.textContent = 'ضيف العميل';
      if (e) return toast(e.message, true);
      toast(lead_id ? 'اتضاف ومتربط بليد عندك' : 'اتضاف على الوحدة');
      drawResale(which, body);
    });
  });

  const decide = async (id, status) => {
    /* S-REQ-02.R2: crm_decide_request is the only path that decides a request; it refuses
       a second decision with refused:second_decision and notifies the requester itself. */
    const { error: e } = await sb.rpc('crm_decide_request', { p_request_id: id, p_approve: status === 'approved' });
    if (e) {
      if (/second_decision|refused/i.test(e.message || '')) return toast(tr('الريكوست ده اترد عليه خلاص'), true, 'err.second_decision');
      return toast(e.message || 'مش عارف أرد على الطلب', true);
    }
    toast(status === 'approved' ? 'اتوافق على الطلب' : 'اترفض الطلب');
    drawResale(which, body);
  };
  el.querySelectorAll('[data-rl-ok]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rlOk, 'approved')));
  el.querySelectorAll('[data-rl-no]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rlNo, 'declined')));

  el.querySelectorAll('[data-rl-req]').forEach((b) => b.addEventListener('click', async () => {
    const unitId = b.dataset.rlReq;
    const un = units.find((x) => x.id === unitId);
    b.disabled = true;
    const { error: e } = await sb.from('contact_requests').insert({
      unit_id: unitId,
      requester_id: me.id,
      requester_name: me.full_name || me.username || '',
      lister_id: un ? un.created_by : null,
    });
    b.disabled = false;
    if (e) return toast(e.code === '23505' ? 'انت عملت طلب قبل كده ومستني الموافقة' : e.message, true);
    toast('الطلب اتبعت لصاحب الوحدة والتيم ليدر');
    drawResale(which, body);
  }));

  el.querySelectorAll('[data-rl-remind]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    const { error: e } = await sb.rpc('remind_contact_request', { p_id: b.dataset.rlRemind });
    b.disabled = false;
    if (e) return toast(e.message, true);
    toast('اتبعت تذكير للبياع اللي حاطط الوحدة');
    drawResale(which, body);
  }));

  el.querySelectorAll('[data-rl-ownsave]').forEach((b) => b.addEventListener('click', async () => {
    const i = b.dataset.i;
    const unitId = b.dataset.rlOwnsave;
    const name = $('rl-own-' + i).value.trim();
    const raw = $('rl-owp-' + i).value.trim();
    const phone = raw ? (normalizePhone(raw) || raw) : null;
    b.disabled = true;
    const { error: e } = await sb.from('resale_unit_owner').upsert({
      unit_id: unitId,
      owner_name: name || null,
      owner_phone: phone,
      added_by: me.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'unit_id' });
    b.disabled = false;
    if (e) return toast(e.message, true);
    toast('اتحفظت بيانات صاحب الوحدة');
    drawResale(which, body);
  }));
}

/* ---------- بوب الريكوستات أول ما يفتح ---------- */
/* S-REQ-02: once per session, not once per page load - the flag survives a reload in the same
   tab and is gone when the tab is */
let reqPopupShown = (() => { try { return sessionStorage.getItem('crm_reqpop') === '1'; } catch (_) { return false; } })();

async function maybeShowReqPopup() {
  if (reqPopupShown || !me || !me.id) return;
  reqPopupShown = true;
  try { sessionStorage.setItem('crm_reqpop', '1'); } catch (_) { /* private mode still shows it once */ }
  try {
    const boss = isBossRole();
    let q = sb.from('contact_requests').select('id, unit_id, requester_name, created_at, reminded_at, remind_count').eq('status', 'pending');
    if (!boss) q = q.eq('lister_id', me.id);
    const { data, error } = await q.order('created_at', { ascending: false }).limit(20);
    if (error || !data || !data.length) return;
    const ids = [...new Set(data.map((r) => r.unit_id))];
    let units = [];
    if (ids.length) {
      const { data: us } = await sb.from('resale_units').select('id, title').in('id', ids);
      units = us || [];
    }
    const un = new Map(units.map((u) => [u.id, u]));
    const old = document.getElementById('rq-pop');
    if (old) old.remove();
    const d = document.createElement('div');
    d.id = 'rq-pop';
    d.className = 'pop';
    d.innerHTML = `<div class="pop-card rq-pop-card">
      <div class="rl-top">
        <h2>طلبات مستنية موافقتك (${data.length})</h2>
        <button type="button" class="rl-plus" id="rqp-x" aria-label="إلغاء">×</button>
      </div>
      <ul class="plain">${data.map((r) => {
        const u = un.get(r.unit_id);
        return `<li class="item" data-rqp="${r.id}">
          <b>${esc(r.requester_name || '—')}</b> <span class="tag">${esc(u ? u.title : '')}</span>
          <br><span class="tag">طلب: ${esc(fmtDate(r.created_at))}</span>
          ${r.remind_count ? `<br><span class="tag">فكّرك ${esc(r.remind_count)} مرة · ${esc(fmtDate(r.reminded_at))}</span>` : ''}
          <div class="actions"><button class="primary" type="button" data-rqp-ok="${r.id}">وافق</button><button class="ghost" type="button" data-rqp-no="${r.id}">ارفض</button></div>
        </li>`;
      }).join('')}</ul>
      <button class="ghost" id="rqp-close" type="button">تمام</button>
    </div>`;
    document.body.appendChild(d);
    const close = () => { d.remove(); markReqBadge(); };
    d.querySelector('#rqp-x').addEventListener('click', close);
    d.querySelector('#rqp-close').addEventListener('click', close);
    const decide = async (id, status, btn) => {
      btn.disabled = true;
      /* S-REQ-02.R2: the popup decides through crm_decide_request like every other path */
      const { error: e } = await sb.rpc('crm_decide_request', { p_request_id: id, p_approve: status === 'approved' });
      if (e) {
        btn.disabled = false;
        return /second_decision|refused/i.test(e.message || '')
          ? toast(tr('الريكوست ده اترد عليه خلاص'), true, 'err.second_decision')
          : toast(e.message, true);
      }
      const li = d.querySelector('[data-rqp="' + id + '"]');
      if (li) li.remove();
      toast(status === 'approved' ? 'اتوافق على الطلب' : 'اترفض الطلب');
      if (!d.querySelector('[data-rqp]')) {
        d.remove();
        markReqBadge();
        if (which === 'owner' && ownerState.tab === 'requests') renderOwnerBody();
      }
    };
    var which = (isBossRole()) ? 'owner' : 'seller';
    d.querySelectorAll('[data-rqp-ok]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rqpOk, 'approved', b)));
    d.querySelectorAll('[data-rqp-no]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rqpNo, 'declined', b)));
  } catch (e) { /* ignore */ }
}

/* ---------- تاب الريكوستات ---------- */
const REQ_TXT_SHORT = REQ_TXT;

/* ---------- معرفة: هيكل التابات الداخلية ---------- */
const SV_TABS = [
  ['map', 'خريطة'],
  ['res_res', 'مشاريع — سكني', [
    ['coastal', 'Coastal', [['redsea', 'Red sea'], ['northcoast', 'North coast']]],
    ['firsthome', 'First home', [['east', 'East', [['sixth', 'التجمع السادس'], ['fifth', 'التجمع الخامس'], ['mostakbal', 'مستقبل سيتي'], ['capital', 'العاصمة'], ['newhelio', 'نيو هليوبوليس']]], ['west', 'West', [['newzayed', 'نيو زايد'], ['oldzayed', 'اولد زايد'], ['north_exp', 'التوسعات الشمالية'], ['east_exp', 'التوسعات الشرقية'], ['newoctober', 'اكتوبر الجديدة'], ['wahat', 'الواحات'], ['ahwaad', 'الاحواض']]]]],
  ]],
  ['res_com', 'مشاريع — تجاري'],
  ['devs', 'Developers'],
];
const svState = { path: ['map'], map: null };

const MAP_AREAS = [
  ['الشيخ زايد', 'Sheikh Zayed', 30.0136, 30.9770],
  ['نيو زايد', 'New Zayed', 30.0500, 30.9300],
  ['التوسعات الشمالية', 'North expansions', 30.0700, 30.9500],
  ['التوسعات الشرقية', 'East expansions', 30.0200, 31.0100],
  ['اكتوبر الجديدة', 'New October', 29.9300, 30.8500],
  ['الاحواض', 'El Ahwaad', 29.9700, 30.9200],
  ['الواحات', 'Wahat', 29.9000, 30.7000],
  ['التجمع الخامس', 'Fifth Settlement', 30.0080, 31.4800],
  ['التجمع السادس', 'Sixth Settlement', 30.0000, 31.4300],
  ['مستقبل سيتي', 'Mostakbal City', 30.0200, 31.5500],
  ['العاصمة الإدارية', 'New Capital', 30.0130, 31.7440],
  ['نيو هليوبوليس', 'New Heliopolis', 30.1300, 31.4500],
  ['North coast', 'North coast', 30.9900, 28.7500],
  ['Red sea', 'Red sea', 29.6000, 32.3000],
];

const MAP_PROJECTS = [
  ['بالم هيلز اكتوبر', 'Palm Hills October', 'Palm Hills', 'اكتوبر', 29.9720, 30.9200],
  ['بالم هيلز نيو كايرو', 'Palm Hills New Cairo', 'Palm Hills', 'التجمع الخامس', 30.0250, 31.5050],
  ['بالم فالي', 'Palm Valley', 'Palm Hills', 'الشيخ زايد', 30.0400, 30.9400],
  ['هايسندا باي', 'Hacienda Bay', 'Palm Hills', 'North coast', 31.0300, 28.7000],
  ['سوديك ويست', 'SODIC West', 'SODIC', 'الشيخ زايد', 30.0350, 30.9500],
  ['فيليت', 'Villette', 'SODIC', 'التجمع الخامس', 30.0050, 31.4900],
  ['ايستاون', 'Eastown', 'SODIC', 'التجمع الخامس', 30.0150, 31.4700],
  ['ماونتن فيو آي سيتي اكتوبر', 'Mountain View iCity October', 'Mountain View', 'اكتوبر', 29.9550, 30.8800],
  ['ماونتن فيو آي سيتي نيو كايرو', 'Mountain View iCity New Cairo', 'Mountain View', 'التجمع الخامس', 30.0300, 31.5200],
  ['ماونتن فيو راس الحكمة', 'Mountain View Ras El Hekma', 'Mountain View', 'North coast', 31.2000, 27.9000],
  ['ماونتن فيو السخنة', 'Mountain View Sokhna', 'Mountain View', 'Red sea', 29.5800, 32.3200],
  ['هايد بارك', 'Hyde Park', 'Hyde Park', 'التجمع الخامس', 30.0300, 31.4700],
  ['ميفيدا', 'Mivida', 'Emaar', 'التجمع الخامس', 30.0200, 31.5000],
  ['مراسي', 'Marassi', 'Emaar', 'North coast', 30.9900, 28.7500],
  ['كايرو فيستيفال سيتي', 'Cairo Festival City', 'Al Futtaim', 'التجمع الخامس', 30.0300, 31.4000],
  ['مدينتي', 'Madinaty', 'Talaat Moustafa', 'شرق القاهرة', 30.0900, 31.6300],
  ['الرحاب', 'Al Rehab', 'Talaat Moustafa', 'شرق القاهرة', 30.0600, 31.4800],
  ['تاج سيتي', 'Taj City', 'Madinet Nasr', 'شرق القاهرة', 30.0700, 31.4000],
  ['ساراي', 'Sarai', 'Madinet Nasr', 'شرق القاهرة', 30.0900, 31.5500],
  ['بلوم فيلدز', 'Bloomfields', 'Tatweer Misr', 'التجمع الخامس', 30.0450, 31.5300],
  ['فوكا باي', 'Fouka Bay', 'Tatweer Misr', 'North coast', 31.1000, 28.4000],
  ['ال بوسكو', 'IL Bosco', 'Misr Italia', 'التجمع الخامس', 30.0400, 31.4900],
  ['او ويست', 'O West', 'Orascom', 'اكتوبر', 29.9300, 30.9000],
  ['سيتي ايدج', 'City Edge', 'City Edge', 'اكتوبر', 29.9600, 30.8700],
  ['جيفايرا', 'Jefaira', 'Inertia', 'North coast', 31.0500, 28.6000],
  ['سي شل', 'Seashell', 'Misr Italia', 'North coast', 31.2200, 27.8500],
  ['تلال', 'Telal', 'Rooya', 'North coast', 31.0000, 28.6800],
  ['تلال السخنة', 'Telal Sokhna', 'Rooya', 'Red sea', 29.6000, 32.3000],
  ['لافيستا كاسكادا', 'La Vista Cascada', 'La Vista', 'Red sea', 29.5500, 32.3500],
  ['ستيلا دي ماري', 'Stella Di Mare', 'Stella', 'Red sea', 29.9000, 32.5000],
];

const EGYPT_BOUNDS = [[22.0, 24.6], [31.8, 36.9]];
const canEditMap = () => isBossRole();

const knState = { node: '', page: null, files: [], editing: false };

async function drawKnowledgeNode(body, nodeKey, nodeTitle) {
  const canEdit = isBossRole();
  knState.node = nodeKey;
  let page = null;
  let files = [];
  try {
    const { data } = await sb.from('knowledge_pages').select('*').eq('node_key', nodeKey).maybeSingle();
    page = data || null;
  } catch (_) {}
  try {
    const { data } = await sb.from('knowledge_files').select('id, node_key, name, mime, byte_size, created_at').eq('node_key', nodeKey).order('created_at', { ascending: false });
    files = data || [];
  } catch (_) {}
  knState.page = page;
  knState.files = files;

  const bodyTxt = (page && page.body) || '';
  const bodyHtml = bodyTxt
    ? esc(bodyTxt).replace(/\n/g, '<br>')
    : '<p class="muted">مفيش محتوى هنا لسه.</p>';

  const filesHtml = files.length ? `<ul class="plain knfiles">${files.map((f) => `
    <li class="item">
      <b>${esc(f.name)}</b> <span class="tag">${f.byte_size ? (f.byte_size < 1024 ? f.byte_size + ' B' : Math.round(f.byte_size / 1024) + ' KB') : ''}</span>
      <div class="actions">
        <button class="ghost small" type="button" data-knfdl="${f.id}">فتح</button>
        ${canEdit ? `<button class="ghost small" type="button" data-knfdel="${f.id}">حذف</button>` : ''}
      </div>
    </li>`).join('')}</ul>` : '<p class="muted">مفيش ملفات.</p>';

  body.innerHTML = `<div class="card">
    <h1>${esc(nodeTitle)}</h1>
    <div class="knpage">${bodyHtml}</div>
    ${canEdit ? (knState.editing ? `
      <label for="kn-body">نص الصفحة</label>
      <textarea id="kn-body" rows="8" placeholder="اكتب هنا الشرح، الأسعار، ملاحظات المطور...">${esc(bodyTxt)}</textarea>
      <div class="actions">
        <button class="primary small" type="button" id="kn-save">حفظ الصفحة</button>
        <button class="ghost small" type="button" id="kn-cancel">إلغاء</button>
      </div>` : `<div class="actions"><button class="ghost small" type="button" id="kn-edit">تعديل الصفحة</button></div>`)
      : ''}
    <h3 class="dhead">ملفات</h3>
    ${filesHtml}
    ${canEdit ? `<label for="kn-file">ارفع ملف (PDF أو صورة، لحد 4 ميجا)</label>
      <input id="kn-file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx">` : ''}
    <p class="msg" id="kn-out" hidden></p>
  </div>`;

  const out = (msg, bad) => {
    const el = $('kn-out');
    if (!el) return;
    el.hidden = false; el.className = 'msg ' + (bad ? 'err' : 'ok'); el.textContent = msg;
  };

  if ($('kn-edit')) $('kn-edit').addEventListener('click', () => { knState.editing = true; drawKnowledgeNode(body, nodeKey, nodeTitle); });
  if ($('kn-cancel')) $('kn-cancel').addEventListener('click', () => { knState.editing = false; drawKnowledgeNode(body, nodeKey, nodeTitle); });
  if ($('kn-save')) $('kn-save').addEventListener('click', async () => {
    const val = $('kn-body').value;
    const b = $('kn-save'); b.disabled = true; b.textContent = 'بيحفظ…';
    const payload = { node_key: nodeKey, title: nodeTitle, body: val, updated_by: me.id, updated_at: new Date().toISOString() };
    let r;
    if (page && page.id) r = await sb.from('knowledge_pages').update(payload).eq('id', page.id);
    else r = await sb.from('knowledge_pages').insert(payload);
    b.disabled = false; b.textContent = 'حفظ الصفحة';
    if (r.error) {
      const m = r.error.message || '';
      return out(/Could not find the table|PGRST205|relation/i.test(m) ? 'محتاج ملف 27_knowledge.sql يتشغل مرة واحدة في Supabase' : m, true);
    }
    knState.editing = false;
    await drawKnowledgeNode(body, nodeKey, nodeTitle);
    toast('الصفحة اتحفظت');
  });

  body.querySelectorAll('[data-knfdl]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.knfdl;
    b.disabled = true;
    const { data, error } = await sb.from('knowledge_files').select('name, mime, data_b64').eq('id', id).single();
    b.disabled = false;
    if (error || !data) return toast((error && error.message) || 'مش لاقي الملف', true);
    const a = document.createElement('a');
    a.href = 'data:' + (data.mime || 'application/octet-stream') + ';base64,' + data.data_b64;
    a.download = data.name || 'file';
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }));

  body.querySelectorAll('[data-knfdel]').forEach((b) => b.addEventListener('click', () => {
    const li = b.closest('.item') || b.parentElement;
    const id = b.dataset.knfdel;
    const nm = ((files.find((f) => f.id === id) || {}).name) || 'الملف';
    inlineConfirm(li, 'هيتشال "' + nm + '" من الصفحة دي نهائي. نص الصفحة وباقي الملفات مش هيتأثروا.', 'احذف الملف', async () => {
      const { error } = await sb.from('knowledge_files').delete().eq('id', id);
      if (error) return toast(error.message, true);
      await drawKnowledgeNode(body, nodeKey, nodeTitle);
      toast('الملف اتحذف');
    });
  }));

  if ($('kn-file')) $('kn-file').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return out('الملف أكبر من 4 ميجا', true);
    const buf = await f.arrayBuffer();
    let bin = '';
    const bytes = new Uint8Array(buf);
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    const b64 = btoa(bin);
    const { error } = await sb.from('knowledge_files').insert({
      node_key: nodeKey, name: f.name, mime: f.type || 'application/octet-stream', byte_size: f.size, data_b64: b64, uploaded_by: me.id,
    });
    if (error) {
      const m = error.message || '';
      return out(/Could not find the table|PGRST205|relation/i.test(m) ? 'محتاج ملف 27_knowledge.sql يتشغل مرة واحدة في Supabase' : m, true);
    }
    await drawKnowledgeNode(body, nodeKey, nodeTitle);
    toast('الملف اترفع');
  });
}

const TOOLS_TABS = [['roi', 'ROI'], ['backup', 'النسخ الاحتياطي']];
const toolsState = { key: 'roi' };

/* 0649: O-OPS — النسخ الاحتياطي واختبار الاسترجاع. النص الصادق:
   التصدير بيكتب ملف JSON بعدد صفوف وبصمة، وكل تصدير بيتسجل في backup_jobs،
   واختبار الاسترجاع بيقرا ملف ويتحقق من شكله ويقول هيرجّع إيه — ومابيكتبش أي حاجة.
   اللي مش داخل التصدير: auth.users وملفات التخزين (الباكِتس مش صفوف). */
/* 0651: نفس الجداول اللي التصدير بيقراها من قاعدة البيانات بالظبط (37)،
   مش قايمة من الذاكرة — القايمة القديمة كان فيها requests و deals
   (مش موجودين؛ الصح contact_requests و sales) وكانت ناقصة 17 جدول. */
const BACKUP_TABLES = ['profiles','settings','office_points','attendance','profile_phone_history',
  'leads','lead_state','lead_status','lead_events','attempts',
  'batches','batch_leads','meetings','roleplays','lead_cil',
  'labels','lead_labels','routing','lists','saved_filters',
  'suppression','notifications','notification_settings','push_subscriptions',
  'resale_units','resale_unit_owner','resale_interests','contact_requests',
  'broadcasts','broadcast_recipients',
  'knowledge_pages','knowledge_files','map_points',
  'freelancers','freelancer_payouts','sales','sale_split_history'];

function backupCoverNote() {
  return 'مش داخل التصدير: auth.users (مش متاح من الـ API) وملفات التخزين (الباكِتس مش صفوف).';
}

async function drawBackup(holder) {
  if (!me || me.role_code !== 'owner') {
    holder.innerHTML = `<div class="card"><p class="muted">الشاشة دي للمالك بس.</p></div>`;
    return;
  }
  let jobs = [];
  let jobsErr = null;
  try {
    const r = await sb.from('backup_jobs')
      .select('id, created_at, kind, tables, total_rows, checksum, file_name, file_bytes, status, note')
      .order('created_at', { ascending: false }).limit(20);
    if (r.error) jobsErr = r.error; else jobs = r.data || [];
  } catch (e) { jobsErr = e; }

  holder.innerHTML = `
    <div class="card">
      <h2>تصدير نسخة</h2>
      <p class="muted">ملف JSON فيه كل جدول بعدد صفوفه وبصمة (checksum). التصدير بيتسجل هنا بمن عمله ووقته.</p>
      <div class="actions"><button class="primary small" type="button" id="ops-backup" data-testid="ops-backup">اعمل نسخة دلوقتي</button></div>
      <p class="muted" id="ops-backup-out" data-testid="ops-dump" hidden></p>
      <p class="note-line">${esc(backupCoverNote())}</p>
    </div>
    <div class="card" data-testid="ops-buckets">
      <h2>صور الوحدات</h2>
      <p class="muted">النسخة بتشيل بيانات الصور بس، مش الصور نفسها. من هنا بتصدّر قايمة الصور اللي في البكتين اللي الصور بتتخزن فيهم، وتنزّلها مع النسخة.</p>
      <div class="actions">
        <button class="ghost small" type="button" id="ops-bucket-resale" data-testid="ops-bucket-resale">صدّر صور الريسيل</button>
        <button class="ghost small" type="button" id="ops-bucket-cil" data-testid="ops-bucket-cil">صدّر صور CIL</button>
      </div>
      <p class="muted" id="ops-bucket-out" hidden></p>
    </div>
    <div class="card" data-testid="ops-purge">
      <h2>الاحتفاظ والمسح</h2>
      <p class="muted">بيمسح اللي عدّى المدة اللي في جدول سياسة الاحتفاظ: الليد وكل اللي تحته، والسجلات اللي ليها مدة لوحدها. الأول بيعدّ من غير ما يمسح، وبعدها بتأكد.</p>
      <div class="actions">
        <button class="ghost small" type="button" id="ops-purge-count" data-testid="ops-purge-count">عدّ اللي عدّى</button>
        <button class="primary small" type="button" id="ops-purge-go" data-testid="ops-purge-go">امسح اللي عدّى</button>
      </div>
      <div id="ops-purge-out"></div>
    </div>
    <div class="card">
      <h2>اختبار استرجاع</h2>
      <p class="muted">اختار ملف نسخة، ونقراه ونتحقق من شكله ونقولك هيرجّع إيه بالظبط — من غير ما نكتب أي حاجة في قاعدة البيانات.</p>
      <div class="row">
        <div><label for="ops-file">ملف النسخة (JSON)</label><input id="ops-file" type="file" accept=".json,application/json"></div>
      </div>
      <div class="actions"><button class="primary small" type="button" id="ops-restore-test" data-testid="ops-restore-test">اختبر الملف</button></div>
      <div id="ops-report" data-testid="ops-restore-report"></div>
    </div>
    <div class="card" id="ops-jobs">
      <h2>آخر العمليات</h2>
      <div class="jobs-body">
      ${jobsErr ? `<p class="msg err">${esc(/does not exist|Could not find the table|PGRST205/i.test(jobsErr.message || '') ? 'جدول backup_jobs لسه مش متشغل (ملف 111).' : jobsErr.message)}</p>` : ''}
      ${jobs.length ? `<div class="att-wrap"><table class="att-table">
        <thead><tr><th>الوقت</th><th>النوع</th><th>الجداول</th><th>صفوف</th><th>الحالة</th><th>الملف</th></tr></thead>
        <tbody>${jobs.map((j) => `<tr>
          <td>${esc(crmDT(j.created_at))}</td>
          <td>${j.kind === 'export' ? 'تصدير' : 'اختبار استرجاع'}</td>
          <td>${Array.isArray(j.tables) ? j.tables.length : 0}</td>
          <td>${Number(j.total_rows || 0)}</td>
          <td>${esc(j.status || '')}</td>
          <td>${esc(j.file_name || '—')}${j.checksum ? ` · ${esc(String(j.checksum).slice(0, 10))}` : ''}</td>
        </tr>`).join('')}</tbody></table></div>` : '<p class="muted">مفيش عمليات مسجلة لسه.</p>'}
      </div>
    </div>`;

  const paintJobs = async () => {
    const card = $('ops-jobs');
    if (!card) return;
    let list = [];
    let err = null;
    try {
      const r = await sb.from('backup_jobs')
        .select('id, created_at, kind, tables, total_rows, checksum, file_name, file_bytes, status')
        .order('created_at', { ascending: false }).limit(20);
      if (r.error) err = r.error; else list = r.data || [];
    } catch (e) { err = e; }
    const body = card.querySelector('.jobs-body');
    if (!body) return;
    body.innerHTML = err
      ? `<p class="msg err">${esc(err.message || 'مش عارف أقرا السجل')}</p>`
      : (list.length ? `<div class="att-wrap"><table class="att-table">
        <thead><tr><th>الوقت</th><th>النوع</th><th>الجداول</th><th>صفوف</th><th>الحالة</th><th>الملف</th></tr></thead>
        <tbody>${list.map((j) => `<tr>
          <td>${esc(crmDT(j.created_at))}</td>
          <td>${j.kind === 'export' ? 'تصدير' : 'اختبار استرجاع'}</td>
          <td>${Array.isArray(j.tables) ? j.tables.length : 0}</td>
          <td>${Number(j.total_rows || 0)}</td>
          <td>${esc(j.status || '')}</td>
          <td>${esc(j.file_name || '—')}${j.checksum ? ` · ${esc(String(j.checksum).slice(0, 10))}` : ''}</td>
        </tr>`).join('')}</tbody></table></div>` : '<p class="muted">مفيش عمليات مسجلة لسه.</p>');
  };
  const out = $('ops-backup-out');
  const bb = $('ops-backup');
  if (bb) bb.addEventListener('click', async () => {
    bb.disabled = true;
    try {
      if (typeof window.crmBackupExport !== 'function') {
        toast('موديول التصدير مش محمّل', true);
        return;
      }
      const res = await window.crmBackupExport();
      if (!res || !res.checksum) { toast('التصدير مرجّعش ملف', true); return; }
      const tables = Array.isArray(res.tables) ? res.tables : [];
      const total = tables.reduce((a, b) => a + Number(b.rows || 0), 0);
      const { error } = await sb.from('backup_jobs').insert({
        created_by: me.id, kind: 'export', tables, total_rows: total,
        checksum: res.checksum, file_name: res.file_name || null,
        file_bytes: res.bytes || null, status: 'ok',
        note: backupCoverNote(),
      });
      if (error) { toast(error.message, true); return; }
      if (out) {
        out.hidden = false;
        out.textContent = `الملف: ${res.file_name || '—'} · ${tables.length} جدول · ${total} صف · بصمة ${String(res.checksum).slice(0, 16)}…`;
      }
      toast('النسخة اتعملت واتسجلت');
      await paintJobs();
    } catch (e) {
      toast((e && e.message) || 'مش عارف أعمل نسخة', true);
    } finally { bb.disabled = false; }
  });

  /* O-OPS-01.R4: the database dump carries the photos' metadata only, so the two buckets are
     exported beside it. One manifest per bucket: every object with its size and its time,
     folder by folder, downloaded as JSON next to the dump. */
  const exportBucket = async (bucket, btn) => {
    const out = $('ops-bucket-out');
    if (!out || !btn) return;
    btn.disabled = true;
    try {
      const files = [];
      const walk = async (prefix, depth) => {
        let page = 0;
        for (;;) {
          const { data, error } = await sb.storage.from(bucket).list(prefix, { limit: 1000, offset: page * 1000 });
          if (error) throw error;
          const got = data || [];
          for (const f of got) {
            const path = prefix ? prefix + '/' + f.name : f.name;
            /* a folder comes back without metadata; its files are one level down */
            if (!f.metadata && depth < 3) { await walk(path, depth + 1); continue; }
            files.push({ path, size: (f.metadata && f.metadata.size) || null, updated_at: f.updated_at || null });
          }
          if (got.length < 1000) break;
          page += 1;
          if (page > 20) break;
        }
      };
      await walk('', 0);
      const payload = { bucket, exported_at: new Date().toISOString(), count: files.length, files };
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bucket-' + bucket + '-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (_) {} }, 5000);
      out.hidden = false;
      out.textContent = 'اتصدّر ' + files.length + ' ملف من «' + bucket + '».';
    } catch (e) {
      out.hidden = false;
      out.textContent = 'مش عارف أقرا البكت «' + bucket + '»: ' + ((e && e.message) || e);
    }
    btn.disabled = false;
  };
  const br = $('ops-bucket-resale');
  if (br) br.addEventListener('click', () => exportBucket('resale', br));
  const bc = $('ops-bucket-cil');
  if (bc) bc.addEventListener('click', () => exportBucket('cil', bc));

  /* O-OPS-04.R1: the purge is the design's function, and it follows the policy table, not a
     number typed here. The count runs first and writes nothing; the delete asks before it. */
  const purgeOut = $('ops-purge-out');
  const runPurge = async (dry, btn) => {
    if (!purgeOut || !btn) return;
    btn.disabled = true;
    purgeOut.innerHTML = '<p class="muted">' + esc(tr(dry ? 'بيعدّ' : 'بيمسح')) + '…</p>';
    const { data, error } = await sb.rpc('crm_purge_retention', { p_dry_run: !!dry });
    btn.disabled = false;
    if (error) { purgeOut.innerHTML = '<p class="msg err">' + esc(error.message) + '</p>'; return; }
    const res = data || {};
    const rows = Object.keys(res).map((k) => {
      const v = res[k];
      const n = (v && typeof v === 'object') ? (v.count !== undefined ? v.count : JSON.stringify(v)) : v;
      return '<tr><td>' + esc(k) + '</td><td dir="ltr" style="text-align:start">' + esc(String(n)) + '</td></tr>';
    }).join('');
    purgeOut.innerHTML = rows
      ? '<div class="dtable-wrap"><table class="dtable"><thead><tr><th>' + esc(tr('الجدول')) + '</th><th>' + esc(tr(dry ? 'هيتمسح' : 'اتمسح')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : '<p class="muted">' + esc(tr('مفيش حاجة عدّت المدة')) + '</p>';
  };
  const pc = $('ops-purge-count');
  if (pc) pc.addEventListener('click', () => runPurge(true, pc));
  const pg = $('ops-purge-go');
  if (pg) pg.addEventListener('click', () => {
    if (!confirm('يمسح كل اللي عدّى مدة الاحتفاظ؟ مش هينفع نرجّعه.')) return;
    runPurge(false, pg);
  });

  const rb = $('ops-restore-test');
  if (rb) rb.addEventListener('click', async () => {
    const f = $('ops-file');
    const rep = $('ops-report');
    const file = f && f.files && f.files[0];
    if (!file) { toast('اختار ملف الأول', true); return; }
    rb.disabled = true;
    try {
      const text = await file.text();
      let data = null;
      let shape = null;
      try { data = JSON.parse(text); shape = 'json'; } catch (e) { shape = 'bad-json'; }
      const problems = [];   /* شكل غلط = فشل */
      const notes = [];      /* جداول ناقصة أو زيادة = ملاحظة، مش فشل */
      const perTable = [];
      if (shape !== 'json' || !data || typeof data !== 'object' || Array.isArray(data)) {
        problems.push(shape === 'bad-json' ? 'الملف مش JSON صالح' : 'الملف مش كائن جداول');
      } else {
        /* الشكل الجديد: {format, checksum, counts, tables:{...}} — والشكل القديم: {table: rows} */
        const inner = (data.tables && typeof data.tables === 'object' && !Array.isArray(data.tables)) ? data.tables : data;
        const counts = (data.counts && typeof data.counts === 'object' && !Array.isArray(data.counts)) ? data.counts : null;
        const known = new Set(BACKUP_TABLES);
        Object.keys(inner).forEach((k) => {
          const v = inner[k];
          if (!Array.isArray(v)) { problems.push(`«${k}» مش قايمة صفوف`); return; }
          perTable.push({ table: k, rows: v.length, known: known.has(k), state: (counts && counts[k] && counts[k].state) || 'done' });
          if (!known.has(k)) notes.push(`«${k}» جدول مش في الشكل الحالي (ملاحظة، مش فشل)`);
        });
        if (counts) {
          Object.keys(counts).forEach((k) => {
            const st = (counts[k] || {}).state;
            if (st && st !== 'done' && !perTable.find((r) => r.table === k)) {
              perTable.push({ table: k, rows: Number((counts[k] || {}).count || 0), known: known.has(k), state: st });
              if (st === 'incomplete' || st === 'error' || st === 'unreadable') problems.push(`«${k}» اترجع ${st}`);
              else if (st === 'absent') notes.push(`«${k}» مش موجود في قاعدة البيانات وقت النسخة`);
            }
          });
        }
        BACKUP_TABLES.forEach((t) => { if (!(t in inner) && !(counts && t in counts)) notes.push(`«${t}» مش موجود في الملف`); });
      }
      const total = perTable.reduce((a, b) => a + b.rows, 0);
      if (rep) {
        rep.innerHTML = `<div class="note"><b>${problems.length ? '!' : 'i'}</b><span>${problems.length ? 'فيه ' + problems.length + ' مشكلة في الشكل' : 'الشكل سليم'}${notes.length ? ' · ' + notes.length + ' جدول ناقص' : ''}</span></div>
          ${perTable.length ? `<ul class="plain">${perTable.map((r) => `<li class="item">${esc(r.table)} — ${r.rows} صف${r.known ? '' : ' (مش معروف)'}</li>`).join('')}</ul>` : ''}
          ${problems.length ? `<ul class="plain">${problems.slice(0, 12).map((p) => `<li class="item muted">${esc(p)}</li>`).join('')}</ul>` : ''}
          ${notes.length ? `<details><summary class="muted">${notes.length} جدول مش في الملف</summary><ul class="plain">${notes.map((p) => `<li class="item muted">${esc(p)}</li>`).join('')}</ul></details>` : ''}
          <p class="muted">الإجمالي اللي هيرجع: ${total} صف في ${perTable.length} جدول. مفيش أي كتابة حصلت.</p>`;
      }
      const { error } = await sb.from('backup_jobs').insert({
        created_by: me.id, kind: 'restore_test',
        tables: perTable.map((r) => ({ table: r.table, rows: r.rows })),
        total_rows: total, file_name: file.name, file_bytes: file.size,
        status: problems.length ? 'failed' : 'tested',
        note: (problems.length ? problems.slice(0, 6).join(' | ') + ' · ' : '') + (notes.length ? notes.length + ' جدول ناقص · ' : '') + backupCoverNote(),
      });
      if (error) { toast(error.message, true); return; }
      toast(problems.length ? 'الملف اتقرا وفيه مشاكل في الشكل' : 'الملف اتقرا والشكل سليم');
      await paintJobs();   /* القايمة تتحدّث بالصف الجديد من غير ما نمسح التقرير */
    } catch (e) {
      toast((e && e.message) || 'مش عارف أقرا الملف', true);
    } finally { rb.disabled = false; }
  });
}

/* 0660: نقطة تسجيل واحدة للوحدات اللي بتيجي في ملفات برّه app.js
   (crm-admin / crm-intake / crm-people / crm-deals / crm-report).
   كل ملف بينادي CRM_REGISTER_MODULE مرة واحدة على التحميل:
     CRM_REGISTER_MODULE({ key:'<مفتاح الوحدة>', label:'<اسمها>', icon:'bars',
                           scope:'owner'|'seller'|'both', rail:false|true,
                           render: function(host){ ... } })
   ملحوظة: المفتاح 'admin' محجوز لـ crm-admin.js، و'intake' لـ crm-intake.js،
   و'people' / 'deals' / 'report' للثلاثة التانيين — app.js نفسه مش بيسجّل
   أي وحدة، والشكل اللي فوق مثال في تعليق مش نداء.
   الشل بيعرضها: sub-tab جوه «أدوات» لو rail مش متحدد، أو مدخل في الشريط
   لو rail:true. لو الملف مش محمّل، مفيش حاجة بتتغير ومفيش خطأ. */
window.CRM_MODULES = window.CRM_MODULES || [];
window.CRM_REGISTER_MODULE = function (def) {
  if (!def || !def.key || typeof def.render !== 'function') return false;
  if (window.CRM_MODULES.some((m) => m.key === def.key)) return false;
  window.CRM_MODULES.push(def);
  try { if (window.CRM_ON_MODULE) window.CRM_ON_MODULE(def); } catch (_) {}
  return true;
};
function modulesFor(scope) {
  const role = (me && me.role_code) || '';
  return (window.CRM_MODULES || []).filter((m) => {
    if (m.scope === 'both' || !m.scope) return true;
    if (m.scope === 'owner') return role === 'owner' || role === 'head_of_sales';
    if (m.scope === 'seller') return role !== 'owner';
    return true;
  });
}
function moduleTools() { return modulesFor().filter((m) => !m.rail); }
function moduleRail() { return modulesFor().filter((m) => m.rail); }

function drawTools(which, body) {
  if (which === 'seller') {
    const el = $('seller');
    el.innerHTML = shell('tools', '<div id="tools-body"></div>', 'seller');
    bindRail((k) => loadSellerTab(k));
    body = $('tools-body');
  }
  const key = toolsState.key || 'roi';
  body.innerHTML = `<div class="card tools-head">
    <h1>أدوات</h1>
    <p class="muted">حاسبات سريعة تستخدمها في الشغل.</p>
    <div class="sub-tabs">${TOOLS_TABS.concat(moduleTools().map((m) => [m.key, m.label])).map(([k, l]) => `<button type="button" class="sub-tab ${k === key ? 'on' : ''}" data-tool="${k}">${l}</button>`).join('')}</div>
  </div><div id="tool-holder"></div>`;
  body.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
    toolsState.key = b.dataset.tool;
    drawTools(which, body);
  }));
  const holder = $('tool-holder');
  if (key === 'roi' && holder) drawRoi(holder);
  if (key === 'backup' && holder) drawBackup(holder);
  const mod = moduleTools().find((m) => m.key === key);
  if (mod && holder) {
    holder.innerHTML = '<div class="card"><p class="muted">لحظة…</p></div>';
    try { mod.render(holder); } catch (e) { holder.innerHTML = '<div class="card"><p class="msg err">' + esc((e && e.message) || 'الوحدة وقعت') + '</p></div>'; }
  }

  /* 0654: معدلات العمولة — المالك أو الهيد بس. النِسب على سعر البيعة مش حصص. */
  if (['head_of_sales', 'owner'].indexOf(me && me.role_code) !== -1 && body) {
    const rc = document.createElement('div');
    rc.className = 'card';
    rc.id = 'sale-rates-card';
    rc.innerHTML = `<h2>معدلات العمولة</h2>
      <p class="muted">كلها نسبة من سعر البيعة: البائع اللي قفل، التيم ليدر، والفريلانسر. السيلز بيشوفها ومش بيعدّلها.</p>
      <div class="att-grid">
        <div><label for="sr-closing">نسبة اللي قفل (%)</label><input id="sr-closing" data-testid="rate-closing" type="number" min="0" max="100" step="0.01"></div>
        <div><label for="sr-tl">نسبة التيم ليدر (%)</label><input id="sr-tl" data-testid="rate-tl" type="number" min="0" max="100" step="0.01"></div>
        <div><label for="sr-fl">نسبة الفريلانسر (%)</label><input id="sr-fl" data-testid="rate-freelancer" type="number" min="0" max="100" step="0.01"></div>
      </div>
      <div class="actions"><button class="primary small" type="button" id="sr-save" data-testid="rate-save">حفظ المعدلات</button></div>`;
    body.appendChild(rc);
    loadSaleRates().then((r) => {
      const a = rc.querySelector('#sr-closing'), b = rc.querySelector('#sr-tl'), c = rc.querySelector('#sr-fl');
      if (a) a.value = String(r.closing);
      if (b) b.value = String(r.tl);
      if (c) c.value = String(r.freelancer);
    });
    rc.querySelector('#sr-save').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const v = (id, d) => { const el = rc.querySelector(id); const n = el ? Number(el.value) : NaN; return isNaN(n) ? d : n; };
      const patch = {
        sale_rate_closing: v('#sr-closing', SALE_RATES.closing),
        sale_rate_tl: v('#sr-tl', SALE_RATES.tl),
        sale_rate_freelancer: v('#sr-fl', SALE_RATES.freelancer),
      };
      btn.disabled = true;
      /* the function is the only writer of settings now, and it checks the caller's role
         per key; a direct update would change nothing and still report success */
      const { error } = await sb.rpc('crm_settings_update', { p_patch: patch });
      btn.disabled = false;
      if (error) return toast(/column|PGRST204|sale_rate/i.test(error.message || '') ? 'لازم أعمدة sale_rate_* تتضاف الأول' : error.message, true);
      saleRatesState.loaded = false;
      await loadSaleRates();
      toast('المعدلات اتحفظت');
    });
  }

}

const roiState = { years: 3, rate: 10, amount: 10000000, rows: [], loaded: false };

function roiLoad() {
  try {
    const raw = localStorage.getItem('crm_roi:' + me.id);
    if (!raw) return;
    const j = JSON.parse(raw);
    if (j && typeof j === 'object') {
      roiState.years = Number(j.years) || 3;
      roiState.rate = j.rate != null ? Number(j.rate) : 10;
      roiState.amount = j.amount != null ? Number(j.amount) : 10000000;
      roiState.rows = Array.isArray(j.rows) ? j.rows : [];
      roiState.loaded = true;
    }
  } catch (_) {}
}

function roiSave() {
  try { localStorage.setItem('crm_roi:' + me.id, JSON.stringify({ years: roiState.years, rate: roiState.rate, amount: roiState.amount, rows: roiState.rows })); } catch (_) {}
}

// One payment in year 1 by default: the money then compounds on its own.
function roiFillRows(keepPayments) {
  const n = Math.max(1, Math.min(30, Number(roiState.years) || 1));
  const rows = [];
  for (let i = 0; i < n; i++) {
    const old = roiState.rows[i] || {};
    const hadPay = old.pay != null && old.pay !== '' && Number(old.pay) !== 0;
    rows.push({
      pay: (keepPayments && hadPay) ? Number(old.pay) : (i === 0 ? (Number(roiState.amount) || 0) : 0),
      rate: old.rate != null && old.rate !== '' ? Number(old.rate) : Number(roiState.rate) || 0,
    });
  }
  roiState.rows = rows;
}

function roiCalc() {
  const rows = roiState.rows;
  const out = [];
  let value = 0;
  let paid = 0;
  rows.forEach((r, i) => {
    const pay = Number(r.pay) || 0;
    const g = (Number(r.rate) || 0) / 100;
    const before = value;
    value = (value + pay) * (1 + g);
    paid += pay;
    const yearRoi = before + pay > 0 ? ((value / (before + pay)) - 1) * 100 : 0;
    const cumRoi = paid > 0 ? ((value - paid) / paid) * 100 : 0;
    out.push({ year: i + 1, pay, rate: Number(r.rate) || 0, value, paid, profit: value - paid, yearRoi, cumRoi });
  });
  return out;
}

function roiMoney(n) {
  const v = Math.round(Number(n) || 0);
  return v.toLocaleString('en-US');
}

/* LLD-728: the head of sales reaches the calculator as a sub-tab of kpi, and the kpi module
   is another file, so the renderer is exposed by the name that module mounts. */
window.CRM_TOOLS = window.CRM_TOOLS || {};
window.CRM_TOOLS.roi = function (host) { return drawRoi(host); };

function drawRoi(body) {
  if (!roiState.loaded) { roiLoad(); roiState.loaded = true; }
  if (!roiState.rows.length) roiFillRows();

  const calc = roiCalc();
  const last = calc[calc.length - 1] || { value: 0, paid: 0, profit: 0, cumRoi: 0, yearRoi: 0 };
  const avgRoi = calc.length ? calc.reduce((a, r) => a + r.yearRoi, 0) / calc.length : 0;

  const rows = calc.map((r) => `<tr>
    <td class="kname">${r.year}</td>
    <td><input class="roi-in" type="number" min="0" step="1000" data-roipay="${r.year - 1}" value="${r.pay}"></td>
    <td><input class="roi-in" type="number" step="0.5" data-roirate="${r.year - 1}" value="${r.rate}"></td>
    <td class="num"><b>${roiMoney(r.value)}</b></td>
    <td class="num"><i>${r.yearRoi.toFixed(1)}%</i></td>
    <td class="num"><i>${r.cumRoi.toFixed(1)}%</i></td>
  </tr>`).join('');

  body.innerHTML = `<div class="card">
    <h2>ROI سنوي</h2>
    <p class="muted">حدد عدد السنين، والمبلغ اللي دفعته كل سنة، ونسبة النمو السنوية. تقدر تغيّر النسبة لكل سنة لوحدها.</p>
    <div class="row">
      <div><label for="roi-years">عدد السنين</label><input id="roi-years" type="number" min="1" max="30" step="1" value="${roiState.years}"></div>
      <div><label for="roi-rate">نسبة النمو السنوية %</label><input id="roi-rate" type="number" step="0.5" value="${roiState.rate}"></div>
    </div>
    <label for="roi-amount">المبلغ المدفوع (دفعة واحدة في أول سنة)</label>
    <input id="roi-amount" type="number" min="0" step="100000" value="${roiState.amount}">
    <p class="muted roi-hint">المبلغ ده بيتحسب مرة واحدة في أول سنة، وبعدها الفلوس بتكبر لوحدها بنسبة النمو. لو بتدفع كل سنة، استخدم الزرار اللي تحت أو اكتب المبلغ في كل سنة بنفسك.</p>
    <button class="ghost small" type="button" id="roi-reset">طبّق المبلغ على كل السنين (دفعة كل سنة)</button>

    <div class="kpi kpi5 roi-tiles">
      <div><b>${roiMoney(last.paid)}</b><span>إجمالي المدفوع</span></div>
      <div><b>${roiMoney(last.value)}</b><span>القيمة في آخر سنة</span></div>
      <div><b>${roiMoney(last.profit)}</b><span>الربح</span></div>
      <div><b>${last.cumRoi.toFixed(1)}%</b><span>ROI الكلي</span></div>
      <div><b>${avgRoi.toFixed(1)}%</b><span>متوسط ROI السنوي</span></div>
    </div>

    <div class="kscroll">
      <table class="ktable kpi2 roitable">
        <thead><tr><th>السنة</th><th>المدفوع</th><th>النمو %</th><th>القيمة</th><th>ROI السنة</th><th>تراكمي</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr>
          <td class="kname">الإجمالي</td>
          <td class="num"><b>${roiMoney(last.paid)}</b></td>
          <td>—</td>
          <td class="num"><b>${roiMoney(last.value)}</b></td>
          <td class="num"><i>${avgRoi.toFixed(1)}%</i></td>
          <td class="num"><i>${last.cumRoi.toFixed(1)}%</i></td>
        </tr></tfoot>
      </table>
    </div>

    <p class="muted roi-note">طريقة الحساب: كل سنة بتضيف المبلغ المدفوع على القيمة اللي قبلها، وبعدين بتضرب الناتج في (1 + نسبة النمو للسنة دي). ROI السنة = القيمة آخر السنة ÷ (قيمة آخر السنة اللي فاتت + المدفوع السنة دي) − 1. ROI التراكمي = (القيمة − إجمالي المدفوع) ÷ إجمالي المدفوع. متوسط ROI السنوي = متوسط نسب السنين.</p>
  </div>`;

  const recalc = () => {
    const scroll = body.querySelector('.kscroll');
    const top = scroll ? scroll.scrollTop : 0;
    drawRoi(body);
    const s2 = body.querySelector('.kscroll');
    if (s2) s2.scrollTop = top;
  };

  $('roi-years').addEventListener('change', (e) => {
    roiState.years = Math.max(1, Math.min(30, Number(e.target.value) || 1));
    roiFillRows(true); roiSave(); recalc();
  });
  $('roi-rate').addEventListener('change', (e) => {
    roiState.rate = Number(e.target.value) || 0;
    roiState.rows = roiState.rows.map((r) => ({ ...r, rate: roiState.rate }));
    roiSave(); recalc();
  });
  $('roi-amount').addEventListener('change', (e) => {
    roiState.amount = Number(e.target.value) || 0;
    roiState.rows = roiState.rows.map((r) => ({ ...r, pay: roiState.amount }));
    roiSave(); recalc();
  });
  $('roi-reset').addEventListener('click', () => {
    roiState.rows = roiState.rows.map(() => ({ pay: Number(roiState.amount) || 0, rate: Number(roiState.rate) || 0 }));
    roiSave(); recalc();
  });

  body.querySelectorAll('[data-roipay]').forEach((inp) => inp.addEventListener('change', () => {
    const i = Number(inp.dataset.roipay);
    if (!roiState.rows[i]) return;
    roiState.rows[i].pay = Number(inp.value) || 0;
    roiSave(); recalc();
  }));
  body.querySelectorAll('[data-roirate]').forEach((inp) => inp.addEventListener('change', () => {
    const i = Number(inp.dataset.roirate);
    if (!roiState.rows[i]) return;
    roiState.rows[i].rate = Number(inp.value) || 0;
    roiSave(); recalc();
  }));
}

/* LLD-787: the list under the map selects an area or a project and moves the map to it,
   which is S-KNOW-01.R2: a press on a name centres the map on that pin and opens it. */
function pinList(map, pins, legend) {
  const checkpoints = pins.filter((p) => p.kind === 'checkpoint').length;
  legend.innerHTML = `<p class="muted">${MAP_AREAS.length} ${tr('منطقة')} و${MAP_PROJECTS.length + checkpoints} ${tr('مشروع')} ${tr('ونقطة. دوس على أي دبوس أو أي اسم تحت.')}</p>`
    + `<div class="kmap-list">${pins.map((p, i) => `<button type="button" class="chip mini${p.kind === 'area' ? '' : ' ok'}" data-kgo="${i}">${esc(p.ar)}</button>`).join('')}</div>`;
  legend.querySelectorAll('[data-kgo]').forEach((b) => b.addEventListener('click', () => {
    const p = pins[Number(b.dataset.kgo)];
    if (!p) return;
    map.setView([p.lat, p.lng], 14);
    p.marker.openPopup();
  }));
}

async function drawKmap() {
  const el = $('kmap');
  if (!el) return;
  if (svState.map) { try { svState.map.remove(); } catch (_) {} svState.map = null; }
  if (!window.L) {
    el.innerHTML = '<p class="muted">الخريطة مش محمّلة، اعمل ريفرش للصفحة</p>';
    return;
  }
  const L = window.L;
  const map = L.map(el, {
    center: [30.02, 30.98],
    zoom: 10,
    minZoom: 6,
    maxZoom: 17,
    maxBounds: EGYPT_BOUNDS,
    maxBoundsViscosity: 0.9,
    zoomControl: true,
  });
  svState.map = map;
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap',
  }).addTo(map);

  const pins = [];

  MAP_AREAS.forEach(([ar, en, lat, lng]) => {
    const m = L.circleMarker([lat, lng], {
      radius: 7, color: '#1d6b58', weight: 2, fillColor: '#1d6b58', fillOpacity: 0.3,
    }).addTo(map);
    m.bindPopup('<b>' + ar + '</b><br><span style="font-size:12px">منطقة · ' + en + '</span>');
    pins.push({ ar, en, dev: '', area: ar, lat, lng, kind: 'area', marker: m });
  });

  let counts = new Map();
  try {
    const { data } = await sb.from('leads').select('project').not('project', 'is', null).limit(2000);
    (data || []).forEach((r) => { const p = (r.project || '').trim(); if (p) counts.set(p, (counts.get(p) || 0) + 1); });
  } catch (_) {}

  MAP_PROJECTS.forEach(([ar, en, dev, area, lat, lng]) => {
    const icon = L.divIcon({ className: 'kpin', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9] });
    const m = L.marker([lat, lng], { icon }).addTo(map);
    m.bindPopup('<b>' + ar + '</b><br><span style="font-size:12px">' + en + '<br>' + dev + ' · ' + area + '</span>');
    pins.push({ ar, en, dev, area, lat, lng, kind: 'project', marker: m });
  });

  let dbPoints = [];
  try {
    const { data, error } = await sb.from('map_points').select('*').limit(500);
    if (!error) dbPoints = data || [];
  } catch (_) {}

  const addDbPoint = (p) => {
    const icon = L.divIcon({ className: 'kpin cp', html: '<span></span>', iconSize: [22, 22], iconAnchor: [11, 11] });
    const m = L.marker([p.lat, p.lng], { icon }).addTo(map);
    const mine = p.created_by === me.id;
    const canEdit = canEditMap() && (mine || me.role_code === 'owner');
    m.bindPopup(`<b>${esc(p.name_ar)}</b><br><span style="font-size:12px">${esc(p.name_en || '')}${p.developer ? '<br>' + esc(p.developer) : ''}${p.area ? ' · ' + esc(p.area) : ''}</span>`
      + (canEdit ? `<div style="margin-top:6px"><button type="button" class="ghost small" data-mpedit="${p.id}">تعديل</button> <button type="button" class="ghost small" data-mpdel="${p.id}">حذف</button></div>` : ''));
    m.on('popupopen', () => {
      const box = m.getPopup().getElement();
      if (!box) return;
      const eb = box.querySelector('[data-mpedit]');
      const db = box.querySelector('[data-mpdel]');
      if (eb) eb.addEventListener('click', () => openPointForm(p));
      if (db) db.addEventListener('click', () => {
        inlineConfirm(box, 'هيتشال "' + p.name_ar + '" من الخريطة نهائي. باقي المناطق والمشاريع والنقاط التانية مش هتتأثر.', 'احذف النقطة', async () => {
          const { error } = await sb.from('map_points').delete().eq('id', p.id);
          if (error) return toast(error.message, true);
          map.closePopup(); drawKmap();
          toast('النقطة اتحذفت');
        });
      });
    });
    pins.push({ ar: p.name_ar, en: p.name_en || '', dev: p.developer || '', area: p.area || '', lat: p.lat, lng: p.lng, kind: 'checkpoint', marker: m });
  };
  dbPoints.forEach(addDbPoint);

  setTimeout(() => { try { map.invalidateSize(); } catch (_) {} }, 250);
  svState.pins = pins;

  const legend = $('kmap-legend');
  if (legend) pinList(map, pins, legend);

  const search = $('kmap-search');
  const results = $('kmap-results');
  if (search && results) {
    const run = () => {
      const q = search.value.trim().toLowerCase();
      if (!q) { results.hidden = true; results.innerHTML = ''; return; }
      const hits = pins.filter((p) => (p.ar || '').toLowerCase().includes(q)
        || (p.en || '').toLowerCase().includes(q)
        || (p.dev || '').toLowerCase().includes(q)
        || (p.area || '').toLowerCase().includes(q));
      results.hidden = !hits.length;
      results.innerHTML = hits.slice(0, 10).map((p) => `<button type="button" class="kmap-hit" data-testid="kmap-item" data-khit="${pins.indexOf(p)}">
        <b>${esc(p.ar)}</b> <span class="muted">${esc(p.en || '')}</span> <span class="tag">${p.kind === 'area' ? 'منطقة' : (p.kind === 'checkpoint' ? 'نقطة' : 'مشروع')}</span>
      </button>`).join('') || '<p class="muted">مفيش نتيجة</p>';
      results.querySelectorAll('[data-khit]').forEach((b) => b.addEventListener('click', () => {
        const p = pins[Number(b.dataset.khit)];
        if (!p) return;
        map.setView([p.lat, p.lng], 14);
        p.marker.openPopup();
        results.hidden = true;
        search.value = p.ar;
      }));
    };
    search.addEventListener('input', run);
    search.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const first = results.querySelector('[data-khit]');
      if (first) first.click();
    });
  }

  const addBtn = $('kmap-add');
  if (addBtn && canEditMap()) {
    addBtn.hidden = false;
    addBtn.addEventListener('click', () => {
      toast('دوس على الخريطة تحدد مكان النقطة');
      map.once('click', (e) => openPointForm(null, e.latlng));
    });
  }
}

function openPointForm(point, latlng) {
  const old = document.getElementById('kpoint-pop');
  if (old) old.remove();
  const d = document.createElement('div');
  d.id = 'kpoint-pop';
  d.className = 'pop';
  const p = point || {};
  d.innerHTML = `<div class="pop-card">
    <div class="rl-top">
      <h2>${point ? 'تعديل نقطة' : 'نقطة جديدة على الخريطة'}</h2>
      <button type="button" class="rl-plus" id="kp-x" aria-label="إلغاء">×</button>
    </div>
    <label for="kp-ar">الاسم بالعربي</label>
    <input id="kp-ar" value="${esc(p.name_ar || '')}" placeholder="مثال: بالم هيلز اكتوبر">
    <label for="kp-en">الاسم بالإنجليزي</label>
    <input id="kp-en" value="${esc(p.name_en || '')}" placeholder="Palm Hills October">
    <div class="row">
      <div><label for="kp-dev">المطور</label><input id="kp-dev" value="${esc(p.developer || '')}" placeholder="Palm Hills"></div>
      <div><label for="kp-area">المنطقة</label><input id="kp-area" value="${esc(p.area || '')}" placeholder="اكتوبر"></div>
    </div>
    <div class="row">
      <div><label for="kp-lat">خط العرض</label><input id="kp-lat" type="number" step="0.0001" value="${p.lat != null ? p.lat : (latlng ? latlng.lat.toFixed(5) : '')}"></div>
      <div><label for="kp-lng">خط الطول</label><input id="kp-lng" type="number" step="0.0001" value="${p.lng != null ? p.lng : (latlng ? latlng.lng.toFixed(5) : '')}"></div>
    </div>
    <p class="muted">${latlng ? 'المكان اتحدد من الخريطة، تقدر تعدله.' : ''}</p>
    <button class="primary" type="button" id="kp-save" data-testid="kp-save">حفظ النقطة</button>
  </div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  d.querySelector('#kp-x').addEventListener('click', close);
  d.querySelector('#kp-save').addEventListener('click', async () => {
    const body = {
      name_ar: d.querySelector('#kp-ar').value.trim(),
      name_en: d.querySelector('#kp-en').value.trim() || null,
      developer: d.querySelector('#kp-dev').value.trim() || null,
      area: d.querySelector('#kp-area').value.trim() || null,
      lat: Number(d.querySelector('#kp-lat').value),
      lng: Number(d.querySelector('#kp-lng').value),
      kind: 'checkpoint',
    };
    if (!body.name_ar) return toast('اكتب الاسم بالعربي', true);
    if (!isFinite(body.lat) || !isFinite(body.lng)) return toast('حدد المكان على الخريطة', true);
    if (body.lat < 22 || body.lat > 31.8 || body.lng < 24.6 || body.lng > 36.9) return toast('النقطة لازم تكون جوه مصر', true);
    const btn = d.querySelector('#kp-save');
    btn.disabled = true;
    let r;
    if (point) {
      r = await sb.from('map_points').update({ ...body, updated_at: new Date().toISOString() }).eq('id', point.id);
    } else {
      r = await sb.from('map_points').insert({ ...body, created_by: me.id });
    }
    btn.disabled = false;
    if (r.error) {
      const m = r.error.message || '';
      if (/Could not find the table|PGRST205|relation/i.test(m)) return toast('محتاج ملف 26_map_points.sql يتشغل مرة واحدة في Supabase', true);
      return toast(m, true);
    }
    close();
    toast(point ? 'النقطة اتعدلت' : 'النقطة اتضافت');
    drawKmap();
  });
}

function drawSellerView(body) {
  if (!body) return;
  const levels = [];
  const path = [];
  let nodes = SV_TABS;
  for (let depth = 0; depth < 8 && nodes && nodes.length; depth++) {
    const want = svState.path[depth];
    const node = nodes.find((n) => n[0] === want) || nodes[0];
    path[depth] = node[0];
    levels.push({ nodes, active: node[0], depth });
    if (!node[2] || !node[2].length) break;
    nodes = node[2];
  }
  svState.path = path;
  const activeKey = path[path.length - 1];
  body.innerHTML = `<div class="card">
    <h1>معرفة</h1>
    ${levels.map((lv) => `<div class="${lv.depth === 0 ? 'sub-tabs' : 'sub-tabs sub' + (lv.depth > 1 ? ' deep' : '')}" data-depth="${lv.depth}">
      ${lv.nodes.map(([k, l]) => `<button type="button" class="sub-tab ${lv.depth ? 'small' : ''} ${k === lv.active ? 'on' : ''}" data-svkey="${k}" data-svdepth="${lv.depth}">${l}</button>`).join('')}
    </div>`).join('')}
    ${activeKey === 'map'
      ? '<div class="kmap-search"><input id="kmap-search" type="search" placeholder="دوّر على منطقة أو مشروع أو مطور"><div id="kmap-results" class="kmap-results" hidden></div></div><div class="kmap-tools"><button class="ghost small" type="button" id="kmap-add" hidden>إضافة نقطة على الخريطة</button></div><div id="kmap" class="kmap"></div><div id="kmap-legend" class="kmap-legend"></div>'
      : '<div class="sv-empty"><p class="muted">مفيش حاجه هنا لسه</p></div>'}
  </div>`;
  body.querySelectorAll('[data-svkey]').forEach((b) => {
    b.addEventListener('click', () => {
      const d = Number(b.dataset.svdepth);
      svState.path = path.slice(0, d).concat([b.dataset.svkey]);
      drawSellerView(body);
    });
  });
  if (activeKey === 'map') {
    drawKmap();
  } else {
    let title = activeKey;
    for (const lv of levels) {
      const hit = lv.nodes.find((n) => n[0] === lv.active);
      if (hit) title = hit[1];
    }
    const holder = body.querySelector('.sv-empty');
    if (holder) {
      const wrap = document.createElement('div');
      holder.replaceWith(wrap);
      drawKnowledgeNode(wrap, path.join('/'), title);
    }
  }
}

/* ---------- برودكاستس ---------- */
const bcastState = { recipients: [], busy: false, mode: 'all', picked: new Set() };

async function markBcastBadge() {
  try {
    const btn = document.querySelector('.rail button[data-stab="bcast"]');
    if (!btn) return;
    const { count, error } = await sb.from('broadcast_recipients')
      .select('broadcast_id', { count: 'exact', head: true }).eq('user_id', me.id).is('read_at', null);
    const old = btn.querySelector('.rail-badge');
    if (old) old.remove();
    const n = error ? 0 : (count || 0);
    if (n > 0) {
      const sp = document.createElement('span');
      sp.className = 'rail-badge badge';
      sp.textContent = String(n);
      btn.appendChild(sp);
    }
  } catch (e) { /* ignore */ }
}

async function bcastRecipients() {
  if (!isBossRole()) return [];
  const { data } = await sb.from('profiles')
    .select('id, full_name, role_code, team_lead_id, active').eq('active', true);
  const all = (data || []).filter((p) => p.id !== me.id);
  /* S-BCAST-01: the owner and the head of sales send to the company; a team lead to their team */
  if (me.role_code === 'owner' || me.role_code === 'head_of_sales') return all;
  return all.filter((p) => p.team_lead_id === me.id);
}

async function drawBroadcasts(which, body) {
  const el = which === 'seller' ? $('seller') : body;
  const paint = (html) => {
    if (which === 'seller') { el.innerHTML = shell('bcast', html, 'seller'); bindRail((k) => loadSellerTab(k)); }
    else el.innerHTML = html;
  };
  paint('<div class="card"><p class="muted">لحظة…</p></div>');
  const boss = isBossRole();

  const { data: recs } = await sb.from('broadcast_recipients')
    .select('broadcast_id, read_at').eq('user_id', me.id);
  const myRec = new Map((recs || []).map((r) => [r.broadcast_id, r.read_at]));
  const ids = [...myRec.keys()];

  let rows = [];
  if (boss || ids.length) {
    let q = sb.from('broadcasts')
      .select('id, sender_id, sender_name, body, audience, recipient_count, created_at')
      .order('created_at', { ascending: false }).limit(100);
    if (!boss) q = q.in('id', ids);
    const { data, error } = await q;
    if (error) { paint(`<div class="card"><p class="msg err">${esc(error.message)}</p></div>`); return; }
    rows = (data || []).filter((b) => me.role_code === 'team_lead' ? (b.sender_id === me.id || myRec.has(b.id)) : true);
  }

  // opening the tab clears the badge: everything on it counts as opened
  const unread = rows.filter((b) => myRec.has(b.id) && !myRec.get(b.id)).map((b) => b.id);
  if (unread.length) {
    const now = new Date().toISOString();
    const { error } = await sb.from('broadcast_recipients')
      .update({ read_at: now }).eq('user_id', me.id).in('broadcast_id', unread);
    if (!error) unread.forEach((id) => myRec.set(id, now));
    markBcastBadge();
  }

  const opened = new Map();
  if (rows.length) {
    const { data: rr } = await sb.from('broadcast_recipients')
      .select('broadcast_id, read_at').in('broadcast_id', rows.map((r) => r.id));
    (rr || []).forEach((r) => { if (r.read_at) opened.set(r.broadcast_id, (opened.get(r.broadcast_id) || 0) + 1); });
  }

  bcastState.recipients = boss ? await bcastRecipients() : [];
  if (bcastState.mode !== 'pick') bcastState.mode = 'all';
  const recIds = new Set(bcastState.recipients.map((p) => p.id));
  bcastState.picked = new Set([...bcastState.picked].filter((id) => recIds.has(id)));
  const bcastTargets = () => (bcastState.mode === 'pick' ? bcastState.recipients.filter((p) => bcastState.picked.has(p.id)) : bcastState.recipients);
  const targetCount = bcastTargets().length;

  paint(`<div class="card">
    <h1>برودكاستس</h1>
    ${boss ? `<div class="bc-compose">
      <label for="bc-body">رسالة للتيم</label>
      <textarea id="bc-body" rows="3" placeholder="اكتب الرسالة اللي عايز تبعتها"></textarea>
      <div class="bc-mode">
        <button type="button" class="sub-tab ${bcastState.mode === 'all' ? 'on' : ''}" data-bcmode="all">التيم كله</button>
        <button type="button" class="sub-tab ${bcastState.mode === 'pick' ? 'on' : ''}" data-bcmode="pick">ناس معينة</button>
      </div>
      ${bcastState.mode === 'pick' ? `<div class="bc-people">
        ${bcastState.recipients.length ? bcastState.recipients.map((p) => `<label class="chk"><input type="checkbox" data-bcpick="${p.id}" ${bcastState.picked.has(p.id) ? 'checked' : ''}> ${esc(p.full_name || p.username || '')}</label>`).join('') : '<span class="muted">مفيش حد في الفريق</span>'}
      </div>` : ''}
      <div class="bc-meta"><span class="tag" id="bc-count">هتوصل لـ ${targetCount} · ${bcastState.mode === 'pick' ? 'المختارين' : (me.role_code === 'owner' ? 'كل الفريق' : 'فريقك')}</span></div>
      <button type="button" class="primary" id="bc-send" ${targetCount ? '' : 'disabled'}>${bcastState.mode === 'pick' ? 'ابعت للي مختارهم' : 'ابعت للكل'}</button>
    </div>` : ''}
    <ul class="plain bc-list">
      ${rows.length ? rows.map((b) => {
        const total = b.recipient_count || 0;
        const seen = opened.get(b.id) || 0;
        const mine = myRec.has(b.id);
        return `<li class="item bc-item">
          <div class="bc-head"><b>${esc(b.sender_name || '')}</b><span class="tag">${esc(fmtDate(b.created_at))}</span></div>
          <p class="bc-body">${esc(b.body)}</p>
          <div class="bc-foot">
            ${(boss || b.sender_id === me.id) ? `<span class="tag">فتحها ${seen} من ${total}</span>` : ''}
            ${mine ? `<span class="tag ${myRec.get(b.id) ? 'ok' : ''}">${myRec.get(b.id) ? 'مقروء' : 'جديد'}</span>` : ''}
          </div>
        </li>`;
      }).join('') : '<li class="muted">مفيش برودكاستس لسه</li>'}
    </ul>
  </div>`);

  const bcastRoot = el || document;
  bcastRoot.querySelectorAll('[data-bcmode]').forEach((b) => {
    b.addEventListener('click', () => { bcastState.mode = b.dataset.bcmode; drawBroadcasts(which, body); });
  });
  bcastRoot.querySelectorAll('[data-bcpick]').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) bcastState.picked.add(cb.dataset.bcpick);
      else bcastState.picked.delete(cb.dataset.bcpick);
      const n = bcastState.mode === 'pick' ? bcastState.picked.size : bcastState.recipients.length;
      const cnt = document.getElementById('bc-count');
      if (cnt) cnt.textContent = 'هتوصل لـ ' + n + ' · ' + (bcastState.mode === 'pick' ? 'المختارين' : (me.role_code === 'owner' ? 'كل الفريق' : 'فريقك'));
      const sb = document.getElementById('bc-send');
      if (sb) sb.disabled = n === 0;
    });
  });
  const sendBtn = document.getElementById('bc-send');
  if (sendBtn) sendBtn.addEventListener('click', async () => {
    const box = document.getElementById('bc-body');
    const txt = (box && box.value || '').trim();
    if (!txt) return toast('اكتب الرسالة الأول', true);
    const targets = bcastTargets();
    if (!bcastState.recipients.length) return toast('مفيش حد في الفريق', true);
    if (!targets.length) return toast('اختار حد على الأقل', true);
    if (bcastState.busy) return;
    bcastState.busy = true;
    sendBtn.disabled = true;
    /* S-BCAST-01.R1: the send is crm_send_broadcast's, so the audience and the team guard are
       the server's and its refusals (bcast_empty, bcast_no_pick, not_my_team) are reachable */
    const audience = bcastState.mode === 'pick'
      ? 'pick'
      : ((me.role_code === 'owner' || me.role_code === 'head_of_sales') ? 'all' : 'team');
    const { error: e1 } = await sb.rpc('crm_send_broadcast', {
      p_audience: audience,
      p_body: txt,
      p_user_ids: audience === 'pick' ? targets.map((p) => p.id) : null,
    });
    bcastState.busy = false;
    sendBtn.disabled = false;
    if (e1) {
      const code = /refused:([a-z_]+)/.exec(e1.message || '');
      const words = {
        bcast_empty: 'الرسالة فاضية', bcast_no_pick: 'اختار حد على الأقل',
        not_my_team: 'مش من فريقك', not_yours: 'مش من حقك',
      };
      return toast(code && words[code[1]] ? words[code[1]] : e1.message, true, code ? 'err.' + code[1] : undefined);
    }
    draftClearField('bc-body');
    toast('البرودكاست اتبعت');
    drawBroadcasts(which, body);
  });
}

async function drawRequests(which, body) {
  const el = which === 'seller' ? $('seller') : body;
  const paint = (html) => {
    if (which === 'seller') { el.innerHTML = shell('requests', html, 'seller'); bindRail((k) => loadSellerTab(k)); }
    else el.innerHTML = html;
  };
  paint('<div class="card"><p class="muted">لحظة…</p></div>');

  const boss = isBossRole();
  const { data: reqs, error } = await sb.from('contact_requests')
    .select('id, unit_id, requester_id, requester_name, lister_id, status, created_at, decided_by, decided_by_name, decided_at, reminded_at, remind_count')
    .order('created_at', { ascending: false }).limit(300);
  if (error) { paint(`<div class="card"><p class="msg err">${esc(error.message)}</p></div>`); return; }
  const rows = reqs || [];
  /* crm_decide_request records the decider by id, not by name, so the name is read here
     instead of writing a second time into a row that is already decided. */
  const deciderIds = [...new Set(rows.filter((r) => r.decided_by && !r.decided_by_name).map((r) => r.decided_by))];
  if (deciderIds.length) {
    const { data: ppl } = await sb.from('profiles').select('id, full_name, username').in('id', deciderIds);
    const dn = new Map((ppl || []).map((p) => [p.id, p.full_name || p.username || '']));
    rows.forEach((r) => { if (!r.decided_by_name && r.decided_by) r.decided_by_name = dn.get(r.decided_by) || ''; });
  }
  const ids = [...new Set(rows.map((r) => r.unit_id))];
  let units = [];
  if (ids.length) {
    const { data } = await sb.from('resale_units').select('id, title, created_by_name').in('id', ids);
    units = data || [];
  }
  const un = new Map(units.map((u) => [u.id, u]));

  const mine = rows.filter((r) => r.requester_id === me.id);
  const waiting = rows.filter((r) => r.status === 'pending' && (boss || r.lister_id === me.id));
  const answered = rows.filter((r) => r.status !== 'pending');

  const item = (r, canDecide) => {
    const u = un.get(r.unit_id);
    const st = REQ_TXT_SHORT[r.status] || r.status;
    return `<li class="item rq-item">
      <div class="rq-top">
        <b>${esc(u ? u.title : '—')}</b>
        <span class="chip mini${r.status === 'approved' ? ' ok' : r.status === 'declined' ? ' dnc' : ''}">${esc(st)}</span>
      </div>
      <div class="lt-meta">
        <span class="tag">اللي طلب: ${esc(r.requester_name || '—')}</span>
        <span class="tag">طلب: ${esc(fmtDate(r.created_at))}</span>
        <span class="tag">حاططها: ${esc(u ? (u.created_by_name || '—') : '—')}</span>
      </div>
      ${r.status === 'pending' && r.remind_count ? `<div class="lt-meta"><span class="tag">فكّرك ${esc(r.remind_count)} مرة · ${esc(fmtDate(r.reminded_at))}</span></div>` : ''}
      ${r.status === 'pending' ? '' : `<div class="lt-meta"><span class="tag">${esc(st)}: ${esc(r.decided_by_name || '—')} · ${esc(fmtDate(r.decided_at))}</span></div>`}
      ${canDecide && r.status === 'pending' ? `<div class="actions"><button class="primary" type="button" data-rq-ok="${r.id}">وافق</button><button class="ghost" type="button" data-rq-no="${r.id}">ارفض</button></div>` : ''}
    </li>`;
  };

  paint(`
   <div id="screen-requests">
    <div class="card">
      <h1>الريكوستات</h1>
      <p class="muted">مين طلب بيانات صاحب وحدة، امتى، ومين وافق أو رفض.</p>
    </div>

    <div class="card" data-list="mine">
      <h2>طلباتي (${mine.length})</h2>
      ${mine.length ? `<ul class="plain">${mine.map((r) => item(r, false)).join('')}</ul>` : '<p class="muted">مفيش طلبات عملتها.</p>'}
    </div>

    <div class="card" data-list="waiting">
      <h2>مستنية ردك (${waiting.length})</h2>
      ${waiting.length ? `<ul class="plain">${waiting.map((r) => item(r, true)).join('')}</ul>` : '<p class="muted">مفيش طلبات مستنية ردك.</p>'}
    </div>

    <div class="card" data-list="answered">
      <h2>اللي اترد عليها (${answered.length})</h2>
      ${answered.length ? `<ul class="plain">${answered.map((r) => item(r, false)).join('')}</ul>` : '<p class="muted">مفيش طلبات اترد عليها.</p>'}
    </div>
   </div>`);

  const decide = async (id, status) => {
    /* the row's own status is only the pre-check that keeps an answered row from firing;
       the decision is crm_decide_request's (S-REQ-02.R2), which refuses a second one and
       notifies the requester itself */
    const row = (rows || []).find((r) => String(r.id) === String(id));
    if (row && row.status !== 'pending') return toast(tr('الطلب ده اترد عليه خلاص'), true, 'err.second_decision');
    const { error: e } = await sb.rpc('crm_decide_request', { p_request_id: id, p_approve: status === 'approved' });
    if (e) {
      if (/second_decision|refused/i.test(e.message || '')) return toast(tr('الريكوست ده اترد عليه خلاص'), true, 'err.second_decision');
      return toast(e.message || 'مش عارف أرد على الطلب', true);
    }
    toast(status === 'approved' ? 'اتوافق على الطلب' : 'اترفض الطلب');
    drawRequests(which, body);
  };
  el.querySelectorAll('[data-rq-ok]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rqOk, 'approved')));
  el.querySelectorAll('[data-rq-no]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.rqNo, 'declined')));

}

/* ============ شاشة المالك ============ */

const ownerState = { tab: 'overview', sellers: [], labels: [], kpiRange: 'today', kpiSeller: 'all', leadSub: 'batch', shownKey: '' };

async function renderOwner() {
  const el = $('owner');
  el.innerHTML = shell(ownerState.tab || 'overview', '<div id="owner-body"></div>', 'owner');
  bindRail((k) => {
    if (k === 'leads') ownerState.tab = ownerState.leadSub || 'batch';
    else ownerState.tab = k;
    renderOwnerBody();
  });
  await renderOwnerBody();
}

async function renderOwnerBody(opts) {
  let body = $('owner-body');
  if (!body) return;
  /* LLD X2: on a manager's rail the pipeline is painted straight into the body, so the
     declared id goes on a plain wrapper that holds exactly what the screen paints. Nothing
     else is added to it: no class, no style, no other attribute, so the cards inside keep
     the layout they had. */
  if (isLeadKey(ownerState.tab)) {
    body.innerHTML = '<div id="screen-pipeline"></div>';
    body = body.firstElementChild;
    if (!body) return;
  }
  try { if (me && me.id) localStorage.setItem('crmtab:' + me.id, ownerState.tab); } catch (_) {}
  const railKey = isLeadKey(ownerState.tab) ? 'leads' : ownerState.tab;
  $('owner').querySelectorAll('.rail button').forEach((b) => b.classList.toggle('on', b.dataset.stab === railKey));
  const pane = body.parentElement;
  let nav = document.getElementById('leads-nav');
  if (isLeadKey(ownerState.tab)) {
    if (!nav && pane) {
      nav = document.createElement('div');
      nav.className = 'card leads-nav';
      nav.id = 'leads-nav';
      pane.insertBefore(nav, body);
    }
    if (nav) nav.innerHTML = leadsNavInner(ownerState.tab);
  } else if (nav) nav.remove();
  const oForce = !!(opts && opts.force);
  const oKey = 'owner:' + ownerState.tab;
  const oSame = ownerState.shownKey === oKey;
  if (oForce) tabScreens.delete(oKey);
  if (!oSame && !oForce && ownerState.shownKey) tabStash(ownerState.shownKey, body);
  const restored = (!oForce && !oSame) ? tabRestore(oKey, body) : false;
  ownerState.shownKey = oKey;
  if (!restored) body.innerHTML = '<div class="card"><p class="muted">لحظة…</p></div>';

  const [{ data: sellers }, { data: labels }] = await Promise.all([
    sb.from('profiles').select('id, full_name, username, role_code, active, email, phone_e164, phone_raw, team_lead_id, is_qa').order('full_name'),
    sb.from('labels').select('id, name, kind').order('name'),
  ]);
  /* a database without is_qa still lists the users: the column is the only thing lost */
  let sellersFallback = sellers;
  if (!sellersFallback) {
    const fb = await sb.from('profiles').select('id, full_name, username, role_code, active, email, phone_e164, phone_raw, team_lead_id').order('full_name');
    sellersFallback = fb.data;
  }
  ownerState.sellers = sellersFallback || [];
  ownerState.labels = labels || [];

  if (ownerState.shownKey !== oKey) return;   /* المستخدم بدّل تاب تاني - منرسمش نتيجة قديمة */
  if (ownerState.tab === 'overview') return quietDraw(drawOverview(body), body, restored);
  if (ownerState.tab === 'labels') return quietDraw(drawLabels(body), body, restored);
  if (ownerState.tab === 'import') return quietDraw(drawImport(body), body, restored);
  if (ownerState.tab === 'kpi') {
    /* The design's KPI surface is crm-admin's view (its targets card and its compare card),
       which reads the crm_kpi_* functions. The rail opens that one; drawKpi stays in the file
       until the next build removes it. */
    if (window.CRM_ADMIN && typeof window.CRM_ADMIN.mount === 'function') {
      return quietDraw((async () => {
        await window.CRM_ADMIN.mount(body);
        await window.CRM_ADMIN.tab('kpi');
      })(), body, restored);
    }
    return quietDraw(drawKpi(body), body, restored);
  }
  /* 0669: تاب المستخدمين بقى يترسم من crm-people لما يكون محمّل (عشان الـhooks
     بتاعته هي اللي في التصميم)، وبيرجع للكود القديم لو الملف مش موجود. */
  if (ownerState.tab === 'users') {
    /* 0672: crm-people بقت تتعرض كـmounts مستقلة (renderUsers / renderAttendance /
       renderLogs) زي ما التصميم بيحط الشاشات دي في بيوتها، مش تاب واحد في الأدوات. */
    if (window.CRM_PEOPLE && typeof window.CRM_PEOPLE.renderUsers === 'function') {
      return quietDraw(Promise.resolve(window.CRM_PEOPLE.renderUsers(body)), body, restored);
    }
    return quietDraw(drawUsers(body), body, restored);
  }
  if (ownerState.tab === 'dist') {
    /* The design's distribution surface is crm-intake's view (its buckets are sources, not
       lifecycle states). The rail opens that one; drawDist stays in the file as the fallback
       for when the module is not loaded, and goes in the next build. */
    if (window.CRM_INTAKE && typeof window.CRM_INTAKE.renderInto === 'function') {
      return quietDraw(Promise.resolve(window.CRM_INTAKE.renderInto(body, 'dist')), body, restored);
    }
    return quietDraw(drawDist(body), body, restored);
  }
  if (ownerState.tab === 'data') return quietDraw(drawData(body), body, restored);
  if (ownerState.tab === 'longterm') return quietDraw(drawLongTermAdmin(body), body, restored);
  if (ownerState.tab === 'closed') return quietDraw(drawClosedDeals(restored, body), body, restored);
  if (ownerState.tab === 'batch') return quietDraw(drawLeadsAdminBatch(body), body, restored);
  if (ownerState.tab === 'follow') return quietDraw(drawLeadsAdminFollow(body), body, restored);
  if (ownerState.tab === 'meet') return quietDraw(drawLeadsAdminMeet(body), body, restored);
  if (ownerState.tab === 'done') return quietDraw(drawLeadsAdminDone(body), body, restored);
  if (ownerState.tab === 'campaign') return quietDraw(drawLeadsAdminCampaign(body), body, restored);
  if (ownerState.tab === 'resale') return quietDraw(drawResale('owner', body), body, restored);
  if (ownerState.tab === 'notifs') {
    /* 0687: the rail's notifs tab paints the notifications module when it is loaded,
       and falls back to the settings screen when it is not. Same shape as the users tab. */
    if (window.CRM_NOTIFS && typeof window.CRM_NOTIFS.render === 'function') {
      return quietDraw(Promise.resolve(window.CRM_NOTIFS.render(body)), body, restored);
    }
    return quietDraw(drawNotifSettings('owner', body), body, restored);
  }
  /* 0674: الريكوستات والبرودكاست من crm-deals لما يكون محمّل، وإلا القديم */
  if (ownerState.tab === 'requests' || ownerState.tab === 'bcast') {
    if (dealsMount(body, ownerState.tab === 'requests' ? 'req' : 'bc')) return;
    if (ownerState.tab === 'bcast') return quietDraw(drawBroadcasts('owner', body), body, restored);
    return quietDraw(drawRequests('owner', body), body, restored);
  }
  if (ownerState.tab === 'tools') return quietDraw(drawTools('owner', body), body, restored);
  if (ownerState.tab === 'sv') return quietDraw(drawSellerView(body), body, restored);
  if (ownerState.tab === 'attendance') {
    if (window.CRM_PEOPLE && typeof window.CRM_PEOPLE.renderAttendance === 'function') {
      return quietDraw(Promise.resolve(window.CRM_PEOPLE.renderAttendance(body)), body, restored);
    }
    return quietDraw(drawAttendance(body), body, restored);
  }
  if (ownerState.tab === 'cal') return quietDraw(drawCalendar('owner', restored), body, restored);
  if (ownerState.tab === 'attendance') {
    if (window.CRM_PEOPLE && typeof window.CRM_PEOPLE.renderAttendance === 'function') {
      return quietDraw(Promise.resolve(window.CRM_PEOPLE.renderAttendance(body)), body, restored);
    }
    return quietDraw(drawAttendance(body), body, restored);
  }
}

/* LLD-806 / LLD-1186: the KPI table's metric definitions in one place. The table, its total
   row and the comparison all read this function, so a figure means the same thing on both
   sides of a compare. Every figure is the same one the table has always shown: سحبات = the
   batches opened in the window, ليد = the distinct leads pulled in them, رد = distinct leads
   that answered, فولو = leads with a callback, ميتنج = leads that reached a meeting, and the
   green/red split behind the answer figure. */
async function kpiCompute(since, until) {
  let bq = sb.from('batches').select('id, seller_id, size, status, opened_at').gte('opened_at', since);
  let aq = sb.from('attempts').select('seller_id, lead_id, outcome').is('voided_at', null).gte('attempted_at', since);
  if (until) { bq = bq.lte('opened_at', until); aq = aq.lte('attempted_at', until); }

  const [{ data: batches }, { data: att }, { data: mtg }, { data: states }] = await Promise.all([
    bq,
    aq,
    sb.from('meetings').select('seller_id, lead_id, scheduled_at, created_at, held'),
    sb.from('lead_state').select('lead_id, callback_at, status_code'),
  ]);

  const batchIds = (batches || []).map((b) => b.id);
  let links = [];
  if (batchIds.length) {
    const { data } = await sb.from('batch_leads').select('batch_id, lead_id').in('batch_id', batchIds);
    links = data || [];
  }

  const sellerOfBatch = new Map((batches || []).map((b) => [b.id, b.seller_id]));
  const batchesOf = new Map();
  const pulledOf = new Map();
  (batches || []).forEach((b) => {
    if (!b.seller_id) return;
    batchesOf.set(b.seller_id, (batchesOf.get(b.seller_id) || 0) + 1);
  });
  links.forEach((l) => {
    const sid = sellerOfBatch.get(l.batch_id);
    if (!sid) return;
    if (!pulledOf.has(sid)) pulledOf.set(sid, new Set());
    pulledOf.get(sid).add(l.lead_id);
  });

  const callbackSet = new Set();
  const futureSet = new Set();
  (states || []).forEach((r) => {
    if (r.callback_at) callbackSet.add(r.lead_id);
    if (r.status_code === 'future_potential') futureSet.add(r.lead_id);
  });

  const calledOf = new Map();
  const answeredOf = new Map();
  const meetsOf = new Map();
  const setIn = (m, k) => { if (!m.has(k)) m.set(k, new Set()); return m.get(k); };

  (att || []).forEach((r) => {
    const sid = r.seller_id;
    const own = sid ? pulledOf.get(sid) : null;
    if (!own || !own.has(r.lead_id)) return;
    setIn(calledOf, sid).add(r.lead_id);
    if (r.outcome && r.outcome !== 'no_answer') setIn(answeredOf, sid).add(r.lead_id);
  });
  (mtg || []).forEach((r) => {
    const sid = r.seller_id;
    const own = sid ? pulledOf.get(sid) : null;
    if (!own || !own.has(r.lead_id)) return;
    setIn(meetsOf, sid).add(r.lead_id);
  });

  const stat = (sid) => {
    const own = pulledOf.get(sid) || new Set();
    const called = calledOf.get(sid) || new Set();
    const answered = answeredOf.get(sid) || new Set();
    const meets = meetsOf.get(sid) || new Set();
    let follow = 0;
    let green = 0;
    own.forEach((id) => {
      const hot = callbackSet.has(id) || meets.has(id) || futureSet.has(id);
      if (callbackSet.has(id)) follow++;
      if (answered.has(id) && hot) green++;
    });
    let noAnswer = 0;
    called.forEach((id) => { if (!answered.has(id)) noAnswer++; });
    return {
      batches: batchesOf.get(sid) || 0,
      pulled: own.size,
      answered: answered.size,
      noAnswer,
      meets: meets.size,
      follow,
      green,
      red: answered.size - green,
      notCalled: Math.max(0, own.size - called.size),
    };
  };

  const out = new Map();
  pulledOf.forEach((_, sid) => out.set(sid, stat(sid)));
  batchesOf.forEach((_, sid) => { if (!out.has(sid)) out.set(sid, stat(sid)); });
  return out;
}

/* LLD-1186 / LLD-806: one comparison surface. Two windows, each with its own scope — all
   sellers, one team, or one seller — and both sides read kpiCompute, the same definitions the
   table above uses, so a figure means the same thing in column A and column B. assumption:
   a team is the sellers whose team_lead_id is that team lead, the same membership the data
   screen uses for a team lead, because the rule names teams and app.js holds no team table. */
const cmpState = { aFrom: '', aTo: '', bFrom: '', bTo: '', scopeA: 'all', scopeB: 'all' };
/* O-KPI-06.R2: the compare windows are Cairo days, like every other day the screen groups by */
function cmpDay(d) { return cairoDay(d); }
function cmpDefaults() {
  if (cmpState.aFrom) return;
  const today = new Date();
  const bTo = new Date(today.getTime() - 30 * 86400000);
  const bFrom = new Date(today.getTime() - 59 * 86400000);
  const aTo = new Date(today.getTime() - 31 * 86400000);
  const aFrom = new Date(today.getTime() - 60 * 86400000);
  cmpState.aFrom = cmpDay(aFrom); cmpState.aTo = cmpDay(aTo);
  cmpState.bFrom = cmpDay(bFrom); cmpState.bTo = cmpDay(bTo);
}
function cmpScopeOptions(cur) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const all = (ownerState.sellers || []).filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  const teams = all.filter((s) => s.role_code === 'team_lead');
  const out = ['<option value="all"' + (cur === 'all' ? ' selected' : '') + '>' + T('كل البياعين') + '</option>'];
  teams.forEach((t) => {
    const v = 'team:' + t.id;
    out.push('<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + T('تيم') + ' · ' + esc(t.full_name || t.username || '') + '</option>');
  });
  all.filter((s) => s.role_code !== 'team_lead').forEach((s) => {
    out.push('<option value="' + s.id + '"' + (cur === s.id ? ' selected' : '') + '>' + esc(s.full_name || s.username || '') + '</option>');
  });
  return out.join('');
}
function cmpSellerIds(scope) {
  const all = (ownerState.sellers || []).filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  if (!scope || scope === 'all') return null;
  if (scope.indexOf('team:') === 0) {
    const tl = scope.slice(5);
    return all.filter((s) => s.team_lead_id === tl || s.id === tl).map((s) => s.id);
  }
  return [scope];
}
function cmpSum(perSeller, ids) {
  const zero = { batches: 0, pulled: 0, answered: 0, noAnswer: 0, meets: 0, follow: 0, green: 0, red: 0, notCalled: 0 };
  const out = Object.assign({}, zero);
  perSeller.forEach((v, sid) => {
    if (ids && ids.indexOf(sid) === -1) return;
    Object.keys(zero).forEach((k) => { out[k] += v[k]; });
  });
  return out;
}
async function runCompare() {
  const out = $('cmp-out');
  if (!out) return;
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  out.innerHTML = '<p class="muted">' + T('بيقارن…') + '</p>';
  const win = (f, t) => ({ since: new Date(f + 'T00:00:00').toISOString(), until: new Date(t + 'T23:59:59.999').toISOString() });
  const A = win(cmpState.aFrom, cmpState.aTo);
  const B = win(cmpState.bFrom, cmpState.bTo);
  const [pa, pb] = await Promise.all([kpiCompute(A.since, A.until), kpiCompute(B.since, B.until)]);
  const va = cmpSum(pa, cmpSellerIds(cmpState.scopeA));
  const vb = cmpSum(pb, cmpSellerIds(cmpState.scopeB));
  const rows = [['سحبات', 'batches'], ['ليد', 'pulled'], ['رد', 'answered'], ['فولو', 'follow'], ['ميتنج', 'meets']];
  const delta = (n) => (n > 0 ? '+' + n : String(n));
  out.innerHTML = '<table class="ktable kpi2" data-testid="compare-table"><thead><tr><th>' +
    T('الرقم') + '</th><th>A</th><th>B</th><th>' + T('الفرق') + '</th></tr></thead><tbody>' +
    rows.map(([lbl, k]) => '<tr><td class="kname">' + T(lbl) + '</td><td class="num"><b>' + va[k] +
      '</b></td><td class="num"><b>' + vb[k] + '</b></td><td class="num">' + delta(vb[k] - va[k]) + '</td></tr>').join('') +
    '</tbody></table>';
}

async function drawKpi(body) {
  cmpDefaults();
  /* the compare card's labels go through tr(), so drawKpi needs the same helper the other
     screens use */
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const range = ownerState.kpiRange || '7d';
  const localDay = (d) => {
    const x = new Date(d);
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  const fromVal = ownerState.kpiFrom || localDay(Date.now());
  const toVal = ownerState.kpiTo || fromVal;
  let since = null;
  let until = null;
  if (range === 'today') {
    const d = new Date(); d.setHours(0, 0, 0, 0); since = d.toISOString();
  } else if (range === '7d') {
    since = daysAgo(7);
  } else if (range === '30d') {
    since = daysAgo(30);
  } else {
    since = new Date(fromVal + 'T00:00:00').toISOString();
    until = new Date(toVal + 'T23:59:59.999').toISOString();
  }

  const perSeller = await kpiCompute(since, until);
  const zeroStat = { batches: 0, pulled: 0, answered: 0, noAnswer: 0, meets: 0, follow: 0, green: 0, red: 0, notCalled: 0 };
  const stat = (sid) => perSeller.get(sid) || zeroStat;
  const sellers = ownerState.sellers.filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  const sel = ownerState.kpiSeller || 'all';
  const shown = sellers.filter((s) => sel === 'all' || s.id === sel);

  const total = { batches: 0, pulled: 0, answered: 0, noAnswer: 0, meets: 0, follow: 0, green: 0, red: 0, notCalled: 0 };
  shown.forEach((s) => {
    const v = stat(s.id);
    Object.keys(total).forEach((k) => { total[k] += v[k]; });
  });

  const cell = (n) => `<td class="num"><b>${n}</b></td>`;
  const bar = (green, red) => {
    const t = green + red;
    if (!t) return '<span class="qbar"><i class="q-none"></i></span>';
    return `<span class="qbar"><i class="q-red" style="flex:${red}"></i><i class="q-green" style="flex:${green}"></i></span>`;
  };
  const acell = (v) => `<td class="num"><b>${v.answered}</b> ${bar(v.green, v.red)}</td>`;

  const rows = shown.map((s) => {
    const v = stat(s.id);
    return `<tr>
      <td class="kname">${esc(s.full_name || s.username || '')}</td>
      <td class="num">${v.batches}</td>
      <td class="num">${v.pulled}</td>
      ${acell(v)}
      ${cell(v.follow)}
      ${cell(v.meets)}
    </tr>`;
  }).join('');

  body.innerHTML = `
    <div class="card">
      <div class="kfilters">
        <select id="kpi-range" data-testid="kpi-range">
          <option value="today" ${range === 'today' ? 'selected' : ''}>النهارده</option>
          <option value="7d" ${range === '7d' ? 'selected' : ''}>آخر 7 أيام</option>
          <option value="30d" ${range === '30d' ? 'selected' : ''}>آخر 30 يوم</option>
          <option value="custom" ${range === 'custom' ? 'selected' : ''}>مخصص</option>
        </select>
        <select id="kpi-seller">
          <option value="all" ${sel === 'all' ? 'selected' : ''}>كل البياعين</option>
          ${sellers.map((s) => `<option value="${s.id}" ${sel === s.id ? 'selected' : ''}>${esc(s.full_name || s.username || '')}</option>`).join('')}
        </select>
      </div>

      ${range === 'custom' ? `<div class="kdates">
        <label>من تاريخ<input type="date" id="kpi-from" value="${fromVal}"></label>
        <label>إلى تاريخ<input type="date" id="kpi-to" value="${toVal}"></label>
        <span class="muted">${fromVal === toVal ? 'يوم واحد' : 'من ' + fromVal + ' لـ ' + toVal}</span>
      </div>` : ''}

      <div class="kpi kpi5">
        <div><b>${total.batches}</b><span>سحبات</span></div>
        <div><b>${total.pulled}</b><span>ليد</span></div>
        <div><b>${total.answered}</b><span>رد</span></div>
        <div><b>${total.follow}</b><span>فولو</span></div>
        <div><b>${total.meets}</b><span>ميتنج</span></div>
      </div>

      <h2 style="margin-top:18px">لكل بياع</h2>
      <div class="kscroll">
        <table class="ktable kpi2">
          <thead><tr>
            <th>البياع</th><th>سحبات</th><th>ليد</th>
            <th>رد <span class="thsub">(مكالمات فيها رد)</span><span class="thsub-s">(مكالمات)</span></th>
            <th>فولو</th><th>ميتنج</th>
          </tr></thead>
          <tbody>${rows || '<tr><td colspan="6" class="muted">مفيش بيانات</td></tr>'}</tbody>
          <tfoot><tr>
            <td class="kname">الإجمالي</td>
            <td class="num">${total.batches}</td>
            <td class="num">${total.pulled}</td>
            ${acell(total)}
            ${cell(total.follow)}
            ${cell(total.meets)}
          </tr></tfoot>
        </table>
      </div>
      <p class="muted">أعداد مش نسب. سحبات = السحبات اللي اتفتحت في الفترة، ليد = عدد الليدز المختلفة اللي نزلت فيها (الليد اللي اتسحب أكتر من مرة بيتحسب مرة واحدة، عشان كده 7 سحبات مش معناها 70 ليد). رد (مكالمات فيها رد) = عدد العملاء اللي ردّوا فعلاً مهما كانت الإجابة. فولو = اللي عليهم ميعاد متابعة. ميتنج = اللي دخلوا ميتنج. الشريط جنب الرد: الأحمر رد ومفيش وراه فولو ولا ميتنج ولا اهتمام مستقبلي، والأخضر وراه واحد منهم.</p>
    </div>

    <div class="card" id="kpi-compare-card">
      <h2>${T('قارن فترتين')}</h2>
      <p class="muted">${T('فترتين أو تيمين أو بياعين جنب بعض، بنفس تعريفات الأرقام اللي فوق.')}</p>
      <div class="kdates">
        <label>${T('أ من')}<input type="date" id="cmp-a-from" value="${cmpState.aFrom}"></label>
        <label>${T('أ لـ')}<input type="date" id="cmp-a-to" value="${cmpState.aTo}"></label>
        <label>${T('ب من')}<input type="date" id="cmp-b-from" value="${cmpState.bFrom}"></label>
        <label>${T('ب لـ')}<input type="date" id="cmp-b-to" value="${cmpState.bTo}"></label>
      </div>
      <div class="kfilters">
        <select id="cmp-scope-a" data-testid="cmp-scope-a">${cmpScopeOptions(cmpState.scopeA)}</select>
        <select id="cmp-scope-b" data-testid="cmp-scope-b">${cmpScopeOptions(cmpState.scopeB)}</select>
        <button class="primary" type="button" data-act="compare" id="cmp-run" data-testid="compare">${T('قارن')}</button>
      </div>
      <div id="cmp-out" data-testid="compare-out"></div>
    </div>`;

  $('kpi-range').addEventListener('change', (e) => {
    ownerState.kpiRange = e.target.value;
    if (ownerState.kpiRange === 'custom') {
      if (!ownerState.kpiFrom) ownerState.kpiFrom = localDay(Date.now());
      if (!ownerState.kpiTo) ownerState.kpiTo = ownerState.kpiFrom;
    }
    renderOwnerBody();
  });
  if ($('kpi-from')) $('kpi-from').addEventListener('change', (e) => {
    ownerState.kpiFrom = e.target.value;
    if (!ownerState.kpiTo || ownerState.kpiTo < ownerState.kpiFrom) ownerState.kpiTo = ownerState.kpiFrom;
    renderOwnerBody();
  });
  if ($('kpi-to')) $('kpi-to').addEventListener('change', (e) => {
    ownerState.kpiTo = e.target.value;
    renderOwnerBody();
  });
  $('kpi-seller').addEventListener('change', (e) => { ownerState.kpiSeller = e.target.value; renderOwnerBody(); });
  ['aFrom', 'aTo', 'bFrom', 'bTo'].forEach((key) => {
    const id = 'cmp-' + (key === 'aFrom' ? 'a-from' : key === 'aTo' ? 'a-to' : key === 'bFrom' ? 'b-from' : 'b-to');
    const el = $(id);
    if (el) el.addEventListener('change', (e) => { cmpState[key] = e.target.value; });
  });
  const sa = $('cmp-scope-a'); if (sa) sa.addEventListener('change', (e) => { cmpState.scopeA = e.target.value; });
  const sb2 = $('cmp-scope-b'); if (sb2) sb2.addEventListener('change', (e) => { cmpState.scopeB = e.target.value; });
  const run = document.querySelector('[data-act="compare"]');
  if (run) run.addEventListener('click', () => { runCompare(); });
}

/* ---------- الحضور والانصراف ---------- */

const attendanceState = { range: '7', day: '', seller: 'all' };
const officeState = { editing: '', points: [], err: null };

async function drawAttendance(body) {
  const days = Math.max(1, Number(attendanceState.range || 7));
  const day = attendanceState.day || '';
  const today = new Date();
  const first = new Date(today); first.setHours(0, 0, 0, 0);
  if (day) first.setTime(new Date(day + 'T00:00:00').getTime());
  else first.setDate(first.getDate() - (days - 1));
  const last = day ? new Date(first) : new Date(today);
  const end = new Date(last); end.setHours(23, 59, 59, 999);

  const sellers = leadScopePeople();
  const byId = new Map((ownerState.sellers || []).map((s) => [s.id, s]));

  const [{ data: cfg }, opRes] = await Promise.all([
    sb.from('settings').select('work_start, work_end').eq('id', 1).maybeSingle(),
    sb.from('office_points').select('id, label, lat, lng, radius_m, active').order('label'),
  ]);
  const office = cfg || {};
  officeState.points = opRes.data || [];
  officeState.err = opRes.error || null;
  const pointName = new Map(officeState.points.map((p) => [p.id, p.label]));
  const editing = officeState.editing && officeState.points.some((p) => p.id === officeState.editing) ? officeState.editing : '';
  const editPt = officeState.points.find((p) => p.id === editing) || null;
  const startMin = hhmmMin(office.work_start || '09:00');
  const endMin = hhmmMin(office.work_end || '18:00');

  const firstDay = first.toLocaleDateString('en-CA');
  const lastDay = last.toLocaleDateString('en-CA');
  let aq = sb.from('attendance')
    .select('*')
    .gte('work_day', firstDay).lte('work_day', lastDay)
    .order('work_day', { ascending: false });
  if (attendanceState.seller !== 'all') aq = aq.eq('profile_id', attendanceState.seller);
  const { data: att, error: aerr } = await aq;
  const attRows = att || [];

  const attTable = aerr
    ? `<p class="msg err">${esc(/does not exist|Could not find the table/i.test(aerr.message || '') ? 'لازم ملف 31_attendance.sql يتشغل مرة واحدة في Supabase.' : aerr.message)}</p>`
    : (attRows.length ? `
      <div class="att-wrap"><table class="att-table">
        <thead><tr><th>اليوم</th><th>السيلز</th><th>حضور</th><th>انصراف</th><th>متأخر</th><th>بدري</th><th>المسافة</th><th>المكان</th></tr></thead>
        <tbody>
          ${attRows.map((r) => {
            const s = byId.get(r.profile_id);
            const inMin = r.check_in_at ? hhmmMin(cairoHHMM(r.check_in_at)) : null;
            const outMin = r.check_out_at ? hhmmMin(cairoHHMM(r.check_out_at)) : null;
            const late = inMin === null ? null : Math.max(0, inMin - startMin);
            const early = outMin === null ? null : Math.max(0, endMin - outMin);
            return `<tr>
              <td>${esc(crmWeekDay(r.work_day + 'T12:00:00') + ' ' + crmDay(r.work_day + 'T12:00:00'))}</td>
              <td>${esc(s ? (s.full_name || s.username) : '—')}</td>
              <td>${r.check_in_at ? esc(cairoHHMM(r.check_in_at)) : '<span class="muted">—</span>'}</td>
              <td>${r.check_out_at ? esc(cairoHHMM(r.check_out_at)) : '<span class="chip mini dnc">لسه</span>'}</td>
              <td>${late === null ? '—' : (late ? `<span class="chip mini dnc">${late} د</span>` : '<span class="chip mini ok">في الميعاد</span>')}</td>
              <td>${early === null ? '—' : (early ? `<span class="chip mini dnc">${early} د</span>` : '<span class="chip mini ok">—</span>')}</td>
              <td class="muted">${r.check_in_m != null ? r.check_in_m + 'م' : '—'}${r.check_out_m != null ? ' / ' + r.check_out_m + 'م' : ''}</td>
              <td class="muted">${esc(pointName.get(r.check_in_point) || pointName.get(r.check_out_point) || '—')}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>` : '<p class="muted">مفيش تسجيل حضور في المدة دي. السيلز بيسجل من زرار الحضور اللي فوق.</p>');

  const fmtDay = (d) => crmWeekDay(d + 'T12:00:00') + ' ' + crmDay(d + 'T12:00:00');

  body.innerHTML = `
    <div class="card">
      <h2>الحضور والانصراف</h2>
      <p class="muted">التسجيل من زرار الحضور اللي فوق، وبيتسجل معاه موقع السيلز والمسافة من المكتب. السيلز ميقدرش يسجل وهو بعيد عن المكتب أكتر من نصف القطر.</p>
      <div class="row">
        <div>
          <label for="att-range">المدة</label>
          <select id="att-range"${day ? ' disabled' : ''}>
            <option value="1"${days === 1 && !day ? ' selected' : ''}>النهارده</option>
            <option value="7"${days === 7 && !day ? ' selected' : ''}>آخر 7 أيام</option>
            <option value="30"${days === 30 && !day ? ' selected' : ''}>آخر 30 يوم</option>
          </select>
        </div>
        <div>
          <label for="att-day">أو يوم معين</label>
          <input id="att-day" type="date" value="${esc(day)}">
        </div>
        <div>
          <label for="att-seller">السيلز</label>
          <select id="att-seller">
            <option value="all">كل السيلز</option>
            ${sellers.map((s) => `<option value="${s.id}"${attendanceState.seller === s.id ? ' selected' : ''}>${esc(s.full_name || s.username || '')}</option>`).join('')}
          </select>
        </div>
      </div>
      ${day ? '<div class="actions"><button class="ghost" id="att-clearday">مسح اليوم</button></div>' : ''}
      <div id="att-out">${attTable}</div>
    </div>
    <div class="card" data-testid="set-office">
      <h2>مواقع الحضور</h2>
      <p class="muted">أي نقطة مفعّلة هنا الحضور بيتقبل جواها. تقدر تضيف أكتر من نقطة، وكل واحدة ليها نصف قطرها. صاحب الشركة والتيم ليدر يقدروا يضيفوا ويعدّلوا ويحذفوا.</p>
      ${officeState.err ? `<p class="msg err">${esc(/does not exist|Could not find the table/i.test(officeState.err.message || '') ? 'لازم ملف 32_office_points.sql يتشغل مرة واحدة في Supabase.' : officeState.err.message)}</p>` : ''}
      ${officeState.points.length ? `
        <div class="att-wrap"><table class="att-table">
          <thead><tr><th>الاسم</th><th>خط العرض</th><th>خط الطول</th><th>نصف القطر</th><th>مفعّل</th><th></th></tr></thead>
          <tbody>
            ${officeState.points.map((p) => `<tr${p.id === editing ? ' class="op-editing"' : ''}>
              <td><b>${esc(p.label)}</b></td>
              <td class="muted">${Number(p.lat).toFixed(5)}</td>
              <td class="muted">${Number(p.lng).toFixed(5)}</td>
              <td>${p.radius_m} م</td>
              <td><label class="op-act"><input type="checkbox" data-testid="office-pause" data-opact="${p.id}" ${p.active ? 'checked' : ''}> ${p.active ? 'شغال' : 'موقوف'}</label></td>
              <td class="op-actions">
                <button class="ghost small" type="button" data-opedit="${p.id}">تعديل</button>
                <button class="ghost small" type="button" data-opdel="${p.id}" data-testid="office-del">حذف</button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table></div>`
        : '<p class="msg err">مفيش نقطة متحددة، الحضور مش هيشتغل لحد ما تضيف نقطة.</p>'}
      <h3 class="dhead" style="margin-top:14px">${editing ? 'تعديل نقطة' : 'إضافة نقطة'}</h3>
      <div class="att-grid">
        <div><label for="op-label">اسم المكان</label><input id="op-label" type="text" value="${esc(editPt ? editPt.label : '')}" placeholder="مثال: المكتب الرئيسي"></div>
        <div><label for="op-radius">نصف القطر (متر)</label><input id="op-radius" type="number" min="30" step="10" value="${editPt ? editPt.radius_m : 300}"></div>
        <div><label for="op-lat">خط العرض</label><input id="op-lat" type="number" step="0.000001" value="${editPt ? editPt.lat : ''}"></div>
        <div><label for="op-lng">خط الطول</label><input id="op-lng" type="number" step="0.000001" value="${editPt ? editPt.lng : ''}"></div>
      </div>
      <div class="actions">
        <button class="ghost small" type="button" id="op-geo">حدد من موقعي</button>
        <button class="primary small" type="button" id="op-save" data-testid="office-save">${editing ? 'حفظ التعديل' : 'إضافة النقطة'}</button>
        ${editing ? '<button class="ghost small" type="button" id="op-cancel">إلغاء</button>' : ''}
      </div>
      <p class="muted">${officeState.points.length ? officeState.points.filter((p) => p.active).length + ' نقطة شغالة من ' + officeState.points.length + '.' : ''}</p>
    </div>
    <div class="card">
      <h2>مواعيد العمل</h2>
      <p class="muted">عليها بيتحسب المتأخر والبدري في الجدول فوق.</p>
      <div class="att-grid">
        <div><label for="att-start">بداية اليوم</label><input id="att-start" type="time" value="${esc(String(office.work_start || '09:00').slice(0, 5))}"></div>
        <div><label for="att-end">نهاية اليوم</label><input id="att-end" type="time" value="${esc(String(office.work_end || '18:00').slice(0, 5))}"></div>
      </div>
      <div class="actions"><button class="primary small" type="button" id="att-save">حفظ المواعيد</button></div>
    </div>

    <div class="card">
      <h2>آخر حركة لكل سيلز</h2>
      <p class="muted">من الحركات المسجلة في النظام (سحب، مكالمة، تغيير حالة، ميتنج) لحد ما التسجيل بالزرار يغني عنها.</p>
      <div id="att-act"><p class="muted">بيجمع…</p></div>
    </div>`;

  $('att-range').addEventListener('change', (e) => { attendanceState.range = e.target.value; attendanceState.day = ''; renderOwnerBody(); });
  $('att-day').addEventListener('change', (e) => { attendanceState.day = e.target.value || ''; renderOwnerBody(); });
  $('att-seller').addEventListener('change', (e) => { attendanceState.seller = e.target.value; renderOwnerBody(); });
  const cd = $('att-clearday');
  if (cd) cd.addEventListener('click', () => { attendanceState.day = ''; renderOwnerBody(); });

  $('op-geo').addEventListener('click', () => {
    const b = $('op-geo');
    if (!navigator.geolocation) return toast('المتصفح مش بيدعم تحديد الموقع', true);
    b.disabled = true; const t = b.textContent; b.textContent = 'بحدد…';
    navigator.geolocation.getCurrentPosition((pos) => {
      b.disabled = false; b.textContent = t;
      $('op-lat').value = pos.coords.latitude.toFixed(6);
      $('op-lng').value = pos.coords.longitude.toFixed(6);
      toast('امتلا الموقع، كمّل الاسم ودوس حفظ');
    }, () => { b.disabled = false; b.textContent = t; toast('مقدرتش أجيب موقعك', true); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  });

  $('op-save').addEventListener('click', async () => {
    const b = $('op-save');
    const lat = Number($('op-lat').value);
    const lng = Number($('op-lng').value);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !lat || !lng) return toast('اكتب خط العرض وخط الطول، أو استخدم «حدد من موقعي».', true);
    const payload = {
      label: ($('op-label').value || '').trim() || 'فرع',
      lat, lng,
      radius_m: Math.max(30, Number($('op-radius').value) || 300),
      updated_at: new Date().toISOString(),
    };
    b.disabled = true; const t = b.textContent; b.textContent = 'بيحفظ…';
    const q = editing
      ? sb.from('office_points').update(payload).eq('id', editing)
      : sb.from('office_points').insert({ ...payload, created_by: me.id });
    const { error } = await q;
    b.disabled = false; b.textContent = t;
    if (error) return toast(/policy|permission/i.test(error.message || '') ? 'مش مسموح تعدّل النقط، لازم ملف 32_office_points.sql يتشغل.' : (error.message || 'مش عارف أحفظ'), true);
    toast(editing ? 'اتعدلت' : 'اتضافت');
    officeState.editing = '';
    renderOwnerBody();
  });

  if ($('op-cancel')) $('op-cancel').addEventListener('click', () => { officeState.editing = ''; renderOwnerBody(); });

  body.querySelectorAll('[data-opedit]').forEach((b) => b.addEventListener('click', () => {
    officeState.editing = b.dataset.opedit;
    renderOwnerBody();
  }));

  body.querySelectorAll('[data-opdel]').forEach((b) => b.addEventListener('click', async () => {
    const pt = officeState.points.find((p) => p.id === b.dataset.opdel);
    if (!pt) return;
    if (!confirm('هتحذف النقطة «' + pt.label + '»؟ الحضور مش هيتقبل جواها بعد كده.')) return;
    b.disabled = true;
    const { error } = await sb.from('office_points').delete().eq('id', pt.id);
    b.disabled = false;
    if (error) {
      const m = error.message || '';
      if (/foreign key|23503/i.test(m)) return toast('النقطة دي مستخدمة في سجل حضور، فمينفعش تتمسح. وقّفها بدل ما تحذفها.', true);
      if (/policy|permission/i.test(m)) return toast('مش مسموح تحذف، لازم ملف 32_office_points.sql يتشغل.', true);
      return toast(m || 'مش عارف أحذف', true);
    }
    if (officeState.editing === pt.id) officeState.editing = '';
    toast('اتحذفت');
    renderOwnerBody();
  }));

  body.querySelectorAll('[data-opact]').forEach((cb) => cb.addEventListener('change', async () => {
    const { error } = await sb.from('office_points').update({ active: cb.checked }).eq('id', cb.dataset.opact);
    if (error) return toast(error.message || 'مش عارف أغيّر', true);
    renderOwnerBody();
  }));

  $('att-save').addEventListener('click', async () => {
    const b = $('att-save');
    b.disabled = true; const t = b.textContent; b.textContent = 'بيحفظ…';
    const { error } = await sb.rpc('crm_settings_update', {
      p_patch: {
        work_start: $('att-start').value || '09:00',
        work_end: $('att-end').value || '18:00',
      },
    });
    b.disabled = false; b.textContent = t;
    if (error) return toast(/policy|permission/i.test(error.message || '') ? 'مش مسموح تحفظ المواعيد.' : (error.message || 'مش عارف أحفظ'), true);
    toast('اتحفظ');
    renderOwnerBody();
  });

  const rows = [];
  const pageSize = 1000;
  for (let page = 0; page < 12; page++) {
    let q = sb.from('lead_events')
      .select('actor_id, at')
      .gte('at', first.toISOString())
      .lte('at', end.toISOString())
      .not('actor_id', 'is', null)
      .order('at', { ascending: true })
      .range(page * pageSize, page * pageSize + pageSize - 1);
    if (attendanceState.seller !== 'all') q = q.eq('actor_id', attendanceState.seller);
    const { data, error } = await q;
    if (error) { const el = $('att-act'); if (el) el.innerHTML = `<p class="msg err">${esc(error.message)}</p>`; return; }
    rows.push(...(data || []));
    if (!data || data.length < pageSize) break;
  }

  const map = new Map();
  for (const r of rows) {
    const d = new Date(r.at).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    const k = r.actor_id + '|' + d;
    const cur = map.get(k) || { uid: r.actor_id, day: d, first: r.at, last: r.at, n: 0 };
    if (new Date(r.at) < new Date(cur.first)) cur.first = r.at;
    if (new Date(r.at) > new Date(cur.last)) cur.last = r.at;
    cur.n++;
    map.set(k, cur);
  }
  const list = [...map.values()].sort((a, b) => (a.day === b.day ? 0 : (a.day < b.day ? 1 : -1)));
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });
  const out = $('att-act');
  if (!out) return;
  out.innerHTML = list.length ? `
    <div class="att-wrap"><table class="att-table">
      <thead><tr><th>اليوم</th><th>السيلز</th><th>أول حركة</th><th>آخر حركة</th><th>حركات</th></tr></thead>
      <tbody>
        ${list.map((r) => {
          const s = byId.get(r.uid);
          return `<tr><td>${esc(fmtDay(r.day))}</td><td>${esc(s ? (s.full_name || s.username) : '—')}</td><td>${esc(fmtTime(r.first))}</td><td>${esc(fmtTime(r.last))}</td><td>${r.n}</td></tr>`;
        }).join('')}
      </tbody>
    </table></div>` : '<p class="muted">مفيش حركات في المدة دي.</p>';
}


async function drawOverview(body) {
  const week = daysAgo(7);
  /* 0612: البول من غير ليدز الاختبار (اللي اسمها بيبدأ بـ QA) */
  /* 0636: الليد اللي في فترة تبريد مش في البول — العدّاد والباكِتس بيستبعدوه
     بنفس الشرط اللي pull_batch بيستبعده بيه (pool_clock_at) */
  const nowIso = new Date().toISOString();
  const poolQ = await sb.from('leads').select('id', { count: 'exact', head: true })
    .is('owner_id', null).eq('is_dnc', false).not('full_name', 'ilike', 'QA %')
    .or('pool_clock_at.is.null,pool_clock_at.lt.' + nowIso);
  const pool = poolQ;
  const [attempts, qualified, meetings, recentOld] = await Promise.all([
    sb.from('attempts').select('id', { count: 'exact', head: true }).is('voided_at', null).gte('attempted_at', week),
    sb.from('lead_state').select('lead_id', { count: 'exact', head: true }).eq('status_code', 'qualified'),
    sb.from('meetings').select('id', { count: 'exact', head: true }).gte('scheduled_at', week),
    sb.from('leads').select('id, full_name, phone_e164, project, entered_at').is('owner_id', null).order('entered_at', { ascending: false }).limit(5),
  ]);
  /* O-OVER-01.R2: the five newest leads in scope, whoever holds them, and never a QA
     fixture. The pool-only read is the fallback for a database without is_test. */
  let recent = await sb.from('leads').select('id, full_name, phone_e164, project, entered_at')
    .eq('is_test', false)
    .order('entered_at', { ascending: false }).limit(5);
  if (recent.error) recent = recentOld;

  /* O-OVER-01.R3 / M6: the roll-up is the same week cut by team, by seller and for the pool,
     and the company row is counted distinct across the company - a lead two sellers called
     is one there - so it is never the sum of the rows under it. */
  const weekAtt = await sb.from('attempts').select('seller_id, lead_id, outcome')
    .is('voided_at', null).gte('attempted_at', week).limit(20000);
  const rollBySeller = new Map();
  const allWorked = new Set();
  const allAnswered = new Set();
  (weekAtt.data || []).forEach((a) => {
    const k = a.seller_id || '';
    if (!rollBySeller.has(k)) rollBySeller.set(k, { calls: 0, leads: new Set(), ans: new Set() });
    const r = rollBySeller.get(k);
    r.calls += 1;
    if (a.lead_id) {
      r.leads.add(a.lead_id);
      allWorked.add(a.lead_id);
      if (a.outcome && a.outcome !== 'no_answer') { r.ans.add(a.lead_id); allAnswered.add(a.lead_id); }
    }
  });
  const people = (ownerState.sellers || []);
  const personOf = new Map(people.map((x) => [x.id, x]));
  const companyWide = isCompanyWide();
  const rollRows = [];
  rollRows.push({
    kind: 'company',
    name: companyWide ? 'الشركة كلها' : 'الفريق',
    calls: (weekAtt.data || []).length, leads: allWorked.size, answered: allAnswered.size,
  });
  if (companyWide) {
    const teamAgg = new Map();
    rollBySeller.forEach((r, sid) => {
      const p = personOf.get(sid);
      const key = (p && p.team_lead_id) || 'pool';
      if (!teamAgg.has(key)) teamAgg.set(key, { calls: 0, leads: new Set(), ans: new Set() });
      const t = teamAgg.get(key);
      t.calls += r.calls;
      r.leads.forEach((x) => t.leads.add(x));
      r.ans.forEach((x) => t.ans.add(x));
    });
    teamAgg.forEach((t, key) => {
      const p = personOf.get(key);
      rollRows.push({
        kind: 'team', name: key === 'pool' ? 'من غير تيم' : ((p && (p.full_name || p.username)) || '—'),
        calls: t.calls, leads: t.leads.size, answered: t.ans.size,
      });
    });
  }
  rollBySeller.forEach((r, sid) => {
    const p = personOf.get(sid);
    rollRows.push({
      kind: 'seller', name: (p && (p.full_name || p.username)) || '—',
      calls: r.calls, leads: r.leads.size, answered: r.ans.size,
    });
  });
  rollRows.push({ kind: 'pool', name: 'البول العام', calls: 0, leads: pool.count || 0, answered: 0 });

  body.innerHTML = `<div id="screen-overview">
    <div class="kpi">
      <div><b data-testid="pool-count">${pool.count ?? 0}</b><span>ليد في البول</span></div>
      <div><b>${attempts.count ?? 0}</b><span>محاولة آخر 7 أيام</span></div>
      <div><b>${qualified.count ?? 0}</b><span>متأهل</span></div>
      <div><b>${meetings.count ?? 0}</b><span>ميتنج آخر 7 أيام</span></div>
    </div>
    <div class="card" data-t="newest-leads" data-testid="ov-recent" style="margin-top:14px">
      <h2>آخر 5 ليدز داخلة</h2>
      <ul class="plain">
        ${(recent.data || []).map((l) => `<li class="item" data-lead="${esc(l.id)}"><b>${esc(l.full_name || 'بدون اسم')}</b><br><span class="tag">${esc(l.phone_e164)} · ${esc(l.project || '')}</span> <button class="ghost small" type="button" data-open-data="${esc(l.id)}">${esc(tr('افتح في البيانات'))}</button></li>`).join('') || '<li class="item">مفيش ليدز لسه</li>'}
      </ul>
    </div>
    <div class="card" data-testid="ov-rollup" style="margin-top:14px">
      <h2>الأرقام بالتيم وبالبائع وفي البول</h2>
      <p class="muted">نفس أرقام الأسبوع مقطوعة بالتيم وبالبائع، والشركة عددها ليدز مختلفة مش مجموع الصفوف اللي تحتها.</p>
      <div class="dwrap"><table class="dtable">
        <thead><tr><th>النطاق</th><th>مكالمات الأسبوع</th><th>ليدز اشتُغل عليها</th><th>اتجاوب عليهم</th></tr></thead>
        <tbody>
          ${rollRows.map((r) => `<tr data-scope="${esc(r.kind)}"><td><b>${esc(r.name)}</b></td><td class="num">${r.calls}</td><td class="num">${r.leads}</td><td class="num">${r.answered}</td></tr>`).join('')}
        </tbody>
      </table></div>
    </div>
  </div>`;
  /* O-OVER-01.R2: the row is a way into the data screen, and it lands on that lead: the
     phone goes into the search box the data screen always shows. */
  body.querySelectorAll('[data-open-data]').forEach((b) => b.addEventListener('click', async () => {
    const l = (recent.data || []).find((x) => String(x.id) === String(b.dataset.openData));
    dataState.q = l && l.phone_e164 ? l.phone_e164 : '';
    dataState.page = 0;
    ownerState.tab = 'data';
    await renderOwnerBody();
  }));
}

/* ---------- توزيع الليبل ---------- */
function labelDistMode(l, d) {
  if (!l) return 'none';
  if (d && d.dist_mode === 'share') return 'share';
  if (d && d.dist_mode === 'seller' && d.dist_seller_id) return 'seller';
  if ((d && d.dist_mode === 'route') || l.auto) return 'route';
  return 'none';
}

async function loadLabelShares() {
  const { data, error } = await sb.from('routing').select('label_id, seller_id, share_pct, priority, active').order('priority');
  if (error) return new Map();
  const m = new Map();
  (data || []).forEach((r) => {
    if (!m.has(r.label_id)) m.set(r.label_id, []);
    m.get(r.label_id).push(r);
  });
  return m;
}

async function loadLabelsDist() {
  const { data, error } = await sb.from('labels').select('id, dist_mode, dist_seller_id');
  if (error) return new Map();
  return new Map((data || []).map((x) => [x.id, x]));
}

async function openLabelDist(labelId, after) {
  /* S-LABEL-03.R6 and O-PIPE-05.R7: one dialog, two roles. A label's shares belong to a team
     lead and above; the campaign's mode, priority and caps stay with the head of sales and
     the owner. A team lead gets the shares and nothing else, and a forced campaign write is
     refused err.split_not_yours. */
  const tlOnly = !!(me && me.role_code === 'team_lead');
  if (!isCompanyWide() && !tlOnly) { toast(tr('err.split_not_yours'), true); return; }
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const sellers = (ownerState.sellers || []).filter((x) => x.role_code !== 'owner' && x.role_code !== 'head_of_sales' && x.active !== false)
    .filter((x) => !tlOnly || x.team_lead_id === me.id || x.id === me.id);
  const lbl = (ownerState.labels || []).find((x) => x.id === labelId) || { name: '' };
  const { data: row } = await sb.from('labels').select('id, dist_mode, dist_seller_id, auto').eq('id', labelId).maybeSingle();
  const cur = row || {};
  const mode = labelDistMode({ auto: cur.auto }, cur);
  let shares = [];
  const sr = await sb.from('routing').select('seller_id, share_pct, daily_cap, priority, active').eq('label_id', labelId).order('priority');
  if (!sr.error) shares = sr.data || [];
  const shareOf = new Map(shares.map((x) => [x.seller_id, x]));

  const old = document.getElementById('distovl');
  if (old) old.remove();
  const ov = document.createElement('div');
  ov.className = 'pop';
  ov.id = 'distovl';
  ov.innerHTML = `<div class="pop-card lbl-pop">
      <h3>${T('التوزيع')} — ${esc(lbl.name)}</h3>
      <p class="muted">${T('أي ليد ياخد الليبل ده يتعمل فيه إيه على طول.')}</p>
      <div id="dist-mode-wrap" ${tlOnly ? 'hidden' : ''}>
      <label for="dist-mode">${T('الوضع')}</label>
      <select id="dist-mode" data-f="route-mode" data-testid="dist-mode">
        <option value="none" ${mode === 'none' ? 'selected' : ''}>${T('مفيش — يفضل من غير سيلز')}</option>
        <option value="seller" ${mode === 'seller' ? 'selected' : ''}>${T('سيلز معين — ينزل عليه على طول')}</option>
        <option value="route" ${mode === 'route' ? 'selected' : ''}>${T('روت بالترتيب — حسب أولويات الليبل')}</option>
        <option value="share" ${mode === 'share' ? 'selected' : ''}>${T('نسب % — يتقسم بين السيلز بالنسبة')}</option>
      </select>
      </div>

      <div id="dist-seller-wrap" ${(!tlOnly && mode === 'seller') ? '' : 'hidden'}>
        <label for="dist-seller">${T('السيلز')}</label>
        <select id="dist-seller" data-testid="dist-seller"><option value="">${T('اختار سيلز…')}</option>
        ${sellers.map((x) => `<option value="${x.id}" ${cur.dist_seller_id === x.id ? 'selected' : ''}>${esc(x.full_name || x.username || '')}</option>`).join('')}
        </select>
      </div>

      <div id="dist-share-wrap" ${(tlOnly || mode === 'share') ? '' : 'hidden'}>
        <p class="muted">${T('حدّد نسبة كل سيلز. المجموع لازم يكون 100%.')}</p>
        <div class="share-list">
          ${sellers.map((x) => {
            const sh = shareOf.get(x.id);
            const on = sh && Number(sh.share_pct) > 0;
            return `<label class="share-row"><input type="checkbox" data-shs="${x.id}" ${on ? 'checked' : ''}><span>${esc(x.full_name || x.username || '')}</span><input type="number" min="0" max="100" inputmode="numeric" data-shp="${x.id}" value="${on ? Number(sh.share_pct) : 0}"></label>`;
          }).join('')}
        </div>
        <p class="share-total" id="share-total"></p>
      </div>

      <div class="actions"><button class="ghost" type="button" id="dist-cancel">${T('إلغاء')}</button><button class="primary" type="button" id="dist-save" data-testid="label-dist-save">${T('حفظ')}</button></div>
    </div>`;
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.addEventListener('click', (e) => { if (e.target === ov || e.target.id === 'dist-cancel') close(); });

  const shareTotal = () => {
    let t = 0;
    ov.querySelectorAll('[data-shs]').forEach((c) => {
      if (!c.checked) return;
      const inp = ov.querySelector('[data-shp="' + c.dataset.shs + '"]');
      t += Number((inp && inp.value) || 0);
    });
    return t;
  };
  const paintTotal = () => {
    const el = document.getElementById('share-total');
    if (!el) return;
    const t = shareTotal();
    const diff = 100 - t;
    el.textContent = t === 100
      ? T('المجموع 100% — تمام')
      : (t > 100 ? T('المجموع ') + t + T('% — زيادة ') + (t - 100) + '%' : T('المجموع ') + t + T('% — ناقص ') + diff + '%');
    el.className = 'share-total ' + (t === 100 ? 'ok' : 'bad');
  };
  ov.addEventListener('input', paintTotal);
  ov.addEventListener('change', paintTotal);
  paintTotal();

  $('dist-mode').addEventListener('change', (e) => {
    const v = e.target.value;
    $('dist-seller-wrap').hidden = v !== 'seller';
    $('dist-share-wrap').hidden = v !== 'share';
    paintTotal();
  });

  $('dist-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const m = tlOnly ? 'share' : $('dist-mode').value;
    btn.disabled = true;
    try {
      if (!isCompanyWide() && !tlOnly) { btn.disabled = false; return toast(tr('err.split_not_yours'), true, 'err.split_not_yours'); }
      if (m === 'share') {
        const picked = [];
        ov.querySelectorAll('[data-shs]').forEach((c) => {
          if (!c.checked) return;
          const inp = ov.querySelector('[data-shp="' + c.dataset.shs + '"]');
          picked.push({ id: c.dataset.shs, pct: Number((inp && inp.value) || 0) });
        });
        const total = picked.reduce((a, b) => a + b.pct, 0);
        if (!picked.length) { btn.disabled = false; return toast(T('اختار سيلز'), true); }
        if (total !== 100) { btn.disabled = false; return toast(T('المجموع لازم 100% — دلوقتي ') + total + '%', true); }
        /* O-PIPE-05.R6: the label's own mode is the head of sales' and the owner's, so a
           team lead's save writes the shares and leaves dist_mode where it was. */
        if (!tlOnly) {
          const { error: e0 } = await sb.from('labels').update({ dist_mode: 'share', dist_seller_id: null, auto: false }).eq('id', labelId);
          if (e0) { btn.disabled = false; return toast(/dist_mode|column|PGRST204/i.test(e0.message || '') ? T('محتاج تشغيل ملف 43_label_dist.sql الأول') : e0.message, true); }
        }
        let failed = null;
        for (let i = 0; i < picked.length; i++) {
          const s = picked[i];
          const keep = shareOf.get(s.id) || {};
          const rowShare = { label_id: labelId, seller_id: s.id, share_pct: s.pct, active: true };
          /* O-PIPE-05.R7: priority and the daily cap stay with the head of sales and the owner */
          if (!tlOnly) { rowShare.priority = i + 1; rowShare.daily_cap = keep.daily_cap || null; }
          const { error } = await sb.from('routing').upsert(rowShare, { onConflict: 'label_id,seller_id' });
          if (error) { failed = error; break; }
        }
        if (!failed) {
          for (const r of shares) {
            if (!picked.find((x) => x.id === r.seller_id)) await sb.from('routing').delete().eq('label_id', labelId).eq('seller_id', r.seller_id);
          }
        }
        btn.disabled = false;
        if (failed) return toast(/share_pct|column|PGRST204/i.test(failed.message || '') ? T('محتاج تشغيل ملف 44_label_shares.sql الأول') : failed.message, true);
        toast(T('اتحفظ التوزيع'));
        close();
        if (after) after();
        return;
      }

      if (tlOnly) { btn.disabled = false; return toast(tr('err.split_not_yours'), true, 'err.split_not_yours'); }
      let patch;
      if (m === 'seller') {
        const sid = $('dist-seller').value;
        if (!sid) { btn.disabled = false; return toast(T('اختار السيلز'), true); }
        patch = { dist_mode: 'seller', dist_seller_id: sid };
      } else if (m === 'route') {
        patch = { dist_mode: 'route', dist_seller_id: null };
      } else {
        patch = { dist_mode: 'none', dist_seller_id: null };
      }
      let { error } = await sb.from('labels').update({ ...patch, auto: m === 'route' }).eq('id', labelId);
      if (error) ({ error } = await sb.from('labels').update(patch).eq('id', labelId));
      btn.disabled = false;
      if (error) {
        toast(/dist_mode|column|PGRST204/i.test(error.message || '') ? T('محتاج تشغيل ملف 43_label_dist.sql الأول') : error.message, true);
        return;
      }
      toast(T('اتحفظ التوزيع'));
      close();
      if (after) after();
    } catch (x) {
      btn.disabled = false;
      toast((x && x.message) || 'مش عارف أحفظ', true);
    }
  });
}

/* يطبّق وضع التوزيع على ليدز اتاخدوا الليبل. بيرجّع عدد اللي اللي اتوزّعوا. */
async function assignByShare(labelId, leadIds) {
  const ids = (leadIds || []).filter(Boolean);
  if (!ids.length) return { assigned: 0, capped: 0 };
  const { data: rows, error } = await sb.from('routing')
    .select('seller_id, share_pct, daily_cap, active').eq('label_id', labelId);
  if (error) return { assigned: 0, capped: 0 };
  const sellers = (rows || []).filter((r) => r.active !== false && Number(r.share_pct) > 0);
  if (!sellers.length) return { assigned: 0, capped: ids.length };

  const { data: owned } = await sb.from('leads').select('owner_id').in('owner_id', sellers.map((x) => x.seller_id));
  const load = new Map();
  (owned || []).forEach((l) => load.set(l.owner_id, (load.get(l.owner_id) || 0) + 1));

  const { data: links } = await sb.from('lead_labels').select('lead_id').eq('label_id', labelId);
  const onLabel = (links || []).map((x) => x.lead_id);
  const count = new Map();
  for (const part of chunkIds(onLabel, 100)) {
    const { data: ls } = await sb.from('leads').select('owner_id').in('id', part);
    (ls || []).forEach((l) => { if (l.owner_id) count.set(l.owner_id, (count.get(l.owner_id) || 0) + 1); });
  }
  let total = sellers.reduce((a, s2) => a + (count.get(s2.seller_id) || 0), 0);

  const picks = new Map();
  let capped = 0;
  for (const leadId of ids) {
    const cands = sellers.filter((s2) => {
      const cap = Number(s2.daily_cap) || 0;
      return !cap || (load.get(s2.seller_id) || 0) < cap;
    });
    if (!cands.length) { capped++; continue; }
    const totalAfter = total + 1;
    let best = null;
    let bestDef = -Infinity;
    for (const s2 of cands) {
      const target = (Number(s2.share_pct) / 100) * totalAfter;
      const def = target - (count.get(s2.seller_id) || 0);
      if (def > bestDef) { bestDef = def; best = s2; }
    }
    if (!best) { capped++; continue; }
    count.set(best.seller_id, (count.get(best.seller_id) || 0) + 1);
    load.set(best.seller_id, (load.get(best.seller_id) || 0) + 1);
    total = totalAfter;
    if (!picks.has(best.seller_id)) picks.set(best.seller_id, []);
    picks.get(best.seller_id).push(leadId);
  }

  let assigned = 0;
  for (const [sid, list] of picks) {
    const { error: e } = await sb.rpc('crm_route_leads', { p_leads: list, p_to: sid });
    if (!e) assigned += list.length;
  }
  return { assigned, capped, left: 0 };
}

async function applyLabelDist(leadIds, labelIds) {
  const ids = (leadIds || []).filter(Boolean);
  const lids = (labelIds || []).filter(Boolean);
  const out = { assigned: 0, capped: 0, left: 0 };
  if (!ids.length || !lids.length) return out;
  const { data: lbls, error } = await sb.from('labels').select('id, name, auto, dist_mode, dist_seller_id').in('id', lids);
  if (error) return out;
  const active = (lbls || []).filter((l) => labelDistMode(l, l) !== 'none');
  if (!active.length) return out;
  const { data: rows } = await sb.from('leads').select('id, owner_id').in('id', ids);
  let free = (rows || []).filter((r) => !r.owner_id).map((r) => r.id);
  for (const lb of active) {
    if (!free.length) break;
    const m = labelDistMode(lb, lb);
    if (m === 'seller') {
      const { error: e } = await sb.rpc('crm_route_leads', { p_leads: free, p_to: lb.dist_seller_id });
      if (!e) { out.assigned += free.length; free = []; }
    } else if (m === 'share') {
      const r = await assignByShare(lb.id, free);
      out.assigned += r.assigned;
      out.capped += r.capped;
      if (r.assigned) {
        const { data: rows2 } = await sb.from('leads').select('id, owner_id').in('id', free);
        free = (rows2 || []).filter((x) => !x.owner_id).map((x) => x.id);
      }
    } else {
      const r = await campAutoRoute(lb.id, free);
      out.assigned += r.routed || 0;
      if (r.routed) {
        const { data: rows2 } = await sb.from('leads').select('id, owner_id').in('id', free);
        free = (rows2 || []).filter((x) => !x.owner_id).map((x) => x.id);
      }
    }
  }
  /* O-PIPE-05.R3: what nobody eligible could take stays in the pool, and the caller says so */
  out.left = free.length;
  return out;
}

function refreshLabelsScreen() {
  if (me && me.role_code === 'owner') return renderOwnerBody();
  if (typeof drawLabelsSeller === 'function') return drawLabelsSeller();
  return null;
}

async function drawLabels(body, refresh) {
  const { data: routing } = await sb.from('routing').select('id, label_id, seller_id, priority, daily_cap, active').order('priority');
  const sellers = ownerState.sellers.filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  const byId = new Map(ownerState.sellers.map((s) => [s.id, s]));
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const distMap = await loadLabelsDist();
  const sharesMap = await loadLabelShares();
  const doRefresh = refresh || renderOwnerBody;
  let editingId = null;
  let open = true;
  try { open = localStorage.getItem('crm_lblopen') !== '0'; } catch (e) {}

  const KINDS = [['list', 'لستة'], ['campaign', 'حملة'], ['project', 'مشروع'], ['segment', 'شريحة']];
  const kindOpts = (sel) => KINDS.map((k) => `<option value="${k[0]}" ${k[0] === sel ? 'selected' : ''}>${T(k[1])}</option>`).join('');

  const rowHtml = (l) => {
    if (editingId === l.id) {
      return `<li class="item lbrow editing">
        <input class="lb-name-in" data-lbname="${l.id}" value="${esc(l.name)}">
        <select class="lb-kind-in" data-lbkind="${l.id}">${kindOpts(l.kind)}</select>
        <button class="ghost small" type="button" data-lbsave="${l.id}">${T('حفظ')}</button>
        <button class="ghost small" type="button" data-lbcancel="1">${T('إلغاء')}</button>
      </li>`;
    }
    const d = distMap.get(l.id) || {};
    const mode = labelDistMode(l, d);
    const sr = byId.get(d.dist_seller_id) || {};
    const sName = mode === 'seller' ? (sr.full_name || sr.username || '') : '';
    let txt;
    if (mode === 'seller') txt = T('سيلز معين') + (sName ? ': ' + sName : '');
    else if (mode === 'route') txt = T('روت بالترتيب');
    else if (mode === 'share') {
      const shs = (sharesMap.get(l.id) || []).filter((x) => Number(x.share_pct) > 0);
      txt = shs.length
        ? shs.map((x) => {
          const s2 = byId.get(x.seller_id) || {};
          return Number(x.share_pct) + '% ' + (s2.full_name || s2.username || '');
        }).join(' · ')
        : T('نسب % — مفيش نسب');
    } else txt = T('مفيش');
    return `<li class="item lbrow">
      <b>${esc(l.name)}</b> <span class="tag">${esc(l.kind)}</span>
      <span class="tag" data-t="label-count" data-label="${esc(l.id)}">…</span>
      <span class="lbspace"></span>
      <span class="tag lbdist ${mode}">${esc(txt)}</span>
      <span class="lbbtns">
        <button class="ghost small" type="button" data-ldist="${l.id}">${T('التوزيع')}</button>
        <button class="ghost small" type="button" data-lbedit="${l.id}">${T('تعديل')}</button>
        <button class="ghost small ldel" type="button" data-lbdel="${l.id}">${T('حذف')}</button>
      </span>
    </li>`;
  };

  const deleteLabel = async (id) => {
    const l = (ownerState.labels || []).find((x) => x.id === id);
    if (!l) return;
    const { count } = await sb.from('lead_labels').select('id', { count: 'exact', head: true }).eq('label_id', id);
    const n = count || 0;
    const msg = n
      ? T('الليبل «') + l.name + T('» مستخدم على ') + n + T(' ليد. لو مسحته هيتشال من عليهم كلهم. أكمل؟')
      : T('تمسح الليبل «') + l.name + T('»؟');
    if (!window.confirm(msg)) return;
    /* S-LABEL-01.R3: the routing rows and the links go before the label, and the first
       failure stops the delete rather than leaving half of it done. One transaction needs an
       RPC in the database; this is the client's half of it. */
    const { error: e3 } = await sb.from('routing').delete().eq('label_id', id);
    if (e3) return toast(e3.message, true);
    const { error: e1 } = await sb.from('lead_labels').delete().eq('label_id', id);
    if (e1) return toast(e1.message, true);
    const { error: e2 } = await sb.from('labels').delete().eq('id', id);
    if (e2) return toast(e2.message, true);
    ownerState.labels = ownerState.labels.filter((x) => x.id !== id);
    toast(T('اتمسح الليبل') + (n ? ' — ' + n + T(' ليد') : ''));
    await doRefresh();
  };

  body.innerHTML = `
    <div class="card" data-testid="lbl-assign">
      <h2>${T('حط ليبل على ليدز')}</h2>
      <p class="muted">${T('اختار الليبل، دوّر على الليدز، علّم اللي عايزه، وبعدها ضيف أو شيل. شيبس الليد بتتحدث من الكتابة نفسها.')}</p>
      <div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
        <div><label for="lba-label">${T('الليبل')}</label>
          <select id="lba-label">${ownerState.labels.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select></div>
        <div><label for="lba-q">${T('دوّر')}</label>
          <input id="lba-q" type="text" placeholder="${T('اسم أو 01...')}" autocomplete="off"></div>
        <button class="ghost small" type="button" id="lba-find">${T('هات الليدز')}</button>
        <button class="primary small" type="button" data-act="label-apply" data-testid="lbl-assign-apply">${T('ضيف الليبل')}</button>
        <button class="ghost small" type="button" data-act="label-remove">${T('شيل الليبل')}</button>
      </div>
      <ul class="plain" id="lba-hits"></ul>
    </div>
    <div class="card" id="screen-labels">
      <button class="card-toggle" type="button" id="lbl-toggle">
        <h2>${T('إدارة الليبلز')}</h2><i class="arw2">${open ? '▲' : '▼'}</i>
      </button>
      <div id="lbl-body" ${open ? '' : 'hidden'}>
        <ul class="plain" id="lbl-list">${ownerState.labels.map(rowHtml).join('') || `<li class="item">${T('مفيش ليبلز')}</li>`}</ul>

        <label for="lb-name">${T('ليبل جديد')}</label>
        <input id="lb-name" placeholder="${T('ملاك بالم هيلز')}">
        <label for="lb-kind">${T('نوعه')}</label>
        <select id="lb-kind">${kindOpts('list')}</select>
        <button class="primary" id="lb-add" data-act="label-create">${T('أضف الليبل')}</button>

        <h2 class="lbl-rt-h">${T('مين بياخد الليبل الأول')}</h2>
        <ul class="plain" id="rt-list">
          ${(routing || []).map((r) => {
            const l = ownerState.labels.find((x) => x.id === r.label_id);
            const s = byId.get(r.seller_id);
            return `<li class="item"><b>${esc(l ? l.name : '—')}</b> ← ${esc(s ? (s.full_name || s.username) : '—')} · ${T('أولوية')} ${r.priority}${r.daily_cap ? ' · ' + T('سقف') + ' ' + r.daily_cap + ' ' + T('في اليوم') : ''}</li>`;
          }).join('') || `<li class="item">${T('مفيش أولويات متحددة')}</li>`}
        </ul>
        <label>${T('السيلز')}</label>
        <button class="ghost dbtn" type="button" id="rt-pick">${T('اختار السيلز')}</button>
        <div class="rt-chips" id="rt-chips"></div>
        <label for="rt-label">${T('الليبل')}</label>
        <select id="rt-label">${ownerState.labels.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select>
        <div class="row">
          <div><label for="rt-priority">${T('الأولوية (1 أعلى)')}</label><input id="rt-priority" data-f="route-priority" type="number" min="1" value="1"></div>
          <div><label for="rt-cap">${T('سقف يومي')}</label><input id="rt-cap" data-f="route-cap" type="number" min="1" placeholder="${T('اختياري')}"></div>
        </div>
        <button class="primary" id="rt-add">${T('حفظ')}</button>
      </div>
    </div>`;

  $('lbl-toggle').addEventListener('click', () => {
    const box = $('lbl-body');
    const nowOpen = box.hidden;
    box.hidden = !nowOpen;
    $('lbl-toggle').querySelector('.arw2').textContent = nowOpen ? '▲' : '▼';
    try { localStorage.setItem('crm_lblopen', nowOpen ? '1' : '0'); } catch (e) {}
  });

  /* S-LABEL-02.R1: a label is added to chosen leads and removed from them here. One insert or
     one delete over the ticked ids, and the row's chips repaint from the write, not from a
     reload. The two buttons carry the data-act the rule names. */
  const lbaHits = $('lba-hits');
  const lbaSel = new Set();
  const paintHits = (rows) => {
    if (!lbaHits) return;
    lbaHits.innerHTML = rows.length
      ? rows.map((l) => `<li class="item"><label class="chk"><input type="checkbox" data-lba-pick="${esc(l.id)}"${lbaSel.has(l.id) ? ' checked' : ''}> <b>${esc(l.full_name || 'بدون اسم')}</b> · ${esc(l.phone_e164 || '')}</label></li>`).join('')
      : `<li class="item">${T('مفيش نتايج')}</li>`;
    lbaHits.querySelectorAll('[data-lba-pick]').forEach((cb) => cb.addEventListener('change', () => {
      if (cb.checked) lbaSel.add(cb.dataset.lbaPick); else lbaSel.delete(cb.dataset.lbaPick);
    }));
  };
  const findHits = async () => {
    const qEl = $('lba-q');
    const term = String((qEl && qEl.value) || '').trim().replace(/[%,()]/g, '');
    let qq = sb.from('leads').select('id, full_name, phone_e164')
      .order('entered_at', { ascending: false }).limit(10);
    if (term) qq = qq.or('full_name.ilike.%' + term + '%,phone_e164.ilike.%' + term + '%');
    const { data, error } = await qq;
    if (error) { toast(error.message, true); return; }
    paintHits(data || []);
  };
  const lbaFind = $('lba-find');
  if (lbaFind) lbaFind.addEventListener('click', findHits);
  const applyLabel = async (add) => {
    const labelEl = $('lba-label');
    const labelId = labelEl ? labelEl.value : '';
    if (!labelId) { toast(T('اختار الليبل'), true); return; }
    if (!lbaSel.size) { toast(T('علّم ليد واحد على الأقل'), true); return; }
    const ids = Array.from(lbaSel);
    if (add) {
      const { error } = await sb.from('lead_labels')
        .insert(ids.map((id) => ({ lead_id: id, label_id: labelId, added_by: me.id })));
      if (error && !/duplicate/i.test(error.message || '')) { toast(error.message, true); return; }
    } else {
      const { error } = await sb.from('lead_labels').delete().eq('label_id', labelId).in('lead_id', ids);
      if (error) { toast(error.message, true); return; }
    }
    try { await paintRowLblsMany(ids); } catch (_) { /* the chips repaint on the next paint */ }
    toast(add ? T('الليبل اتضاف') : T('الليبل اتشال'));
    lbaSel.clear();
    findHits();
  };
  const applyBtn = body.querySelector('[data-act="label-apply"]');
  if (applyBtn) applyBtn.addEventListener('click', () => applyLabel(true));
  const removeBtn = body.querySelector('[data-act="label-remove"]');
  if (removeBtn) removeBtn.addEventListener('click', () => applyLabel(false));
  if (lbaHits) findHits();

  const list = $('lbl-list');
  const repaint = () => { list.innerHTML = ownerState.labels.map(rowHtml).join('') || `<li class="item">${T('مفيش ليبلز')}</li>`; };
  list.addEventListener('click', async (e) => {
    const ed = e.target.closest('[data-lbedit]');
    const sv = e.target.closest('[data-lbsave]');
    const cn = e.target.closest('[data-lbcancel]');
    const dl = e.target.closest('[data-lbdel]');
    if (ed) { editingId = ed.dataset.lbedit; repaint(); return; }
    if (cn) { editingId = null; repaint(); return; }
    if (sv) {
      const id = sv.dataset.lbsave;
      const nameEl = list.querySelector('[data-lbname="' + id + '"]');
      const kindEl = list.querySelector('[data-lbkind="' + id + '"]');
      const name = (nameEl.value || '').trim();
      const kind = kindEl.value;
      if (!name) return toast(T('اكتب اسم الليبل'), true);
      sv.disabled = true;
      const { error } = await sb.from('labels').update({ name, kind }).eq('id', id);
      sv.disabled = false;
      if (error) return toast(error.message, true);
      const row = ownerState.labels.find((x) => x.id === id);
      if (row) { row.name = name; row.kind = kind; }
      editingId = null;
      repaint();
      toast(T('اتحفظ الليبل'));
      return;
    }
    if (dl) await deleteLabel(dl.dataset.lbdel);
  });

  /* LLD-1149: the count of leads carrying a label belongs on the row, not only inside the
     delete confirmation. One exact count per label, filled in after the list paints. */
  (async () => {
    for (const l of (ownerState.labels || [])) {
      const { count } = await sb.from('lead_labels').select('id', { count: 'exact', head: true }).eq('label_id', l.id);
      const cell = body.querySelector('[data-t="label-count"][data-label="' + l.id + '"]');
      if (cell) cell.textContent = String(count || 0);
    }
  })();

  $('lb-add').addEventListener('click', async () => {
    const name = $('lb-name').value.trim();
    const kind = $('lb-kind').value;
    if (!name) return toast(T('اكتب اسم الليبل'), true);
    const { error } = await sb.from('labels').insert({ name, kind, created_by: me.id });
    if (error) return toast(error.message, true);
    toast(T('اتضاف'));
    await doRefresh();
  });

  const rtSel = new Set();
  const paintChips = () => {
    const box = $('rt-chips');
    if (!box) return;
    const chosen = [...rtSel];
    box.innerHTML = chosen.length
      ? chosen.map((id) => {
        const s = byId.get(id) || {};
        return `<span class="chip mini rtchip" data-rtdel="${id}" title="${T('شيل')}">${esc(s.full_name || s.username || '')} ×</span>`;
      }).join('')
      : `<span class="muted rt-hint">${T('مفيش سيلز متحدد')}</span>`;
    box.querySelectorAll('[data-rtdel]').forEach((c) => c.addEventListener('click', () => { rtSel.delete(c.dataset.rtdel); paintChips(); }));
  };
  const syncFromLabel = async () => {
    const lid = $('rt-label') ? $('rt-label').value : '';
    rtSel.clear();
    if (lid) {
      const { data } = await sb.from('routing').select('seller_id, priority, daily_cap').eq('label_id', lid).order('priority');
      (data || []).forEach((r) => rtSel.add(r.seller_id));
      const first = (data || [])[0];
      if (first) {
        if ($('rt-priority')) $('rt-priority').value = first.priority || 1;
        if ($('rt-cap')) $('rt-cap').value = first.daily_cap || '';
      }
    }
    paintChips();
  };
  const openRtPicker = () => {
    const old = document.getElementById('rtovl');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.className = 'pop';
    ov.id = 'rtovl';
    ov.innerHTML = `<div class="pop-card lbl-pop">
        <h3>${T('السيلز')}</h3>
        <p class="muted">${T('علّم السيلز اللي ياخدوا الليبل.')}</p>
        <div class="lbl-list">${sellers.map((x) => `<label class="lbl-row"><input type="checkbox" value="${x.id}" ${rtSel.has(x.id) ? 'checked' : ''}><span>${esc(x.full_name || x.username || '')}</span></label>`).join('') || `<p class="muted">${T('مفيش سيلز')}</p>`}</div>
        <div class="actions"><button class="ghost" type="button" id="rt-all">${T('كل السيلز')}</button><button class="primary" type="button" id="rt-ok">${T('تم')}</button></div>
      </div>`;
    document.body.appendChild(ov);
    const close = () => { ov.remove(); paintChips(); };
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    $('rt-ok').addEventListener('click', () => {
      rtSel.clear();
      ov.querySelectorAll('.lbl-list input:checked').forEach((c) => rtSel.add(c.value));
      close();
    });
    $('rt-all').addEventListener('click', () => {
      const boxes = [...ov.querySelectorAll('.lbl-list input')];
      const allOn = boxes.every((b) => b.checked);
      boxes.forEach((b) => { b.checked = !allOn; });
    });
  };
  $('rt-pick').addEventListener('click', openRtPicker);
  $('rt-label').addEventListener('change', syncFromLabel);
  syncFromLabel();

  $('rt-add').addEventListener('click', async () => {
    const label_id = $('rt-label').value;
    const priority = Number($('rt-priority').value || 1);
    const cap = $('rt-cap').value ? Number($('rt-cap').value) : null;
    if (!label_id) return toast(T('اختار ليبل'), true);
    if (!rtSel.size) return toast(T('اختار سيلز'), true);
    const chosen = [...rtSel];
    for (const sid of chosen) {
      const { error } = await sb.from('routing').upsert({ label_id, seller_id: sid, priority, daily_cap: cap, active: true }, { onConflict: 'label_id,seller_id' });
      if (error) return toast(error.message, true);
    }
    const { data: cur } = await sb.from('routing').select('id, seller_id').eq('label_id', label_id);
    for (const r of (cur || [])) {
      if (!rtSel.has(r.seller_id)) await sb.from('routing').delete().eq('id', r.id);
    }
    toast(T('اتحفظت الأولويات'));
    await doRefresh();
  });
}

/* ---------- استيراد لستة ---------- */

const MEET_APPROACH = [['', 'مش محدد'], ['broker', 'بروكر / وسيط'], ['direct', 'دايركت']];
const MEET_PLACE = [['', 'مش محدد'], ['site', 'الموقع'], ['dev_office', 'مكتب مبيعات المطور'], ['our_office', 'مكتب مبيعاتنا'], ['online', 'أونلاين']];
const meetPlaceName = (v) => ((MEET_PLACE.find((x) => x[0] === v) || ['', ''])[1] || '');
const meetApproachName = (v) => ((MEET_APPROACH.find((x) => x[0] === v) || ['', ''])[1] || '');

// The meeting details live as JSON in meetings.result until the columns exist,
// and are written to the real columns too once they are there.
const meetExtras = (m) => {
  const out = { a: '', dev: '', proj: '', pl: '', ds: '', fb: '' };
  if (!m) return out;
  /* LLD-010: the six columns are the record. The blob is only what a row written before the
     columns existed still carries, so it is read when the columns are empty. */
  const col = { a: m.approach_code, dev: m.developer_name, proj: m.project_name, pl: m.place_code, ds: m.direct_sales_name, fb: m.feedback };
  Object.keys(out).forEach((k) => { if (col[k] != null && col[k] !== '') out[k] = String(col[k]); });
  if (Object.keys(out).some((k) => !out[k])) {
    try {
      const j = JSON.parse(m.result || '{}');
      if (j && typeof j === 'object') Object.keys(out).forEach((k) => { if (!out[k] && j[k] != null && j[k] !== '') out[k] = String(j[k]); });
    } catch (_) {}
  }
  return out;
};

const saveMeetingExtras = async (mtg, patch) => {
  const next = { ...meetExtras(mtg), ...patch };
  /* LLD-010: the six columns are written from the form. The blob is written only when the
     server does not have the columns yet, so a new meeting never leaves them empty. */
  const cols = {
    approach_code: next.a || null,
    developer_name: next.dev || null,
    project_name: next.proj || null,
    place_code: next.pl || null,
    direct_sales_name: next.ds || null,
    feedback: next.fb || null,
  };
  let r = await sb.from('meetings').update(cols).eq('id', mtg.id);
  if (r.error && /PGRST204|column/i.test(r.error.message || '')) {
    const body = { result: JSON.stringify(next) };
    r = await sb.from('meetings').update(body).eq('id', mtg.id);
    if (!r.error) mtg.result = body.result;
    return r;
  }
  if (!r.error) Object.assign(mtg, cols);
  return r;
};

function inlineConfirm(host, text, yesLabel, onYes) {
  if (!host) return;
  const old = host.querySelector('.iconfirm');
  if (old) old.remove();
  const box = document.createElement('div');
  box.className = 'iconfirm';
  box.innerHTML = `<p>${esc(text)}</p>
    <div class="actions">
      <button type="button" class="danger small" data-testid="confirm-yes">${esc(yesLabel || 'احذف')}</button>
      <button type="button" class="ghost small">إلغاء</button>
    </div>`;
  host.appendChild(box);
  const [yes, no] = box.querySelectorAll('button');
  no.addEventListener('click', () => box.remove());
  yes.addEventListener('click', async () => {
    yes.disabled = true; yes.textContent = 'بيحذف…';
    await onYes();
    box.remove();
  });
}

// A seller can only read their own row in profiles, so names come from the
// directory function (names and roles only), with profiles as the fallback.
async function loadDirectory() {
  try {
    const { data, error } = await sb.rpc('crm_directory');
    if (!error && data && data.length) return data;
  } catch (_) {}
  const { data } = await sb.from('profiles').select('id, full_name, username, role_code, active');
  return data || [];
}

function normalizePhone(raw) {
  /* LLD-490: crm_normalize_phone (migrations/0093:88-100) is the normaliser a
     stored number goes through. This mirrors its steps in the same order and
     then applies the one acceptance test the server applies to a lead's phone
     (crm_add_lead, 0092:156), so the two cannot accept different sets.
     assumption: the client's acceptance pattern is crm_add_lead's
     `^\+[1-9][0-9]{7,14}$` because the rule names one normaliser but not the
     pattern the client should enforce. */
  let s = String(raw || '').replace(/[^0-9+]/g, '');
  if (!s) return '';
  if (s.startsWith('+')) { /* already international, as the server returns it */ }
  else if (s.startsWith('00')) s = '+' + s.slice(2);
  else if (s.startsWith('0')) s = '+20' + s.slice(1);
  else if (s.length === 10 && s.startsWith('1')) s = '+20' + s;
  else s = '+' + s;
  return /^\+[1-9][0-9]{7,14}$/.test(s) ? s : '';
}

function leadAddFields(prefix) {
  const p = prefix || 'nl';
  /* 0606: الليبل والسيلز بيتخفوا لو مفيش حاجة تختار منها، بدل قايمة فاضية */
  const addLabels = (ownerState.labels || []);
  const addSellers = (ownerState.sellers || []).filter((s) => s.role_code !== 'owner' && s.role_code !== 'head_of_sales');
  return `

      <div class="row">
        <div><label for="${p}-name">الاسم</label><input id="${p}-name" data-f="lead_name" data-testid="box-lead" placeholder="أحمد محمد"></div>
        <div><label for="${p}-phone">الموبايل</label><input id="${p}-phone" type="tel" inputmode="tel" placeholder="01..." autocapitalize="none"></div>
      </div>
      <div class="row">
        <div><label for="${p}-project">المشروع</label><input id="${p}-project" list="${p}-projects" placeholder="مثال: بالم هيلز"><datalist id="${p}-projects"></datalist></div>
        ${addLabels.length ? `<div><label for="${p}-label">الليبل</label>
          <select id="${p}-label"><option value="">بدون ليبل</option>${addLabels.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select>
        </div>` : ''}
      </div>
      ${addSellers.length ? `<label for="${p}-seller">السيلز</label>
      <select id="${p}-seller"><option value="">بدون سيلز</option>${addSellers.map((s) => `<option value="${s.id}">${esc(s.full_name || s.username || '')}</option>`).join('')}</select>` : ''}
      ${(window.CRM_FREE ? window.CRM_FREE.freelancerSelectHtml(p) : '')}
      <button class="primary" id="${p}-go">أضف العميل</button>
      <p id="${p}-out" class="msg" data-t="err" hidden></p>
`;
}

  async function saveNewLead(prefix) {
    const btn = document.getElementById(prefix + '-go');
    const out = document.getElementById(prefix + '-out');
    out.hidden = true;
    const phone = normalizePhone(document.getElementById(prefix + '-phone').value);
    const name = document.getElementById(prefix + '-name').value.trim();
    if (!phone) {
      /* 0590: الرسالة تفضل في الفورم مش توست بيطير */
      out.hidden = false; out.className = 'msg err';
      out.textContent = 'اكتب رقم موبايل صح';
      toast('اكتب رقم موبايل صح', true);
      return;
    }

    btn.disabled = true; btn.textContent = 'بيضيف…';
    try {
      const { data: dup } = await sb.from('leads').select('id, full_name, owner_id, lead_state(status_code)').eq('phone_e164', phone).maybeSingle();
      if (dup) {
        const owner = (ownerState.sellers || []).find((s) => s.id === dup.owner_id) || {};
        const st0 = Array.isArray(dup.lead_state) ? (dup.lead_state[0] || {}) : (dup.lead_state || {});
        const code0 = st0.status_code || null;
        const stName0 = code0 ? ((statuses.find((x) => x.code === code0) || {}).name_ar || code0) : 'جديد';
        const who = owner.full_name || owner.username || 'بدون سيلز';
        /* 0593: الرقم اللي عنده نتيجة قبل كده بنوري نتيجته بدل ما نرفضه كتكرار */
        out.hidden = false; out.className = 'msg err';
        /* the refusal names its code, so the paragraph is identifiable and not only prose */
        out.dataset.code = 'err.dup_phone';
        out.textContent = code0
          ? ('الرقم ده موجود بالفعل · نتيجته: ' + stName0 + ' · صاحب الليد: ' + who)
          : ('الرقم ده موجود بالفعل كليد جديد · صاحب الليد: ' + who);
        toast('الرقم مكرر', true, 'err.dup_phone');
        return;
      }
      const { data: sup } = await sb.from('suppression').select('phone_e164').eq('phone_e164', phone).maybeSingle();
      if (sup) {
        out.hidden = false; out.className = 'msg err';
        out.textContent = 'الرقم ده في قايمة عدم الاتصال، مش هينفع يتضاف';
        return;
      }

      /* 0590: السيلز اللي بيضيف ليد بيبقى هو صاحبه — كان بيتبعت بدون صاحب فالسيرفر يرفضه */
      const sellerEl = document.getElementById(prefix + '-seller');
      const isSeller = me.role_code === 'seller';
      const leadBody = {
        full_name: name || null,
        phone_e164: phone,
        phone_raw: document.getElementById(prefix + '-phone').value.trim(),
        project: document.getElementById(prefix + '-project').value.trim() || null,
        owner_id: isSeller ? me.id : (sellerEl ? (sellerEl.value || null) : null),
        source_text: 'إدخال يدوي',
      };
      let made = null;
      let error = null;
      /* 0616: الليد بيتعمل من مكان واحد — crm_add_lead — اللي بيكتب logged_by من
         الجلسة ويرفض رقم غلط. لو الدالة لسه مش موجودة على السيرفر بنرجع للطريق القديم. */
      const ownerId = isSeller ? me.id : (sellerEl ? (sellerEl.value || null) : null);
      /* S-PIPE-14.R1: a lead added under a campaign label is attributed to that campaign */
      const addLblEl = document.getElementById(prefix + '-label');
      const addLblId = addLblEl ? addLblEl.value : '';
      const addLblKind = addLblId ? ((ownerState.labels || []).find((x) => x.id === addLblId) || {}).kind : '';
      /* LLD-863: the parameter names are crm_add_lead's own (0119:202). p_phone_e164,
         p_list_id and p_owner are not parameters of it, so the call could only fail and
         fall through to a direct insert that writes no logged_by. A boss assigns the lead
         through p_assign_to. */
      const viaRpc = await sb.rpc('crm_add_lead', {
        p_full_name: name || phone,
        p_phone: phone,
        p_project: leadBody.project || null,
        p_source_text: leadBody.source_text || null,
        p_source_campaign: addLblKind === 'campaign' ? addLblId : null,
        p_assign_to: ownerId,
      });
      if (!viaRpc.error && viaRpc.data && viaRpc.data.lead_id) {
        made = { id: viaRpc.data.lead_id };
      } else if (viaRpc.error && /does not exist|schema cache|PGRST202|42883|no function matches/i.test(viaRpc.error.message || '')) {
        ({ data: made, error } = await sb.from('leads').insert({ ...leadBody, owner_id: ownerId }).select('id').single());
        if (error && /case_owner_id|PGRST204|column/i.test(error.message || '')) {
          ({ data: made, error } = await sb.from('leads').insert({ ...leadBody, owner_id: ownerId }).select('id').single());
        }
      } else if (viaRpc.error) {
        error = viaRpc.error;
      }
      if (error) {
        out.hidden = false; out.className = 'msg err';
        /* O-IMPORT-04.R1: the cap is the refusal a boss can act on, so it says so */
        if (refusalOf(error).code === 'over_cap') {
          out.textContent = 'الموزّع وصل لحد الليدز المسموح';
          return toast('الموزّع وصل لحد الليدز المسموح', true, 'err.over_cap');
        }
        out.textContent = /row-level security|permission denied|42501/i.test(error.message || '')
          ? 'مش مسموح أضيف الليد ده. كلم صاحب الشركة.'
          : error.message;
        return;
      }

      /* the design gives this block to crm_save_result alone; a new lead lands as a lead and
         the block is filled in from the lead's own screen */

      const lblEl = document.getElementById(prefix + '-label');
      const lbl = lblEl ? lblEl.value : '';
      if (lbl) {
        await sb.from('lead_labels').insert({ lead_id: made.id, label_id: lbl, added_by: me.id });
        try { await applyLabelDist([made.id], [lbl]); } catch (x) {}
      }

      out.hidden = false; out.className = 'msg ok';
      out.textContent = 'اتضاف: ' + (name || phone) + ' · ' + phone;
      /* only the fields the dialog still paints: the interest, budget, payment, unit-type and
         note inputs are gone, and reaching for one would throw after a successful add */
      ['name', 'phone', 'project', 'label'].forEach((k) => { const el = document.getElementById(prefix + '-' + k); if (el) el.value = ''; });
      ['name', 'phone', 'project'].forEach((k) => draftClearField(prefix + '-' + k));
      toast('العميل اتضاف');
    } catch (e) {
      out.hidden = false; out.className = 'msg err';
      out.textContent = (e && e.message) || 'مش عارف أضيف';
    } finally {
      btn.disabled = false; btn.textContent = 'أضف العميل';
    }
}

function drawImport(body) {
  body.innerHTML = `<div id="screen-import">
    <div class="card">
      <div class="cardhead">
        <h2>إضافة عميل</h2>
        <button class="ghost small" type="button" id="nl-toggle">افتح</button>
      </div>
      <p class="muted">عميل واحد بإيدك. الرقم بيتظبط تلقائي، والمكرر والمحظور بيترفضوا.</p>
      <div id="nl-body" hidden>
${leadAddFields('nl')}
      </div>
    </div>

    <div class="card">
      <h2>استيراد لستة</h2>
      <p class="muted">حط الشيت أو الصق السطور، وهنقرا أول صف عناوين وتظبط كل عمود ينزل على إيه. المكرر والمحظور بيتشالوا لوحدهم.</p>
      <label for="imp-name">اسم اللستة</label>
      <input id="imp-name" data-testid="imp-name" placeholder="ملاك بالم هيلز — نوفمبر">
      <div class="row">
        <div><label for="imp-vendor">البائع</label><input id="imp-vendor" data-testid="imp-vendor" placeholder="اسم اللي جبتها منه"></div>
        <div><label for="imp-price">السعر</label><input id="imp-price" data-testid="imp-price" type="number" min="0" placeholder="اختياري"></div>
      </div>
      <label for="imp-kind">الداتا دي إيه؟</label>
      <select id="imp-kind" data-testid="imp-kind">
        <option value="list">لستة مشترية</option>
        <option value="campaign">حملة (كامبين)</option>
        <option value="project">ملاك مشروع</option>
        <option value="segment">شريحة</option>
      </select>
      <label>ليبلز على كل الليدز المستوردة</label>
      <div class="lblnew">
        <input id="imp-lbl-name" type="text" placeholder="اسم ليبل جديد" autocomplete="off">
        <select id="imp-lbl-kind">
          <option value="list">لستة</option>
          <option value="campaign">حملة</option>
          <option value="project">مشروع</option>
          <option value="segment">شريحة</option>
        </select>
        <button class="ghost small" type="button" id="imp-lbl-add">+ ليبل جديد</button>
      </div>
      <div id="imp-labels" class="lblpick">
        ${(ownerState.labels || []).length
          ? (ownerState.labels || []).map((l) => `<span class="implbl-row"><label class="dnc-toggle"><input type="checkbox" data-implbl="${l.id}"> ${esc(l.name)}</label><button class="ghost small" type="button" data-ldist="${l.id}">التوزيع</button></span>`).join('')
          : '<p class="muted">مفيش ليبلز لسه — اعملها من تاب الليبلز.</p>'}
      </div>
      <p class="muted">اللي تعلّم عليه هنا بيتحط على كل ليد في الاستيراد ده، وتقدر تفلتر بيه بعد كده في بايبلاين.</p>
      <label for="imp-file">ملف Excel أو CSV</label>
      <div id="imp-drop" class="imp-drop">اسحب ملف Excel هنا أو دوس تختار من جهازك</div>
      <input id="imp-file" data-testid="imp-file" type="file" accept=".csv,.xlsx,.xls,.xlsm,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
      <div id="imp-sheets"></div>
      <p class="muted" id="imp-fileinfo" hidden></p>
      <label for="imp-text">أو الصق السطور هنا</label>
      <textarea id="imp-text" placeholder="اسم, 01000000000, بالم هيلز, ملاك"></textarea>
      <div id="imp-map" data-testid="imp-map"></div>
      <button class="primary" id="imp-go">استورد</button>
      <p id="imp-out" class="msg" hidden></p>
    </div>
  </div>`;

  sb.from('leads').select('project').then(({ data }) => {
    const dl = $('nl-projects');
    if (!dl) return;
    const list = Array.from(new Set((data || []).map((r) => r.project).filter(Boolean))).sort();
    dl.innerHTML = list.map((p) => `<option value="${esc(p)}"></option>`).join('');
  });

  const nlToggle = $('nl-toggle');
  if (nlToggle) nlToggle.addEventListener('click', () => {
    const b = $('nl-body');
    if (!b) return;
    b.hidden = !b.hidden;
    nlToggle.textContent = b.hidden ? 'افتح' : 'اقفل';
  });

  $('nl-go').addEventListener('click', () => saveNewLead('nl'));

  let fileText = '';
  let wbData = null;
  let wbPick = 0;
  let fileName = '';
  const impState = { headers: [], rows: [], map: {} };
  /* the interest, budget, payment, unit-type and note block belongs to crm_save_result alone,
     so the import neither maps it nor carries it: a file that still has those columns loads
     its name, phone, project and label and ignores the rest. */
  const IMP_FIELDS = [['', 'تجاهل'], ['name', 'الاسم'], ['phone', 'الموبايل'], ['project', 'المشروع'], ['label', 'الليبل']];
  // Checked before the loose list: a header like "Request (Type - Delivery - Budget - Location)"
  // must land on the note, not on type or budget, and "Client Number" must land on the phone.
  const IMP_STRONG = [
    ['phone', /(phone|mobile|mobi|tel|msisdn|whatsapp|number|num\.?\b|موبايل|محمول|تليفون|هاتف|جوال|رقم)/i],
  ];
  const IMP_GUESS = [
    ['phone', /(phone|mobile|tel|msisdn|موبايل|محمول|تليفون|هاتف|رقم|جوال)/i],
    ['name', /(name|client|lead|اسم|عميل)/i],
    ['project', /(project|compound|مشروع|كمبوند)/i],
    ['label', /(label|tag|list|ليبل|تاج|لستة|لسته)/i],
  ];

  const splitRow = (line) => {
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q;
      } else if (!q && (ch === ',' || ch === ';' || ch === '\t')) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };

  const cleanCell = (v) => String(v == null ? '' : v)
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();

  // Excel keeps a phone as a number, so 01000000201 comes back as 1000000201
  // (or 1.00000002E+10). Put the leading zero back before anything reads it.
  const fixPhoneCell = (v) => {
    let s = cleanCell(v).replace(/[\s\-]/g, '');
    if (/^\d+(\.\d+)?[eE]\+?\d+$/.test(s)) { const n = Number(s); if (isFinite(n)) s = n.toFixed(0); }
    s = s.replace(/\.0+$/, '');
    if (/^1[0125]\d{8}$/.test(s)) s = '0' + s;
    return s;
  };

  const tidyGrid = (grid) => {
    const rows = (grid || []).map((r) => (Array.isArray(r) ? r : [r]).map(cleanCell));
    const kept = rows.filter((r) => r.some((c) => c !== ''));
    if (!kept.length) return [];
    const width = Math.max(...kept.map((r) => r.length));
    return kept.map((r) => Array.from({ length: width }, (_, i) => r[i] || ''));
  };

  const parseGrid = (grid) => {
    const g = tidyGrid(grid);
    if (!g.length) return { headers: [], rows: [], positional: false };
    const first = g[0];
    if (first.some((c) => normalizePhone(fixPhoneCell(c)))) {
      return { headers: Array.from({ length: g[0].length }, (_, i) => 'عمود ' + (i + 1)), rows: g, positional: true };
    }
    return { headers: first, rows: g.slice(1), positional: false };
  };

  const readSheet = (text) => parseGrid(text.split(/\r?\n/).map(splitRow));

  const guessMap = (headers, positional) => {
    const map = {};
    const used = new Set();
    headers.forEach((h, i) => {
      let key = '';
      if (positional) key = i === 0 ? 'name' : i === 1 ? 'phone' : i === 2 ? 'project' : i === 3 ? 'label' : '';
      else {
        const hh = h || '';
        const hit = IMP_STRONG.find(([, re]) => re.test(hh)) || IMP_GUESS.find(([, re]) => re.test(hh));
        key = hit ? hit[0] : '';
      }
      if (key && used.has(key)) key = '';
      if (key) used.add(key);
      map[i] = key;
    });
    return map;
  };

  const drawMap = () => {
    const box = $('imp-map');
    if (!box) return;
    const { headers, rows } = impState;
    if (!headers.length) { box.innerHTML = ''; return; }
    const sample = rows[0] || [];
    const chosen = new Set(Object.values(impState.map).filter(Boolean));
    box.innerHTML = `<div class="imp-map">
      <h3>عواميد الشيت (${headers.length})</h3>
      <p class="muted">اختار كل عمود ينزل على إيه. اللي تسيبه على تجاهل مش هيتخزن.</p>
      <table class="imp-table">
        <thead><tr><th>العمود في الشيت</th><th>مثال</th><th>ينزل على</th></tr></thead>
        <tbody>
          ${headers.map((h, i) => `<tr>
            <td><b>${esc(h || 'عمود ' + (i + 1))}</b></td>
            <td class="muted">${esc(String(impState.map[i] === 'phone' ? fixPhoneCell(sample[i]) : (sample[i] || '')).slice(0, 26))}</td>
            <td><select data-impcol="${i}">
              ${IMP_FIELDS.map(([v, t]) => `<option value="${v}" ${impState.map[i] === v ? 'selected' : ''}>${t}</option>`).join('')}
            </select></td>
          </tr>`).join('')}
        </tbody>
      </table>
      <p class="muted">${rows.length} صف · الموبايل ${chosen.has('phone') ? 'متظبط' : 'ناقص'}</p>
      <div class="imp-chips">
        ${IMP_FIELDS.filter(([v]) => v && v !== 'name' && v !== 'phone').map(([v, t]) => {
          const cols = Object.keys(impState.map).filter((k) => impState.map[k] === v).sort((a, b) => Number(a) - Number(b));
          if (!cols.length) return '';
          return `<div class="imp-chiprow"><span class="tag">${t}</span><span class="chips">${cols.map((c) => `<span class="chip mini">${esc(headers[c] || 'عمود ' + (Number(c) + 1))}<button class="lblx" type="button" data-unmap="${c}" aria-label="شيل العمود">×</button></span>`).join('')}</span></div>`;
        }).join('')}
      </div>
      <p class="muted">تقدر تحط أكتر من عمود على نفس الحقل (غير الاسم والموبايل) — القيم بتتجمع بينهم بفاصلة.</p>
    </div>`;
    box.querySelectorAll('[data-unmap]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        impState.map[Number(b.dataset.unmap)] = '';
        drawMap();
      });
    });
    box.querySelectorAll('[data-impcol]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const i = Number(sel.dataset.impcol);
        const v = sel.value;
        if (v === 'name' || v === 'phone') {
          const taken = Object.keys(impState.map).some((k) => Number(k) !== i && impState.map[k] === v);
          if (taken) toast(v === 'phone' ? 'الموبايل عمود واحد بس' : 'الاسم عمود واحد بس', true);
          Object.keys(impState.map).forEach((k) => { if (Number(k) !== i && impState.map[k] === v) impState.map[k] = ''; });
        }
        impState.map[i] = v;
        drawMap();
      });
    });
  };

  const setSheet = (text) => {
    const sheet = readSheet(text);
    impState.headers = sheet.headers;
    impState.rows = sheet.rows;
    impState.map = guessMap(sheet.headers, sheet.positional);
    drawMap();
  };

  const budgetCode = (v) => {
    const t = String(v || '').trim();
    if (!t) return [null, null];
    const hit = BUDGETS.find(([c, lbl]) => c === t || lbl === t);
    if (hit) return [hit[0], null];
    const n = Number(t.replace(/[^\d.]/g, ''));
    if (n && !isNaN(n)) {
      const m = n > 1000 ? n / 1000000 : n;
      if (m < 5) return ['under_5', null];
      if (m < 8) return ['5_8', null];
      if (m < 11) return ['8_11', null];
      if (m < 13) return ['11_13', null];
      return ['over_13', null];
    }
    return ['other', t];
  };

  const payCode = (v) => {
    const t = String(v || '').trim();
    if (!t) return null;
    const hit = PAYS.find(([c, lbl]) => c === t || lbl === t);
    if (hit) return hit[0];
    if (/كاش|cash|نقد/i.test(t)) return 'cash';
    if (/قسط|تقسيط|install/i.test(t)) return 'installment';
    return null;
  };

  const infoLine = (msg) => {
    const el = $('imp-fileinfo');
    if (!el) return;
    el.hidden = !msg;
    el.textContent = msg || '';
  };

  const sheetGrid = (wb, i) => {
    const nm = wb.SheetNames[i];
    const ws = nm ? wb.Sheets[nm] : null;
    if (!ws || !window.XLSX) return [];
    return window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: false }) || [];
  };

  const drawSheets = () => {
    const box = $('imp-sheets');
    if (!box) return;
    const names = wbData ? wbData.SheetNames : [];
    box.innerHTML = names.length > 1
      ? `<div class="chips imp-sheets"><span class="muted">الورقة:</span>${names.map((n, i) => `<button type="button" class="chip${i === wbPick ? ' on' : ''}" data-impsheet="${i}">${esc(n || 'ورقة ' + (i + 1))}</button>`).join('')}</div>`
      : '';
    box.querySelectorAll('[data-impsheet]').forEach((b) => b.addEventListener('click', () => useSheet(Number(b.dataset.impsheet))));
  };

  const useSheet = (i) => {
    if (!wbData) return;
    wbPick = i;
    const g = sheetGrid(wbData, i);
    const s = parseGrid(g);
    impState.headers = s.headers;
    impState.rows = s.rows;
    impState.map = guessMap(s.headers, s.positional);
    drawSheets();
    drawMap();
    infoLine(fileName + ' · ' + impState.rows.length + ' صف · ' + (wbData.SheetNames[i] || 'ورقة ' + (i + 1)));
  };

  const decodeText = (buf) => {
    const utf = new TextDecoder('utf-8').decode(buf);
    if (utf.indexOf('\ufffd') === -1) return utf;
    try { return new TextDecoder('windows-1256').decode(buf); } catch (_) { return utf; }
  };

  const handleFile = async (f) => {
    if (!f) return;
    if (f.size > 12 * 1024 * 1024) return toast('الملف كبير أوي', true);
    const low = String(f.name || '').toLowerCase();
    fileName = f.name || '';
    fileText = '';
    wbData = null;
    wbPick = 0;
    impState.headers = []; impState.rows = []; impState.map = {};
    $('imp-text').value = '';
    try {
      const buf = await f.arrayBuffer();
      const head = new Uint8Array(buf.slice(0, 4));
      const zip = head[0] === 0x50 && head[1] === 0x4b;
      const ole = head[0] === 0xd0 && head[1] === 0xcf;
      const isBook = /\.(xlsx|xlsm|xlsb|xls)$/.test(low) || zip || ole;
      if (isBook) {
        if (!window.XLSX) { infoLine(''); drawSheets(); drawMap(); return toast('قارئ الإكسل مش محمّل، اعمل ريفريش', true); }
        let wb = null;
        try { wb = window.XLSX.read(new Uint8Array(buf), { type: 'array', cellDates: false, cellText: true }); }
        catch (err) { wb = null; }
        if (!wb || !wb.SheetNames || !wb.SheetNames.length) { infoLine(''); drawSheets(); drawMap(); return toast('مش عارف أقرا الملف ده', true); }
        wbData = wb;
        let pick = 0;
        for (let i = 0; i < wb.SheetNames.length; i++) {
          if (tidyGrid(sheetGrid(wb, i)).length > 1) { pick = i; break; }
        }
        useSheet(pick);
        if (!impState.headers.length) return toast('مفيش بيانات في الملف', true);
        const grid = tidyGrid(sheetGrid(wb, pick));
        $('imp-text').value = grid.slice(0, 300).map((r) => r.join('\t')).join('\n');
        return toast('الملف اتقرا');
      }
      fileText = decodeText(buf).replace(/^\ufeff/, '');
      drawSheets();
      if (!fileText.trim()) { infoLine(''); drawMap(); return toast('مفيش بيانات في الملف', true); }
      setSheet(fileText);
      infoLine(fileName + ' · ' + impState.rows.length + ' صف');
      toast('الملف اتقرا');
    } catch (e) {
      infoLine('');
      toast('مش عارف أقرا الملف ده', true);
    }
  };

  const lblAdd = $('imp-lbl-add');
  if (lblAdd) {
    lblAdd.addEventListener('click', async () => {
      const nameEl = $('imp-lbl-name');
      const kindEl = $('imp-lbl-kind');
      const name = (nameEl.value || '').trim();
      const kind = kindEl.value || 'list';
      if (!name) return toast('اكتب اسم الليبل', true);
      lblAdd.disabled = true;
      const { data, error } = await sb.from('labels').insert({ name, kind, created_by: me.id }).select('id, name, kind').single();
      lblAdd.disabled = false;
      if (error) {
        return toast(/policy|permission/i.test(error.message || '') ? 'مش مسموح تعمل ليبل، لازم ملف 41_lead_labels.sql يتشغل.' : (error.message || 'مش عارف أضيف الليبل'), true);
      }
      ownerState.labels = [...(ownerState.labels || []), data].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      nameEl.value = '';
      const box = $('imp-labels');
      if (box) {
        box.innerHTML = ownerState.labels.map((l) => `<span class="implbl-row"><label class="dnc-toggle"><input type="checkbox" data-implbl="${l.id}"${l.id === data.id ? ' checked' : ''}> ${esc(l.name)}</label><button class="ghost small" type="button" data-ldist="${l.id}">التوزيع</button></span>`).join('');
      }
      toast('اتضاف الليبل واتعلّم');
    });
  }

  const drop = $('imp-drop');
  if (drop) {
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleFile(f);
    });
    drop.addEventListener('click', () => $('imp-file').click());
  }

  $('imp-file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) handleFile(f);
  });

  let impTimer = null;
  $('imp-text').addEventListener('input', () => {
    clearTimeout(impTimer);
    impTimer = setTimeout(() => {
      const v = $('imp-text').value.trim();
      if (!v) return;
      wbData = null; fileName = ''; infoLine('');
      drawSheets();
      setSheet(v);
    }, 400);
  });

  $('imp-go').addEventListener('click', async () => {
    const btn = $('imp-go');
    const out = $('imp-out');
    out.hidden = true;
    const listName = $('imp-name').value.trim();
    const text = (fileText || $('imp-text').value || '').trim();
    if (!listName) return toast('اكتب اسم اللستة', true);
    if (!impState.rows.length) {
      if (fileText) setSheet(fileText);
      else if (text) setSheet(text);
    }
    if (!impState.rows.length) return toast('مفيش بيانات', true);
    const colsOf = (field) => Object.keys(impState.map)
      .filter((k) => impState.map[k] === field)
      .sort((a, b) => Number(a) - Number(b));
    if (!colsOf('phone').length) return toast('ظبط عمود الموبايل الأول', true);

    const val = (row, field) => {
      const cols = colsOf(field);
      if (!cols.length) return '';
      if (field === 'phone') return fixPhoneCell(String(row[Number(cols[0])] || '').trim());
      if (field === 'name') return String(row[Number(cols[0])] || '').trim();
      const parts = cols.map((c) => String(row[Number(c)] || '').trim()).filter(Boolean);
      return parts.join('، ');
    };
    const ignored = Object.values(impState.map).filter((v) => !v).length;

    btn.disabled = true; btn.textContent = 'بيستورد…';

    const seen = new Set();
    let bad = 0;
    const clean = [];
    for (const r of impState.rows) {
      const raw = val(r, 'phone');
      const p = normalizePhone(raw);
      if (!p) { bad++; continue; }
      if (seen.has(p)) continue;
      seen.add(p);
      clean.push({
        phone_e164: p, phone: raw,
        name: val(r, 'name'), project: val(r, 'project'), label: val(r, 'label'),
        area: val(r, 'area'), type: val(r, 'type'), budget: val(r, 'budget'),
        pay: val(r, 'pay'), note: val(r, 'note'),
      });
    }

    const [{ data: existing }, { data: blocked }] = await Promise.all([
      sb.from('leads').select('phone_e164'),
      sb.from('suppression').select('phone_e164'),
    ]);
    const have = new Set((existing || []).map((x) => x.phone_e164));
    const dnc = new Set((blocked || []).map((x) => x.phone_e164));

    const fresh = clean.filter((r) => !have.has(r.phone_e164) && !dnc.has(r.phone_e164));
    const dup = clean.length - fresh.length;

    if (!fresh.length) {
      btn.disabled = false; btn.textContent = 'استورد';
      out.hidden = false;
      out.textContent = `مفيش جديد: ${dup} مكرر أو محظور، ${bad} رقم غلط.`;
      return;
    }

    const { data: list, error: le } = await sb.from('lists').insert({
      name: listName,
      vendor: $('imp-vendor').value.trim() || null,
      purchased_at: new Date().toISOString().slice(0, 10),
      row_count: impState.rows.length,
      price: $('imp-price').value ? Number($('imp-price').value) : null,
      imported_by: me.id,
    }).select('id').single();

    if (le) { btn.disabled = false; btn.textContent = 'استورد'; return toast(le.message, true); }

    let added = 0;
    let autoAssigned = 0;
    let autoCapped = 0;
    const labelNames = [...new Set(fresh.map((r) => r.label).filter(Boolean))];
    const labelIds = {};
    for (const name of labelNames) {
      const found = ownerState.labels.find((l) => l.name === name);
      if (found) { labelIds[name] = found.id; continue; }
      const kind = ($('imp-kind') && $('imp-kind').value) || 'list';
      const { data: made } = await sb.from('labels').insert({ name, kind, created_by: me.id }).select('id').single();
      if (made) labelIds[name] = made.id;
    }

    for (let i = 0; i < fresh.length; i += 200) {
      /* S-PIPE-14: the caller is logged_by on every imported row, and the list is the source */
      const chunk = fresh.slice(i, i + 200).map((r) => ({
        full_name: r.name || null,
        phone_e164: r.phone_e164,
        phone_raw: r.phone,
        project: r.project || null,
        list_id: list.id,
        source_text: listName,
        logged_by: me.id,
      }));
      let inserted = null;
      let error = null;
      ({ data: inserted, error } = await sb.from('leads').insert(chunk).select('id, phone_e164'));
      if (error && /case_owner_id|PGRST204|column/i.test(error.message || '')) {
        const plain = chunk.map(({ case_owner_id, ...rest }) => rest);
        ({ data: inserted, error } = await sb.from('leads').insert(plain).select('id, phone_e164'));
      }
      if (error) { toast(error.message, true); break; }
      added += (inserted || []).length;

      const links = [];
      const picked = Array.from(document.querySelectorAll('[data-implbl]'))
        .filter((cb) => cb.checked).map((cb) => cb.dataset.implbl);
      (inserted || []).forEach((row) => {
        const r = fresh.find((x) => x.phone_e164 === row.phone_e164);
        const lbl = r && r.label ? labelIds[r.label] : null;
        const seenIds = new Set();
        if (lbl) { links.push({ lead_id: row.id, label_id: lbl, added_by: me.id }); seenIds.add(lbl); }
        picked.forEach((pid) => {
          if (!pid || seenIds.has(pid)) return;
          seenIds.add(pid);
          links.push({ lead_id: row.id, label_id: pid, added_by: me.id });
        });
      });
      if (links.length) await sb.from('lead_labels').insert(links);
      try {
        const lidSet = Array.from(new Set(links.map((x) => x.label_id)));
        const dr = await applyLabelDist((inserted || []).map((r) => r.id), lidSet);
        autoAssigned += dr.assigned;
        autoCapped += dr.capped;
      } catch (x) {}

      /* the design gives the interest, budget, payment and note block to crm_save_result
         alone, so the import does not write it: the rows land as leads and the block is
         filled in from the lead itself, one lead at a time. */
    }

    btn.disabled = false; btn.textContent = 'استورد';
    out.hidden = false;
    out.textContent = `اتضاف ${added}، مكرر أو محظور ${dup}، رقم غلط ${bad}${autoAssigned ? ` · اتوزّع ${autoAssigned} على سيلز حسب إعداد الليبل` : ''}${autoCapped ? ` · ${autoCapped} فضلوا من غير سيلز (السيلز على السقف)` : ''}${ignored ? ` · ${ignored} عمود متجاهل` : ''}.`;
    await renderOwnerBody();
  });
}

/* ---------- المستخدمين ---------- */

function orgRoleLabel(code) {
  return code === 'owner' ? 'مالك' : code === 'team_lead' ? 'تيم ليدر' : 'سيلز';
}

function orgChartHtml(rows, canDrag) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const kidsOf = new Map();
  const owners = rows.filter((r) => r.role_code === 'owner');
  const loose = [];
  rows.forEach((r) => {
    if (r.role_code === 'owner') return;
    const mgr = r.team_lead_id ? byId.get(r.team_lead_id) : null;
    if (!mgr || mgr.id === r.id) { loose.push(r); return; }
    if (!kidsOf.has(mgr.id)) kidsOf.set(mgr.id, []);
    kidsOf.get(mgr.id).push(r);
  });
  const node = (u, depth, seen) => {
    if (depth > 6 || seen.has(u.id)) return '';
    const next = new Set(seen); next.add(u.id);
    const kids = (kidsOf.get(u.id) || []).filter((k) => !next.has(k.id));
    const mgr = u.team_lead_id ? byId.get(u.team_lead_id) : null;
    const warn = u.team_lead_id && (!mgr || mgr.active === false);
    const drag = canDrag && u.role_code !== 'owner';
    return `<li>
      <div class="org-node" data-org="${u.id}"${drag ? ' draggable="true"' : ''}>
        <b>${esc(u.full_name || u.username || '')}</b>
        <span class="tag">${orgRoleLabel(u.role_code)}</span>
        ${u.active === false ? '<span class="tag warn">موقوف</span>' : ''}
        ${warn ? '<span class="tag warn">المدير موقوف</span>' : ''}
      </div>
      ${kids.length ? `<ul>${kids.map((k) => node(k, depth + 1, next)).join('')}</ul>` : ''}
    </li>`;
  };
  const roots = owners.length ? owners : [];
  return `<div class="org">
    ${canDrag ? '<div class="org-drop" data-drop="none">اسحب أي حد هنا يبقى بدون مدير</div>' : ''}
    <ul class="org-tree">${roots.map((o) => node(o, 0, new Set())).join('')}</ul>
    ${loose.length ? `<div class="org-loose"><h3>بدون مدير</h3>
      <ul class="org-tree">${loose.map((u) => node(u, 0, new Set())).join('')}</ul>
    </div>` : ''}
  </div>`;
}

async function invokeAdmin(payload) {
  const call = () => sb.functions.invoke('admin-users', { body: payload });
  const readErr = async (r) => {
    try {
      const ctx = r && r.error && r.error.context;
      if (ctx && typeof ctx.json === 'function') {
        const j = await ctx.json();
        if (j && j.error) return j.error;
      }
    } catch (_) {}
    return '';
  };
  let res = await call();
  if (res.error) {
    let msg = await readErr(res);
    if (!msg) {
      try { await sb.auth.refreshSession(); } catch (_) {}
      res = await call();
      if (res.error) {
        msg = await readErr(res) || (res.error.message || 'حصلت مشكلة، جرّب تاني');
      }
    }
    return { error: msg };
  }
  if (res.data && res.data.error) return { error: res.data.error };
  return { data: res.data };
}

const distState = { sel: new Set(), target: '', rpcOk: undefined, seller: '', bucket: 'all' };

/* O-AUDIT-04.R1: one audit row per handover — who gave, who took, how many, and why. The
   database's own writer (crm_audit_write) is the one that records it, kind 'distribution',
   because that is the kind crm-admin's distribution log already reads; nothing wrote one
   until now. assumption: the reason is the distribution screen's own reason field when it is
   filled, otherwise the control that made the move (hand over, return to pool), because the
   rule asks for a reason and the return path has no free-text field. */
async function logHandover(action, fromId, toId, count, reason) {
  try {
    await sb.rpc('crm_audit_write', {
      p_kind: 'distribution',
      p_target_table: 'leads',
      p_target_id: null,
      p_field: action,
      p_old: fromId || null,
      p_new: toId || null,
      p_meta: { action: action, from: fromId || null, to: toId || null, count: count || 0, reason: reason || '' },
    });
  } catch (e) { /* the move stands even if the row did not land */ }
}

function distRpcMsg(err) {
  const m = (err && err.message) || '';
  if (/Could not find the function|PGRST202|does not exist/i.test(m)) {
    return 'لازم ملف 24_distribution.sql يتشغل مرة واحدة في Supabase الأول';
  }
  return m || 'حصلت مشكلة';
}

function rpMsg(err) {
  const m = (err && err.message) || '';
  if (/Could not find the table|PGRST205|does not exist|relation/i.test(m)) {
    return 'محتاج ملف 25_roleplay_case_owner.sql يتشغل مرة واحدة في Supabase';
  }
  return m || 'حصلت مشكلة';
}

async function sellerLabelsCard(body, sellerId, names) {
  const T = (x) => (window.crmTr ? window.crmTr(x) : x);
  const [{ data: lbls }, { data: rows }] = await Promise.all([
    sb.from('labels').select('id, name, kind, dist_mode').order('name'),
    sb.from('routing').select('label_id, share_pct, priority').eq('seller_id', sellerId),
  ]);
  const mine = new Map((rows || []).map((r) => [r.label_id, r]));
  const html = `<div class="card" id="sellbl">
      <h2>${T('ليبلات السيلز')} — ${esc(names.get(sellerId) || '')}</h2>
      <p class="muted">${T('علّم الليبلز اللي السيلز بيشتغل عليها، وحط نصيبه في كل واحد.')}</p>
      ${(lbls || []).map((l) => {
        const r = mine.get(l.id);
        return `<div class="share-row slrow">
          <input type="checkbox" data-slck="${l.id}" ${r ? 'checked' : ''}>
          <span>${esc(l.name)}</span>
          <span class="tag">${esc(l.kind || '')}</span>
          <input type="number" min="0" max="100" inputmode="numeric" data-slpct="${l.id}" value="${r ? (Number(r.share_pct) || 0) : 0}">
        </div>`;
      }).join('') || `<p class="muted">${T('مفيش ليبلز')}</p>`}
      <button class="primary" id="slsave" type="button">${T('حفظ')}</button>
    </div>`;
  const firstCard = body.querySelector('.card');
  if (firstCard) firstCard.insertAdjacentHTML('afterend', html);
  else body.insertAdjacentHTML('beforeend', html);
  const btn = document.getElementById('slsave');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const box = document.getElementById('sellbl');
    const chosen = [...box.querySelectorAll('[data-slck]')].filter((c) => c.checked).map((c) => c.value);
    const pct = (id) => Number((box.querySelector('[data-slpct="' + id + '"]') || {}).value || 0);
    btn.disabled = true;
    let failed = null;
    for (const lid of chosen) {
      const keep = mine.get(lid) || {};
      const { error } = await sb.from('routing').upsert({
        label_id: lid, seller_id: sellerId, priority: keep.priority || 1,
        share_pct: pct(lid), daily_cap: null, active: true,
      }, { onConflict: 'label_id,seller_id' });
      if (error) { failed = error; break; }
    }
    if (!failed) {
      for (const [lid] of mine) {
        if (!chosen.includes(lid)) await sb.from('routing').delete().eq('label_id', lid).eq('seller_id', sellerId);
      }
    }
    btn.disabled = false;
    if (failed) return toast(/share_pct|column|PGRST204/i.test(failed.message || '') ? T('محتاج تشغيل ملف 44_label_shares.sql الأول') : failed.message, true);
    toast(T('اتحفظ'));
  });
}

/* 0654: معدلات العمولة في مكان واحد. الافتراضي 0.5 / 0.2 / 1 (% من سعر البيعة)،
   والمالك أو الهيد بس اللي يعدّلوها. لو settings مقفولة أو الأعمدة لسه مش موجودة
   بنرجع للافتراضي — الشاشة ما تقفش. */
const SALE_RATES = { closing: 0.5, tl: 0.2, freelancer: 1 };
const saleRatesState = { loaded: false, closing: 0.5, tl: 0.2, freelancer: 1 };
function saleRates() { return saleRatesState; }
async function loadSaleRates() {
  if (saleRatesState.loaded) return saleRatesState;
  try {
    const { data, error } = await sb.from('settings')
      .select('sale_rate_closing, sale_rate_tl, sale_rate_freelancer').eq('id', 1).maybeSingle();
    if (!error && data) {
      saleRatesState.closing = data.sale_rate_closing === null || data.sale_rate_closing === undefined ? SALE_RATES.closing : Number(data.sale_rate_closing);
      saleRatesState.tl = data.sale_rate_tl === null || data.sale_rate_tl === undefined ? SALE_RATES.tl : Number(data.sale_rate_tl);
      saleRatesState.freelancer = data.sale_rate_freelancer === null || data.sale_rate_freelancer === undefined ? SALE_RATES.freelancer : Number(data.sale_rate_freelancer);
    }
  } catch (_) { /* الافتراضي */ }
  saleRatesState.loaded = true;
  return saleRatesState;
}

async function drawDist(body) {
  const isOwner = me.role_code === 'owner';
  const people = (ownerState.sellers || []).filter((s) =>
    s.role_code !== 'owner' && (isOwner || s.id === me.id || s.team_lead_id === me.id));
  const names = new Map(people.map((p) => [p.id, p.full_name || p.username || '']));

  if (distState.rpcOk === undefined) {
    const probe = await sb.rpc('crm_return_to_pool', { p_leads: [] });
    distState.rpcOk = !probe.error || !/Could not find the function|PGRST202|does not exist/i.test(probe.error.message || '');
  }

  const chosen = distState.seller && names.has(distState.seller) ? distState.seller : '';
  const others = people.filter((p) => p.id !== chosen);
  /* 0645: الشريط بيتـرسم من الأول ومقفول، مش بيستخبى لحد ما يتختار سيلز —
     زرار بيظهر بعد اختيار هو زرار محدش بيلاقيه. */
  const barHtml = (noSeller) => `<div class="dist-bar">
        <span id="dist-count" data-testid="dist-count" data-t="selected-count">${distState.sel.size} محدد</span>
        <button class="ghost small" type="button" id="dist-pool" data-act="return" data-testid="pool-return" ${distState.rpcOk === false || noSeller ? 'disabled' : ''}>رجّع للبول</button>
        <select id="dist-target" ${noSeller ? 'disabled' : ''}>
          <option value="">حوّل لـ…</option>
          ${others.map((p) => `<option value="${p.id}" ${distState.target === p.id ? 'selected' : ''}>${esc(names.get(p.id))}</option>`).join('')}
        </select>
        <button class="ghost small" type="button" id="dist-route" data-act="assign" data-testid="dist-assign" ${noSeller || distState.rpcOk === false || !others.length ? 'disabled' : ''}>حوّل</button>
        <label class="dist-all"><input type="checkbox" data-all="1" ${noSeller ? 'disabled' : ''}> اختار الكل</label>
      </div>`;

  const pickerHtml = `<div class="card">
    <h2>توزيع الليدز</h2>
    <p class="muted">${isOwner ? 'كل السيلز. اختار السيلز الأول، وبعد كده بتشوف كل ليدزه في التابات الأربعة وتختار اللي ترجّعه للبول أو تحوّله.' : 'فريقك بس. اختار السيلز الأول، وبعد كده بتشوف كل ليدزه في التابات الأربعة وتختار اللي ترجّعه للبول أو تحوّله.'}</p>
    <label for="dist-seller">السيلز</label>
    <select id="dist-seller" data-testid="dist-seller">
      <option value="">اختار سيلز…</option>
      ${people.map((p) => `<option value="${p.id}"${chosen === p.id ? ' selected' : ''}>${esc(names.get(p.id))}</option>`).join('')}
    </select>
  </div>`;

  const bindPicker = () => {
    const sel0 = $('dist-seller');
    if (sel0) sel0.addEventListener('change', (e) => {
      distState.seller = e.target.value;
      distState.sel = new Set();
      distState.bucket = 'all';
      renderOwnerBody();
    });
  };

  if (!people.length) {
    body.innerHTML = `<div class="card"><h2>توزيع الليدز</h2><p class="muted">مفيش سيلز في نطاقك.</p></div>`;
    return;
  }

  if (!chosen) {
    body.innerHTML = pickerHtml + `<div class="card">${barHtml(true)}<p class="muted">اختار سيلز من فوق عشان تشوف ليدزه وتتحكم فيها.</p></div>`;
    bindPicker();
    return;
  }

  await loadStatuses();
  const stName = (c) => (statuses.find((x) => x.code === c) || {}).name_ar || c || 'جديد';

  const { data: ls } = await sb.from('leads')
    .select('id, full_name, phone_e164, project, owner_id, locked_until, attempt_count, is_dnc, pull_count')
    .eq('owner_id', chosen).order('full_name');
  /* 0612: ليدز الاختبار (اسمها بيبدأ بـ QA) مش بتظهر في شاشة التوزيع */
  const leads = (ls || []).filter((l) => !/^QA\s/i.test(l.full_name || ''));
  const ids = leads.map((l) => l.id);

  const stateOf = new Map();
  const batchSet = new Set();
  const meetSet = new Set();
  if (ids.length) {
    const [{ data: sts }, { data: ob }, { data: mts }] = await Promise.all([
      sb.from('lead_state').select('lead_id, status_code, callback_at').in('lead_id', ids),
      sb.from('batches').select('id').eq('seller_id', chosen).eq('status', 'open'),
      sb.from('meetings').select('lead_id').eq('seller_id', chosen),
    ]);
    (sts || []).forEach((x) => stateOf.set(x.lead_id, x));
    (mts || []).forEach((m) => { if (m.lead_id) meetSet.add(m.lead_id); });
    const openIds = (ob || []).map((b) => b.id);
    if (openIds.length) {
      const { data: links } = await sb.from('batch_leads')
        .select('lead_id').in('batch_id', openIds).is('closed_at', null);
      (links || []).forEach((l) => batchSet.add(l.lead_id));
    }
  }

  const bucketsOf = (l) => {
    const st = stateOf.get(l.id) || {};
    const out = [];
    if (batchSet.has(l.id)) out.push('batch');
    if (st.callback_at || st.status_code === 'interested') out.push('follow');
    if (meetSet.has(l.id)) out.push('meet');
    if (st.status_code === 'future_potential') out.push('future');
    return out;
  };

  const rank = (b) => (b === 'batch' ? 0 : b === 'follow' ? 1 : b === 'meet' ? 2 : b === 'future' ? 3 : 9);
  const rows = leads.map((l) => {
    const bs = bucketsOf(l);
    const primary = bs.length ? bs.slice().sort((x, y) => rank(x) - rank(y))[0] : 'none';
    return { l, bs, primary };
  });
  const countOf = (k) => rows.filter((r) => r.bs.indexOf(k) >= 0).length;
  const counts = { all: rows.length, batch: countOf('batch'), follow: countOf('follow'), meet: countOf('meet'), future: countOf('future') };

  const bucket = distState.bucket || 'all';
  const shown = bucket === 'all' ? rows : rows.filter((r) => r.bs.indexOf(bucket) >= 0);
  shown.sort((a, b) => (rank(a.primary) - rank(b.primary)) || String(a.l.full_name || '').localeCompare(String(b.l.full_name || '')));

  const now = Date.now();
  const chipOf = (k) => {
    if (k === 'batch') return '<span class="chip mini">باتش</span>';
    if (k === 'follow') return '<span class="chip mini ok">فولو</span>';
    if (k === 'meet') return '<span class="chip mini mtg">ميتنج</span>';
    if (k === 'future') return '<span class="chip mini future">مستقبلي</span>';
    return '<span class="chip mini">مفيش تاب</span>';
  };

  const rowsHtml = shown.map(({ l, bs, primary }) => {
    const code = (stateOf.get(l.id) || {}).status_code || 'new';
    const locked = l.locked_until && new Date(l.locked_until).getTime() > now;
    const chips = (bs.length ? bs : ['none']).map(chipOf).join('');
    return `<label class="dist-row">
      <input type="checkbox" data-lead="${l.id}" ${distState.sel.has(l.id) ? 'checked' : ''}>
      <span class="dwho">
        <span class="dname">${esc(l.full_name || 'بدون اسم')}</span>
        <span class="dphone">${esc(l.phone_e164 || '')}${l.project ? ' · ' + esc(l.project) : ''}</span>
      </span>
      <span class="dchips">
        ${chips}
        <span class="chip mini${code === 'new' || code === 'no_answer' ? '' : ' ok'}">${esc(stName(code))}</span>
        ${l.is_dnc ? '<span class="chip mini dnc">DND</span>' : ''}
        ${locked ? '<span class="chip mini">مقفول</span>' : ''}
        ${(l.pull_count || 0) >= 1 ? `<span class="chip mini pulls" data-testid="pull-count" data-t="pull-count">${esc(tr('سحب') + ' ×' + l.pull_count)}</span>` : ''}
      </span>
    </label>`;
  }).join('');

  const tabs = [['all', 'الكل'], ['batch', 'باتش'], ['follow', 'فولو'], ['meet', 'ميتنج'], ['future', 'مستقبلي']]
    .map(([k, l]) => `<button type="button" class="sub-tab ${bucket === k ? 'on' : ''}" data-distbucket="${k}" data-bucket="${k}">${l} <span class="muted">(${counts[k] || 0})</span></button>`).join('');


  body.innerHTML = `
    ${pickerHtml}
    <div class="card">
      ${distState.rpcOk === false ? '<p class="msg err" data-testid="dist-warn">لازم ملف 24_distribution.sql يتشغل مرة واحدة في Supabase قبل ما الرجوع للبول والتحويل يشتغلوا. العرض والاختيار شغالين عادي.</p>' : ''}
      <div class="sub-tabs dist-tabs">${tabs}</div>
      ${barHtml(false)}
      ${searchRowHtml('dist-search', 'dist-search-count', 'دوّر بالاسم أو التليفون أو المشروع')}
      ${shown.length ? `<div class="dist-group"><div class="dist-rows">${rowsHtml}</div></div>`
        : `<p class="muted">${leads.length ? 'مفيش ليدز في التاب ده.' : 'السيلز ده معندوش ليدز دلوقتي.'}</p>`}
    </div>`;

  bindPicker();
  bindSearch('dist-search', '.dist-row', 'dist-search-count', body);

  body.querySelectorAll('[data-distbucket]').forEach((b) => b.addEventListener('click', () => {
    distState.bucket = b.dataset.distbucket;
    renderOwnerBody();
  }));

  const syncCount = () => { const el = $('dist-count'); if (el) el.textContent = distState.sel.size + ' محدد'; };

  body.querySelectorAll('[data-lead]').forEach((cb) => cb.addEventListener('change', () => {
    const id = cb.dataset.lead;
    if (cb.checked) distState.sel.add(id); else distState.sel.delete(id);
    syncCount();
  }));

  body.querySelectorAll('[data-all]').forEach((cb) => cb.addEventListener('change', () => {
    const vis = new Set(Array.from(body.querySelectorAll('.dist-row')).filter((r) => r.style.display !== 'none').map((r) => {
      const box = r.querySelector('[data-lead]');
      return box ? box.dataset.lead : '';
    }).filter(Boolean));
    const mine = shown.map((r) => r.l.id).filter((id) => vis.has(id));
    mine.forEach((id) => { if (cb.checked) distState.sel.add(id); else distState.sel.delete(id); });
    body.querySelectorAll('[data-lead]').forEach((x) => { if (mine.indexOf(x.dataset.lead) >= 0) x.checked = cb.checked; });
    syncCount();
  }));

  const sel = () => Array.from(distState.sel);

  if ($('dist-pool')) $('dist-pool').addEventListener('click', async () => {
    const list = sel();
    if (!list.length) return toast('اختار ليدز الأول', true);
    const b = $('dist-pool'); b.disabled = true; b.textContent = 'بيرجّع…';
    const { data, error } = await sb.rpc('crm_return_to_pool', { p_leads: list });
    b.disabled = false; b.textContent = 'رجّع للبول';
    if (error) return toast(distRpcMsg(error), true);
    logHandover('return', null, null, (data && data.returned) || 0, distState.reason || 'return');
    const n = (data && data.returned) || 0;
    const ready = (data && data.pool_ready) || 0;
    /* O-DIST-02.R2 / LLD-1242: crm_return_to_pool clears the owner, the lock and the
       lead's open batch row, and the lead_moved trigger (sql/54) notifies the seller it
       left. It leaves the result and the callback alone, so the return puts the lead
       back to جديد with no callback here. The meeting and the unit link are kept
       because nothing touches them.
       assumption: the reset is written for the ticked leads that now have no owner,
       because the function answers with a count and not with ids and the rule does not
       say how the two are matched. */
    const { data: back } = await sb.from('leads').select('id').in('id', list).is('owner_id', null);
    const backIds = (back || []).map((x) => x.id);
    let resetFailed = false;
    /* 4.5: the release is crm_release_lead's, one lead at a time. Staff may release any
       lead, so the per-lead call needs no role guard here, and a refusal on one lead leaves
       the rest of the pool correct instead of aborting a 500-row write partway. */
    for (const id of backIds) {
      const { error: rsErr } = await sb.rpc('crm_release_lead', {
        p_lead_id: id, p_kind: 'pool_return', p_reason: 'returned_to_pool',
      });
      if (rsErr) resetFailed = true;
    }
    toast('رجعت ' + n + ' للبول · ' + ready + ' جاهزين للسحب' + (resetFailed ? ' · الحالة ما اترجعتش لجديد' : ''));
    distState.sel = new Set();
    await renderOwnerBody();
  });

  if ($('dist-route')) $('dist-route').addEventListener('click', async () => {
    const list = sel();
    if (!list.length) return toast('اختار ليدز الأول', true);
    const to = $('dist-target').value;
    if (!to) return toast('اختار بياع تحوّل عليه', true);
    const b = $('dist-route'); b.disabled = true; b.textContent = 'بيحوّل…';
    const { data, error } = await sb.rpc('crm_route_leads', { p_leads: list, p_to: to });
    b.disabled = false; b.textContent = 'حوّل';
    if (error) return toast(distRpcMsg(error), true);
    const movedN = (data && data.routed) || 0;
    if (movedN) logHandover('route', distState.seller || null, to, movedN, distState.reason || 'hand over');
    toast('اتحوّل ' + movedN + ' ليد');
    distState.sel = new Set();
    await renderOwnerBody();
  });

  const tsel = $('dist-target');
  if (tsel) tsel.addEventListener('change', (e) => { distState.target = e.target.value; });

  await sellerLabelsCard(body, chosen, names);
}

/* O-USERS: the QA accounts are the suite's people, not his. They are hidden by default and the
   toggle beside the list shows them, quiet enough that he never has to look at it. */
const userState = { showQA: false };
document.addEventListener('change', (e) => {
  const b = e.target && e.target.id === 'u-showqa' ? e.target : null;
  if (!b) return;
  userState.showQA = !!b.checked;
  const host = document.getElementById('owner-body');
  if (host) { try { renderOwnerBody({ force: true }); } catch (_) { /* the next open shows it */ } }
});

async function drawUsers(body) {
  const iAmOwner = me.role_code === 'owner';
  const allRows = ownerState.sellers || [];
  const qaRows = allRows.filter((r) => r.is_qa === true);
  const rows = userState.showQA ? allRows : allRows.filter((r) => r.is_qa !== true);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const managers = rows.filter((r) => r.role_code === 'owner' || r.role_code === 'team_lead');
  const { data: hist } = await sb.from('profile_phone_history')
    .select('profile_id, phone_e164, replaced_at').order('replaced_at', { ascending: false });
  const histBy = new Map();
  (hist || []).forEach((h) => {
    if (!histBy.has(h.profile_id)) histBy.set(h.profile_id, []);
    histBy.get(h.profile_id).push(h);
  });

  body.innerHTML = `
    <div class="card">
      <h2>المستخدمين</h2>
      <label class="chk" style="font-size:12px;opacity:.75"><input type="checkbox" id="u-showqa" data-testid="users-show-qa" ${userState.showQA ? 'checked' : ''}> ${esc(tr('إظهار حسابات الاختبار'))} (${qaRows.length})</label>
    <div class="card" ${iAmOwner ? '' : 'hidden'}>
      <h2>مستخدم جديد</h2>
      <label for="u-name">الاسم</label>
      <input id="u-name" placeholder="أحمد محمد">
      <div class="row">
        <div><label for="u-user">اسم المستخدم</label><input id="u-user" placeholder="ahmed" autocapitalize="none"></div>
        <div><label for="u-pass">الباسورد</label><input id="u-pass" type="text" placeholder="6 حروف على الأقل"></div>
      </div>
      <div class="row">
        <div><label for="u-email">الإيميل</label><input id="u-email" type="email" inputmode="email" placeholder="ahmed@company.com" autocapitalize="none"></div>
        <div><label for="u-phone">الموبايل</label><input id="u-phone" type="tel" inputmode="tel" placeholder="01..." autocapitalize="none"></div>
      </div>
      <div class="row">
        <div><label for="u-role">الدور</label>
          <select id="u-role">
            <option value="seller">سيلز</option>
            <option value="team_lead">تيم ليدر</option>
          </select>
        </div>
        <div><label for="u-lead">المدير المباشر (N+1)</label>
          <select id="u-lead">
            <option value="">بدون مدير</option>
            ${managers.map((r) => `<option value="${r.id}">${esc(r.full_name || r.username || '')}${r.role_code === 'owner' ? ' · مالك' : ''}</option>`).join('')}
          </select>
        </div>
      </div>
      <button class="primary" id="u-add">اعمل الحساب</button>
      <p id="u-out" class="msg" hidden></p>
    </div>
      <ul class="plain">
        ${rows.map((u) => {
          const old = histBy.get(u.id) || [];
          return `
          <li class="item">
            <b>${esc(u.username || '—')}</b> · ${esc(u.full_name || '')}
            <br><span class="tag ${u.active ? 'ok' : ''}">${u.role_code === 'owner' ? 'مالك' : u.role_code === 'team_lead' ? 'تيم ليدر' : 'سيلز'} · ${u.active ? 'مفعّل' : 'موقوف'}</span>
            <div class="lt-meta">
              <span class="tag">${u.email ? esc(u.email) : 'مفيش إيميل'}</span>
              <span class="tag">${u.phone_e164 ? esc(u.phone_e164) : 'مفيش موبايل'}</span>
            </div>
            ${u.team_lead_id ? `<div class="lt-meta">
              <span class="tag">المدير: ${byId.get(u.team_lead_id) ? esc(byId.get(u.team_lead_id).full_name || byId.get(u.team_lead_id).username || '') : '—'}</span>
              ${(!byId.get(u.team_lead_id) || byId.get(u.team_lead_id).active === false) ? '<span class="tag warn">المدير موقوف</span>' : ''}
            </div>` : ''}
            ${old.length ? `<div class="lt-meta"><span class="muted">أرقام قديمة:</span>${old.map((h) => `<span class="tag">${esc(h.phone_e164)} · ${esc(fmtDate(h.replaced_at))}</span>`).join('')}</div>` : ''}
            <div class="actions" style="margin-top:8px">
              ${iAmOwner ? `<button class="ghost" data-edit="${u.id}">تعديل</button>` : ''}
              ${u.role_code === 'owner' ? '' : `<button class="ghost" data-toggle="${u.id}" data-active="${u.active}">${u.active ? 'وقفه' : 'رجّعه'}</button>`}
              ${iAmOwner ? `<button class="ghost" data-pass="${u.id}">باسورد جديد</button>` : ''}
              ${iAmOwner ? `<button class="ghost" data-phone="${u.id}">غيّر الموبايل</button>` : ''}
              ${(iAmOwner && u.role_code !== 'owner' && u.id !== me.id) ? `<button class="ghost danger" data-del="${u.id}">حذف الحساب</button>` : ''}
            </div>
            <div class="uedit" id="ue-${u.id}" hidden>
              <label for="ue-name-${u.id}">الاسم</label>
              <input id="ue-name-${u.id}" value="${esc(u.full_name || '')}">
              <div class="row">
                <div><label for="ue-phone-${u.id}">الموبايل</label><input id="ue-phone-${u.id}" type="tel" inputmode="tel" value="${esc(u.phone_e164 || '')}" autocapitalize="none"></div>
                <div><label for="ue-email-${u.id}">الإيميل</label><input id="ue-email-${u.id}" type="email" inputmode="email" value="${esc(u.email || '')}" autocapitalize="none"></div>
              </div>
              <div class="row">
                <div><label for="ue-role-${u.id}">الدور</label>
                  <select id="ue-role-${u.id}" ${u.id === me.id ? 'disabled' : ''}>
                    <option value="seller" ${u.role_code === 'seller' ? 'selected' : ''}>سيلز</option>
                    <option value="team_lead" ${u.role_code === 'team_lead' ? 'selected' : ''}>تيم ليدر</option>
                    <option value="head_of_sales" ${u.role_code === 'head_of_sales' ? 'selected' : ''}>هيد أوف سيلز</option>
                    <option value="owner" ${u.role_code === 'owner' ? 'selected' : ''}>مالك</option>
                  </select>
                </div>
                <div><label for="ue-lead-${u.id}">المدير المباشر (N+1)</label>
                  <select id="ue-lead-${u.id}">
                    <option value="" ${u.team_lead_id ? '' : 'selected'}>بدون مدير</option>
                    ${managers.filter((r) => r.id !== u.id).map((r) => `<option value="${r.id}" ${r.id === u.team_lead_id ? 'selected' : ''}>${esc(r.full_name || r.username || '')}${r.role_code === 'owner' ? ' · مالك' : ''}</option>`).join('')}
                  </select>
                </div>
              </div>
              <label class="chk"><input type="checkbox" id="ue-active-${u.id}" ${u.active ? 'checked' : ''} ${u.id === me.id ? 'disabled' : ''}> مفعّل</label>
              <div class="actions" style="margin-top:10px">
                <button class="primary" data-uesave="${u.id}">حفظ</button>
                <button class="ghost" data-uecancel="${u.id}">إلغاء</button>
              </div>
            </div>
          </li>`;
        }).join('')}
      </ul>
    </div>


    <div class="card">
      <h2>الهيكل التنظيمي</h2>
      ${iAmOwner ? '<p class="muted" style="margin:0 0 10px">اسحب البلوك وحطه فوق اللي عايزه يبقى مديره.</p>' : ''}
      ${orgChartHtml(rows, iAmOwner)}
    </div>`;

  rows.forEach((u) => {
    const rs = document.getElementById('ue-role-' + u.id);
    if (rs) rs.value = u.role_code || 'seller';
    const ls = document.getElementById('ue-lead-' + u.id);
    if (ls) ls.value = u.team_lead_id || '';
  });

  body.querySelectorAll('[data-edit]').forEach((b) => {
    b.addEventListener('click', () => {
      const box = document.getElementById('ue-' + b.dataset.edit);
      if (box) box.hidden = !box.hidden;
    });
  });
  body.querySelectorAll('[data-uecancel]').forEach((b) => {
    b.addEventListener('click', () => {
      const box = document.getElementById('ue-' + b.dataset.uecancel);
      if (box) box.hidden = true;
    });
  });
  body.querySelectorAll('[data-uesave]').forEach((b) => {
    b.addEventListener('click', async () => {
      const id = b.dataset.uesave;
      const u = rows.find((x) => x.id === id) || {};
      const val = (f) => { const e = document.getElementById('ue-' + f + '-' + id); return e ? e.value.trim() : ''; };
      const name = val('name');
      const rawPhone = val('phone');
      const email = val('email');
      const role = document.getElementById('ue-role-' + id).value;
      const lead = document.getElementById('ue-lead-' + id).value;
      const active = document.getElementById('ue-active-' + id).checked;
      if (!name) return toast('اكتب الاسم', true);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('الإيميل مش صح', true);
      let phone = u.phone_e164 || '';
      let raw = u.phone_raw || '';
      if (rawPhone && rawPhone !== (u.phone_e164 || '')) {
        phone = normalizePhone(rawPhone);
        if (!phone) return toast('رقم الموبايل مش صح', true);
        raw = rawPhone;
      }
      if (rawPhone === '') { phone = ''; raw = ''; }
      const flPick = document.getElementById(prefix + '-fl');
      if (made && made.id && flPick && flPick.value && window.CRM_FREE) {
        await window.CRM_FREE.setLeadFreelancer(made.id, flPick.value);
      }

      const patch = {
        full_name: name,
        email: email || null,
        phone_e164: phone || null,
        phone_raw: raw || null,
        team_lead_id: lead || null,
      };
      if (id !== me.id) { patch.role_code = role; patch.active = active; }
      b.disabled = true;
      if (u.phone_e164 && phone && u.phone_e164 !== phone) {
        const { error: e0 } = await sb.from('profile_phone_history').insert({
          profile_id: id, phone_e164: u.phone_e164, phone_raw: u.phone_raw || null, replaced_by: me.id,
        });
        if (e0) { b.disabled = false; return toast(e0.message, true); }
      }
      const { error } = await sb.from('profiles').update(patch).eq('id', id);
      b.disabled = false;
      if (error) return toast(error.message, true);
      if (id !== me.id && patch.active === false && u.active !== false) {
        await invokeAdmin({ action: 'disable', user_id: id });
      }
      if (id !== me.id && patch.active === true && u.active === false) {
        await invokeAdmin({ action: 'enable', user_id: id });
      }
      toast('الحساب اتعدل');
      await renderOwnerBody();
    });
  });

  $('u-add').addEventListener('click', async () => {
    const username = $('u-user').value.trim().toLowerCase().replace(/\s+/g, '');
    const password = $('u-pass').value;
    const full_name = $('u-name').value.trim();
    const role = $('u-role').value;
    const email = $('u-email').value.trim();
    const rawPhone = $('u-phone').value.trim();
    const out = $('u-out');
    out.hidden = true;
    if (!username || !/^[a-z0-9._-]{3,20}$/.test(username)) return toast('اسم المستخدم حروف إنجليزي وأرقام، من 3 لـ 20', true);
    if (password.length < 6) return toast('الباسورد 6 حروف على الأقل', true);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('الإيميل مش صح', true);
    let phone = '';
    if (rawPhone) {
      phone = normalizePhone(rawPhone);
      if (!phone) return toast('رقم الموبايل مش صح', true);
    }

    const btn = $('u-add'); btn.disabled = true; btn.textContent = 'بيعمل…';
    const r = await invokeAdmin({ action: 'create', username, password, full_name, role });
    btn.disabled = false; btn.textContent = 'اعمل الحساب';
    if (r.error) return toast(r.error, true);
    const data = r.data || {};

    const lead = ($('u-lead') && $('u-lead').value) || '';
    if (email || phone || lead) {
      const { data: prof } = await sb.from('profiles').select('id').eq('username', username).maybeSingle();
      if (prof) {
        const patch = {};
        if (email) patch.email = email;
        if (phone) { patch.phone_e164 = phone; patch.phone_raw = rawPhone; }
        if (lead) patch.team_lead_id = lead;
        const { error: e2 } = await sb.from('profiles').update(patch).eq('id', prof.id);
        if (e2) {
          out.hidden = false; out.className = 'msg err';
          out.textContent = 'الحساب اتعمل بس بيانات الاتصال مش اتحفظت: ' + e2.message;
          return;
        }
      }
    }
    toast('الحساب اتعمل');
    await renderOwnerBody();
  });

  if (iAmOwner) {
    let dragId = null;
    const kids = new Map();
    rows.forEach((r) => { if (r.team_lead_id) { if (!kids.has(r.team_lead_id)) kids.set(r.team_lead_id, []); kids.get(r.team_lead_id).push(r.id); } });
    const under = (ancestor, maybe) => {
      const st = [...(kids.get(ancestor) || [])];
      while (st.length) { const x = st.pop(); if (x === maybe) return true; st.push(...(kids.get(x) || [])); }
      return false;
    };
    const setMgr = async (userId, mgrId) => {
      if (userId === mgrId) return toast('مش ينفع يبقى تحت نفسه', true);
      if (mgrId && under(userId, mgrId)) return toast('مش ينفع — كده فيه لوب في الهيكل', true);
      const { error } = await sb.from('profiles').update({ team_lead_id: mgrId || null }).eq('id', userId);
      if (error) return toast(error.message, true);
      const m = mgrId ? rows.find((r) => r.id === mgrId) : null;
      toast(m ? 'بقى تحت ' + (m.full_name || m.username || '') : 'بقى بدون مدير');
      await renderOwnerBody();
    };
    body.querySelectorAll('[data-org]').forEach((el) => {
      el.addEventListener('dragstart', (e) => {
        dragId = el.dataset.org;
        el.classList.add('dragging');
        try { e.dataTransfer.setData('text/plain', dragId); e.dataTransfer.effectAllowed = 'move'; } catch (_) {}
      });
      el.addEventListener('dragend', () => {
        el.classList.remove('dragging');
        body.querySelectorAll('.drop-on').forEach((x) => x.classList.remove('drop-on'));
      });
      el.addEventListener('dragover', (e) => {
        if (!dragId || dragId === el.dataset.org) return;
        e.preventDefault();
        el.classList.add('drop-on');
      });
      el.addEventListener('dragleave', () => el.classList.remove('drop-on'));
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        el.classList.remove('drop-on');
        let src = dragId;
        try { src = src || e.dataTransfer.getData('text/plain'); } catch (_) {}
        if (!src || src === el.dataset.org) return;
        setMgr(src, el.dataset.org);
      });
    });
    const dz = body.querySelector('[data-drop="none"]');
    if (dz) {
      dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('drop-on'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('drop-on'));
      dz.addEventListener('drop', (e) => {
        e.preventDefault();
        dz.classList.remove('drop-on');
        let src = dragId;
        try { src = src || e.dataTransfer.getData('text/plain'); } catch (_) {}
        if (src) setMgr(src, null);
      });
    }
  }

  body.querySelectorAll('[data-del]').forEach((b) => {
    b.addEventListener('click', async () => {
      const id = b.dataset.del;
      const u = rows.find((x) => x.id === id) || {};
      const label = u.full_name || u.username || 'الحساب';
      if (!confirm('حذف حساب ' + label + ' نهائي؟ مش هينفع نرجعه.')) return;
      b.disabled = true;
      const r = await invokeAdmin({ action: 'delete', user_id: id });
      b.disabled = false;
      if (r.error) return toast(r.error, true);
      toast('الحساب اتحذف');
      await renderOwnerBody();
    });
  });

  body.querySelectorAll('[data-toggle]').forEach((b) => {
    b.addEventListener('click', async () => {
      const active = b.dataset.active === 'true';
      const r = await invokeAdmin({ action: active ? 'disable' : 'enable', user_id: b.dataset.toggle });
      if (r.error) return toast(r.error, true);
      toast(active ? 'اتوقف' : 'رجع');
      await renderOwnerBody();
    });
  });

  body.querySelectorAll('[data-pass]').forEach((b) => {
    b.addEventListener('click', async () => {
      const pass = prompt('الباسورد الجديد (6 حروف على الأقل)');
      if (!pass) return;
      if (pass.length < 6) return toast('قصير', true);
      const r = await invokeAdmin({ action: 'password', user_id: b.dataset.pass, password: pass });
      if (r.error) return toast(r.error, true);
      toast('الباسورد اتغير');
    });
  });

  body.querySelectorAll('[data-phone]').forEach((b) => {
    b.addEventListener('click', async () => {
      const id = b.dataset.phone;
      const u = rows.find((x) => x.id === id) || {};
      const raw = prompt('الرقم الجديد للموبايل', u.phone_e164 || '');
      if (!raw) return;
      const phone = normalizePhone(raw);
      if (!phone) return toast('الرقم مش صح', true);
      if (u.phone_e164 && u.phone_e164 !== phone) {
        const { error: e1 } = await sb.from('profile_phone_history').insert({
          profile_id: id, phone_e164: u.phone_e164, phone_raw: u.phone_raw || null, replaced_by: me.id,
        });
        if (e1) return toast(e1.message, true);
      }
      const { error: e2 } = await sb.from('profiles').update({ phone_e164: phone, phone_raw: raw.trim() }).eq('id', id);
      if (e2) return toast(e2.message, true);
      toast('الرقم اتغير، والقديم اتحفظ');
      await renderOwnerBody();
    });
  });
}

/* ===== تنبيه الاجتماع قبل 15 دقيقة ===== */
const REMIND_KEY = 'crm_reminded';
const SNOOZE_KEY = 'crm_snooze';
let reminderTimer = null;
let reminderQueue = [];

function remindedSet() {
  try { return new Set(JSON.parse(localStorage.getItem(REMIND_KEY) || '[]')); } catch (e) { return new Set(); }
}
function isReminded(key) { return remindedSet().has(key); }
function markReminded(key) {
  const set = remindedSet();
  set.add(key);
  try { localStorage.setItem(REMIND_KEY, JSON.stringify(Array.from(set))); } catch (e) {}
}
function unmarkReminded(key) {
  const set = remindedSet();
  if (!set.delete(key)) return;
  try { localStorage.setItem(REMIND_KEY, JSON.stringify(Array.from(set))); } catch (e) {}
}
function snoozeMap() {
  try { return JSON.parse(localStorage.getItem(SNOOZE_KEY) || '{}'); } catch (e) { return {}; }
}
function setSnooze(key, until) {
  const m = snoozeMap(); m[key] = until;
  try { localStorage.setItem(SNOOZE_KEY, JSON.stringify(m)); } catch (e) {}
}
function clearSnooze(key) {
  const m = snoozeMap();
  if (!m[key]) return;
  delete m[key];
  try { localStorage.setItem(SNOOZE_KEY, JSON.stringify(m)); } catch (e) {}
}
/* no = اتنبّه عليه أو لسه مؤجل · snooze = التأجيل خلص · now = أول مرة */
function remindMode(key) {
  const sn = snoozeMap()[key];
  if (sn) {
    if (Date.now() < sn) return 'no';
    clearSnooze(key);
    return 'snooze';
  }
  return isReminded(key) ? 'no' : 'now';
}

function popWhen(at) {
  return crmDT(at);
}

function showReminderPopup(opts) {
  const old = document.getElementById('reminder');
  if (old) old.remove();
  const isFollow = opts.type === 'follow';
  const isMeet = opts.type === 'meeting';
  const kind = isMeet ? 'ميتنج' : 'فولو';
  const title = isMeet ? 'عندك ميتنج' : 'عندك مكالمة متابعة';
  const mins = opts.minutes || 15;
  const left = mins <= 0 ? 'الميعاد حان'
    : mins === 1 ? 'فاضل دقيقة'
    : mins === 2 ? 'فاضل دقيقتين'
    : (mins <= 10 ? 'فاضل ' + mins + ' دقايق' : 'فاضل ' + mins + ' دقيقة');
  const openLabel = isFollow ? 'افتح الفولواب' : 'افتح الميتنج';
  const editLabel = isFollow ? 'عدّل ميعاد الفولواب' : 'عدّل ميعاد الميتنج';
  const d = document.createElement('div');
  d.id = 'reminder';
  d.className = 'pop';
  d.innerHTML = `<div class="pop-card mtg-pop-card">
      <div class="rl-top">
        <h2>${title}</h2>
        <button type="button" class="rl-plus" id="pop-x" aria-label="إلغاء">×</button>
      </div>
      <p class="muted">${esc(left)}</p>
      <div class="lt-meta">
        <span class="chip">${esc(kind)}</span>
        <span class="tag">العميل: ${esc(opts.name || '')}</span>
        <span class="tag">الميعاد: ${esc(opts.when || '')}</span>
      </div>
      <button class="primary" id="pop-open" type="button">${openLabel}</button>
      <div class="mtg-snooze">
        <span class="muted">فكّرني تاني</span>
        <button class="ghost" type="button" data-snooze="5">5 دقايق</button>
        <button class="ghost" type="button" data-snooze="30">نص ساعه</button>
        <button class="ghost" type="button" data-snooze="60">ساعه</button>
      </div>
      <div class="mtg-actions">
        <button class="ghost" id="pop-edit" type="button">${editLabel}</button>
        <button class="ghost" id="pop-close" type="button">تمام</button>
      </div>
      <div class="mtg-edit" id="pop-editbox" hidden>
        <label>الميعاد الجديد<input type="datetime-local" id="pop-dt" value="${toLocalInput(opts.at)}"></label>
        <button class="primary" id="pop-save" type="button">حفظ</button>
      </div>
    </div>`;
  document.body.appendChild(d);
  const close = () => { d.remove(); nextReminder(); };
  d.querySelector('#pop-x').addEventListener('click', close);
  d.querySelector('#pop-close').addEventListener('click', close);
  d.querySelector('#pop-open').addEventListener('click', () => {
    const at = opts.at;
    const leadId = opts.leadId;
    close();
    if (isFollow) { openLead('follow', leadId); return; }
    openMeetingAt(at);
  });
  d.querySelectorAll('[data-snooze]').forEach((b) => {
    b.addEventListener('click', () => {
      const mins2 = Number(b.dataset.snooze) || 5;
      markReminded(opts.key);
      setSnooze(opts.key, Date.now() + mins2 * 60000);
      close();
      toast('هفكّرك بعد ' + mins2 + ' دقيقة');
    });
  });
  d.querySelector('#pop-edit').addEventListener('click', () => {
    const box = d.querySelector('#pop-editbox');
    box.hidden = !box.hidden;
    if (!box.hidden) {
      const inp = d.querySelector('#pop-dt');
      try { inp.focus(); } catch (e) {}
    }
  });
  d.querySelector('#pop-save').addEventListener('click', async () => {
    const v = d.querySelector('#pop-dt').value;
    if (!v) return toast('اختار الميعاد', true);
    const iso = new Date(v).toISOString();
    const btn = d.querySelector('#pop-save');
    btn.disabled = true; btn.textContent = 'بيحفظ…';
    let err = null;
    /* the design gives this popup snooze and dismiss, which are device state; a lead_state
       write from here is not one of them, so only a meeting's own time is written */
    if (!isFollow) {
      const r = await sb.from('meetings').update({ scheduled_at: iso }).eq('id', opts.mtgId);
      err = r.error;
    }
    if (err) { btn.disabled = false; btn.textContent = 'حفظ'; return toast(err.message, true); }
    unmarkReminded(opts.key);
    clearSnooze(opts.key);
    close();
    toast('الميعاد اتغير');
    refreshAfterReminderEdit();
  });
}

function nextReminder() {
  if (!reminderQueue.length) return;
  if (document.getElementById('reminder')) return;
  showReminderPopup(reminderQueue.shift());
}

async function refreshAfterReminderEdit() {
  try {
    const boss = isBossRole();
    if (boss) {
      if (ownerState.tab === 'cal') await paintCal();
      return;
    }
    if (sellerState.tab === 'cal') { await paintCal(); return; }
    if (sellerState.tab === 'batch') { await loadSellerTab('batch'); return; }
    await loadSellerTab(sellerState.tab);
  } catch (e) { /* ignore */ }
}

async function openMeetingAt(iso) {
  const dt = iso ? new Date(iso) : new Date();
  calState.ym = new Date(dt.getFullYear(), dt.getMonth(), 1);
  calState.day = dt.getDate();
  try {
    if (isBossRole()) {
      ownerState.tab = 'cal';
      await renderOwner();
    } else {
      await loadSellerTab('cal');
    }
  } catch (e) { /* ignore */ }
}

async function openLead(tab, leadId, opts) {
  await loadSellerTab(tab);
  const idx = (sellerState.leads || []).findIndex((l) => l.id === leadId);
  if (idx < 0) {
    if (!(opts && opts.quiet)) toast('الليد مش فى اللستة', true);
    return false;
  }
  document.querySelectorAll('.ldetail').forEach((x) => closePanelEl(x));
  const d = $('det-' + idx);
  if (!d) return false;
  /* LLD-1057: this is the panel the acceptance row addresses. */
  showPanelEl(d, leadId);
  d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

/* 0593: فتح العميل من صف في يوم الكالندر — نفس اللي بيحصل من «افتح الميتنج» في البوب أب */
async function openCalLead(leadId, type) {
  if (!leadId) return;
  const order = type === 'follow' ? ['follow', 'meet', 'done'] : ['meet', 'done', 'follow'];
  for (let i = 0; i < order.length; i++) {
    await loadSellerTab(order[i]);
    const idx = (sellerState.leads || []).findIndex((l) => l.id === leadId);
    if (idx >= 0) { await openLead(order[i], leadId); return; }
  }
  toast('الليد مش فى اللستة', true);
}

async function checkMeetings() {
  if (!me || !me.id) return;
  const now = new Date();
  const soon = new Date(now.getTime() + 15 * 60000);
  const back = new Date(now.getTime() - 60 * 60000);
  const boss = isBossRole();

  let q = sb.from('meetings').select('id, lead_id, seller_id, scheduled_at, note')
    .gte('scheduled_at', back.toISOString())
    .lte('scheduled_at', soon.toISOString());
  if (!boss) q = q.eq('seller_id', me.id);
  const { data: mt, error } = await q;
  if (error) return;

  const due = [];
  (mt || []).forEach((m) => {
    const key = 'm' + m.id;
    const mode = remindMode(key);
    if (mode === 'no') return;
    const mins = Math.round((new Date(m.scheduled_at).getTime() - now.getTime()) / 60000);
    if (mins <= 0 && mode !== 'snooze') return;
    if (mins <= -60) return;
    markReminded(key);
    due.push({ key, mtgId: m.id, type: 'meeting', leadId: m.lead_id, at: m.scheduled_at, mins });
  });

  if (!boss) {
    const { data: cb } = await sb.from('lead_state').select('lead_id, callback_at')
      .eq('status_code', 'interested')
      .gte('callback_at', back.toISOString())
      .lte('callback_at', soon.toISOString());
    (cb || []).forEach((c) => {
      const key = 'c' + c.lead_id + c.callback_at;
      const mode = remindMode(key);
      if (mode === 'no') return;
      const mins = Math.round((new Date(c.callback_at).getTime() - now.getTime()) / 60000);
      if (mins <= 0 && mode !== 'snooze') return;
      if (mins <= -60) return;
      markReminded(key);
      due.push({ key, type: 'follow', leadId: c.lead_id, at: c.callback_at, mins });
    });
  }

  if (!due.length) return;

  const ids = Array.from(new Set(due.map((i) => i.leadId).filter(Boolean)));
  let nameById = new Map();
  if (ids.length) {
    const { data: ls } = await sb.from('leads').select('id, full_name').in('id', ids);
    nameById = new Map((ls || []).map((l) => [l.id, l.full_name || '']));
  }

  due.forEach((it) => {
    reminderQueue.push({
      key: it.key,
      mtgId: it.mtgId,
      type: it.type,
      minutes: it.mins,
      name: nameById.get(it.leadId) || 'عميل',
      when: popWhen(it.at),
      leadId: it.leadId,
      at: it.at,
    });
  });
  nextReminder();
}

function startReminders() {
  if (reminderTimer) return;
  checkMeetings();
  reminderTimer = setInterval(checkMeetings, 45000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkMeetings(); });
}


/* ---------- 0573: حماية الشاشة (تخفي أبيض + منع النسخ) — الواترمارك اتشال في 0576 ---------- */
/* 0702: this block is a feature the owner asked for, not leftover code, and it is now ided:
   HLD-521 to HLD-524 for the architecture, A-UI-09.R1 and A-UI-09.R2 for the requirements,
   and LLD-1311 to LLD-1322 for its twelve rules. A handler below carries the id it serves
   where the design has stated the mapping; the rest are named in the report as unmapped
   rather than guessed at. */
const PV_INPUT = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]';
const pvState = { out: null, rsz: null, restoreT: null, awayAt: 0, copyAt: 0, bound: false, raiseEv: null };

/* LLD-1312: one full-viewport white layer, #wout (fixed, inset 0, z-index 99999 — styles.css:2565),
   created at first paint, aria-hidden and hidden by default, shown and hidden by toggling hidden
   so the cover lands in the same frame as the event and the page never flashes first.
   LLD-1322: the layer stays empty — no message, no spinner, no text, no live region — so nothing
   announces that the application hid itself. */
function pvOutEl() {
  if (pvState.out) return pvState.out;
  const el = document.createElement('div');
  el.id = 'wout';
  el.setAttribute('aria-hidden', 'true');
  el.hidden = true;
  document.body.appendChild(el);
  pvState.out = el;
  return el;
}

function pvWhite(ms) {
  if (!me) return;
  clearTimeout(pvState.restoreT);
  pvOutEl().hidden = false;
  if (ms > 0) pvState.restoreT = setTimeout(pvWhiteOff, ms);
}

function pvWhiteOff() {
  clearTimeout(pvState.restoreT);
  if (pvState.out) pvState.out.hidden = true;
}

/* LLD-1313: hide on window blur, on document.hidden, on pagehide and on beforeunload; restore on
   focus or when the document becomes visible again. */
function pvAway() {
  if (!me) return;
  pvState.awayAt = Date.now();
  pvWhite(0);
}

function pvBack() {
  if (!me) return;
  pvState.awayAt = 0;
  /* LLD-1314: the cover clears at once on return, with no linger. It was up the whole time the
     window was away, so an extra second buys nothing and costs a white flash on every quick
     alt-tab. */
  pvWhiteOff();
}

/* LLD-1318: copy and cut are suppressed only when the selection starts inside #app and outside
   any input, textarea, select or contenteditable: the default is prevented and the clipboard is
   written with empty text, so copy inside a field a seller is typing in still works.
   LLD-1319: a refused copy is said once every 15 seconds at most, so attempts do not stack toasts
   and an attempt inside that window is refused in silence. */
function pvCopyGuard(e) {
  const sel = document.getSelection();
  const n = sel && sel.anchorNode ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode) : null;
  if (!n || !n.closest) return;
  if (n.closest(PV_INPUT)) return;
  if (!n.closest('#app')) return;
  e.preventDefault();
  try { e.clipboardData.setData('text/plain', ''); } catch (_) {}
  const now = Date.now();
  if (now - pvState.copyAt > 15000) { pvState.copyAt = now; toast('النسخ مقفول على بيانات الـ CRM'); }
}

function pvBind() {
  if (pvState.bound) return;
  pvState.bound = true;
  window.addEventListener('keydown', (e) => {
    if (!me) return;
    const k = e.key || '';
    /* LLD-1315: the keystroke that raises the cover is remembered here, so the interaction
       listener below — registered after this one, same capture phase — cannot clear the cover
       inside the very event that raised it. Without this the cover whites and unwhites in one
       keystroke and PrintScreen protection never lasts. */
    if (k === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44) { pvState.raiseEv = e; pvWhite(1200); return; }
    /* LLD-1316: Ctrl/Cmd+P is prevented and covers for 1.5s so the print dialog never renders
       lead data; Cmd+Shift+S covers for 1.5s and is not prevented. */
    if ((e.ctrlKey || e.metaKey) && (k === 'p' || k === 'P')) { pvState.raiseEv = e; e.preventDefault(); pvWhite(1500); return; }
    if (e.metaKey && e.shiftKey && (k === 's' || k === 'S')) { pvState.raiseEv = e; pvWhite(1500); }
  }, true);
  /* LLD-1315: PrintScreen raises the cover again on keyup, 1.2s, matched on key, code or the
     deprecated keyCode 44. The keystroke is never prevented — no browser can cancel it. */
  window.addEventListener('keyup', (e) => {
    if (!me) return;
    const k = e.key || '';
    if (k === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44) pvWhite(1200);
  }, true);

  window.addEventListener('blur', pvAway);
  window.addEventListener('focus', pvBack);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pvAway(); else pvBack(); });
  window.addEventListener('pagehide', pvAway);
  window.addEventListener('beforeunload', pvAway);
  /* LLD-1317: beforeprint covers for the life of the print dialog (no timer) and afterprint
     restores it, so a print started from the browser menu is covered even with no keystroke. */
  window.addEventListener('beforeprint', () => { if (me) pvWhite(0); });
  window.addEventListener('afterprint', pvWhiteOff);

  /* LLD-1314: any interaction clears the cover at once, with no linger.
     LLD-1315: except the keystroke that raised it — that one cannot clear its own cover. */
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => {
    window.addEventListener(ev, (e) => {
      /* LLD-1315: skip the event that raised the cover; anything else clears it at once. */
      if (e && e === pvState.raiseEv) return;
      if (pvState.out && !pvState.out.hidden) pvWhiteOff();
    }, true);
  });

  document.addEventListener('copy', pvCopyGuard);
  document.addEventListener('cut', pvCopyGuard);
  /* LLD-1320: the context menu is suppressed inside #app except on a field. The exemption is
     PV_INPUT (input, textarea, select, contenteditable), which is wider than the rule's «input»;
     the code is broader on purpose so paste and spell-check survive in every field, not just an
     <input>. */
  document.addEventListener('contextmenu', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest('#app') && !t.closest(PV_INPUT)) e.preventDefault();
  }, true);
  /* LLD-1321: a drag inside #app is refused, except from an input, a textarea or a
     contenteditable — the same exemption pvCopyGuard and the contextmenu handler use, so a
     seller can still drag text out of the box they are typing in. */
  document.addEventListener('dragstart', (e) => {
    const t = e.target;
    if (t && t.closest && t.closest('#app') && !t.closest(PV_INPUT)) e.preventDefault();
  }, true);
}

/* LLD-1311: protection runs only for a signed-in session — pvStart after the profile loads,
   pvStop on logout and on SIGNED_OUT — so the login card and the sign-out transition are never
   covered. */
function pvStart() {
  if (!me) return;
  pvOutEl();
  pvBind();
}

function pvStop() {
  pvWhiteOff();
}


/* ============ 0575: الإشعارات ============ */
/* 0642: قايمة إشعارات واحدة، والقايمة بتاعة كل دور بتتبني منها.
   S-NOTIF-03.R1: السيلز والتيم ليدر بيشوفوا الثمانية بتوع السيلز، والهيد أوف
   سيلز بيشوف مجموعة المدير، والمالك بيشوف مجموعة المدير + اللي للمالك بس —
   يعني عمره ما بيشوف أقل من الهيد أوف سيلز. القايمة مابتتكتبش مرتين. */
const SELLER_EVENTS = ['lead_new', 'lead_moved', 'meeting_soon', 'request_waiting', 'request_reply', 'reminder_due', 'broadcast', 'label_change'];
const MANAGER_EVENTS = ['batch_open', 'request_waiting', 'broadcast', 'lead_new', 'lead_moved', 'meeting_soon', 'reminder_due', 'label_change'];
function notifRolesFor(ev) {
  const roles = [];
  if (SELLER_EVENTS.indexOf(ev) >= 0) roles.push('seller', 'team_lead');
  if (MANAGER_EVENTS.indexOf(ev) >= 0) roles.push('head_of_sales');
  /* S-NOTIF-03.R1: the owner sees the manager set plus the owner-only events, and there
     are no owner-only events, so the owner's set is the manager set. */
  if (MANAGER_EVENTS.indexOf(ev) >= 0) roles.push('owner');
  return roles;
}
/* 0643 (S-NOTIF-03.R3): كل حدث معاه أولويته وهل محتاج تصرف ولا خبر بس.
   التصنيف مبني على معنى الحدث: اللي بيطلب من المستخدم يعمل حاجة دلوقتي
   (ريكوست مستني، تذكير مستحق، ميتنج قرّب) محتاج تصرف، واللي بيبلّغه بحاجة
   حصلت (ليد جديد، ليد اتسحب، برودكاست، ليبل) خبر. الأولوية عالية للحاجات
   اللي ليها وقت بيفوت، ومتوسطة للباقي اللي محتاج تصرف، ومنخفضة للخبر. */
const NOTIF_CAT = [
  { ev: 'lead_new', title: 'ليد جديد وصل ليك', sub: 'أول ما حد يسندلك ليد أو تنزلك شحنة جديدة', prio: 'low', action: false },
  { ev: 'lead_moved', title: 'ليد اتسحب منك', sub: 'المالك رجّعه للبول أو حوّله لسيلز تاني', prio: 'low', action: false },
  { ev: 'meeting_soon', title: 'ميعاد الميتنج قرّب', sub: 'قبل الميتنج بـ 30 دقيقة', prio: 'high', action: true },
  { ev: 'request_waiting', title: 'ريكوست مستني موافقتك', sub: 'حد طالب يتكلم على وحدة من وحداتك', prio: 'high', action: true },
  { ev: 'request_reply', title: 'رد على ريكوستك', sub: 'اتوافق أو اترفض', prio: 'normal', action: true },
  { ev: 'reminder_due', title: 'تذكير مستحق', sub: 'فولو-أب أو كول باك ميعاده جه', prio: 'high', action: true },
  { ev: 'broadcast', title: 'برودكاست من التيم ليدر', sub: 'رسالة للتيم كله', prio: 'low', action: false },
  { ev: 'label_change', title: 'ليبل اتضاف على ليد بتاعك', sub: 'من المالك أو التيم ليدر', prio: 'low', action: false },
  { ev: 'batch_open', title: 'شحنة جديدة نزلت للفريق', sub: 'شحنة اتفتحت والناس بتسحب', prio: 'normal', action: false }
];
const NOTIF_ROLE_LABEL = { seller: 'سيلز', team_lead: 'تيم ليدر', head_of_sales: 'هيد أوف سيلز', owner: 'المالك' };
const NOTIF_PRIO_LABEL = { high: 'عالية', normal: 'متوسطة', low: 'منخفضة' };
function notifWhoText(ev) {
  /* LLD-953: the recipient tag comes from the event's own row when the catalogue has one, so
     it says who the table gives the event to and not who the app's constant used to say. */
  const row = (notifState.events || []).find((x) => x.event === ev);
  const roles = (row && Array.isArray(row.audiences) && row.audiences.length) ? row.audiences : notifRolesFor(ev);
  return roles.map((r) => NOTIF_ROLE_LABEL[r] || r).join(' · ');
}
const notifState = { items: [], push: {}, defaults: null, events: null, loaded: false, pop: null };

/* LLD-950: each role's switch list is a filter over notification_events, and the owner's list
   is the manager set plus the owner events, so the owner never sees fewer events than the head
   of sales (S-NOTIF-03.R1). The table is the catalogue. The constant above stays as the
   fallback for a database where the catalogue has no rows yet (migration 0217 not applied),
   and for the one-line explanation under each title, which the table has no column for. */
async function loadNotifEvents() {
  try {
    const { data, error } = await sb.from('notification_events')
      .select('event, title_ar, audiences, priority, needs_action, active')
      .eq('active', true);
    notifState.events = (!error && Array.isArray(data) && data.length) ? data : null;
  } catch (_) { notifState.events = null; }
}

function notifEventCodes() {
  const evs = notifState.events;
  return (evs && evs.length) ? evs.map((r) => r.event) : NOTIF_CAT.map((e) => e.ev);
}

function notifSees(audiences, role) {
  const a = Array.isArray(audiences) ? audiences : [];
  if (role === 'owner') return a.indexOf('owner') >= 0 || a.indexOf('head_of_sales') >= 0;
  /* the audience value names the person's part in that event, not a role code: a seller who
     raises a request is the requester, so the notice is theirs to switch. Teaching the screen
     to read the value is what stays right when another audience value appears. */
  if (role === 'seller') return a.indexOf('seller') >= 0 || a.indexOf('requester') >= 0;
  return a.indexOf(role) >= 0;
}

function notifRole() { return (me && me.role_code) || 'seller'; }
function notifCat() {
  const role = notifRole();
  const evs = notifState.events;
  if (!evs || !evs.length) return NOTIF_CAT.filter((e) => notifRolesFor(e.ev).indexOf(role) >= 0);
  const known = new Map(NOTIF_CAT.map((e) => [e.ev, e]));
  return evs.filter((r) => notifSees(r.audiences, role)).map((r) => {
    const k = known.get(r.event) || {};
    return {
      ev: r.event,
      title: r.title_ar || k.title || r.event,
      sub: k.sub || '',
      prio: r.priority || 'normal',
      action: !!r.needs_action,
    };
  });
}
function notifDefaults(role) {
  const on = (role === 'owner' || role === 'head_of_sales')
    ? ['request_waiting', 'broadcast', 'batch_open']
    : ['lead_new', 'meeting_soon', 'request_waiting', 'broadcast'];
  const o = {};
  notifEventCodes().forEach((ev) => { o[ev] = on.indexOf(ev) >= 0; });
  /* 0647: المالك بيحدد الافتراضي لكل دور، وبيتحفظ في settings.notif_defaults.
     لو العمود لسه مش موجود (أو القراية فشلت) بنرجع للجدول اللي في الكود. */
  const st = notifState.defaults;
  if (st && typeof st === 'object') {
    notifEventCodes().forEach((ev) => {
      const row = st[ev];
      if (row && typeof row === 'object' && Object.prototype.hasOwnProperty.call(row, role)) o[ev] = !!row[role];
    });
  }
  return o;
}

async function loadNotifDefaults() {
  if (!me || me.role_code !== 'owner') return;
  try {
    /* LLD-1292 / S-NOTIF-03.R6: the per-role defaults live in settings.notification_defaults.
       A server that only has the older notif_defaults is read through it, so the screen keeps
       working either way. */
    let { data, error } = await sb.from('settings').select('notification_defaults').eq('id', 1).maybeSingle();
    if (error && /notification_defaults|column|PGRST204/i.test(error.message || '')) {
      const old = await sb.from('settings').select('notif_defaults').eq('id', 1).maybeSingle();
      data = old.data ? { notification_defaults: old.data.notif_defaults } : null;
      error = old.error;
    }
    if (error) return;
    notifState.defaults = (data && data.notification_defaults) || {};
  } catch (_) { /* نفس الحكاية */ }
}

async function saveNotifDefault(ev, role, on) {
  const prev = notifState.defaults || {};
  const next = Object.assign({}, prev);
  const row = Object.assign({}, next[ev] || {});
  row[role] = !!on;
  next[ev] = row;
  notifState.defaults = next;
  /* the function is the only writer of settings on the new chain, and notification_defaults
     is one of the keys it accepts; the old column name is no longer a way in */
  let { error } = await sb.rpc('crm_settings_update', { p_patch: { notification_defaults: next } });
  if (error) {
    notifState.defaults = prev;
    toast(/notification_defaults|column|PGRST204/i.test(error.message || '') ? 'لازم عمود notification_defaults يتضاف الأول' : error.message, true);
    return false;
  }
  return true;
}
function notifPushOn(ev) {
  const v = notifState.push[ev];
  return v === undefined ? !!notifDefaults(notifRole())[ev] : !!v;
}

async function loadNotifSettings() {
  if (!me) return;
  const { data } = await sb.from('notification_settings').select('push').eq('user_id', me.id).maybeSingle();
  notifState.push = (data && data.push) || {};
  notifState.loaded = true;
}

async function saveNotifSetting(ev, on) {
  const prev = notifState.push;
  const next = Object.assign({}, prev, { [ev]: !!on });
  notifState.push = next;
  const { error } = await sb.from('notification_settings').upsert(
    { user_id: me.id, push: next, updated_at: new Date().toISOString() },
    { onConflict: 'user_id' }
  );
  /* 0589: لو الحفظ فشل بنرجّع الحالة والمفتاح زي ما كانوا — مش بنسيب الشاشة تكدب */
  if (error) { notifState.push = prev; toast(error.message, true); return false; }
  return true;
}

async function loadNotifs() {
  if (!me) return [];
  const { data, error } = await sb.from('notifications')
    .select('id, event, title, body, target_type, target_id, read_at, created_at')
    .order('created_at', { ascending: false }).limit(40);
  notifState.items = error ? [] : (data || []);
  return notifState.items;
}

async function refreshNotifBadge() {
  if (!me) return;
  const { count } = await sb.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);
  const n = count || 0;
  const bell = $('bell-badge');
  if (bell) { bell.textContent = String(n); bell.hidden = !(n > 0); }
  const rb = document.querySelector('.rail button[data-stab="notifs"] .rail-badge');
  if (rb) rb.remove();
  const nb = document.querySelector('.rail button[data-stab="notifs"]');
  if (nb && n > 0) {
    const sp = document.createElement('span');
    sp.className = 'rail-badge badge';
    sp.textContent = String(n);
    nb.appendChild(sp);
  }
}

function notifWhen(iso) {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'دلوقتي';
  if (mins < 60) return 'من ' + mins + ' د';
  const hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? hh : crmDay(d) + ' ' + hh;
}

async function notifOpen(n) {
  /* a swallowed write here means the notice is still unread on the server while the screen
     has moved on, so it returns on the next load and the badge never drops; the failure is
     reported instead of hidden */
  const { error: readErr } = await sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id);
  if (readErr) toast(readErr.message || 'مش عارف أعلّم الإشعار مقروء', true);
  closeNotifPop();
  refreshNotifBadge();
  const go = n.target_type;
  if (go === 'lead' && n.target_id) {
    sellerState.tab = 'leads'; ownerState.tab = 'batch';
    if (isBossRole()) { ownerState.leadSub = 'batch'; await renderOwnerBody(); }
    else { await loadSellerTab('leads'); }
    setTimeout(() => { const el = document.querySelector('[data-lead="' + n.target_id + '"]'); if (el) { el.click(); el.scrollIntoView({ block: 'center' }); } }, 400);
    return;
  }
  if (go === 'request') { document.querySelector('.rail button[data-stab="requests"]')?.click(); return; }
  if (go === 'bcast') { document.querySelector('.rail button[data-stab="bcast"]')?.click(); return; }
  if (go === 'cal') { document.querySelector('.rail button[data-stab="cal"]')?.click(); return; }
  document.querySelector('.rail button[data-stab="notifs"]')?.click();
}

async function markAllNotifsRead() {
  if (!me) return;
  await sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null);
  await loadNotifs();
  refreshNotifBadge();
  if (notifState.pop) drawNotifPopBody();
}

function closeNotifPop() { if (notifState.pop) { notifState.pop.remove(); notifState.pop = null; } }

function drawNotifPopBody() {
  const box = notifState.pop;
  if (!box) return;
  const items = notifState.items;
  const rows = items.length ? items.map((n) => `
    <div class="nitem${n.read_at ? ' read' : ''}" data-nid="${n.id}">
      <div class="nb"><b>${esc(n.title)}</b>${n.body ? `<span>${esc(n.body)}</span>` : ''}</div>
      <span class="tm">${notifWhen(n.created_at)}</span>
    </div>`).join('') : '<div class="nempty">مفيش إشعارات لسه</div>';
  box.innerHTML = `<div class="npop-h"><b>الإشعارات</b><button type="button" data-nread>علّم الكل مقروء</button></div>
    <div class="nlist">${rows}</div>
    <div class="npop-f" data-nall>كل الإشعارات</div>`;
  box.querySelector('[data-nread]').addEventListener('click', markAllNotifsRead);
  box.querySelector('[data-nall]').addEventListener('click', () => {
    closeNotifPop();
    document.querySelector('.rail button[data-stab="notifs"]')?.click();
  });
  box.querySelectorAll('.nitem').forEach((el) => {
    el.addEventListener('click', () => {
      const n = notifState.items.find((x) => String(x.id) === el.dataset.nid);
      if (n) notifOpen(n);
    });
  });
}

async function toggleNotifPop() {
  if (notifState.pop) { closeNotifPop(); return; }
  const host = $('bell-btn').parentElement;
  if (!host) return;
  host.style.position = 'relative';
  const box = document.createElement('div');
  box.className = 'npop';
  host.appendChild(box);
  notifState.pop = box;
  box.innerHTML = '<div class="npop-h"><b>الإشعارات</b></div><div class="nlist"><div class="nempty">…</div></div>';
  await loadNotifs();
  drawNotifPopBody();
  refreshNotifBadge();
}

function urlB64ToUint8Array(base64String) {
  const pad = '='.repeat((4 - (base64String.length % 4)) % 4);
  const b64 = (base64String + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) { toast('المتصفح ده مش بيدعم إشعارات الموبايل', true); return; }
  const key = (window.CRM_CONFIG || {}).vapidPublicKey;
  if (!key) { toast('إشعارات الموبايل مش متظبطة على السيرفر لسه', true); return; }
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('لازم تسمح بالإشعارات من المتصفح', true); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlB64ToUint8Array(key)
    });
    const j = sub.toJSON();
    const { error } = await sb.from('push_subscriptions').upsert({
      user_id: me.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent
    }, { onConflict: 'endpoint' });
    if (error) return toast(error.message, true);
    toast('إشعارات الموبايل اتفعّلت على الجهاز ده');
  } catch (e) {
    toast('مش عارف أفعّل الإشعارات: ' + (e && e.message ? e.message : e), true);
  }
}

/* S-NOTIF-04.R1 / LLD-1118: the screen says what the device is, not only a toast.
   Five states, each one a sentence the user can act on. */
const PUSH_STATE_TEXT = {
  subscribed: 'الجهاز ده متفعّل',
  off: 'مش متفعّل على الجهاز ده',
  denied: 'المتصفح رافض الإشعارات',
  'no-key': 'إشعارات الموبايل مش متظبطة على السيرفر لسه',
  unsupported: 'المتصفح ده مش بيدعم إشعارات الموبايل'
};

async function pushStateNow() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'unsupported';
  if (!((window.CRM_CONFIG || {}).vapidPublicKey)) return 'no-key';
  if (typeof Notification !== 'undefined' && Notification.permission === 'denied') return 'denied';
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    /* assumption: "subscribed" is this browser's own subscription, because that is the
       one the screen can read; the server row is written by the same call, and the rule
       does not say which of the two the screen should report. */
    return sub ? 'subscribed' : 'off';
  } catch (_) { return 'off'; }
}

async function paintPushState(host) {
  const el = (host || document).querySelector('[data-t="push-state"]');
  if (!el) return;
  const st = await pushStateNow();
  el.setAttribute('data-state', st);
  el.textContent = PUSH_STATE_TEXT[st] || st;
}

/* ===== 0576: تثبيت البرنامج على الشاشة الرئيسية ===== */
window.__bip = window.__bip || null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__bip = e;
  const r = document.getElementById('inst-row');
  if (r) { r.hidden = false; const g = r.querySelector('#inst-go'); if (g) g.hidden = false; }
});
window.addEventListener('appinstalled', () => { window.__bip = null; const r = document.getElementById('inst-row'); if (r) r.hidden = true; });

function isStandalone() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}
function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function installRowHTML() {
  if (isStandalone()) return '';
  if (localStorage.getItem('crm_install_off') === '1') return '';
  const canPrompt = !!window.__bip;
  if (!canPrompt && !isIOS()) return '';
  const sub = canPrompt
    ? 'يفتح أسرع، وبيفضل شغال من غير ما تدور على المتصفح'
    : 'من سفاري: زرار المشاركة تحت ← «إضافة إلى الشاشة الرئيسية»';
  return `<div class="installrow" id="inst-row" data-t="install-row">
      <div class="txt"><b>ثبّت البرنامج على الشاشة الرئيسية</b><span>${esc(sub)}</span></div>
      <button class="primary" type="button" id="inst-go"${canPrompt ? '' : ' hidden'}>تثبيت</button>
      <button class="icon-btn" type="button" id="inst-x" aria-label="إخفاء">✕</button>
    </div>`;
}
function bindInstallRow(body) {
  const r = body.querySelector('#inst-row');
  if (!r) return;
  const go = r.querySelector('#inst-go');
  if (go) go.addEventListener('click', async () => {
    const e = window.__bip;
    if (!e) return;
    e.prompt();
    try { await e.userChoice; } catch (_) {}
    window.__bip = null;
    r.hidden = true;
  });
  const x = r.querySelector('#inst-x');
  if (x) x.addEventListener('click', () => { localStorage.setItem('crm_install_off', '1'); r.hidden = true; });
}

async function drawNotifSettings(which, bodyEl) {
  const body = bodyEl || (which === 'owner' ? $('owner-body') : $('seller'));
  if (!body) return;
  await loadNotifSettings();
  const isOwner = me && me.role_code === 'owner';
  await loadNotifEvents();
  if (isOwner) await loadNotifDefaults();
  const defs = isOwner ? notifDefaults('__none__') : null;
  const ROLES = [['seller', 'سيلز'], ['team_lead', 'تيم ليدر'], ['head_of_sales', 'هيد'], ['owner', 'المالك']];
  const cat = notifCat();
  const rows = cat.map((e) => `
    <div class="setrow" data-testid="notif-row" data-nev-row="${esc(e.ev)}">
      <div class="txt">
        <b>${esc(e.title)}</b><span>${esc(e.sub)}</span>
        <span class="nmeta" data-testid="notif-meta">
          <span class="tag" data-meta="who">${esc(tr('لمين'))}: ${esc(notifWhoText(e.ev))}</span>
          <span class="tag" data-meta="prio" data-prio="${esc(e.prio)}">${esc(tr('أولوية'))}: ${esc(NOTIF_PRIO_LABEL[e.prio] || e.prio)}</span>
          <span class="tag${e.action ? ' needact' : ''}" data-meta="action" data-action="${e.action ? '1' : '0'}">${e.action ? esc(tr('محتاج تصرف')) : esc(tr('خبر بس'))}</span>
        </span>
      </div>
      <span class="c"><span class="always"><i></i>${esc(tr('دايماً'))}</span>
        ${isOwner ? `<span class="ndefs">${ROLES.map(([r, l]) => {
          const on = !!(notifState.defaults && notifState.defaults[e.ev] && notifState.defaults[e.ev][r]);
          return `<label class="sw mini" title="${esc(l)}"><input type="checkbox" data-testid="set-notif-default" data-ev="${esc(e.ev)}" data-role="${r}"${on ? ' checked' : ''}><i></i><em>${esc(l)}</em></label>`;
        }).join('')}</span>` : ''}</span>
      <span class="c"><label class="sw"><input type="checkbox" data-nev="${esc(e.ev)}"${notifPushOn(e.ev) ? ' checked' : ''}><i></i></label></span>
    </div>`).join('');
  body.innerHTML = `
    <div class="card">
      <h2 style="margin:0 0 4px">الإشعارات</h2>
      <p class="muted" style="margin:0 0 12px">اختار اللي يوصلك، وطريقة وصوله. اللي مقفول مش هيوصلك خالص.</p>
      <div class="cols"><span class="t">الحدث</span><span class="c">في البرنامج</span><span class="c">على الموبايل</span></div>
      ${rows}
      <div class="note"><b>i</b><span>إشعارات الموبايل بتحتاج البرنامج متثبت على الشاشة الرئيسية. على الآيفون لازم iOS 16.4 أو أحدث، والسماح بييجي بعد ما تدوس «فعّل».</span></div>
      <div class="actions" style="margin-top:12px">
        <span class="tag" data-t="push-state" data-state="checking">…</span>
        <button class="primary" type="button" id="push-on">فعّل إشعارات الموبايل</button>
      </div>
      ${installRowHTML()}
    </div>`;
  body.querySelectorAll('[data-nev]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const want = cb.checked;
      const ok = await saveNotifSetting(cb.dataset.nev, want);
      if (!ok) cb.checked = !want;
    });
  });
  body.querySelectorAll('[data-testid="set-notif-default"]').forEach((cb) => {
    cb.addEventListener('change', async () => {
      const want = cb.checked;
      const ok = await saveNotifDefault(cb.dataset.ev, cb.dataset.role, want);
      if (!ok) cb.checked = !want;
      else toast(want ? 'الافتراضي اتفتح للدور ده' : 'الافتراضي اتقفل للدور ده');
    });
  });
  const pb = body.querySelector('#push-on');
  if (pb) pb.addEventListener('click', async () => { await enablePush(); paintPushState(body); });
  paintPushState(body);
  bindInstallRow(body);
}

/* 0593: اللوجو و«Leads CRM» بقوا زرار واحد بيروح لصفحة الليدز */
document.addEventListener('click', (e) => {
  const brand = e.target && e.target.closest ? e.target.closest('#brand-home') : null;
  if (!brand || !me) return;
  if (isBossRole()) {
    ownerState.tab = 'leads';
    renderOwnerBody();
  } else {
    loadSellerTab('leads');
  }
});

document.addEventListener('click', (e) => {
  if (!notifState.pop) return;
  const t = e.target;
  if (t.closest && (t.closest('.npop') || t.closest('#bell-btn'))) return;
  closeNotifPop();
});

/* 0704: the local inspection harness that lived here is removed. It answered to
   ?bip, ?npop, ?chipmore, ?dirt, ?leak, ?open, ?leadhint, ?savetest, ?scroll and ?go,
   and painted #dirt-out, #leak-out and #savetest-out over the page: a QA surface that
   anyone holding a crafted link could drive inside a signed-in browser. Nothing in
   e2e/ or the Playwright suite referenced it, checked before removing it.
   The one line of it that was not gated by a parameter is real behaviour and stays: */
window.addEventListener('resize', () => { clearTimeout(window.__fitT); window.__fitT = setTimeout(() => fitChips(document), 150); });
window.__crmBooted = true;
/* 0622: the freelancer module mounts a strip of its own at the top of البيانات, which is
   painted by renderOwnerBody. Re-check the mount after every owner paint so the strip is
   there on the first screen, not only after the next rail switch. The call is idempotent. */
const __renderOwnerBodyBase = renderOwnerBody;
renderOwnerBody = async function (opts) {
  const r = await __renderOwnerBodyBase(opts);
  try { if (window.CRM_FREE) window.CRM_FREE.refresh(); } catch (e) { /* ignore */ }
  return r;
};

checkBuild();
boot();


/* ===== 0684: A-SHELL-06.R1 — install row =====
   A row of text + one button, gated on display-mode: it hides when the app already runs
   standalone, and it only appears when the browser offers an install prompt. */
(function installRow() {
  const row = document.getElementById('install-row');
  const btn = document.getElementById('install-btn');
  if (!row || !btn) return;
  const standalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true;
  let deferred = null;
  const sync = () => { row.hidden = standalone() || !deferred; };
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferred = e; sync();
  });
  window.addEventListener('appinstalled', () => { deferred = null; sync(); });
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    const ev = deferred; deferred = null; sync();
    try { ev.prompt(); await ev.userChoice; } catch (_) {}
  });
  if (window.matchMedia) {
    const mq = window.matchMedia('(display-mode: standalone)');
    if (mq.addEventListener) mq.addEventListener('change', sync); else if (mq.addListener) mq.addListener(sync);
  }
  sync();
})();
