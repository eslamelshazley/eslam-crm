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
| How long | **1 h 58 m** for the first test on 31 December 2026 (section 4). That figure is the wall clock from creating the project to the last count on a free-plan project, and most of it was provisioning, not work: the schema chain took 5 minutes, the load 10 seconds and the checks a minute. A restore done calmly, with the dump already in hand, is about **ten minutes of work**; plan the hour for the project and the waiting. |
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
| 2026-Q4 | 31 December 2026 | **1 h 58 m** wall clock, from the project being created to the last count. Of that: the schema chain 5 m 00 s (159 of 160 files applied), the dump load 10 s, the counts and the row-by-row comparison 63 s. The rest was provisioning and one interrupted browser session. | The schema rebuilt from this repository's migrations alone on a separate free project (`crm-restore-test-20261231`, ref `lqxqgjqexorrpstdimej`, eu-west-1): `0081_live_baseline.sql`, `0081b` and then every file to `0251` in order. Then the dump's 37 tables loaded, every row compared value for value, all 69 check constraints re-validated, the `leads.logged_by` not-null guard checked, and the sequences reset to their maxima. | **1,815 of 1,815**, across 37 tables, **0 content differences** | **none** — the two buckets were not part of this test; the dump carries rows only | **none** — `auth.users` is not in the dump, so no sign-in account was restored and none could be reset | three things, none of them data loss: `0092` cannot run on an empty database, `profiles_username_format` stays `NOT VALID`, and `profiles.is_qa` exists on live and in no file in this repository. Detail below. |

### The 2026-Q4 run, in detail

The project: `crm-restore-test-20261231`, ref `lqxqgjqexorrpstdimej`, eu-west-1, free plan,
created for this test under the owner's organisation and **deleted after it**, so nothing of it
is left on the account. The dump is the 37-table JSON export taken from live at 11:59 on the
same day: 1,815 rows, 748 KB.

**Per-table counts, source against restore** — every one of the 37 matched:

| Table | Rows | Table | Rows | Table | Rows |
| --- | --- | --- | --- | --- | --- |
| `profiles` | 15 | `lead_events` | 889 | `resale_interests` | 1 |
| `settings` | 1 | `attempts` | 102 | `contact_requests` | 4 |
| `office_points` | 1 | `batches` | 207 | `broadcasts` | 4 |
| `attendance` | 2 | `batch_leads` | 83 | `broadcast_recipients` | 13 |
| `leads` | 150 | `meetings` | 4 | `knowledge_pages` | 1 |
| `lead_state` | 150 | `lead_cil` | 4 | `knowledge_files` | 1 |
| `lead_status` | 16 | `labels` | 8 | `map_points` | 2 |
| `lead_labels` | 66 | `lists` | 4 | `freelancers` | 1 |
| `suppression` | 47 | `notifications` | 23 | `freelancer_payouts` | 1 |
| `resale_units` | 7 | `resale_unit_owner` | 7 | `sales` | 1 |
| `profile_phone_history` | 0 | `roleplays` | 0 | `routing` | 0 |
| `saved_filters` | 0 | `notification_settings` | 0 | `push_subscriptions` | 0 |
| `sale_split_history` | 0 | | | | |

The comparison was not only a count: every row was read back out of the restored database and
compared field by field with the dump, after normalising timestamps to UTC. Zero rows differed
in any table.

**What failed, and what it means for the next restore**

1. **`0092_lead_attribution.sql` stops on an empty database.** It refuses at line 83 unless the
   owner's profile already exists (`50aa53de-…`, `role_code = 'owner'`), because its last
   fallback hands the demo leads to that account. On a rebuild the profile is data, not schema,
   so the order has to be: the chain up to `0091`, then the data, then `0092` onward. This run
   did exactly that — the column `leads.source_seller_id` was created from `0092`'s own
   definition before the load, and `0092` was re-run over the loaded data afterwards, where it
   applied clean (0 leads with a null `logged_by`, the not-null guard satisfied). A rebuild that
   runs the files strictly in numeric order will stop here and must not be mistaken for a bad
   dump.
