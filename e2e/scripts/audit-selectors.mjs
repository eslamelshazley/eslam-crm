/* scripts/audit-selectors.mjs — every selector the suite names, checked against the app.

   Run from e2e/ :
     node scripts/audit-selectors.mjs                    # against the app in this tree
     node scripts/audit-selectors.mjs --app ../app-0718  # against another copy of the app files

   Why this exists: one stale name (#login, where the app has #screen-login) cost a run and
   about 300 cases, and there are far more selectors than anyone can eyeball. This reads every
   selector literal in helpers.ts, fixtures.ts, hook-runner.ts and every *.spec.ts, resolves it
   against the ids, data-testids, classes and data-attributes the app files actually carry, and
   prints every one that names something the app does not have, with file and line.

   It is a static check: it cannot see an element that is only rendered after a click, so a
   miss means "the name is not in the app at all", which is the class of bug worth catching.
   A hit means the name exists somewhere in the app source, not that it is on the screen the
   case opens. Both limits are the honest ones for a check with no browser.
*/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const E2E = path.resolve(HERE, '..');
const argApp = process.argv.indexOf('--app');
const APP = argApp > -1 ? path.resolve(process.argv[argApp + 1]) : path.resolve(E2E, '..');

function die(msg) { console.error('audit-selectors: ' + msg); process.exit(1); }

if (!fs.existsSync(path.join(APP, 'app.js'))) die('no app.js in ' + APP + ' — point --app at a directory that holds the app files');
const appFiles = fs.readdirSync(APP).filter((f) => /\.(js|html|css)$/.test(f) && !/^(sw|vendor-.*)\.js$/.test(f));
if (!appFiles.length) die('no app files in ' + APP);
let app = '';
for (const f of appFiles) app += '\n' + fs.readFileSync(path.join(APP, f), 'utf8');

/* ---------- what the app carries ---------- */

