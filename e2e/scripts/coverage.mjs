/* scripts/coverage.mjs — rebuilds test_map.json and coverage.md from the case files.

   Run from e2e/ :  node scripts/coverage.mjs [--check]

   Why this file exists: test_map.json is what status.html renders, and it was produced by a
   script that only lived in the session that wrote it. The file drifted from the tree (it
   counted 2,537 case rows, 678 of them in nine files that were never committed), and the
   page went on printing those figures. This is that script, in the repo, reading the files
   that are actually here.

   The rule it enforces, one requirement at a time, is the one the page claims:
     covered  — at least one case names it and can run;
     blocked  — cases name it, but every one is skipped at collection, and the map says why;
     none     — no case names it at all.
   Plus two states the page does not have and a reader needs:
     not-testable — deliberately outside this suite, with a reason written in not-testable.json;
     no-hook      — the hook table has no row for it, so nothing can be generated either.
   And one class of case row that is not a missing link:
     harness      — a case registered in harness-cases.json: it names no requirement because no
                    requirement states what it asserts, and the reason is written down there.

   It fails loudly, with a non-zero exit, when the requirement set, the hook table or the
   case files are missing or empty. A coverage file that quietly reads zero rows is worse
   than no file: it says 0% or 100% and nobody can tell which.
*/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const E2E = path.resolve(HERE, '..');
const CHECK = process.argv.includes('--check');

function die(msg) {
  console.error('coverage: ' + msg);
  process.exit(1);
}

function readJson(file, what) {
  if (!fs.existsSync(file)) die(what + ' not found at ' + path.relative(E2E, file) + ' — refusing to write a map');
  const text = fs.readFileSync(file, 'utf8');
  if (!text.trim()) die(what + ' is empty at ' + path.relative(E2E, file) + ' — refusing to write a map');
  try { return JSON.parse(text); } catch (e) { die(what + ' is not valid JSON: ' + e.message); }
}

/* ---------- the build, read only to answer one question ----------
   A case that gates itself on a probe is not runnable only when the thing it probes for is absent
   from the build. Reading the build here is what lets the map tell "cannot run" apart from "did
   not run in the session that was tried", which is the distinction the freelancer rows needed. */
const APP_ROOT = path.resolve(E2E, '..');
let BUILD = '';
try {
  const files = ['app.js', 'index.html', 'i18n.js', 'config.js'].concat(
    fs.readdirSync(APP_ROOT).filter((f) => /^crm-.*\.js$/.test(f)));
  for (const f of files) {
    const p = path.join(APP_ROOT, f);
    if (fs.existsSync(p)) BUILD += fs.readFileSync(p, 'utf8');
  }
} catch { BUILD = ''; }

/* ---------- the requirement set ---------- */

const reqSet = readJson(path.join(E2E, 'requirements-atomic.json'), 'requirements-atomic.json');
if (!Array.isArray(reqSet.requirements) || !reqSet.requirements.length) die('requirements-atomic.json holds no requirements');
const REQS = reqSet.requirements.map((r) => ({ id: r.id, name: r.featureName || r.name || '', module: r.module || '', area: r.area || '' }));
const REQ_IDS = new Set(REQS.map((r) => r.id));
const RETIRED = new Set((reqSet.retired || []).map((r) => (typeof r === 'string' ? r : r.id)));

const hooks = readJson(path.join(E2E, 'hooks.json'), 'hooks.json');
if (!Array.isArray(hooks) || !hooks.length) die('hooks.json holds no rows');
const HOOK_CODES = new Set(hooks.map((r) => r.code));

/* the register of requirements this suite deliberately does not test, each with its reason */
const registerFile = path.join(E2E, 'not-testable.json');
let REGISTER = {};
if (fs.existsSync(registerFile)) {
  const raw = readJson(registerFile, 'not-testable.json');
  for (const [code, reason] of Object.entries(raw)) {
    if (typeof reason !== 'string' || reason.trim().length < 25) {
      die('not-testable.json: ' + code + ' has no usable reason. "hard to test" is not a reason; say what the suite cannot reach and why.');
    }
    if (!REQ_IDS.has(code)) die('not-testable.json: ' + code + ' is not in the requirement set');
    REGISTER[code] = reason;
  }
}

