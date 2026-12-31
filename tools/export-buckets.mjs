#!/usr/bin/env node
/* ============================================================================
   tools/export-buckets.mjs  -  the two photo buckets, out of the database's shadow
   LLD-1307 (O-OPS-01.R4).
   ----------------------------------------------------------------------------
   The rule: "O-OPS-01.R4 exports those two buckets on the same schedule as the
   database dump, because a dump carries their metadata and not their bytes."

   The app's dump (crm-export.js) writes the rows, and its own screen says in as
   many words that the storage objects are not in the file. This script is the
   other half: it walks the `resale` and `cil` buckets, downloads every object,
   writes it under the output directory at its own path, and writes a manifest
   that names each object's path, size, type and SHA-256.

   Why a script and not the browser: a unit photo is a few megabytes, and base64
   inside one JSON file doubles it. A hundred units would be a download no phone
   completes and no browser holds in memory. The script streams one object at a
   time to disk and keeps no more than one in memory.

   Usage, from the repo root, in the same sitting as the database dump:

     SUPABASE_URL=https://<ref>.supabase.co \
     SERVICE_ROLE_KEY=<service role key> \
     node tools/export-buckets.mjs --out /backups/2026-12-31

     --out DIR            where the files and manifest.json go (required)
     --buckets a,b        default: resale,cil
     --record             also write one backup_jobs row (kind 'export')
     --dry-run            list and count, download nothing

   The service role key is needed because the buckets are not world-readable and
   a signed URL expires in an hour, which is not a backup. The key is read from
   the environment only: never from a file in the repo, never from an argument,
   because an argument lands in the shell's history and in `ps`.

   Exit status: 0 when every object was written and hashed, 1 when any object
   failed, 2 on a usage or configuration error. A partial export is never
   reported as a whole one: the manifest carries each bucket's state.
   ========================================================================= */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DEFAULT_BUCKETS = ['resale', 'cil'];

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const flag = (name) => process.argv.includes(name);

