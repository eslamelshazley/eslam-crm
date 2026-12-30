#!/usr/bin/env node
/* ============================================================================
   tools/bump-build.mjs  -  one build stamp, written everywhere, checked in one
   place. LLD-1301 (and the LLD-987 / A-SHELL-07.R1 reload loop it protects).
   ----------------------------------------------------------------------------
   The rule: A-SHELL-07.R1 reloads the app once when the build the page carries
   differs from the build the device stored. That only works if every stamp in
   the repo agrees, and the module split added places where a version can go
   stale:

     index.html       window.CRM_BUILD="..."   and a ?v= on every local script and stylesheet
     status.html      window.CRM_BUILD="..."   and a ?v= on its stylesheet
     sw.js            const BUILD = '...'
     e2e/requirements.json   "build": "..."    the requirements set the cases are written against

   README-BUILD.txt line 7 named three of those (index.html's CRM_BUILD, sw.js's
   BUILD and index.html's ?v=). status.html is the fourth place LLD-1301 warns
   about and the written rule does not mention it; e2e/requirements.json is the
   fifth, and it is the one that has drifted before, because nothing read it.

   Usage, from the repo root:

     node tools/bump-build.mjs                  check, print the table, exit 1 on any disagreement
     node tools/bump-build.mjs --check          the same, said out loud (this is the case)
     node tools/bump-build.mjs 20261230-0698    write that build everywhere, then check

   What counts as a stamp:
     - window.CRM_BUILD in any root .html
     - every ?v= on a local .js or .css in any root .html
     - the BUILD constant in sw.js
     - the top-level "build" field in e2e/requirements.json
     - a local .js or .css in a root .html with no ?v= at all is a failure too,
       because a new module added by the split would then be cached forever

   Every write preserves the file's own bytes around the stamp: a leading BOM,
   the line endings, and whether the file ended with a newline. e2e/requirements.json
   ends without one today, so adding one would be a change nobody asked for.

   No dependencies. Reads and writes only the files it names.
   ========================================================================= */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SW = 'sw.js';
const REQ_JSON = 'e2e/requirements.json';

/* assumption: only the root .html files are page stamps, because builds/<stamp>/
   holds archived snapshots that must keep their own number; walking them would
   make every check fail forever. */
const HTML = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

const V_RE = /\?v=([0-9A-Za-z._-]+)/g;
const BUILD_RE = /window\.CRM_BUILD\s*=\s*"([^"]*)"/;
const SW_RE = /const\s+BUILD\s*=\s*'([^']*)'/;
const JSON_BUILD_RE = /"build"\s*:\s*"([^"]*)"/;
const ASSET_RE = /<(script|link)\b[^>]*?\b(src|href)\s*=\s*"([^"]+)"/g;

/* ---- reading and writing without touching the bytes around the stamp ---- */
function readRaw(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return null;
  const buf = fs.readFileSync(p);
  const bom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  let text = buf.toString('utf8');
  if (bom) text = text.replace(/^\uFEFF/, '');
  const m = text.match(/(\r?\n)$/);
  return { text: m ? text.slice(0, -m[1].length) : text, end: m ? m[1] : '', bom, path: p };
}

function writeRaw(file, body, raw) {
  fs.writeFileSync(raw.path, (raw.bom ? '\uFEFF' : '') + body + raw.end);
}

/* ---- the stamps ---- */
function stamps() {
  const out = [];
  for (const file of HTML) {
    const raw = readRaw(file);
    if (!raw) continue;
    raw.text.split('\n').forEach((line, i) => {
      const m = line.match(BUILD_RE);
      if (m) out.push({ file, line: i + 1, kind: 'CRM_BUILD', value: m[1] });
      let v;
      V_RE.lastIndex = 0;
      while ((v = V_RE.exec(line)) !== null) out.push({ file, line: i + 1, kind: '?v=', value: v[1] });
    });
  }
  const sw = readRaw(SW);
  if (sw) {
    sw.text.split('\n').forEach((line, i) => {
      const m = line.match(SW_RE);
      if (m) out.push({ file: SW, line: i + 1, kind: 'BUILD', value: m[1] });
    });
  }
  const rq = readRaw(REQ_JSON);
  if (rq) {
    rq.text.split('\n').forEach((line, i) => {
      const m = line.match(JSON_BUILD_RE);
      if (m) out.push({ file: REQ_JSON, line: i + 1, kind: 'JSON build', value: m[1] });
    });
  }
  return out;
}

/* every local script and stylesheet must carry the stamp */
function unstamped() {
  const out = [];
  for (const file of HTML) {
    const raw = readRaw(file);
    if (!raw) continue;
    raw.text.split('\n').forEach((line, i) => {
      let m;
      ASSET_RE.lastIndex = 0;
      while ((m = ASSET_RE.exec(line)) !== null) {
        const url = m[3];
        if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) continue;
        if (!/\.(js|css)$/i.test(url.split('?')[0])) continue;
        if (url.indexOf('?v=') < 0) out.push({ file, line: i + 1, url });
      }
    });
  }
  return out;
}

/* other generated artifacts carry a build of their own and are allowed to lag;
   they are listed as info, never as a failure. */
