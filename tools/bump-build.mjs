#!/usr/bin/env node
/* ============================================================================
   tools/bump-build.mjs  -  one build stamp, written everywhere, checked in one
   place. LLD-1301 (and the LLD-987 / A-SHELL-07.R1 reload loop it protects).
   ----------------------------------------------------------------------------
   The rule: A-SHELL-07.R1 reloads the app once when the build the page carries
   differs from the build the device stored. That only works if every stamp in
   the repo agrees, and the module split added places where a version can go
   stale:

     index.html:15    window.CRM_BUILD="20261230-0695"
     status.html:7    window.CRM_BUILD="20261230-0695"
     sw.js:4          const BUILD = '20261230-0695'
     index.html       sixteen ?v= on the script and stylesheet tags
     status.html      one ?v= on styles.css

   README-BUILD.txt line 7 names three of those (index.html's CRM_BUILD, sw.js's
   BUILD and index.html's ?v=). status.html is the fourth place LLD-1301 warns
   about and the written rule does not mention it, so a build can ship with
   status.html pinned to the previous number and nothing says so.

   Usage, from the repo root:

     node tools/bump-build.mjs                  check, print the table, exit 1 on any disagreement
     node tools/bump-build.mjs --check          the same, said out loud (this is the case)
     node tools/bump-build.mjs 20261230-0696    write that build everywhere, then check

   What counts as a stamp:
     - window.CRM_BUILD in any root .html
     - the BUILD constant in sw.js
     - every ?v= on a local .js or .css in any root .html
     - a local .js or .css in a root .html with no ?v= at all is a failure too,
       because a new module added by the split would then be cached forever

   No dependencies. Reads and writes only the files it names.
   ========================================================================= */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SW = 'sw.js';
/* assumption: only the root .html files are stamps, because builds/<stamp>/
   holds archived snapshots that must keep their own number; walking them would
   make every check fail forever. */
const HTML = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
const V_RE = /\?v=([0-9A-Za-z._-]+)/g;
const BUILD_RE = /window\.CRM_BUILD\s*=\s*"([^"]*)"/;
const SW_RE = /const\s+BUILD\s*=\s*'([^']*)'/;
const ASSET_RE = /<(script|link)\b[^>]*?\b(src|href)\s*=\s*"([^"]+)"/g;

function lines(file) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf8').split('\n');
}

function stamps() {
  const out = [];
  for (const file of HTML) {
    const L = lines(file);
    if (!L) continue;
    L.forEach((line, i) => {
      const m = line.match(BUILD_RE);
      if (m) out.push({ file, line: i + 1, kind: 'CRM_BUILD', value: m[1] });
      let v;
      V_RE.lastIndex = 0;
      while ((v = V_RE.exec(line)) !== null) {
        out.push({ file, line: i + 1, kind: '?v=', value: v[1] });
      }
    });
  }
  const S = lines(SW);
  if (S) {
    S.forEach((line, i) => {
      const m = line.match(SW_RE);
      if (m) out.push({ file: SW, line: i + 1, kind: 'BUILD', value: m[1] });
    });
  }
  return out;
}

/* every local script and stylesheet must carry the stamp */
function unstamped() {
  const out = [];
  for (const file of HTML) {
    const L = lines(file);
    if (!L) continue;
    L.forEach((line, i) => {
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

function buildOf(all) {
  /* assumption: index.html's CRM_BUILD is the one true build, because the rule
     does not say which of the three stamps wins when they disagree and the
     reload in index.html:94-106 already treats that value as the page's own. */
  const idx = all.find((s) => s.file === 'index.html' && s.kind === 'CRM_BUILD');
  return idx ? idx.value : (all[0] ? all[0].value : '');
}

function check() {
  const all = stamps();
  const build = buildOf(all);
  const bad = all.filter((s) => s.value !== build);
  const miss = unstamped();
  return { build, all, bad, miss, ok: build !== '' && bad.length === 0 && miss.length === 0 };
}

function report(r) {
  const pad = (v, n) => String(v).padEnd(n, ' ');
  console.log('build in index.html: ' + (r.build || '(none found)'));
  console.log(pad('file', 18) + pad('line', 6) + pad('kind', 11) + 'value');
  for (const s of r.all) {
    console.log(pad(s.file, 18) + pad(s.line, 6) + pad(s.kind, 11) + s.value + (s.value === r.build ? '' : '   <-- out of step'));
  }
  for (const m of r.miss) {
    console.log(m.file + ':' + m.line + '  ' + m.url + '   <-- no ?v=');
  }
  console.log(r.ok ? 'OK: ' + r.all.length + ' stamps agree' : 'FAIL: ' + r.bad.length + ' out of step, ' + r.miss.length + ' without a stamp');
  return r.ok;
}

function write(next) {
  let touched = 0;
  for (const file of HTML) {
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) continue;
    const before = fs.readFileSync(p, 'utf8');
    const after = before
      .replace(/window\.CRM_BUILD\s*=\s*"[^"]*"/g, 'window.CRM_BUILD="' + next + '"')
      .replace(/\?v=[0-9A-Za-z._-]+/g, '?v=' + next);
    if (after !== before) { fs.writeFileSync(p, after); touched++; console.log('wrote ' + file); }
  }
  const sp = path.join(ROOT, SW);
  if (fs.existsSync(sp)) {
    const before = fs.readFileSync(sp, 'utf8');
    const after = before.replace(/const\s+BUILD\s*=\s*'[^']*'/, "const BUILD = '" + next + "'");
    if (after !== before) { fs.writeFileSync(sp, after); touched++; console.log('wrote ' + SW); }
  }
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
