/* ============================================================================
   crm-ops.js  -  the fault writer (O-OPS-02.R1, O-OPS-02.R2)
   ----------------------------------------------------------------------------
   "Report a failed operation and a screen error to the managers instead of
   waiting for a complaint: what failed, for whom, when and how bad."

   The rule is LLD-1199; the list that reads it is LLD-1198 and the ordering is
   LLD-1200/1201. The server half exists and is written: crm_fault
   (migrations/0119_lld_functions.sql:2799) writes one ops_faults row and, at
   severity 'fault', one notification to every owner and head of sales. What no
   file in this repository did was call it, so ops_faults could only ever be
   empty and the screen at crm-admin.js:1158 had nothing to show.

   This module is that caller and nothing else. It has no screen, so it does not
   call CRM_REGISTER_MODULE and adds no tab: a rail entry that renders nothing is
   exactly the "control that renders and does nothing" the brief forbids.

   Public surface:
     window.CRM_OPS.fault(kind, message, context, severity) -> Promise
       kind      one of save | pull | close | export | import | job | screen
       message   what failed, in the words of the failure
       context   the facts: the screen, the lead, the batch, the refusal code
       severity  info | warn | fault   (default: info, as crm_fault's own default)
     window.CRM_OPS.sent() -> how many reports this page load has made

   The three app.js call sites that hand it a real failure are delivered as
   patches, not applied here: saveLead (app.js:2940), pullBatch (app.js:1619) and
   closeBatch (app.js:3613). The two listeners at the bottom catch the rest.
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
  var KINDS = ['save', 'pull', 'close', 'export', 'import', 'job', 'screen'];
  var SEVERITIES = ['info', 'warn', 'fault'];

  /* assumption: 20 reports per page load because the rule does not state a cap, and
     one render loop must not be able to fill ops_faults with its own stack trace. */
  var CAP = 20;
  /* assumption: the same kind and the same message are reported once per page load,
     because a retry loop produces one fault twenty times and that is one fault. */
  var ONCE = true;
  /* assumption: a message is cut at 500 characters because ops_faults.message is an
     unbounded text column and a stack trace does not belong in it whole. */
  var MAX_MSG = 500;

  var sent = 0;
  var seen = {};
  var rpcReady = true;      /* turned off for the session after a PGRST202 */
  var uid = null;
  var sessionTried = false;
  var reporting = false;    /* a fault must never recurse into itself */

  function build() { return String(window.CRM_BUILD || ''); }

  function cut(v, n) {
    var s = String(v === null || v === undefined ? '' : v);
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function normKind(k) {
    /* assumption: an unknown kind is reported as 'screen' rather than dropped, because
       crm_fault raises on a kind it does not know and losing the report is worse than
       filing it under the screen it came from. */
    return KINDS.indexOf(k) >= 0 ? k : 'screen';
  }
  function normSeverity(s) { return SEVERITIES.indexOf(s) >= 0 ? s : 'info'; }

  async function who() {
    if (sessionTried) return uid;
    sessionTried = true;
    try {
      var ses = await sb.auth.getSession();
      uid = (ses && ses.data && ses.data.session && ses.data.session.user && ses.data.session.user.id) || null;
    } catch (e) { uid = null; }
    return uid;
  }

  function where() {
    try {
      return { screen: String(location.hash || '').replace(/^#/, '') || String(location.pathname || ''), build: build() };
    } catch (e) { return { screen: '', build: build() }; }
  }

  /* one report. never throws, never blocks the operation that failed. */
  async function fault(kind, message, context, severity) {
    if (reporting) return { ok: false, why: 'busy' };
    if (sent >= CAP) return { ok: false, why: 'cap' };

    var k = normKind(kind);
    var msg = cut(message, MAX_MSG);
    var ctx = context && typeof context === 'object' ? context : {};
    var sev = normSeverity(severity);
    var key = k + '|' + msg;
    if (ONCE && seen[key]) return { ok: false, why: 'dup' };

    var me = await who();
    /* assumption: nothing is reported before sign-in, because ops_faults_insert is a
       policy for authenticated users and a row with no actor tells nobody anything. */
    if (!me) return { ok: false, why: 'anon' };

    reporting = true;
    try {
      if (rpcReady) {
        var r = await sb.rpc('crm_fault', {
          p_kind: k,
          p_message: msg || null,
          p_context: ctx,
          p_build: build() || null,
          p_severity: sev
        });
        if (!r.error) { sent++; seen[key] = true; return { ok: true, path: 'crm_fault', severity: sev }; }
        var m = String(r.error.message || '');
        if (!/PGRST202|Could not find the function|does not exist|schema cache/i.test(m)) {
          /* a refusal or a constraint: reported once, then left alone for the session */
          if (window.console && console.warn) console.warn('[crm-ops] crm_fault:', m);
          return { ok: false, why: 'rpc', detail: m };
        }
        rpcReady = false;   /* not deployed yet: stop asking on every failure */
      }

      /* the fallback: the live shape of ops_faults, which is what 0115 created.
         assumption: severity is not written here because ops_faults.severity is not a
         live column (PostgREST answers 42703 for it); crm_fault above is the only
         writer that can record it once 0119 and 0121 are deployed. */
      var ins = await sb.from('ops_faults').insert({
        kind: k,
        message: msg || null,
        context: ctx,
        build: build() || null,
        actor_id: me
      });
      if (ins.error) {
        if (window.console && console.warn) console.warn('[crm-ops] ops_faults:', ins.error.message);
        return { ok: false, why: 'insert', detail: String(ins.error.message || '') };
      }
      sent++;
      seen[key] = true;
      return { ok: true, path: 'ops_faults', severity: sev };
    } catch (e) {
      if (window.console && console.warn) console.warn('[crm-ops] fault:', e && e.message);
      return { ok: false, why: 'threw', detail: String((e && e.message) || e) };
    } finally {
      reporting = false;
    }
  }

  /* ---- the two listeners nobody remembers to wrap ------------------------- */
  window.addEventListener('error', function (e) {
    try {
      var t = e && e.target;
      /* a failed <img>/<script> load arrives here with no message; it is not a fault
         worth a row, so only real errors are reported. */
      if (t && t !== window && t.tagName) return;
      var msg = (e && (e.message || (e.error && e.error.message))) || '';
      if (!msg) return;
      var ctx = where();
      ctx.source = t && t.src ? cut(t.src, 200) : (e && e.filename ? cut(e.filename + ':' + (e.lineno || 0), 200) : '');
      if (e && e.error && e.error.stack) ctx.stack = cut(e.error.stack, 400);
      fault('screen', msg, ctx, 'fault');
    } catch (_) { /* a broken handler must not break the page */ }
  }, true);

  window.addEventListener('unhandledrejection', function (e) {
    try {
      var r = e && e.reason;
      var msg = (r && (r.message || r.error_description)) || String(r || '');
      if (!msg) return;
      var ctx = where();
      if (r && r.code) ctx.code = String(r.code);
      if (r && r.stack) ctx.stack = cut(r.stack, 400);
      fault('screen', 'unhandled: ' + msg, ctx, 'fault');
    } catch (_) { /* same */ }
  });

  window.CRM_OPS = {
    version: VERSION,
    fault: fault,
    report: fault,
    sent: function () { return sent; },
    kinds: KINDS.slice(),
    severities: SEVERITIES.slice()
  };
  /* the brief's own spelling, so a caller written either way finds it */
  window.crm_ops = window.CRM_OPS;
})();
