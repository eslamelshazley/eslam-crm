#!/usr/bin/env node
/* ============================================================================
   tools/restore-buckets.mjs  -  the photos, back into a fresh project
   LLD-1197 (O-OPS-01.R4, O-OPS-01.R2).
   ----------------------------------------------------------------------------
   The rule: "a restore into a fresh project brings the leads back and the unit
   photos with them, from the bucket export."

   The leads come back from the database dump. The photos come back from what
   tools/export-buckets.mjs wrote: the object files at their own paths and the
   manifest that names each one's SHA-256. This script reads that manifest,
   checks every file against its hash before it uploads anything, uploads each
   object to the target project, then downloads it again and compares the hash.
   An upload that came back different is reported as a mismatch, not counted.

   It refuses to run against the project the export came from: a restore into
   the live project would overwrite the very objects being restored, and that is
   the one mistake this script exists to make impossible.

   Usage:

     TARGET_SUPABASE_URL=https://<restore-ref>.supabase.co \
     TARGET_SERVICE_ROLE_KEY=<service role key of the restore project> \
     node tools/restore-buckets.mjs --manifest /backups/2026-12-31/crm-buckets-....json

     --manifest FILE      the manifest the export wrote (required)
     --bucket NAME        restore one bucket only

   A folder the export skipped has no files beside this manifest: they are in the
   earlier export the manifest names (files_from / previous_manifest), and this script
   follows that pointer, so one manifest still restores every photo.
     --verify-only        hash the files and the manifest, upload nothing
     --upsert             replace an object that is already in the target

   Exit status: 0 when every object in the manifest is in the target and hashes
   the same, 1 when any object is missing, mismatched or refused, 2 on a usage
   or configuration error.
   ========================================================================= */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}
const flag = (name) => process.argv.includes(name);

const MANIFEST = arg('--manifest');
const ONLY = arg('--bucket');
const VERIFY_ONLY = flag('--verify-only');
const UPSERT = flag('--upsert');

const URL_BASE = (process.env.TARGET_SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.TARGET_SERVICE_ROLE_KEY || process.env.TARGET_SERVICE_ROLE || '';

function die(msg, code = 2) {
  console.error('restore-buckets: ' + msg);
  process.exit(code);
}
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

if (!MANIFEST) die('--manifest FILE is required');
if (!VERIFY_ONLY) {
  if (!URL_BASE) die('TARGET_SUPABASE_URL is not set');
  if (!KEY) die('TARGET_SERVICE_ROLE_KEY is not set');
}

const H = { apikey: KEY, Authorization: 'Bearer ' + KEY };
const targetRef = URL_BASE ? (() => { try { return new URL(URL_BASE).host.split('.')[0]; } catch (e) { return URL_BASE; } })() : '';

async function upload(bucket, p, buf, mime) {
  const url = URL_BASE + '/storage/v1/object/' + encodeURIComponent(bucket) + '/' + p.split('/').map(encodeURIComponent).join('/');
  const res = await fetch(url, {
    method: 'POST',
    headers: { ...H, 'content-type': mime || 'application/octet-stream', ...(UPSERT ? { 'x-upsert': 'true' } : {}) },
    body: buf
  });
  if (!res.ok) throw new Error('upload -> ' + res.status + ' ' + (await res.text()).slice(0, 200));
}

async function fetchObject(bucket, p) {
  const url = URL_BASE + '/storage/v1/object/' + encodeURIComponent(bucket) + '/' + p.split('/').map(encodeURIComponent).join('/');
  const res = await fetch(url, { headers: H });
  if (!res.ok) throw new Error('read back -> ' + res.status);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const dir = path.dirname(path.resolve(MANIFEST));
  const manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8'));
  if (!manifest || manifest.format !== 'eslam-crm-bucket-export/1') {
    die('this file is not a bucket export manifest: ' + MANIFEST);
  }
  if (!VERIFY_ONLY && targetRef && manifest.project && targetRef === manifest.project) {
    die('refusing: the target is the project the export came from (' + targetRef + '). Restore into a separate project.');
  }

  const buckets = Object.keys(manifest.buckets).filter((b) => !ONLY || b === ONLY);
  if (!buckets.length) die('no bucket named ' + ONLY + ' in the manifest');

  let restored = 0, verified = 0, missing = 0, mismatched = 0;
  const problems = [];

  for (const bucket of buckets) {
    const entry = manifest.buckets[bucket];
    /* a skipped folder's bytes live in the export this manifest points at */
    const dirs = [dir];
    if (entry.files_from) dirs.push(path.resolve(dir, entry.files_from));
    for (const o of entry.objects) {
      let buf = null;
      for (const d of dirs) {
        try { buf = await fs.readFile(path.join(d, bucket, ...o.path.split('/'))); break; } catch (e) { /* next place */ }
      }
      if (!buf) {
        missing++;
        problems.push(bucket + '/' + o.path + ': the file is in neither ' + dirs.join(' nor '));
        continue;
      }
      const localHash = sha256(buf);
      if (o.sha256 && localHash !== o.sha256) {
        mismatched++;
        problems.push(bucket + '/' + o.path + ': the file does not match the manifest hash (file ' + localHash.slice(0, 12) + ', manifest ' + o.sha256.slice(0, 12) + ')');
        continue;
      }
      if (VERIFY_ONLY) { verified++; continue; }
      try {
        await upload(bucket, o.path, buf, o.mime);
        const back = await fetchObject(bucket, o.path);
        if (sha256(back) === localHash) { restored++; verified++; }
        else { mismatched++; problems.push(bucket + '/' + o.path + ': uploaded but reads back different'); }
      } catch (e) {
        mismatched++;
        problems.push(bucket + '/' + o.path + ': ' + String(e.message || e));
      }
    }
    console.log('  ' + bucket.padEnd(8) + entry.objects.length + ' objects in the manifest, ' + entry.bytes + ' bytes' +
      (entry.files_from ? ' (files in ' + entry.files_from + '/' + entry.previous_manifest + ', skipped by the export as unchanged)' : ''));
  }

  console.log('restore-buckets: ' + (VERIFY_ONLY ? 'verified against the manifest only' : 'target ' + targetRef));
  console.log('  restored ' + restored + ' · verified ' + verified + ' · missing ' + missing + ' · mismatched ' + mismatched);
  if (problems.length) {
    console.error(problems.slice(0, 20).join('\n'));
    if (problems.length > 20) console.error('... and ' + (problems.length - 20) + ' more');
    process.exit(1);
  }
}

main().catch((e) => die(String((e && e.message) || e), 1));