/* the requirements deferred to a later phase: the stress rows and the restore drill. They are
   neither covered nor untestable, and a reader who saw them counted as "not testable" would be
   told something untrue about the product - deferred is a decision, untestable is a limit. */
const scopeFile = path.join(E2E, 'out-of-scope.json');
let DEFERRED = {};
if (fs.existsSync(scopeFile)) {
  const raw = readJson(scopeFile, 'out-of-scope.json');
  for (const [code, reason] of Object.entries(raw)) {
    if (typeof reason !== 'string' || reason.trim().length < 25) {
      die('out-of-scope.json: ' + code + ' has no usable reason. Say why it is deferred, not that it is hard.');
    }
    if (!REQ_IDS.has(code)) die('out-of-scope.json: ' + code + ' is not in the requirement set');
    DEFERRED[code] = reason;
  }
}

/* ---------- the case files ---------- */

const SKIP_DIRS = new Set(['node_modules', 'e2e-report', 'test-results', 'playwright-report', 'coverage', '.git']);
function specFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      specFiles(path.join(dir, e.name), out);
    } else if (e.name.endsWith('.spec.ts')) out.push(path.join(dir, e.name));
  }
  return out;
}
const files = specFiles(E2E).sort();
if (!files.length) die('no *.spec.ts under ' + E2E);

const CODE_RE = /([A-Z]-[A-Z]+-\d+\.R\d+)/;

const cases = [];          // { file, name, requirement|null, skip|null, source: 'generated'|'written' }
const dynamic = [];        // titles built at run time, so a static read cannot name their case

