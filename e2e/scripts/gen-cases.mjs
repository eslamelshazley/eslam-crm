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
const RUNNABLE_KINDS = new Set(['happy', 'read-back']);
const KIND_GAP = {
  boundary: 'the hook names no boundary value for ',
  refusal: 'the hook names no refusal path for ',
  'second-role': 'the hook names no second role for ',
  idempotence: 'the hook does not say what a second identical action should leave behind for ',
};

/* A row that carries the value for one of those four kinds is not a gap any more: the value
   it names is the case's own read back, and the role it names is the account that reads it.
   A row that carries a finding instead is decided, not undone: it keeps its skip, in its own
   words, so a reader can tell a decision from a row nobody has reached yet. */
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
  if (row.dom && row.dom.selector) return { rb: { dom: row.dom }, why: null };
  const text = String(row.readback || '');

  const sc = text.match(/test_scalar\(\s*'([a-z0-9_]+)'/);
  if (sc) {
    if (!SCALARS.has(sc[1])) return { rb: null, why: 'named query not in the hook layer: ' + sc[1] };
    return { rb: { fn: 'test_scalar', args: [sc[1]], raw: text }, why: null };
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

/* ---------- the four kinds a row can close itself ---------- */

/* A read back a kind names has to be one the runner can execute and the build, the database or
   the device can satisfy. A value written down without one is still a gap: a case that asserts
   nothing is worse than a case that says it cannot assert yet. */
function rbProblem(rb) {
  if (!rb || typeof rb !== 'object') return 'names no read back';
  if (rb.dom) {
    const d = rb.dom;
    /* a device value: the runner reads localStorage instead of the screen */
    if (d.ls) {
      if (d.expect === 'present') return null;
      if (d.expect === 'absent') return null;
      return d.value === undefined ? 'names a localStorage read with no value' : null;
    }
    const sel = String(d.selector || '');
    if (!sel) return 'names no selector';
    if (!present(sel)) return 'names ' + sel + ', which the build does not carry';
    const how = d.expect;
    if (!['visible', 'hidden', 'text', 'attr', 'count', 'absent'].includes(how)) return 'names no expectation';
    if (how === 'attr' && !d.name) return 'names an attribute check with no attribute';
    if (['attr', 'count', 'text'].includes(how) && d.value === undefined) return 'names ' + how + ' with no value';
    return null;
  }
  if (rb.fn === 'test_scalar') {
    const key = (rb.args || [])[0];
    return SCALARS.has(key) ? null : 'names test_scalar(' + key + '), which the hook layer does not have';
  }
  if (rb.fn === 'test_rows') {
    const tbl = (rb.args || [])[0];
    return TABLES.has(tbl) ? null : 'names test_rows(' + tbl + '), which the database does not have';
  }
  if (rb.table && rb.column) {
    return TABLES.has(rb.table) ? null : 'names ' + rb.table + ', which the database does not have';
  }
  return 'names nothing the runner can execute';
}

/* the value, the read back that proves it, the role that reads it, or the finding that says why
   this kind cannot be proved yet */
function kindGap(row, kind) {
  const field = row[KIND_FIELD[kind]];
  if (!field || typeof field !== 'object') return { why: KIND_GAP[kind] + row.code };
  const finding = typeof field.finding === 'string' ? field.finding.trim() : '';
  const value = typeof field.value === 'string' ? field.value.trim() : '';
  if (!value) {
    if (finding.length > 20) return { why: 'recorded as a finding, not a gap to fill: ' + finding + ' (' + row.code + ')' };
    return { why: KIND_GAP[kind] + row.code };
  }
  if (value.length < 8) return { why: 'the ' + kind + ' value is not written down for ' + row.code };
  const bad = rbProblem(field.rb);
  if (bad) return { why: 'the ' + kind + ' read back ' + bad + ' for ' + row.code };
  return { rb: field.rb, value, note: finding || null, roles: field.role ? [String(field.role)] : null };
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
    let skip = null;
    /* a closed kind brings its own read back and, when it names one, its own role */
    let kindRb = null;
    let kindRoles = null;
    let kindValue = null;
    let kindNote = null;
    /* a row the hook table marks unrendered: the binding is right, but the control does not
       paint for the accounts the suite is issued, so the case is recorded rather than passed */
    if (row.unrendered) skip = 'unrendered: ' + row.unrendered;
    else if (!sels.length) skip = 'the hook names no selector for ' + row.code;
    else if (missing.length) skip = 'hook not in the build: ' + missing.join(', ');
    else if (!RUNNABLE_KINDS.has(kind)) {
      const gap = kindGap(row, kind);
      if (gap.why) skip = gap.why;
      else { kindRb = gap.rb; kindRoles = gap.roles; kindValue = gap.value; kindNote = gap.note; }
    }
    else if (!rb) skip = rbWhy || ('the read back is prose, not a machine-checkable read: ' + row.readback);

    const entry = {
      code: row.code,
      kind,
      hook: sels,
      call: row.call,
      rb: skip ? (row.rb && row.rb.table ? row.rb : null) : (kindRb || rb),
      roles: kindRoles || ROLES.get(row.code) || [],
      skip,
      setup: row.setup || null,
      /* the last mile to a control: a short click-and-type sequence the case replays before
         it probes, for anything behind a menu, a search box or an open panel */
      steps: Array.isArray(row.steps) && row.steps.length ? row.steps : null,
      /* the role the second-role case signs in as, and whether the harness already opened the
         panel for this row */
      secondRole: row.secondRole || null,
      panelOpened: row.panelOpened === true,
      /* the role the primary case reads: a row whose hook is a seller-screen handle says S
         rather than leaving it to whichever account the deploy happens to have */
      primaryRole: row.primaryRole || null,
    };
    /* the value the row named, and the caveat it carries, so a reader sees what it proves */
    if (kindValue) entry.value = kindValue;
    if (kindNote) entry.note = kindNote;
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
