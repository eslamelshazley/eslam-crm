/* scripts/gen-cases.mjs — rebuilds req/gen/*.spec.ts from hooks.json.

   Run from e2e/ :  node scripts/gen-cases.mjs [--check]

   Why this file exists: the generated specs used to be produced by a script that only
   lived in the session that wrote them. The files were committed and the script was not,
   so the skip flags inside them became a frozen opinion about a build that no longer
   existed, and nobody could recompute them. This is that script, in the repo.

   What it does, per row of hooks.json (one row per requirement):
     - drops the row entirely when its code is on the atomic re-cut's retired list,
       because a case for a requirement that no longer exists is obsolete, not skipped;
     - reads the selectors the row's `hook` prose names;
     - checks every selector against the build in the repo root;
     - derives the machine-checkable read back from the row's `rb` / `dom` / `readback`;
     - emits six kind rows, each skipped with a reason when it cannot assert anything.

   It fails loudly, with a non-zero exit, when hooks.json, the requirement set or the
   build is missing or empty. A generator that quietly emits a short file is how a
   coverage number becomes a lie.

   Two rules the generated cases obey, both owned by hook-runner.ts:
     - a case never clicks a mutating control; hand-written cases own the flows that
       change data;
     - a case that cannot check a read back is skipped with its reason, never passed on
       an element merely existing.
*/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const E2E = path.resolve(HERE, '..');
const ROOT = path.resolve(E2E, '..');

const CHECK = process.argv.includes('--check');
/* --app DIR checks the hooks against another copy of the app (a fetched build), so the specs
   can be regenerated for the build that is deployed rather than only for this tree. */
const appArg = process.argv.indexOf('--app');
const APP = appArg > -1 ? path.resolve(process.argv[appArg + 1]) : ROOT;

/* A generated case has no idea what a control does, so only the two kinds whose meaning
   is "the hook is there and the read back says so" are generated as runnable rows. The
   other four need a value, a refusal path, a second role or a second action that the
   hook table does not carry: they stay in the tree as recorded gaps. */
const KINDS = ['happy', 'boundary', 'refusal', 'read-back', 'second-role', 'idempotence'];
/* 31 Dec 2026, the owner's rule: "or add to all the tests that it does it twice". Idempotence
   stopped being a value a hook has to declare and became an action the harness performs - every
   case runs its action twice and the second run must leave the read back the first one left. So
   the idempotence kind is runnable on any row that has a machine-checkable read back, and a row
   without one still falls through to the read-back gap below, which is honest. */
const RUNNABLE_KINDS = new Set(['happy', 'read-back', 'idempotence']);
const KIND_GAP = {
  boundary: 'the hook names no boundary value for ',
  refusal: 'the hook names no refusal path for ',
  'second-role': 'the hook names no second role for ',
  idempotence: 'the hook does not say what a second identical action should leave behind for ',
};

/* Where a row keeps the value a kind needs: the boundary the requirement names, the refusal path,
   the second role that reads it, and what a second identical action leaves behind. A row that
   carries one has answered the gap the generator cannot invent, so that kind is generated like
   any other case, against the read back the row names for it. A row that carries none keeps the
   recorded gap above. */
const KIND_FIELD = {
  boundary: 'boundary',
  refusal: 'refusal',
  'second-role': 'second_role',
  idempotence: 'idempotence',
};

/* Cases whose work is genuinely slow get room; a slow machine must never read as a red. */
const SLOW = new Set(['S-PIPE-03.R3']);

function die(msg) {
  console.error('gen-cases: ' + msg);
  process.exit(1);
}

function readJson(file, what) {
  if (!fs.existsSync(file)) die(what + ' not found at ' + path.relative(ROOT, file) + ' — refusing to generate');
  const text = fs.readFileSync(file, 'utf8');
  if (!text.trim()) die(what + ' is empty at ' + path.relative(ROOT, file) + ' — refusing to generate');
  try { return JSON.parse(text); } catch (e) { die(what + ' is not valid JSON: ' + e.message); }
}