for (const abs of files) {
  const rel = path.relative(E2E, abs).split(path.sep).join('/');
  const src = fs.readFileSync(abs, 'utf8');

  /* a generated file carries its rows as data; read them, so a row's recorded gap is the
     skip the runner will apply */
  const rowsMatch = src.match(/const ROWS = (\[[\s\S]*?\]) as any\[\];/);
  if (rowsMatch) {
    let rows;
    try { rows = JSON.parse(rowsMatch[1]); } catch (e) { die(rel + ': ROWS is not valid JSON: ' + e.message); }
    if (!Array.isArray(rows)) die(rel + ': ROWS is not an array');
    for (const r of rows) {
      if (!r.code) die(rel + ': a row has no code');
      cases.push({
        file: rel,
        name: r.code + ' · ' + r.kind + (r.skip ? ' · recorded gap' : ''),
        requirement: r.code,
        skip: r.skip || null,
        kind: r.kind,
        source: 'generated',
      });
    }
    continue;
  }

  /* a hand-written file declares its cases as test('...'), test.fixme('...') or test.skip('...').
     A title concatenated from a variable cannot be read statically: count it, say so.
     A case whose body calls test.skip(condition, reason) gates itself at runtime on something the
     parser cannot evaluate (a module that may not be in this build, an account, a feature flag).
     The runner applies that skip, so the case is not runnable and must not be counted as if it
     were: a tool that answers «can this run?» with «yes» because it only read the title is
     answering a different question. */
  const re = /\btest(\.fixme|\.skip)?\(\s*(['"])((?:\\.|(?!\2)[\s\S])*?)\2/g;
  const marks = [...src.matchAll(re)];
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i];
    const form = m[1] || '';
    const title = m[3];
    if (title.includes("' +") || title.includes('" +')) { dynamic.push({ file: rel, title }); continue; }
    const code = (title.match(CODE_RE) || [])[1] || null;
    const body = src.slice(m.index, i + 1 < marks.length ? marks[i + 1].index : src.length);
    /* A build-presence probe is different from an environment guard. test.skip(!hasSeller()) asks
       whether this run has an account, which is a configuration fact; test.skip(!(await moduleHere()))
       asks whether the screen exists in this build, and when it does not the case can never run.
       Only the second is a skip the map must honour: counting it as runnable is the tool answering
       «can this run?» from the title alone. */
    const gate = body.match(/test\.(skip|fixme)\([^;]{0,400}?\bmoduleHere\(/);
    let skip = form === '.fixme' ? 'marked fixme: not written' : null;
    /* A probe is only a reason not to run when the thing it probes for is absent from the build.
       moduleHere() looks for the marker the module mounts; if the build carries that marker the
       gate can be satisfied and the case is runnable. Reading the probe against the build is the
       difference between "this cannot run" and "this did not run in the session I tried". */
    const probeMarkers = [...src.matchAll(/\[data-([a-z-]+)=["']([^"']+)["']\]/g)].map((m) => m[1] + '="' + m[2] + '"');
    const probeSatisfiable = BUILD.includes('data-crmfree') || probeMarkers.some((m) => BUILD.includes(m));
    if (!skip && gate && !probeSatisfiable) skip = 'gated on a screen this build does not have (moduleHere probe inside the case), so it does not run here';
    cases.push({
      file: rel,
      name: title,
      requirement: code,
      skip,
      source: 'written',
    });
  }
  /* a describe-level fixme block: test.fixme(true, '...') with no title is a file-level skip */
  if (/test\.fixme\(\s*(true|!)/.test(src) && !cases.some((c) => c.file === rel)) {
    dynamic.push({ file: rel, title: '(file-level fixme)' });
  }
}

if (!cases.length) die('read ' + files.length + ' spec files and found no cases — refusing to write a map');

/* ---------- per requirement ---------- */

const byReq = new Map();
for (const c of cases) {
  if (!c.requirement) continue;
  if (!byReq.has(c.requirement)) byReq.set(c.requirement, []);
  byReq.get(c.requirement).push(c);
}

const reasonOf = (skip) => String(skip)
  .replace(/ for [A-Z]-[A-Z]+-\d+\.R\d+$/, '')
  .replace(/:.*$/, '');

const out = [];
const reasonTally = new Map();
for (const r of REQS) {
  const mine = byReq.get(r.id) || [];
  const runnable = mine.filter((c) => !c.skip);
  let status;
  if (runnable.length) status = 'covered';
  else if (mine.length) status = 'partial';
  else status = 'none';

  let state = status === 'covered' ? 'covered' : status === 'partial' ? 'blocked' : 'none';
  /* deferred first: a row in the out-of-scope bucket is not counted as untestable even when it
     has no runnable case, because the reason is a decision about the phase, not the product */
  if (DEFERRED[r.id]) state = 'out-of-scope';
  else if (state !== 'covered' && REGISTER[r.id]) state = 'not-testable';
  if (state === 'none' && !HOOK_CODES.has(r.id)) state = 'no-hook';

  if (state === 'blocked') {
    const tally = new Map();
    for (const c of mine) { const k = reasonOf(c.skip); tally.set(k, (tally.get(k) || 0) + 1); }
    const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
    reasonTally.set(top[0], (reasonTally.get(top[0]) || 0) + 1);
  }

  out.push({
    id: r.id,
    name: r.name,
    module: r.module,
    area: r.area,
    inJson: true,
    inSuite: mine.length > 0,
    status,
    state,
    reason: state === 'out-of-scope' ? DEFERRED[r.id]
      : state === 'not-testable' ? REGISTER[r.id]
      : (state === 'blocked' ? reasonOf(mine[0].skip) : null),
    cases: mine.map((c) => ({ file: c.file, name: c.name, kind: c.kind || null, skip: c.skip, source: c.source })),
  });
}

/* ---------- the harness register ---------- */

/* Some cases in the suite name no requirement on purpose: they prove the site is reachable, a
   role's screens render, or a piece of UI that no requirement in the atomic set states. Those
   are registered here by file and exact title with the reason written down, so a reader can
   tell "this asserts nothing a requirement covers, and here is why" from "this row forgot its
   code". A registered title that is no longer in the tree is a failure, not a silent no-op. */
const harnessFile = path.join(E2E, 'harness-cases.json');
const REGISTERED = [];
if (fs.existsSync(harnessFile)) {
  const raw = readJson(harnessFile, 'harness-cases.json');
  const list = Array.isArray(raw) ? raw : (raw.cases || []);
  if (!Array.isArray(list)) die('harness-cases.json: cases is not an array');
  for (const e of list) {
    if (!e || !e.file || !e.title) die('harness-cases.json: an entry has no file or no title');
    if (typeof e.why !== 'string' || e.why.trim().length < 25) {
      die('harness-cases.json: ' + e.file + ' / ' + e.title + ' has no usable reason. Say what the case asserts and why no requirement carries it.');
    }
    if (!cases.some((c) => c.file === e.file && c.name === e.title)) {
      die('harness-cases.json: ' + e.file + ' has no case titled "' + e.title + '" — a registered case that is gone has to come out of the register');
    }
    REGISTERED.push({ file: e.file, name: e.title, why: e.why });
  }
}
const harness = cases.filter((c) => REGISTERED.some((h) => h.file === c.file && h.name === c.name));

/* a case naming an id that is not in the requirement set: retired (obsolete, to delete) or a
   typo. It is never coverage of a surviving requirement. */
const unknown = cases.filter((c) => c.requirement && !REQ_IDS.has(c.requirement));
/* a case that names neither a requirement nor the harness register is the row that has to be
   dealt with: it is either a missing link or a missing entry with its reason. */
const orphans = cases.filter((c) => !c.requirement && !harness.includes(c));

const counts = {
  reqs_total: REQS.length,
  reqs_in_json: REQS.length,
  /* counted by state, not by status: a deferred row has a runnable case and is still not part
     of this phase, and counting it twice is how a bucket total stops adding up */
  covered: out.filter((r) => r.state === 'covered').length,
  partial: out.filter((r) => r.status === 'partial').length,
  none: out.filter((r) => r.state === 'none').length,
  not_testable: out.filter((r) => r.state === 'not-testable').length,
  out_of_scope: out.filter((r) => r.state === 'out-of-scope').length,
  out_of_scope_ids: out.filter((r) => r.state === 'out-of-scope').map((r) => r.id).sort(),
  /* blocked and not-testable are the two halves of the page's "partial": a requirement either
     has cases that cannot run, or it is deliberately outside this suite. Never both. */
  blocked: out.filter((r) => r.state === 'blocked').length,
  no_hook: out.filter((r) => r.state === 'no-hook').length,
  reqs_only_in_suite: [...new Set(unknown.map((c) => c.requirement))].filter((id) => !REQ_IDS.has(id)).length,
  suite_only_ids: [...new Set(unknown.map((c) => c.requirement))].filter((id) => !REQ_IDS.has(id)).sort(),
  retired_ids_still_named: [...new Set(unknown.map((c) => c.requirement))].filter((id) => RETIRED.has(id)).sort(),
  reqs_only_in_json: out.filter((r) => !r.inSuite).length,
  cases_total: cases.length,
  cases_mapped: cases.filter((c) => c.requirement && REQ_IDS.has(c.requirement)).length,
  cases_runnable: cases.filter((c) => c.requirement && REQ_IDS.has(c.requirement) && !c.skip).length,
  cases_skipped_at_collection: cases.filter((c) => c.requirement && REQ_IDS.has(c.requirement) && c.skip).length,
  orphan_cases: orphans.length,
  harness_cases: harness.length,
  cases_for_unknown_requirement: unknown.length,
  cases_naming_a_retired_id: unknown.filter((c) => RETIRED.has(c.requirement)).length,
  cases_naming_no_requirement: orphans.length,
  dynamic_titles: dynamic.length,
  blocked_by_reason: [...reasonTally.entries()].sort((a, b) => b[1] - a[1]).map(([reason, n]) => ({ reason, requirements: n })),
  requirements_with_no_test: out.filter((r) => r.status === 'none').map((r) => r.id),
};

/* cases that were run and watched, kept separate from cases that can run: the map's covered
   figure is "a case exists and is runnable", which is weaker than "it passed". */
const verifiedFile = path.join(E2E, 'verified-cases.json');
let verified = { cases: [] };
if (fs.existsSync(verifiedFile)) {
  try { verified = JSON.parse(fs.readFileSync(verifiedFile, 'utf8')); } catch (e) { console.warn('verified-cases.json is not valid JSON: ' + e.message); }
}
const verifiedPassed = (verified.cases || []).filter((c) => c.result === 'passed');
const verifiedReqs = new Set(verifiedPassed.map((c) => c.requirement));

const map = {
  generated_at: new Date().toISOString(),
  note: 'harness = a case registered in harness-cases.json that names no requirement because none states what it asserts; covered = at least one case names the requirement and can run; partial = cases name it but every one is skipped at collection, with the reason recorded; none = no case names it. not-testable = deliberately outside this suite, reason in not-testable.json; no-hook = hooks.json has no row, so nothing can be generated. Read from the case files, not from FEATURES.md.',
  generator: 'scripts/coverage.mjs',
  counts: {
    ...counts,
    /* runnable is not the same claim as passed: these two count only the cases that were run
       and watched, from verified-cases.json */
    requirements_verified: verifiedReqs.size,
    cases_verified: verifiedPassed.length,
    cases_verified_failed: (verified.cases || []).filter((c) => String(c.result).startsWith('failed')).length,
  },
  requirements: out,
  cases: cases.map((c) => ({ file: c.file, name: c.name, requirement: c.requirement, skip: c.skip })),
  orphans: orphans.map((c) => ({ file: c.file, name: c.name })),
  harness: harness.map((c) => ({ file: c.file, name: c.name, why: (REGISTERED.find((h) => h.file === c.file && h.name === c.name) || {}).why })),
  unknown_requirement_cases: unknown.map((c) => ({ file: c.file, name: c.name, requirement: c.requirement, retired: RETIRED.has(c.requirement) })),
  dynamic_titles: dynamic,
};

/* ---------- write ---------- */

const mapFile = path.join(E2E, 'test_map.json');
const mdFile = path.join(E2E, 'coverage.md');
const jsonFile = path.join(E2E, 'coverage', 'coverage.json');

const md = [];
md.push('# Coverage — one line per requirement\n');
md.push('Generated by `scripts/coverage.mjs` at ' + map.generated_at + '. ' + counts.reqs_total + ' requirements.\n');
md.push('| state | requirements |\n| --- | --- |');
md.push('| covered: a case names it and can run | ' + counts.covered + ' |');
md.push('| of those, verified: the case was run and watched to pass | ' + verifiedReqs.size + ' |');
md.push('| blocked: cases name it, every one skipped at collection | ' + counts.blocked + ' |');
md.push('| none: no case names it (' + counts.no_hook + ' of them have no hook row either) | ' + counts.none + ' |');
md.push('| not-testable, with a written reason | ' + counts.not_testable + ' |');
md.push('\nA requirement with no hook row has nothing to generate from and no case names it, so it is counted once, under none.');
md.push('\nCase rows: ' + counts.cases_total + ' · naming a surviving requirement ' + counts.cases_mapped +
  ' (' + counts.cases_runnable + ' runnable, ' + counts.cases_skipped_at_collection + ' skipped at collection) · naming a retired id ' +
  counts.cases_naming_a_retired_id + ' · naming no requirement ' + counts.cases_naming_no_requirement +
  ' (' + counts.harness_cases + ' harness, registered with a reason, ' + counts.orphan_cases + ' unregistered).\n');
md.push('## Blocked, by the reason the case records\n');
md.push('| reason | requirements |\n| --- | --- |');
for (const b of counts.blocked_by_reason) md.push('| ' + b.reason + ' | ' + b.requirements + ' |');
md.push('\n## By module\n');
md.push('| module | requirements | covered | blocked | none | not-testable |\n| --- | --- | --- | --- | --- | --- |');
for (const mod of [...new Set(REQS.map((r) => r.module))].sort()) {
  const mine = out.filter((r) => r.module === mod);
  md.push('| ' + mod + ' | ' + mine.length + ' | ' + mine.filter((r) => r.state === 'covered').length + ' | ' +
    mine.filter((r) => r.state === 'blocked').length + ' | ' + mine.filter((r) => r.state === 'none').length + ' | ' +
    mine.filter((r) => r.state === 'not-testable').length + ' |');
}
md.push('\n## Every requirement\n');
md.push('| id | state | cases | what the case records |\n| --- | --- | --- | --- |');
for (const r of out) {
  const why = r.state === 'not-testable' ? r.reason : (r.reason || '');
  md.push('| ' + r.id + ' | ' + r.state + ' | ' + r.cases.length + ' | ' + String(why).replace(/\|/g, '/') + ' |');
}
if (counts.suite_only_ids.length) {
  md.push('\n## Case files naming an id that is not a surviving requirement\n');
  for (const id of counts.suite_only_ids) md.push('- ' + id + (RETIRED.has(id) ? ' (retired: the case is obsolete and should be deleted)' : ' (unknown id)'));
}
if (harness.length) {
  md.push('\n## Harness and setup cases, with the reason each is not a requirement case\n');
  md.push('| file | case | why it names no requirement |\n| --- | --- | --- |');
  for (const h of harness) {
    const why = (REGISTERED.find((r) => r.file === h.file && r.name === h.name) || {}).why || '';
    md.push('| ' + h.file + ' | ' + String(h.name).replace(/\|/g, '/') + ' | ' + String(why).replace(/\|/g, '/') + ' |');
  }
}
if (dynamic.length) {
  md.push('\n## Titles this reader cannot resolve\n');
  for (const d of dynamic) md.push('- ' + d.file + ': ' + d.title);
}

if (CHECK) {
  /* generated_at moves on every run by design: compare everything else */
  const strip = (o) => { const c = JSON.parse(JSON.stringify(o)); delete c.generated_at; return JSON.stringify(c); };
  let same = false;
  if (fs.existsSync(mapFile)) {
    try { same = strip(JSON.parse(fs.readFileSync(mapFile, 'utf8'))) === strip(map); } catch { same = false; }
  }
  if (!same) { console.error('coverage: test_map.json does not match the case files — run node scripts/coverage.mjs'); process.exit(2); }
  console.log('coverage: test_map.json matches the case files (ignoring generated_at)');
} else {
  fs.mkdirSync(path.dirname(jsonFile), { recursive: true });
  fs.writeFileSync(mapFile, JSON.stringify(map, null, 2) + '\n');
  fs.writeFileSync(jsonFile, JSON.stringify(map.counts, null, 2) + '\n');
  fs.writeFileSync(mdFile, md.join('\n') + '\n');
  console.log('coverage: ' + counts.reqs_total + ' requirements · covered ' + counts.covered + ' · blocked ' +
    counts.blocked + ' · not-testable ' + counts.not_testable + ' · out-of-scope ' + counts.out_of_scope +
    ' · none ' + counts.none + ' · no-hook ' + counts.no_hook +
    ' (covered + blocked + not-testable + out-of-scope + none = ' +
    (counts.covered + counts.blocked + counts.not_testable + counts.out_of_scope + counts.none) + ')');
  console.log('coverage: ' + counts.cases_total + ' case rows · ' + counts.cases_mapped + ' name a surviving requirement (' +
    counts.cases_runnable + ' runnable) · ' + counts.cases_naming_a_retired_id + ' name a retired id · ' +
    counts.cases_naming_no_requirement + ' name no requirement (' + counts.harness_cases + ' harness, ' + counts.orphan_cases + ' unregistered)');
  for (const b of counts.blocked_by_reason) console.log('  ' + String(b.requirements).padStart(4) + '  ' + b.reason);
  console.log('coverage: wrote test_map.json, coverage.md, coverage/coverage.json');
}