const IDS = new Set();
const TESTIDS = new Set();
const CLASSES = new Set();
const ATTRS = new Set();
for (const m of app.matchAll(/\bid="([^"<>${}]+)"/g)) IDS.add(m[1]);
for (const m of app.matchAll(/\bid='([^'<>${}]+)'/g)) IDS.add(m[1]);
for (const m of app.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) IDS.add(m[1]);
for (const m of app.matchAll(/(?:querySelector|closest)\(\s*['"]#([A-Za-z0-9_-]+)['"]/g)) IDS.add(m[1]);
for (const m of app.matchAll(/\.id\s*=\s*['"]([^'"<>${}]+)['"]/g)) IDS.add(m[1]);
for (const m of app.matchAll(/setAttribute\(\s*['"]id['"]\s*,\s*['"]([^'"<>${}]+)['"]/g)) IDS.add(m[1]);
for (const m of app.matchAll(/setAttribute\(\s*['"]data-testid['"]\s*,\s*['"]([^'"<>${}]+)['"]/g)) TESTIDS.add(m[1]);
/* an id built in a template ("${p}-name") is real at run time: keep its literal tail */
const ID_TAILS = new Set();
const ID_HEADS = new Set();
for (const m of app.matchAll(/id="'\s*\+[^+]*\+\s*'([^']+)"/g)) { const t = m[1]; if (t.length > 1) ID_TAILS.add(t); }
const TID_HEADS = new Set();
for (const m of app.matchAll(/\bid="([^"]*\$\{[^}]*\}[^"]*)"/g)) { const h = m[1].split('${')[0]; if (h.length > 2) ID_HEADS.add(h); }
for (const m of app.matchAll(/data-testid="([^"]*\$\{[^}]*\}[^"]*)"/g)) { const h = m[1].split('${')[0]; if (h.length > 2) TID_HEADS.add(h); }
for (const m of app.matchAll(/\bid="([^"]*\$\{[^}]*\}[^"]*)"/g)) {
  const tail = m[1].replace(/^.*\}/, '');
  if (tail.length > 2) ID_TAILS.add(tail);
}
for (const m of app.matchAll(/data-testid="([^"<>${}]+)"/g)) TESTIDS.add(m[1]);
for (const m of app.matchAll(/data-testid='([^'<>${}]+)'/g)) TESTIDS.add(m[1]);
for (const m of app.matchAll(/data-testid=([A-Za-z0-9_-]+)/g)) TESTIDS.add(m[1]);
for (const m of app.matchAll(/class="([^"]*)"/g)) m[1].split(/[^A-Za-z0-9_-]+/).filter((c) => c.length > 1).forEach((c) => CLASSES.add(c));
for (const m of app.matchAll(/classList\.add\(['"]([^'"]+)['"]\)/g)) CLASSES.add(m[1]);
for (const m of app.matchAll(/\.([a-z][a-z0-9-]{2,})\{/g)) CLASSES.add(m[1]);
for (const m of app.matchAll(/\b(data-[a-z-]+)=/g)) ATTRS.add(m[1]);

/* ---------- what the suite names ---------- */

const SKIP_DIRS = new Set(['node_modules', 'e2e-report', 'test-results', 'playwright-report', 'coverage', '.git', 'req/gen']);
function sources(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) sources(path.join(dir, e.name), out); }
    else if (/\.(ts|mjs)$/.test(e.name) && e.name !== 'audit-selectors.mjs') out.push(path.join(dir, e.name));
  }
  return out;
}
const files = sources(E2E).sort();
if (!files.length) die('no suite files found under ' + E2E);

/* a selector literal: a quoted string that starts like one, or a compound that contains one */
const LOOKS_LIKE = /(^|[\s>+~,])([#.[][^\s'"`,)]*)/;

function lineOf(src, index) { return src.slice(0, index).split('\n').length; }

/** The parts of one selector worth checking: ids, testids, classes, attributes. */
function parts(sel) {
  const out = [];
  for (const raw of sel.split(/[\s>,]+/).flatMap((x) => x.replace(/([.#\[])/g, ' $1').split(' '))) {
    let p = raw.trim();
    if (!p) continue;
    p = p.replace(/\$\{[^}]*\}/g, '*');           // a template hole
    p = p.replace(/["']/g, '');
    p = p.replace(/:(visible|hidden|first|last|nth-[a-z-]+(\([^)]*\))?)$/i, '');
    if (!p || p[0] === ':' || /^\[?\$?\{/.test(p) || p.indexOf('(') >= 0) continue;
    if (p[0] === '#') out.push({ kind: 'id', name: p.slice(1) });
    else if (p.startsWith('[data-testid=')) out.push({ kind: 'testid', name: p.replace(/^\[data-testid=/, '').replace(/\]$/, '') });
    else if (p.startsWith('[id^=')) out.push({ kind: 'idprefix', name: p.replace(/^\[id\^=/, '').replace(/\]$/, '') });
    else if (/^\[[a-z-]+=/.test(p) || /^\[[a-z-]+$/.test(p)) out.push({ kind: 'attr', name: p.replace(/^\[/, '').replace(/\]$/, '') });
    else if (p[0] === '.') out.push({ kind: 'class', name: p.slice(1) });
    /* a bare tag or pseudo-class is not worth checking */
  }
  return out;
}

function has(kind, name) {
  const n = String(name).replace(/[-_]\d+$/, '');         // #save-3 -> save
  const star = n.indexOf('*') >= 0;
  const base = n.replace(/\*.*$/, '').replace(/-$/, '');
  const starts = (set) => { for (const v of set) if (v === n || (star && v.startsWith(base)) || (!star && base && v.startsWith(base + '-'))) return true; return false; };
  if (kind === 'id') {
    if (IDS.has(n) || (star && starts(IDS)) || (base && starts(IDS))) return true;
    const tail = n.slice(n.lastIndexOf('-') + 1);
    if (tail.length > 2 && ID_TAILS.has('-' + tail)) return true;   // "${p}-name" makes la-name real
    for (const h of ID_HEADS) if (n.startsWith(h) || h.startsWith(n)) return true;  // f-status- builds f-status-3
    return false;
  }
  if (kind === 'idprefix') { if (starts(IDS)) return true; for (const h of ID_HEADS) if (h.startsWith(n)) return true; return false; }
  if (kind === 'testid') {
    if (TESTIDS.has(n) || (star && starts(TESTIDS)) || (base && starts(TESTIDS))) return true;
    for (const h of TID_HEADS) if (n.startsWith(h) || h.startsWith(n)) return true;
    return false;
  }
  if (kind === 'class') return CLASSES.has(n) || (star && starts(CLASSES)) || (base && starts(CLASSES));
  if (kind === 'attr') {
    const a = String(name).split('=')[0];
    if (!a.startsWith('data-')) return app.indexOf(a + '=') >= 0;
    return ATTRS.has(a);
  }
  return true;
}

const misses = [];
const checked = new Set();
let total = 0;

for (const abs of files) {
  const rel = path.relative(E2E, abs).split(path.sep).join('/');
  const src = fs.readFileSync(abs, 'utf8');
  const seen = new Set();

  const scan = (sel, index) => {
    if (!sel || !LOOKS_LIKE.test(sel)) return;
    if (/^https?:/.test(sel) || sel.includes('sb-')) return;
    if (sel === '.env') return;
    if (/^\.\.?\//.test(sel)) return;                       // an import path
    if (/\.(ts|mjs|js|json|html|css|png|md)$/.test(sel)) return;
    if (!/[#.[]/.test(sel)) return;
    for (const p of parts(sel)) {
      total++;
      if (has(p.kind, p.name)) continue;
      const key = rel + '|' + sel + '|' + p.name;
      if (seen.has(key)) continue;
      seen.add(key);
      misses.push({ file: rel, line: lineOf(src, index), selector: sel, missing: p.kind + ' ' + p.name });
    }
  };

  /* quoted literals */
  for (const m of src.matchAll(/(['"`])((?:\\.|(?!\1)[^\\\n]){1,160})\1/g)) scan(m[2], m.index);

  /* field(page, index, 'key') builds '#<key>-<index>' */
  for (const m of src.matchAll(/field\([^,]+,\s*[^,]+,\s*'([^']+)'/g)) {
    total++;
    if (!has('id', m[1] + '-*')) misses.push({ file: rel, line: lineOf(src, m.index), selector: "field(..., '" + m[1] + "')", missing: 'id ' + m[1] + '-*' });
  }
}

/* the same literal in the same file is one finding, whatever line it is on */
const dedup = [];
const seenFinding = new Set();
for (const m of misses) {
  const k = m.file + '|' + m.selector + '|' + m.missing;
  if (seenFinding.has(k)) continue;
  seenFinding.add(k);
  dedup.push(m);
}
dedup.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);

const byMissing = new Map();
for (const m of dedup) byMissing.set(m.missing, (byMissing.get(m.missing) || 0) + 1);

console.log('audit-selectors: ' + APP);
console.log('audit-selectors: app carries ' + IDS.size + ' ids, ' + TESTIDS.size + ' data-testids, ' + CLASSES.size + ' classes');
console.log('audit-selectors: ' + files.length + ' suite files, ' + total + ' selector parts checked, ' + dedup.length + ' name something the app does not have');
for (const [k, n] of [...byMissing.entries()].sort((a, b) => b[1] - a[1])) console.log('  ' + String(n).padStart(4) + '  ' + k);
console.log('');
for (const m of dedup) console.log(m.file + ':' + m.line + '  ' + m.selector + '   ->  missing ' + m.missing);

fs.mkdirSync(path.join(E2E, 'coverage'), { recursive: true });
fs.writeFileSync(path.join(E2E, 'coverage', 'selector-audit.json'), JSON.stringify({
  app: APP, app_files: appFiles.length, ids: IDS.size, testids: TESTIDS.size, classes: CLASSES.size,
  checked: total, misses: dedup,
}, null, 2) + '\n');

if (dedup.length) process.exitCode = 0;   /* a list, not a gate: the report is the point */