const OUT = arg('--out');
const BUCKETS = (arg('--buckets') || DEFAULT_BUCKETS.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
const RECORD = flag('--record');
const DRY = flag('--dry-run');

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function die(msg, code = 2) {
  console.error('export-buckets: ' + msg);
  process.exit(code);
}

if (!OUT) die('--out DIR is required');
if (!URL_BASE) die('SUPABASE_URL is not set');
if (!KEY) die('SERVICE_ROLE_KEY is not set (the buckets are private; a signed URL is not a backup)');

const H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
/* the project is named by the first label of the host: <ref>.supabase.co, and a
   harness on 127.0.0.1 answers '127', which is enough to tell one project from another */
const projectRef = (() => { try { return new URL(URL_BASE).host.split('.')[0]; } catch (e) { return URL_BASE; } })();

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

/* One directory of one bucket. A folder comes back with no id and no metadata,
   which is how the storage API distinguishes it from an object. */
async function listPage(bucket, prefix, offset) {
  const res = await fetch(URL_BASE + '/storage/v1/object/list/' + encodeURIComponent(bucket), {
    method: 'POST',
    headers: { ...H, 'content-type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 100, offset, sortBy: { column: 'name', order: 'asc' } })
  });
  if (!res.ok) throw new Error('list ' + bucket + '/' + prefix + ' -> ' + res.status + ' ' + (await res.text()).slice(0, 200));
  return res.json();
}

async function walk(bucket, prefix = '', seen = []) {
  for (let offset = 0; ; offset += 100) {
    const page = await listPage(bucket, prefix, offset);
    for (const e of page) {
      const full = prefix ? prefix + '/' + e.name : e.name;
      if (!e.id || !e.metadata) { await walk(bucket, full, seen); continue; }
      seen.push({
        path: full,
        size: Number(e.metadata.size || 0),
        mime: e.metadata.mimetype || 'application/octet-stream'
      });
    }
    if (page.length < 100) break;
  }
  return seen;
}

async function download(bucket, p) {
  const res = await fetch(URL_BASE + '/storage/v1/object/' + encodeURIComponent(bucket) + '/' + p.split('/').map(encodeURIComponent).join('/'), { headers: H });
  if (!res.ok) throw new Error('download ' + bucket + '/' + p + ' -> ' + res.status);
  return Buffer.from(await res.arrayBuffer());
}

async function recordJob(manifest) {
  const body = {
    kind: 'export',
    tables: Object.entries(manifest.buckets).map(([bucket, b]) => ({ bucket, objects: b.objects.length })),
    total_rows: manifest.total_objects,
    checksum: manifest.checksum,
    file_name: manifest.file_name,
    file_bytes: manifest.total_bytes,
    storage_path: OUT,
    status: manifest.problems.length ? 'failed' : 'ok',
    note: 'bucket export: ' + Object.keys(manifest.buckets).join(' + ') +
          ' · ' + manifest.total_objects + ' objects · ' + manifest.total_bytes + ' bytes' +
          (manifest.problems.length ? ' · ' + manifest.problems.slice(0, 4).join(' | ') : '')
  };
  const res = await fetch(URL_BASE + '/rest/v1/backup_jobs', {
    method: 'POST',
    headers: { ...H, 'content-type': 'application/json', prefer: 'return=representation' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error('backup_jobs insert -> ' + res.status + ' ' + (await res.text()).slice(0, 200));
  return (await res.json())[0];
}

async function main() {
  const manifest = {
    format: 'eslam-crm-bucket-export/1',
    project: projectRef,
    exported_at: new Date().toISOString(),
    buckets: {},
    total_objects: 0,
    total_bytes: 0,
    problems: []
  };

  for (const bucket of BUCKETS) {
    const entry = { objects: [], bytes: 0, state: 'done', error: null };
    try {
      const objects = await walk(bucket);
      for (const o of objects) {
        if (DRY) { entry.objects.push({ ...o, sha256: null }); entry.bytes += o.size; continue; }
        try {
          const buf = await download(bucket, o.path);
          const dest = path.join(OUT, bucket, ...o.path.split('/'));
          await fs.mkdir(path.dirname(dest), { recursive: true });
          await fs.writeFile(dest, buf);
          const hash = sha256(buf);
          entry.objects.push({ ...o, size: buf.length, sha256: hash });
          entry.bytes += buf.length;
        } catch (e) {
          entry.state = 'incomplete';
          entry.error = String(e.message || e);
          manifest.problems.push(bucket + '/' + o.path + ': ' + entry.error);
        }
      }
    } catch (e) {
      entry.state = 'error';
      entry.error = String(e.message || e);
      manifest.problems.push(bucket + ': ' + entry.error);
    }
    manifest.buckets[bucket] = entry;
    manifest.total_objects += entry.objects.length;
    manifest.total_bytes += entry.bytes;
  }

  manifest.checksum = sha256(JSON.stringify(Object.fromEntries(
    Object.entries(manifest.buckets).map(([b, v]) => [b, v.objects.map((o) => [o.path, o.size, o.sha256])])
  )));
  const stamp = manifest.exported_at.slice(0, 19).replace(/[:T]/g, '-');
  manifest.file_name = 'crm-buckets-' + stamp + '.json';

  if (!DRY) {
    await fs.mkdir(OUT, { recursive: true });
    await fs.writeFile(path.join(OUT, manifest.file_name), JSON.stringify(manifest, null, 1));
  }

  const table = Object.entries(manifest.buckets).map(([b, v]) =>
    '  ' + b.padEnd(8) + String(v.objects.length).padStart(6) + ' objects  ' +
    String(v.bytes).padStart(12) + ' bytes  ' + v.state + (v.error ? '  (' + v.error + ')' : '')
  ).join('\n');
  console.log('export-buckets: ' + projectRef + (DRY ? ' (dry run, nothing written)' : ' -> ' + OUT));
  console.log(table);
  console.log('  total   ' + String(manifest.total_objects).padStart(6) + ' objects  ' + String(manifest.total_bytes).padStart(12) + ' bytes');
  console.log('  checksum ' + manifest.checksum);

  if (RECORD && !DRY) {
    const row = await recordJob(manifest);
    console.log('  recorded in backup_jobs: ' + row.id);
  }

  if (manifest.problems.length) {
    console.error('export-buckets: ' + manifest.problems.length + ' problem(s); the manifest says which');
    process.exit(1);
  }
}

main().catch((e) => die(String((e && e.message) || e), 1));