function infoBuilds() {
  const out = [];
  const files = ['code_map.json', 'requirements.json']
    .concat(fs.existsSync(path.join(ROOT, 'e2e')) ? fs.readdirSync(path.join(ROOT, 'e2e')).filter((f) => f.endsWith('.json')).map((f) => 'e2e/' + f) : []);
  for (const file of files) {
    if (file === REQ_JSON) continue;
    const raw = readRaw(file);
    if (!raw) continue;
    const m = raw.text.match(JSON_BUILD_RE);
    if (m) out.push({ file, value: m[1] });
  }
  return out;
}

function buildOf(all) {
  /* assumption: index.html's CRM_BUILD is the one true build, because the rule
     does not say which of the stamps wins when they disagree and the reload in
     index.html's own build block already treats that value as the page's own. */
  const idx = all.find((s) => s.file === 'index.html' && s.kind === 'CRM_BUILD');
  return idx ? idx.value : (all[0] ? all[0].value : '');
}

function check() {
  const all = stamps();
  const build = buildOf(all);
  const bad = all.filter((s) => s.value !== build);
  const miss = unstamped();
  const counts = {};
  for (const s of all) counts[s.file] = (counts[s.file] || 0) + 1;
  return { build, all, bad, miss, counts, info: infoBuilds(), ok: build !== '' && bad.length === 0 && miss.length === 0 };
}

function report(r) {
  const pad = (v, n) => String(v).padEnd(n, ' ');
  console.log('build in index.html: ' + (r.build || '(none found)'));
  console.log(pad('file', 24) + pad('line', 6) + pad('kind', 12) + 'value');
  for (const s of r.all) {
    console.log(pad(s.file, 24) + pad(s.line, 6) + pad(s.kind, 12) + s.value + (s.value === r.build ? '' : '   <-- out of step'));
  }
  for (const m of r.miss) console.log(m.file + ':' + m.line + '  ' + m.url + '   <-- no ?v=');
  const breakdown = Object.keys(r.counts).map((f) => f + ' ' + r.counts[f]).join(', ');
  if (r.info.length) {
    const lag = r.info.filter((x) => x.value !== r.build);
    if (lag.length) console.log('info: generated artifacts on their own build, not enforced: ' + lag.map((x) => x.file + ' ' + x.value).join(', '));
  }
  console.log(r.ok
    ? 'OK: ' + r.all.length + ' stamps agree (' + breakdown + ')'
    : 'FAIL: ' + r.bad.length + ' out of step, ' + r.miss.length + ' without a stamp (' + breakdown + ')');
  return r.ok;
}

/* ---- writing ---- */
function writeHtml(file, next) {
  const raw = readRaw(file);
  if (!raw) return false;
  const body = raw.text
    .replace(/window\.CRM_BUILD\s*=\s*"[^"]*"/g, 'window.CRM_BUILD="' + next + '"')
    .replace(/\?v=[0-9A-Za-z._-]+/g, '?v=' + next);
  if (body === raw.text) return false;
  writeRaw(file, body, raw);
  console.log('wrote ' + file);
  return true;
}

function writeSw(next) {
  const raw = readRaw(SW);
  if (!raw) return false;
  const body = raw.text.replace(/const\s+BUILD\s*=\s*'[^']*'/, "const BUILD = '" + next + "'");
  if (body === raw.text) return false;
  writeRaw(SW, body, raw);
  console.log('wrote ' + SW);
  return true;
}

/* The JSON is a generated 300KB document: replace the one top-level value in
   place, then prove the result still parses before it is written. A rewrite
   that broke the parse would take the status page down, so the fallback is a
   parse-and-set that keeps the file's own indent. */
function writeReqJson(next) {
  const raw = readRaw(REQ_JSON);
  if (!raw) return false;
  const m = raw.text.match(JSON_BUILD_RE);
  if (!m) return false;
  if (m[1] === next) return false;
  const body = raw.text.replace(JSON_BUILD_RE, '"build": "' + next + '"');
  let parsed = null;
  try { parsed = JSON.parse(body); } catch (e) { parsed = null; }
  if (parsed && parsed.build === next) {
    writeRaw(REQ_JSON, body, raw);
    console.log('wrote ' + REQ_JSON);
    return true;
  }
  let obj = null;
  try { obj = JSON.parse(raw.text); } catch (e) { console.error('cannot read ' + REQ_JSON + ': ' + e.message); return false; }
  obj.build = next;
  const indent = (raw.text.match(/\n( +)"/) || [null, ' '])[1];
  const rebuilt = JSON.stringify(obj, null, indent);
  try { if (JSON.parse(rebuilt).build !== next) throw new Error('value did not take'); } catch (e) { console.error('refusing to write ' + REQ_JSON + ': ' + e.message); return false; }
  writeRaw(REQ_JSON, rebuilt, raw);
  console.log('wrote ' + REQ_JSON + ' (rebuilt, indent kept)');
  return true;
}

function write(next) {
  let touched = 0;
  for (const file of HTML) if (writeHtml(file, next)) touched++;
  if (writeSw(next)) touched++;
  if (writeReqJson(next)) touched++;
  if (!touched) console.log('nothing to write');
  return touched;
}

const arg = process.argv[2] || '';
if (arg && arg !== '--check') {
  if (!/^[0-9A-Za-z._-]{4,}$/.test(arg)) {
    console.error('not a build stamp: ' + arg);
    process.exit(2);
  }
  write(arg);
}
process.exit(report(check()) ? 0 : 1);