/* ---------- the inputs ---------- */

const hooksFile = path.join(E2E, 'hooks.json');
const reqFile = path.join(E2E, 'requirements-atomic.json');
const aliasFile = path.join(E2E, 'hooks-alias.json');

const hooks = readJson(hooksFile, 'hooks.json');
if (!Array.isArray(hooks) || !hooks.length) die('hooks.json holds no rows');
for (const [i, r] of hooks.entries()) {
  for (const k of ['code', 'area', 'hook', 'call', 'readback']) {
    if (typeof r[k] !== 'string' || !r[k].trim()) die('hooks.json row ' + i + ' has no ' + k);
  }
  /* A value given for a generated kind is an object carrying the value in words, and the read back
     that proves it. A row that says nothing, or says it in a shape nothing can read, is a table
     fault: it would close a case that asserts nothing. */
  for (const field of Object.values(KIND_FIELD)) {
    const v = r[field];
    if (v === undefined) continue;
    if (!v || typeof v !== 'object' || Array.isArray(v)) die('hooks.json ' + r.code + ' carries ' + field + ', which is not an object');
    if (typeof v.value !== 'string' || !v.value.trim()) die('hooks.json ' + r.code + ' carries ' + field + ' with no value in words');
  }
}

const reqSet = readJson(reqFile, 'requirements-atomic.json');
if (!Array.isArray(reqSet.requirements) || !reqSet.requirements.length) die('requirements-atomic.json holds no requirements');
const surviving = new Set(reqSet.requirements.map((r) => r.id));
/* who a row is read by. The runner signs the case in as that kind of account, because a row
   read by a team lead cannot be proved on the owner's screen and the other way round. */
const ROLES = new Map(reqSet.requirements.map((r) => [r.id, Array.isArray(r.roles) ? r.roles : []]));
const retired = new Set((reqSet.retired || []).map((r) => (typeof r === 'string' ? r : r.id)));

const alias = fs.existsSync(aliasFile) ? JSON.parse(fs.readFileSync(aliasFile, 'utf8')) : {};
if (!Object.keys(alias).length) console.warn('gen-cases: hooks-alias.json is missing or empty — selector checks run on the raw names');

/* ---------- the build ---------- */

const BUILD_FILES = ['app.js', 'index.html', 'i18n.js', 'config.js'];
for (const f of fs.readdirSync(APP)) if (/^crm-.*\.js$/.test(f)) BUILD_FILES.push(f);
if (!fs.existsSync(path.join(APP, 'app.js'))) die('app.js is not in ' + APP + ' — cannot check a hook against a build');
let build = '';
for (const f of BUILD_FILES) {
  const p = path.join(APP, f);
  if (fs.existsSync(p)) build += '\n' + fs.readFileSync(p, 'utf8');
}
if (build.length < 1000) die('the build read is ' + build.length + ' bytes — that is not the app');

const IDS = new Set();
const TESTIDS = new Set();
for (const m of build.matchAll(/\bid="([^"<>${}]+)"/g)) IDS.add(m[1]);
for (const m of build.matchAll(/\bid='([^'<>${}]+)'/g)) IDS.add(m[1]);
for (const m of build.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) IDS.add(m[1]);
for (const m of build.matchAll(/data-testid="([^"<>${}]+)"/g)) TESTIDS.add(m[1]);
for (const m of build.matchAll(/data-testid='([^'<>${}]+)'/g)) TESTIDS.add(m[1]);
for (const m of build.matchAll(/data-testid=([A-Za-z0-9_-]+)/g)) TESTIDS.add(m[1]);
/* a testid the build sets from script: el.setAttribute('data-testid', 'punch-in'). The literal
   never appears next to data-testid=, so without this the control is reported as absent and a
   hook that names it is called stale when it is the checker that cannot see it. */
