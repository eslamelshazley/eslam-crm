#!/usr/bin/env node
/* Runs sql/60_permission_matrix.sql - the permission matrix, executed - against a scratch
   database and writes its verdict to e2e/coverage/permission-matrix.json.

   Why a script and not a migration: the harness creates public.pm_results and public.pm(),
   and 0197 dropped both from the deployed schema on purpose so a deploy could not carry a
   test object into production. sql/60 creates them itself when it runs, so the harness needs
   nothing from the build - only a database to run on and a psql to run it with.

   Usage:
     PM_DSN='host=... dbname=... user=... password=...' node e2e/scripts/run-permission-matrix.mjs

   It refuses to run without PM_DSN rather than falling back to the live database, because the
   harness writes a fixture of six accounts and a results table, and a run against live would
   leave both behind.

   What it records: assertions, failed, and every cell that mismatched - the shape LLD-975
   needs. A run with failures is a result, not an error: the row closes with the failures
   named, because a matrix that disagrees with the policies is the finding. */
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const dsn = process.env.PM_DSN || '';
if (!dsn) {
  console.error('PM_DSN is not set. Refusing to run: the harness writes a fixture and a results table, so it needs a scratch database, never live.');
  process.exit(2);
}

const sqlPath = resolve('sql/60_permission_matrix.sql');
const sql = readFileSync(sqlPath, 'utf8');

const run = spawnSync('psql', [dsn, '-v', 'ON_ERROR_STOP=1', '-At', '-F', '\t', '-f', sqlPath], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});

if (run.error) {
  console.error('psql could not start: ' + run.error.message);
  process.exit(3);
}
if (run.status !== 0) {
  console.error('the matrix did not run:\n' + (run.stderr || ''));
  process.exit(4);
}

/* The file's own verdict block prints, in order: the totals, the per-role totals, then the
   mismatched cells. Read them back from the output rather than recomputing anything. */
const lines = (run.stdout || '').split('\n').filter((l) => l.length);
/* psql prints its own command tags (SET, RESET, BEGIN...) around the fixture's role switches,
   so the first line is not the verdict. The verdict's totals line is the first one that is
   exactly two integers separated by a tab; everything before it is psql talking to itself. */
const verdictAt = lines.findIndex((l) => /^\d+\t\d+$/.test(l));
if (verdictAt < 0) {
  console.error('the matrix printed no verdict line (two integers separated by a tab). ' +
    'Refusing to report a run that says nothing. Last lines:\n' + lines.slice(-10).join('\n'));
  process.exit(5);
}
const totals = lines[verdictAt].split('\t');
const out = {
  ran_at: new Date().toISOString(),
  source: 'sql/60_permission_matrix.sql',
  assertions: Number(totals[0] || 0),
  failed: Number(totals[1] || 0),
  by_role: {},
  mismatched: [],
  raw_tail: lines.slice(-40),
};
for (const l of lines.slice(verdictAt + 1)) {
  const p = l.split('\t');
  if (p.length === 3 && /^[A-Z]/.test(p[0]) && /^\d+$/.test(p[1])) out.by_role[p[0]] = { assertions: Number(p[1]), failed: Number(p[2]) };
  else if (p.length >= 4) out.mismatched.push({ cell: p[0], role: p[1], expected: p[2], got: p[3] });
}

const dest = resolve('e2e/coverage/permission-matrix.json');
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, JSON.stringify(out, null, 2) + '\n');

console.log(JSON.stringify({ assertions: out.assertions, failed: out.failed, mismatched: out.mismatched.length, wrote: dest }));
process.exit(out.failed === 0 ? 0 : 1);
