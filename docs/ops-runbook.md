# Operations runbook: backup and restore

Written 31 December 2026 for `O-OPS-01` and the row `LLD-1309`. It records the two facts
that were written down nowhere in the tree — which plan the project is on and which backup
window is promised — and the steps a restore follows.

The requirement is `O-OPS-01.R1`: "Keep the project on a paid plan so it does not pause after
a week without use, and rely on the daily database backup that plan gives: 7 days on Pro, 14 on
Team. Write down how a restore is done and who does it." Its acceptance is that the dashboard
lists a daily backup for each of the last 7 days, that the project does not pause after a week
of nobody signing in, and that **the runbook names who restores and how long it takes**.

## 1. The plan, and the window it promises

| | |
| --- | --- |
| Plan today | **Free.** No daily backup and the project pauses after a week without use. |
| When it moves to Pro | **When real data goes in.** The owner's words, 31 December 2026: «هشترى البرو لما نحط داتا حقيقيه». It is not a date and it is not tied to a release: the trigger is the first real lead in the database, because that is the moment a lost day stops being a test. |
| Plan the requirement asks for | **Pro**, about 25 dollars a month, which is the one pending cost decision in the design (`LLD-1309`, `CHANGE-NOTE.md`). Team gives 14 days of backup at a higher price; 30 days of daily backups is an Enterprise feature, which is why a scheduled dump exists at all (`O-OPS-01.R3`, `D7`). |
| Backup window this runbook promises | **7 days once the project is on Pro**, 14 if it moves to Team. Until the plan changes, the promise is the scheduled dump below and nothing else. |
| Where the figures come from | `FEATURES.md`'s note on `O-OPS-01`, checked at supabase.com/pricing and supabase.com/docs/guides/platform/backups on 30 December 2026. Re-check them before quoting a price to anyone. |

The plan is the owner's decision, not the build's. This file records the state and the
promise; it does not pretend the purchase happened.

## 2. What is backed up, and how often

| Copy | Schedule | Kept | Where it is made | Code |
| --- | --- | --- | --- | --- |
| The plan's daily database backup | daily, by the platform | 7 days on Pro | Supabase dashboard | none — it is the plan's |
| The scheduled dump | weekly | 4 weeks | the app's own export: أدوات ← النسخ الاحتياطي, which writes one JSON file with every table, its row count and a checksum, and records the run in `backup_jobs` | `crm-export.js`, `O-OPS-01.R3` |
| The two photo buckets (`resale`, `cil`) | run with the dump, and **only the folder that changed since the last backup is written**: his rule, «لو فى تحديث حصل بعد اخر باكب» | the same | `tools/export-buckets.mjs`, which writes each changed object to disk at its own path beside a manifest with its SHA-256, and names every folder it skipped and why | `tools/export-buckets.mjs`, `O-OPS-01.R4` |
| Sign-in accounts (`auth.users`) | not exported | — | not available through the API; the platform's own backup carries them | named on the export screen |

A dump is one file and the bucket export is one directory with one manifest, made in the same
sitting, so the two together are one restorable point in time for the rows and the photos
(`O-OPS-01.R4`). The photos are not inside the JSON: a unit photo is a few megabytes and base64
doubles it, so they are written as files by the script and named by the manifest.

A skipped folder is a decision, not a miss. When neither bucket changed, the run writes no
photo at all and says so; when only `cil` changed, only `cil` is written. The manifest of a run
that skipped a folder still lists every object in it and names the earlier export the files are
in, so a restore reads one manifest and finds them all. What that costs: a folder's copy is as
fresh as its last change, not as fresh as the last backup. A photo deleted from a bucket is a
change, so the next run records the new inventory and the deleted object is no longer in it.

## 3. Who restores, and how long it takes

| | |
| --- | --- |
| Who | **Eslam (the owner), with the assistant.** Nobody else has the project's keys. |
| How long | **Not yet measured.** The first quarterly test fills the row below; until then this line says so rather than guessing a number. |
| Where | a **separate** Supabase project, never the live one (`O-OPS-01.R2`). |

### The steps

1. Create the restore project and put the dump's tables back, in the order the migrations
   ran: the schema first (`migrations/0081_live_baseline.sql` upward), then the data.
2. Restore the two buckets from the export directory: `resale` and `cil`, with their object
   paths unchanged, because every photo path stored on a row is the object's path.
   `tools/restore-buckets.mjs` does it and verifies each object's SHA-256 against the manifest
   after the upload, so "the photos came back" is a count and not an impression.
3. Re-apply the policies, the roles and the permissions, then read the relationships back:
   a lead to its owner, a sale to its lead, a unit to its photos.
4. Reset by hand any custom role password the backup does not carry.
5. Count what came back and write it in the record below: rows per table, objects per bucket.

## 4. The quarterly test record

`O-OPS-01.R2` asks for one test a quarter, written down with its date, its duration, what was
checked, the rows and photos counted after the restore, and the passwords reset.

| Quarter | Date | Duration | What was checked | Rows back | Photos back | Passwords reset | What failed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| — | not yet run | — | — | — | — | — | — |

An empty row is the honest state: no restore has been tested. The row is filled the first
time one is, and the date is the evidence.
