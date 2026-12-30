# Rollback point: build 20261229-0590

This is the version that was live on **Tuesday 29 December 2026 at 16:00 Cairo time** — the point he asked to keep.

## The app

- Build tag: `20261229-0590`
- Live URL: https://eslam-crm.vercel.app
- Vercel deployment: `dpl_FzV8UxgaE6Bq1qBfcu4qzv68UE2a` (created 29 Dec 2026 14:33 Cairo, next deploy 30 Dec 04:30, so it was the live one at 16:00)
- Team: team_x5zDwMAoMh8D7JefxX4zZuuO
- Fastest rollback: in Vercel, open that deployment and promote it to production.
- Slower rollback: copy the 18 files in this folder over the site root and redeploy.

## File checksums

```
013bc13311879d4adb2fb3952f32a279  app.js
03ecc35a383e37f05c872b6c5e77c31c  index.html
1868217c340182b9b4bb39d4fb0a963a  styles.css
e8a0409a5707129dd49a40e02c177373  sw.js
8f1b00a499e85adb73b628efe9c5b1f8  i18n.js
8817c513c35676a71ff095f96d611a98  config.js
```

The other twelve files (icons, background images, the vendored supabase/xlsx/leaflet libraries, the manifest) are in this folder with their original bytes.

## The database

The database has moved on since this build. Migrations applied after it, in order:

| # | File | What it changes |
|---|------|-----------------|
| 61 | 61_void_attempt_restore.sql | Undo of «مردش» restores the lead's previous state instead of leaving a trace |
| 62 | 62_private_pool.sql | The four operating rules: which results keep a lead, batch size from settings, close refused until every lead has a result, no-answer back to the pool |
| 63 | 63_pull_count.sql | leads.pull_count, backfilled and incremented on each pull |
| 64 | 64_routing_internal.sql | Fix: the routing function sets the internal flag so the ownership change is allowed |
| 65 | 65_noanswer_state_upsert.sql | Fix: the no-answer branch writes the lead's state even when it has no state row |
| 66 | 66_qa_leads_out_of_pool.sql | leads.is_test generated column; pull_batch skips test leads; test leads cleared out of the pool |

These are additive or backwards compatible for this build: the old function signature still resolves (61 kept a default argument), no column was dropped, and no table was removed. So promoting 0590 back to production works on the current database without undoing any migration.

To undo a migration, the reverse SQL has to be written by hand; there is no down-migration.
