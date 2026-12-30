# Rollback point: build 20261230-0611

Taken on 30 December 2026, before the next round of CRM changes.

## The app

- Build tag: `20261230-0611`
- Live URL: https://eslam-crm.vercel.app
- Vercel deployment: `dpl_Af9zPsNqiGfkvJwvYLb6GENF7Mpq` (project under team team_x5zDwMAoMh8D7JefxX4zZuuO)
- Fastest rollback: in Vercel, open that deployment and promote it to production. It is kept indefinitely.
- Slower rollback: copy the 18 files in this folder over the site root and redeploy.

## File checksums

```
190938661dd906fb856d406bfed27119  app.js
321c78babb355df434d83283efefb299  apple-touch-icon.png
8e65adfee8e33f0baf728813e3f0a3f7  bg-aurora.png
8c00cb4a3c642456058a57999ca2b807  bg-gold.png
8817c513c35676a71ff095f96d611a98  config.js
5d73aacda4184599e582c4c2f796536b  favicon-32.png
f3af804f388a82ad02ea8ccb367b3993  i18n.js
0a32551a416a8b902a1fe398566cc4d4  icon-192.png
aa24dbd6130518da2548141906cb9cda  icon-512.png
bc2c5b20cac40556bdbddf45767841d6  icon-maskable-512.png
7dd12ca7f3b4138a8a7ce15f228166cd  index.html
390cebad19971ed962a684ccb68fde1b  manifest.webmanifest
9ff7c87f102fb4e00c8cddf17507462b  styles.css
619c685d481633f6d92eadcdccfbe2b3  sw.js
c02c12fe5e21d2493070649584ca38b7  vendor-leaflet.css
35b48eb991f383702f153452506e07b2  vendor-leaflet.js
cff1c8bcf05489e21d5967a528963ff6  vendor-supabase.js
6b3130af1ceadf07caa0ec08af7addff  vendor-xlsx.js
```

## The database

Migrations applied on 30 December 2026, in this order. Rolling the app back does not undo them, and the 0611 app runs correctly on them.

| # | File | What it does |
|---|------|--------------|
| 61 | 61_void_attempt_restore.sql | Undo of «مردش» leaves no trace: cancels the attempt and restores the lead's previous state, with no new attempt row |
| 62 | 62_private_pool.sql | The four operating rules: which results keep a lead, batch size from settings, close refused until every lead has a result, no-answer back to the pool |
| 63 | 63_pull_count.sql | leads.pull_count, backfilled from batch_leads, incremented in pull_batch |
| 64 | 64_routing_internal.sql | Fix: the routing function sets the internal flag so the ownership change is allowed |
| 65 | 65_noanswer_state_upsert.sql | Fix: the no-answer branch writes the lead's state even when it has no state row yet |

Not applied: 30_pool_fifo.sql.

To undo a migration, the reverse SQL has to be written by hand; there is no down-migration. The 0611 app is safe on the current schema, so a code rollback does not need a database rollback.