for (const m of build.matchAll(/setAttribute\(\s*['"]data-testid['"]\s*,\s*['"]([^'"]+)['"]/g)) TESTIDS.add(m[1]);
/* and the data-t marker the build puts on a block it identifies by meaning rather than by id */
const DATAT = new Set();
for (const m of build.matchAll(/data-t="([^"<>${}]+)"/g)) DATAT.add(m[1]);

/* the hook layer's scalar branches, so a read back that names a query the database does
   not have is caught here rather than at 3am in a red run */
const SCALARS = new Set();
for (const dir of ['migrations', 'sql']) {
  const p = path.join(ROOT, dir);
  if (!fs.existsSync(p)) continue;
  for (const f of fs.readdirSync(p)) {
    if (!f.endsWith('.sql')) continue;
    const sql = fs.readFileSync(path.join(p, f), 'utf8');
    for (const m of sql.matchAll(/p_key\s*=\s*'([a-z0-9_]+)'/g)) SCALARS.add(m[1]);
  }
}

/* tables the database actually has, so a `table.column` read back is only trusted for a
   real table */
const TABLES = new Set();
for (const dir of ['migrations', 'sql']) {
  const p = path.join(ROOT, dir);
  if (!fs.existsSync(p)) continue;
  for (const f of fs.readdirSync(p)) {
    if (!f.endsWith('.sql')) continue;
    const sql = fs.readFileSync(path.join(p, f), 'utf8');
    for (const m of sql.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?([a-z0-9_]+)/gi)) TABLES.add(m[1]);
  }
}

/* ---------- selectors ---------- */

/* A hook is prose with the selectors in backticks: "`#pull`", "`#f-status-<i>` = «مش مهتم»,
   `#save-<i>`", "`.cb-no` three times across sellers". Take the backticked tokens that are
   selectors, drop function calls, and drop the row placeholder (<i>, <lead>) because the
   alias table turns the remaining prefix into an attribute match. */
function selectors(hook) {
  const out = [];
  for (const m of hook.matchAll(/`([^`]+)`/g)) {
    let s = m[1].trim();
    if (s.includes('(')) continue;                       // a function call, not a selector
    s = s.replace(/\s+=\s+.*$/, '');                      // "`#f-status-<i>` = «...»"
    s = s.replace(/<[^>]*>/g, '').trim();                 // the row placeholder
    if (!s) continue;
    if (!/^[#.[]/.test(s)) continue;                      // ids, classes, attribute selectors
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

/* Presence is checked against the ids, data-testids and literal attribute values the build
   carries, after the alias table has had its say. A compound selector is checked part by
   part; a class falls back to "the token appears in the build", which is the honest limit
   of a static check. */
function presentPart(sel) {
  let m;
  if ((m = sel.match(/^#([A-Za-z0-9_-]+)$/))) return IDS.has(m[1]);
  if ((m = sel.match(/^\[data-testid=["']?([A-Za-z0-9_-]+)["']?\]$/))) {
    if (TESTIDS.has(m[1])) return true;
    /* A handle the build writes through a helper: tableHtml(headers, rows, 'admin-kpi-total')
       sets data-testid from its third argument, so the literal never appears as an attribute
       write and a static scan reads a control that is on screen as absent. Checked here so a
       built handle is not reported missing - the same false negative that once said the
       freelancer module did not exist. */
    return new RegExp('(?:tableHtml|card|tile)\\([^;]{0,400}?[\'"]' + m[1] + '[\'"]').test(build);
  }
  if ((m = sel.match(/^\[data-t=["']?([A-Za-z0-9_-]+)["']?\]$/))) return DATAT.has(m[1]);
  if ((m = sel.match(/^\[id\^=["']([^"']+)["']\]$/))) {
    for (const id of IDS) if (id.startsWith(m[1])) return true;
    /* an id the build writes from a template: id="save-${i}". The literal never appears in
       IDS because the extraction stops at the interpolation, so a prefix selector was being
       read as "the build has no such element" when the build writes it on every row. */
    for (const q of ['"', "'"]) if (build.includes('id=' + q + m[1] + '${')) return true;
    return false;
  }
  if ((m = sel.match(/^\[([a-z-]+)=["']?([^"'\]]+)["']?\]$/))) {
    const attr = m[1], val = m[2];
    return build.includes(attr + '="' + val + '"') || build.includes(attr + "='" + val + "'") ||
      build.includes(attr + '=' + val) || build.includes("'" + val + "'");
  }
  if ((m = sel.match(/^\.([A-Za-z0-9_-]+)$/))) return new RegExp('[\\s"\'`.]' + m[1] + '(?![A-Za-z0-9_-])').test(build);
  const core = sel.replace(/^[#.[]/, '').replace(/\]$/, '');
  return core.length > 2 && build.includes(core);
}

function present(raw) {
  const sel = alias[raw] || raw;
  const parts = sel.split(/\s+|\s*>\s*/).filter(Boolean);
  return parts.every(presentPart);
}

/* ---------- the read back ---------- */

/* The row may carry its own machine-checkable read back (`rb` or `dom`). When it does not,
   the read back prose is scanned for the two forms the runner can check: a named query
   (`test_scalar('x')` / `test_rows('t')`) and a `table.column` pair. Anything else is prose,
   and prose is a recorded gap, not a pass. */
function deriveRb(row) {
  if (row.rb && row.rb.table && row.rb.column) return { rb: row.rb, why: null };
  /* a row that names its query itself: the same two forms the prose scan looks for, written out
     instead of spelled in a sentence */
  if (row.rb && row.rb.fn === 'test_scalar' && Array.isArray(row.rb.args)) {
    if (!SCALARS.has(row.rb.args[0])) return { rb: null, why: 'named query not in the hook layer: ' + row.rb.args[0] };
    return { rb: row.rb, why: null };
  }
  if (row.rb && row.rb.fn === 'test_rows' && Array.isArray(row.rb.args)) {
    if (!TABLES.has(row.rb.args[0])) return { rb: null, why: 'named query not in the hook layer: test_rows(' + row.rb.args[0] + ')' };
    return { rb: row.rb, why: null };
  }
  /* a device value has no selector: what survives in localStorage is the read back */
  if (row.dom && (row.dom.selector || row.dom.ls)) return { rb: { dom: row.dom }, why: null };
  const text = String(row.readback || '');

  const sc = text.match(/test_scalar\(\s*'([a-z0-9_]+)'/);
  if (sc) {
    if (!SCALARS.has(sc[1])) return { rb: null, why: 'named query not in the hook layer: ' + sc[1] };
    /* the arguments the sentence names, passed to the oracle: a sentence that says {filters} and
       a call that sends {} run green on the wrong answer, which is worse than a red */
    const argsObj = {};
    const a = text.match(/test_scalar\(\s*'[a-z0-9_]+'\s*,\s*\{([^}]*)\}/);
    if (a) for (const m of a[1].matchAll(/([a-z_]+)\s*:\s*'([^']*)'/g)) argsObj[m[1]] = m[2];
    const rbOut = { fn: 'test_scalar', args: [sc[1]], raw: text };
    if (Object.keys(argsObj).length) rbOut.args_obj = argsObj;
    return { rb: rbOut, why: null };
  }
  const tr = text.match(/test_rows\(\s*'([a-z0-9_]+)'/);
  if (tr) {
    if (!TABLES.has(tr[1])) return { rb: null, why: 'named query not in the hook layer: test_rows(' + tr[1] + ')' };
    return { rb: { fn: 'test_rows', args: [tr[1]], raw: text }, why: null };
  }
  for (const m of text.matchAll(/`?([a-z][a-z0-9_]{2,})\.([a-z][a-z0-9_]{2,})`?/g)) {
    if (TABLES.has(m[1])) return { rb: { table: m[1], column: m[2], raw: text }, why: null };
  }
  return { rb: null, why: 'the read back is prose, not a machine-checkable read: ' + text };
}

/* The read back a row names for one generated kind. It has to be checkable the same way a row's own
   read back is: a real table and column, a named query the hook layer carries, a selector the build
   paints, or a device value the case reads. A value with nothing behind it is a sentence, and a
   sentence is still a gap. */
function kindRb(spec) {
  const rb = spec && spec.rb;
  if (!rb) return { rb: null, why: 'the row names no read back for this kind' };
  if (rb.dom && rb.dom.selector) {
    if (!present(String(rb.dom.selector))) return { rb: null, why: 'the read back selector is not in the build: ' + rb.dom.selector };
    return { rb: { dom: rb.dom }, why: null };
  }
  if (rb.dom && rb.dom.ls) return { rb: { dom: rb.dom }, why: null };
  if (rb.fn === 'test_scalar' && Array.isArray(rb.args)) {
    if (!SCALARS.has(rb.args[0])) return { rb: null, why: 'named query not in the hook layer: ' + rb.args[0] };
    return { rb, why: null };
  }
  if (rb.fn === 'test_rows' && Array.isArray(rb.args)) {
    if (!TABLES.has(rb.args[0])) return { rb: null, why: 'named query not in the hook layer: test_rows(' + rb.args[0] + ')' };
    return { rb, why: null };
  }
  if (rb.table && rb.column) {
    if (!TABLES.has(rb.table)) return { rb: null, why: 'named table not in the database: ' + rb.table };
    return { rb, why: null };
  }
  return { rb: null, why: 'the read back names no table, no query and no selector: ' + JSON.stringify(rb) };
}

/* ---------- build the rows ---------- */

const byArea = new Map();
const tally = { rows: 0, skipped: 0, runnable: 0, retired_rows_dropped: 0, reasons: {} };
const bump = (why) => { const k = why.replace(/ for [A-Z]-[A-Z]+-\d+\.R\d+$/, '').replace(/:.*$/, ''); tally.reasons[k] = (tally.reasons[k] || 0) + 1; };

for (const row of hooks) {
  if (retired.has(row.code)) { tally.retired_rows_dropped += KINDS.length; continue; }
  if (!surviving.has(row.code)) {
    /* a hook row for an id that is neither surviving nor retired is a table fault, not a
       case: say so loudly instead of writing it */
    die('hooks.json names ' + row.code + ', which is neither in the requirement set nor on its retired list');
  }
  const sels = selectors(row.hook);
  const missing = sels.filter((s) => !present(s));
  const { rb, why: rbWhy } = deriveRb(row);

  for (const kind of KINDS) {
    /* the value this row gives the kind, when it gives one, and the read back that proves it */
    const spec = row[KIND_FIELD[kind]];
    const kindRead = spec ? kindRb(spec) : null;
    let skip = null;
    /* a row the hook table marks unrendered: the binding is right, but the control does not
       paint for the accounts the suite is issued, so the case is recorded rather than passed */
    /* 31 Dec 2026, the owner's rule, second half: a row is runnable when it can be EXECUTED, not
       when it can pass. A control the build does not carry, a hook with no selector and a screen
       that is never mounted stopped being reasons to hold a row back - a missing control is a
       defect, and a failing case is how a defect gets proven, while a skip proves nothing. Those
       rows now run, look for the thing, do not find it, and go red naming what was missing. The
       read back stays required: without one you cannot tell a pass from a failure. */
    if (!RUNNABLE_KINDS.has(kind) && !spec) skip = KIND_GAP[kind] + row.code;
    else if (!RUNNABLE_KINDS.has(kind)) skip = kindRead.why;
    /* a row that says why its read back cannot be machine-checked keeps its skip in its own
       words, so the map records a decision instead of a row nobody reached */
    else if (!rb) skip = row.readback_why
      ? 'recorded as a finding, not a gap to fill: ' + row.readback_why
      : (row.unwritten_why
        ? 'the read back is not written yet: ' + row.unwritten_why
        : (rbWhy || ('the read back is prose, not a machine-checkable read: ' + row.readback)));

    /* Which screen paints a row's control, and the rail step that reaches it.
   A row that names a control on a management screen and no way to get there reads that screen's
   absence as a missing control - which is how eighteen rows were filed as failures against a
   build that paints every one of them. The mapping is from the function that paints the selector
   to the rail key the shell uses for that screen; a row that already names its own steps keeps
   them, and a row whose control is on the default screen gets nothing. */
const ADMIN_TAB = { kpi: 'numbers', data: 'table', overview: 'overview' };

const SCREEN_RAIL = {
  drawKpi: 'kpi', drawData: 'data', drawImport: 'import', drawCalendar: 'cal',
  drawDist: 'dist', drawOverview: 'overview', drawUsers: 'users', drawAttendance: 'attendance',
  drawRequests: 'requests', drawBcast: 'bcast', drawTools: 'tools', drawBackup: 'tools',
  drawImportScreen: 'import', drawFreelancers: 'data', drawResale: 'resale',
};

/* Who the second-role case signs in as. The row carries a purpose-built read-back for the second
   role in second_role.rb, but only 177 rows also carry secondRole, so 115 rows were checking the
   second role's expectation while signed in as the primary role - a case that would fail on a
   perfect build. The role is named in the row's own words, so it is read from there. */
function deriveSecondRole(row) {
  if (row.secondRole) return row.secondRole;
  const v = String((row.second_role && row.second_role.value) || '').toLowerCase();
  if (/team lead|team-lead/.test(v)) return 'T';
  if (/head of sales|hos\b/.test(v)) return 'H';
  if (/seller|sales agent|freelancer/.test(v)) return 'S';
  if (/owner/.test(v)) return 'O';
  return null;
}

function screenStep(row) {
  if (Array.isArray(row.steps) && row.steps.length) return null;
  const m0 = /`([#\[][^`]+)`/.exec(row.hook || '');
  if (!m0) return null;
  const s = m0[1].trim();
  const m = /^\[data-testid=["']?([^\]"']+)/.exec(s);
  const needle = m ? 'data-testid="' + m[1] + '"' : (s.charAt(0) === '#' ? 'id="' + s.slice(1) + '"' : null);
  if (!needle) return null;
  for (const f of BUILD_FILES) {
    let t = '';
    try { t = fs.readFileSync(path.join(APP, f), 'utf8'); } catch { continue; }
    const i = t.indexOf(needle);
    if (i < 0) continue;
    /* the nearest function is often a helper inside the screen, so walk outwards until one of
       the screen painters is found: stopping at the first function name missed every row whose
       selector sits inside a nested builder */
    let head = t.lastIndexOf('function ', i);
    let rail = null;
    while (head >= 0) {
      const name = t.slice(head + 9).split('(')[0].trim();
      if (SCREEN_RAIL[name]) { rail = SCREEN_RAIL[name]; break; }
      head = t.lastIndexOf('function ', head - 1);
    }
    if (rail) {
      /* the management rail opens a hub, and the screen the row wants is a sub-tab inside it:
         clicking the rail alone lands on the hub, which is why a row that checked immediately
         after the rail click found none of the hub's controls. Measured on the KPI screen -
         pane text after the rail click reads الإدارة with its sub-tabs, no kpi-range anywhere. */
      /* the management rail mounts crm-admin's hub, and the hub opens its own tab itself
         (app.js calls CRM_ADMIN.tab('kpi') after mount). The hub's keys are over/kpi/data/
         audit/ops, so a second click is not needed and a wrong key would hang the case. */
      return [{ rail }];
    }
  }
  return null;
}

const entry = {
      code: row.code,
      kind,
      hook: sels,
      call: row.call,
      /* the screen side rides with the read back whichever way it was derived: a row that names
         rb.cmp must reach the runner, or the contract is implemented and inert */
      rb: skip
        ? (row.rb && row.rb.table ? row.rb : null)
        : Object.assign({}, (kindRead && kindRead.rb) || rb || {}, (row.rb && row.rb.cmp) ? { cmp: row.rb.cmp } : {}),
      roles: ROLES.get(row.code) || [],
      skip,
      setup: row.setup || null,
      /* the last mile to a control: a short click-and-type sequence the case replays before
         it probes, for anything behind a menu, a search box or an open panel */
      steps: (Array.isArray(row.steps) && row.steps.length ? row.steps : screenStep(row)) || null,
      /* the role the second-role case signs in as, and whether the harness already opened the
         panel for this row */
      secondRole: deriveSecondRole(row),
      panelOpened: row.panelOpened === true,
      /* the two fields the runner reads and the entry never passed through: a row that names the
         role it is read by, and a row that asks for the fixture it needs before it signs in. An
         agent proved the gap by putting both on two rows and finding neither in the generated
         spec, which is how a row ends up red for our reason instead of the product's. */
      primaryRole: row.primaryRole || null,
      seed: row.seed || null,
      setup: row.setup || null,
      finding: row.finding || null,
    };
    /* the value travels with the case, so a reader sees which boundary, refusal, role or repeat
       action it is about instead of a case that only shares the row's hook */
    if (spec) entry.value = spec.value;
    if (!byArea.has(row.area)) byArea.set(row.area, { title: row.areaTitle, rows: [] });
    byArea.get(row.area).rows.push(entry);
    tally.rows++;
    if (skip) { tally.skipped++; bump(skip); } else tally.runnable++;
  }
}

/* --debug prints one line per hook row: the selectors it names, which of them the build
   lacks, and whether the read back is machine-checkable. */
if (process.argv.includes('--debug')) {
  for (const row of hooks) {
    if (retired.has(row.code)) continue;
    const sels = selectors(row.hook);
    const missing = sels.filter((s) => !present(s));
    const { rb, why } = deriveRb(row);
    console.log(row.code.padEnd(18), (missing.length ? 'MISSING ' + missing.join(',') : (sels.length ? 'present' : 'no-selector')).padEnd(60), rb ? 'rb:' + (rb.table ? rb.table + '.' + rb.column : rb.fn || 'dom') : 'prose');
  }
}

/* ---------- write ---------- */

const genDir = path.join(E2E, 'req', 'gen');
fs.mkdirSync(genDir, { recursive: true });

function fileName(area) { return area.toLowerCase() + '.spec.ts'; }

const written = [];
for (const [area, { title, rows }] of [...byArea.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const slow = [...new Set(rows.map((r) => r.code).filter((c) => SLOW.has(c)))];
  const body = `/* Generated from hooks.json by scripts/gen-cases.mjs. Do not edit by hand:
   change the hook table or the generator and re-run it.

   Every skip reason below was computed against the app in the repository root at the moment
   this file was generated (app.js, index.html, the crm-*.js modules). A build change that
   adds, renames or removes an id or a data-testid flips a row from gap to runnable or back,
   which is expected: regeneration is part of the push, so these files always describe the
   build they ship with. If a row reads "hook not in the build", the selector it names was
   not in the app when this was generated, and a newer build may already carry it. */
import { test } from '../../fixtures';
import { runHookCase, HOOKS } from '../../hook-runner';
import { reset } from '../../hooks';

const ROWS = ${JSON.stringify(rows, null, 1)} as any[];
const SLOW = new Set<string>(${JSON.stringify(slow)});

test.describe('${area} · ${title.replace(/'/g, "\\'")} (generated)', () => {
  /* a generated case leaves no seeded lead behind */
  test.afterEach(async ({ page }) => {
    if (page.isClosed()) return;
    /* clean up only what this case seeded, and always leave the account as it was found */
    if ((page as any).__seededLead) { try { await reset(page, 'lead_private_pool'); } catch { /* not signed in */ } }
    if ((page as any).__seededBatch) { try { await reset(page, 'batch_open'); } catch { /* not signed in */ } }
  });

  for (const row of ROWS) {
    /* a blocked row is skipped at collection, so it never opens a browser:
       that is what keeps a big file cheap to run and dense to shard */
    (row.skip ? test.skip : test)(row.code + ' · ' + row.kind + (row.skip ? ' · recorded gap' : ''), async ({ page }) => {
      /* cases whose work is genuinely slow get room; a slow machine must never read as a red */
      if (SLOW.has(row.code)) test.slow();
      /* a read with no screen side proves the read path answered, not that the product is
         right. The report has to be able to tell those greens from compared ones. */
      const cmp = row.rb && row.rb.cmp;
      test.info().annotations.push(cmp
        ? { type: 'compared', description: cmp.sel + ' equals ' + cmp.field }
        : { type: 'smoke', description: 'the read path answered; the screen was not compared' });
      /* a red we predicted and a red we did not are different things: the row's own note says
         the control exists in the build but is never painted on the screen it opens, or that the
         requirement is measured elsewhere, and the report keeps those out of the failure count */
      const expected = row.expected_fail_why || row.finding;
      if (expected) test.info().annotations.push({ type: 'expected-failure', description: String(expected).slice(0, 300) });
      await runHookCase(page, row);
    });
  }
});

void HOOKS;
`;
  const file = path.join(genDir, fileName(area));
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (old !== body) {
    if (CHECK) { written.push(path.relative(E2E, file) + ' (would change)'); continue; }
    fs.writeFileSync(file, body);
  }
  written.push(path.relative(E2E, file) + (old === body ? ' (unchanged)' : ''));
}

/* a gen file for an area the hook table no longer has is stale: say so, do not delete it
   behind the reader's back */
const stale = fs.readdirSync(genDir)
  .filter((f) => f.endsWith('.spec.ts'))
  .filter((f) => ![...byArea.keys()].some((a) => fileName(a) === f));
if (stale.length) console.warn('gen-cases: gen files with no area in hooks.json (left in place): ' + stale.join(', '));

const summary = {
  generated_at: new Date().toISOString(),
  hooks_rows: hooks.length,
  requirements_in_set: surviving.size,
  retired_in_set: retired.size,
  areas: byArea.size,
  rows: tally.rows,
  runnable: tally.runnable,
  skipped: tally.skipped,
  retired_rows_dropped: tally.retired_rows_dropped,
  skip_reasons: tally.reasons,
  files: written,
};
if (!CHECK) {
  fs.mkdirSync(path.join(E2E, 'coverage'), { recursive: true });
  fs.writeFileSync(path.join(E2E, 'coverage', 'gen-summary.json'), JSON.stringify(summary, null, 2) + '\n');
}

console.log('gen-cases: ' + summary.areas + ' areas, ' + summary.rows + ' rows · ' +
  summary.runnable + ' runnable · ' + summary.skipped + ' recorded gaps · ' +
  summary.retired_rows_dropped + ' rows for retired ids dropped');
for (const [why, n] of Object.entries(tally.reasons).sort((a, b) => b[1] - a[1])) {
  console.log('  ' + String(n).padStart(5) + '  ' + why);
}
if (!CHECK) console.log('gen-cases: wrote ' + path.relative(E2E, path.join(E2E, 'coverage', 'gen-summary.json')));
if (CHECK && written.some((w) => w.includes('would change'))) {
  console.error('gen-cases: the committed gen files do not match hooks.json and the build in this tree.');
  console.error('gen-cases: regeneration is part of the push — run node scripts/gen-cases.mjs before committing.');
  process.exit(2);
}