2. **`profiles_username_format` stays `NOT VALID` (1 of 69 check constraints).** The rule from
   `0156` is `^[a-z0-9._-]{3,32}$`, and live holds a profile whose username is `qa` — two
   characters (`a548dbdf-b52f-4598-931f-caff064625cc`, role `seller`). The row is live and
   correct as far as the application is concerned, so the constraint cannot be validated against
   real data. Every other one of the 69 validated against the restored rows.
3. **`profiles.is_qa` exists on live and in no file in this repository.** The dump carries it
   (6 of 15 profiles true). No migration creates it and no code reads it. It was created on the
   restore as `boolean not null default false` so the dump could load; the chain itself does not
   produce it, which is a real hole in "the migrations can rebuild this database".

**Two things this test did not cover, on purpose.** `auth.users` is not in the dump, so the
restore proves the public schema and its rows, not the logins. The two photo buckets were not
restored, so the bucket half of `O-OPS-01.R4` is still unmeasured.

**Replaced seeds.** The chain seeds a few rows of its own (`settings`, `retention_policy`,
`suite_status`, `traceability_*`, two `audit_log` rows, nine `notification_events`). For the
tables the dump carries, those seed rows were cleared before the load so the live rows are the
only rows; the tables the dump does not carry keep their seeds.

## 5. Before anyone applies a migration again: the ledger and the figures chain

Read this before running any applier, on any branch. It is the one hazard of the day that was
found, understood, and **deliberately not fixed** — deferred on 31 December 2026 by the owner's
instruction, not forgotten.

**The ledger records a different chain from the files in this repository.** The live
`migration_ledger` table holds the database branch's own migrations — its own files, its own
numbers, its own checksums — such as `0225_the_gate_is_a_flag_not_a_name.sql`,
`0226_the_read_back_allowlist.sql`, `0227_the_named_queries.sql`,
`0237_the_qa_head_of_sales_holds_the_flag.sql`,
`0243_the_ledger_the_database_can_read.sql`, `0258_qa_reports_to_the_qa_team_lead.sql` and
`0259_the_roster_is_six_accounts.sql`. The figures chain in `migrations/` (`0225` through `0253`)
is a different set of files entirely.

**Applying through the dashboard SQL editor never writes the ledger.** Every figures file from
`0225` onward went in that way, so `migration_ledger` does not list them at all. It understates
what has actually run, and it cannot be used on its own to answer "has this file been applied?".
The headers in `migrations/*.sql` are the record of what ran; the ledger is not.

**The two chains overlap on four numbers: 0225, 0226, 0227 and 0243.** That is why two applies
were blocked mid-run on 31 December — once on `0226`, then again on `0243` — each time because a
number the figures chain wanted was already the database chain's.

**The rule that stops it happening again.** A new migration takes **the next free number above the highest
number in `migration_ledger`** — not the next number in the branch it was written on. That single habit is
the whole cause of the three applies that were blocked today (0226, 0243, and the test branch's 0226).
At the time of writing the highest number in the ledger is **0259**, so the next one is **0260**; it is
reserved for the test branch's `0226_test_seed_satisfies_the_rules.sql`, which has to be renumbered before
it runs. Read the ledger first, every time; it takes one query.

**The fix, and why it is not done yet.** One pass, in this order: read the ledger fresh; rename
only the colliding files whose number is free, and free a number only on an exact md5 match;
write one ledger row per renamed file with its real md5; **and update every LLD row in the live
database that cites one of those files by name**, because the status page counts a row only when
its pointer resolves to a file that exists. Renaming the files without re-pointing the rows would
move the three figures on the page, and the figures had just been brought to a stop after three
hours of them moving. The pass is therefore renames, ledger rows and pointer updates together,
verified by reading the page back afterwards.

It is deferred for two reasons: that dependency on live pointers, and a disagreement over the set
— twelve files by the owner's count, seventeen by this run's own record. It is not to be done on
a guess, and it is not to be done on a day when the page is being watched.
