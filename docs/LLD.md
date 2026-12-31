# Low-Level Design: Brokerage CRM

Status: build-ready, 30 December 2026, revised the same day against the live database at 0116. No app code, no migration applied by this document, no repo push, no deploy.
Audience: the build agent, then the reviewer.
Inputs: `requirements.json` at the requirements head (349 requirements, 162 sub-features, 27 areas, definitions D1-D9, metrics M1-M9, decisions Q1-Q5, the permission matrix), the HLD `docs/HLD.md` (sections 3 to 11), the repository `github.com/eslamelshazley/eslam-crm` at `main` (`sql/53` to `sql/59`, `app.js`, `sw.js`, `index.html`, `config.js`, `builds/20261230-0611/ROLLBACK.md`), and the live app `https://eslam-crm.vercel.app`. The repository's `index.html` carries build `20261230-0601`, its newest snapshot folder is `builds/20261230-0611`, and the repository's own notes report the live build as `20261230-0607`; this design does not depend on which of the three is live, because every change is additive and the stamps move together (`A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`)).

The live database moved while this document was being written: 0112 to 0115 changed the commission model, the freelancer payout model, the audit table's use and the reporting tables, and 0116 added the attendance lateness columns. Sections 2 and 4 are reconciled to it, and where the live database and the first draft disagreed the database won and the difference is named where it sits.

Section numbers are navigation only. The design unit is the rule id in `traceability.json`: every rule there has an HLD or LLD id of its own, and the ids are what the page, the code map and the test map key on. No section number in this document is an id.

How to read this document. Every statement ends with the requirement codes it serves. **Live** means it exists in the repository or the database today. **New** means the target adds it. Section 1 settles the decisions the HLD left open, including the two it numbered 19 and 20. Section 2 is the schema and the migrations. Section 3 is row-level security. Section 4 is the functions. Section 5 is the screens and the box declaration. Section 6 is the flows. Section 7 is the test hooks, one row per requirement. Section 8 is the staged build plan. Section 9 is the risks and the one-way doors. Section 10 is the short list that needs the owner's money or policy call, kept apart from the design.

A requirement code is the acceptance. Where this document and a requirement disagree, the requirement wins and the disagreement is a defect in this document.

---


**Requirement codes, 31 December 2026.** The requirement set split 56 of its requirements and retired the old codes. Every citation of a retired code in this document has been rewritten to the parts the split created, and the old code is kept in parentheses beside them so a reader following an older note can still find the line. Source: `requirements.json` at the requirements head, its `retired` and `changeList` lists. 418 citations rewritten in this file.

## 1. Decisions
The HLD left 19 decisions open in its section 11. All 19 are decided here, none is left open, and each carries the reason in one or two lines. Eight more decisions the HLD did not list were needed to make the design buildable; they are marked `X`.

### 1.1 The HLD's open decisions
| HLD §11 | Decision | Why |
| --- | --- | --- |
| 1. The assignment function's shape | One public function `crm_assign_lead(p_lead_id, p_to_seller, p_kind, p_reason)` and one internal function `crm_claim_leads(p_lead_ids, p_to_seller, p_kind, p_reason)` that only other `security definer` functions call. Bulk paths (pull, routing, distribution, reassignment) call the internal one so a batch or a handover stays one statement and one log row. Retirement order: stage 1 makes `pull_batch` and `crm_route_leads` call them, stage 1 removes every direct `update leads set owner_id` from the app, stage 3 moves distribution and reassignment onto `crm_claim_leads`. | `D5` needs one code path for the owner write, the pull count and the pool flag, and `O-PERF-02.R1` needs the claim inside one statement. A per-lead public function would make a 300-lead handover 300 round trips. |
| 2. Where the time settings live | Company defaults are columns on the single `settings` row. Per-seller overrides are columns on `profiles` (`load_cap`, `pool_days`, `cooling_hours` nullable). Per-team overrides are the same columns on the team lead's own `profiles` row, which is the team's record because a team is its team lead (`profiles.team_lead_id`). Resolution is `coalesce(seller.pool_days, team_lead.pool_days, settings.pool_days, 14)`. The sweep resolves it once per seller in a CTE, never once per lead. | A `teams` table would duplicate an organisation the schema already holds, and a settings row per team would need a join per lead. Two nullable columns and one `coalesce` resolve 25,000 leads in one pass. |
| 3. How the cooling end is enforced | Stored `leads.pool_clock_at`, written in the same transaction as the attempt that caused it, and compared against `crm_cooling_until(p_seller)`, which adds the seller's hours to now(). Expiry is a comparison, never a job that clears it. The column was named `leads.cooling_until` in an earlier shape of this design and was never added; 0119 put the clock in the function and the stored value in `pool_clock_at`. | A stored value that is compared cannot drift, and no job is needed for the lead to become pullable again (`D1`, `S-PIPE-20.R4`). A job that clears the column would only add a way for the two to disagree. |
| 4. The sweep's cadence and shape | `pg_cron` every 15 minutes calling `crm_pool_sweep(p_limit int default 500)`. One set-based pass, ordered by `private_pool_until`, limited. Idempotent because the predicate it selects on is false after its own write. Overlap is refused by `pg_try_advisory_lock(hashtext('crm_pool_sweep'))`, which returns false on a second concurrent run instead of waiting. It returns `{scanned, released, skipped}`. | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) needs the return to happen with no screen open, and `S-PIPE-20.R4` needs it to happen without anyone acting. A 15 minute cadence bounds the worst case a lead sits stale by 15 minutes at a cost of 96 small statements a day. |
| 5. The sale's split | Split percentages and the money amounts they produce are stored on `sales` (`split_pct_closing`, `split_pct_source`, `commission_closing`, `commission_source`), and every change writes a row to `sale_split_history` with old and new percentages and old and new amounts. The commission is recomputed only by `crm_set_sale_split` and `crm_update_sale`, never by a report. | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) says the commission is calculated in one place and every change is recorded. Storing the amounts keeps a later split change from silently rewriting a past period's numbers, which a live recomputation would do (`O-KPI-02.R1`, `O-IMPORT-05.R1`). |
| 6. The four logs | One table `audit_log` whose `action` is the log kind, in `account`, `export`, `distribution`, `settings`, one policy per kind, and one writer function for all four. The lead trail stays in `lead_events` and gains field, old value and new value. | The four logs share a shape, an audience rule that is a function of `action`, and one retention rule (`D7` keeps them with the account). The lead trail has a different retention (purged with the lead) and a different audience (every role in scope), so it stays apart (`O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`)). |
| 7. Targets | One table `targets(scope, seller_id, period_month, metric, target_value)` with a unique key on the four, `scope` in `company`/`seller` and `metric` in the seven the live check allows. `period_month` is the first day of the Cairo month as a `date`. | A ninth metric becomes a row, and a month is one value that cannot be read in two timezones (`A-SHELL-10.R1`, `O-KPI-06.R1`). |
| 8. Paging | Keyset everywhere. The batch tab orders by `(entered_at desc, id desc)` and pages 300 at a time through `crm_lead_page`. The data table orders by the chosen column plus `id` and pages 50 through `crm_data_page`. Both return `next_cursor` as the last row's key, and neither uses `offset`. Counts are separate `count(*)` queries with the same predicate. | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`) names 300 and `O-PERF-01.R2` forbids a ceiling. Keyset at 25,000 rows stays flat where `offset` degrades, and a cursor is the only thing the "load the rest" control needs to hold. |
| 9. Import at scale | The file is parsed in the browser as today, and rows are written in chunks of 500 through `crm_import_rows(p_list_id, p_rows jsonb, p_labels uuid[])`. Phone normalisation is the SQL function `crm_normalize_phone(text)`, used by the import, the add-client form and the profile save. | 25,000 single-row PostgREST inserts is the slow part, not the parse. One function per 500 rows keeps each call bounded, and normalisation in SQL is the only way the three paths share one rule (`O-IMPORT-02.R3`, `A-SHELL-02.R2`). |
| 10. Meeting details | Real columns on `meetings`: `approach_code`, `developer_name`, `project_name`, `place_code`, `direct_sales_name`, `feedback`. Migration 71 backfills them from `meetings.result` and the app stops writing `result`. The column `result` is kept read-only for one release, then dropped in its own one-way migration. | `S-LEAD-17.R2` and `S-CAL-06.R1` need one store the day list can read. A jsonb store cannot be indexed per field or audited per field (`O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`)). |
| 11. The head-of-sales role | A fourth `role_code` value `head_of_sales`, plus one migration that rewrites every policy to call helper predicates instead of naming a role code. From then on a policy never contains `'owner'` or `'team_lead'` as a literal. | The fourth code is needed because the rail, the notification defaults and the reports distinguish the head of sales from the owner. Helpers are what make the next role cheap: a policy that names a code has to be found and edited, a policy that calls `is_company_wide()` does not. |
| 12. The notification log's retention | 12 months from creation, purged monthly by the retention job. This is the one period the requirement set does not state, so it is on the owner's list in section 10. | `D7` leaves the row open. 12 months is the shortest period that keeps a full year of notices comparable, and the purge is a single `delete` with an index on `created_at`. |
| 13. Staging | No separate staging environment. The restore-test project required by `O-OPS-01.R2` doubles as the migration rehearsal target: every migration is applied there first and its reverse SQL is proved there before production. | A staging environment is a second project with a second bill. The restore project already has to exist and already holds a production copy, so it costs nothing extra to rehearse on it. |
| 14. The panel renderer | One declaration `PANEL_BOXES` in `js/panel.js`, an array of eight box objects, each with `id`, `titleAr`, `titleEn`, `fields[]` and `showsFor[]`. `renderPanel(lead, mode)` paints the seller panel, the manager lead view and the calendar day list from it, with `mode` of `edit` or `read`. | `A-UI-06.R1` requires the same titles, order and wording on three surfaces. A declaration is the only way three surfaces cannot drift, and `showsFor` is where `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`) lives. |
| 15. The app's shape | Keep one static entry `app.js` and split the modules into ES modules under `js/` (`core.js`, `panel.js`, `pipeline.js`, `deals.js`, `dist.js`, `reports.js`, `admin.js`, `audit.js`, `i18n` stays at the root). No bundler. A 30-line `tools/bump-build.mjs` rewrites the three stamps and every `?v=` in the imports. | Sales, targets and the four logs are three more screens on top of 460 KB of one file. ES modules need no build step, so the deploy stays static (`A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`)), and the bump script is what makes the three stamps move together without a hand edit. |
| 16. Refusal messages | No Arabic string ever comes from the server. A function raises `refused:<code>` (SQLSTATE `P0001`), and every Arabic string the requirements name lives in `i18n.js` under `err.<code>`, with an English value beside it. Section 4.0 lists the codes. | `A-SHELL-04.R1` forbids an Arabic string left on screen in English, so a server-side Arabic message would break the language switch. The codes are stable, so a test can assert the exact Arabic value of `err.dup_phone` (`S-PIPE-14.R2`). |
| 17. `case_owner_id` | New column `leads.logged_by uuid not null`. `case_owner_id` keeps its live meaning (the account that added the lead) only as a backfill source, is written by nothing after stage 1, is read by nothing after stage 1, and is dropped in stage 3's one-way migration. | One fact, one column. Two columns that both mean "the adder" is how they end up disagreeing, and `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) requires the value to be uneditable and read only in بيانات الليد. |
| 19. The freelancer payout model | One row per freelancer per period in `freelancer_payouts(period_month, seq, amount, paid_at, paid_by)`, plus `sales.freelancer_payout_id` nullable. A payout claims its sale lines when it is created, so a line belongs to at most one payout. A sale that lands after its period's payout was marked paid gets a supplementary payout for the same month (`seq = 2`). | A paid mark on each sale line cannot answer "what did we pay this person this month" without a sum over lines, and a single row per period cannot absorb a late sale without either editing a paid record or dropping the sale. Claiming lines answers both and keeps every figure derivable. |
| 20. The result set | Keep `lead_status` as data with `code`, `name_ar`, `name_en`, `behaviour` in `keep`/`return`/`block`, `sort`, `active`. The routing function, the panel's box visibility, the tab filters and the pull selection all read `behaviour`. | `D4` says one table decides what a result does. An enum plus a table is two homes for one decision, and a ninth result must be an `insert` (`S-LEAD-21.R1`). |

### 1.2 Decisions the HLD did not list
| # | Decision | Why |
| --- | --- | --- |
| X1 | The rail is a module home, not a screen. Each role's tab count is exactly what `A-AUTH-06.R1` names (seller 7, team lead 9, head of sales 10, owner 16), and the surfaces a role needs beyond those tabs are sub-tabs inside the module that owns the data. Section 5.1 lists every surface and its home per role. | `A-AUTH-06.R1` fixes four counts and the target adds six surfaces (closed deals, distribution for a team lead, the team data table, freelancers, audit, company settings). Growing the rail past the stated counts would fail the requirement; a sub-tab is the pattern the app already uses inside the pipeline. |
| X2 | Test ids are declared, not discovered: every element a case touches carries `data-t="<slug>"`, every screen carries `id="screen-<module>"`, every lead row carries `data-lead="<uuid>"`, and every refusal toast carries `data-code="err.<code>"`. Section 7 is written against these. | The current suite fails because it drove the UI through helper functions that lost the element. A declared id makes a case one flow: select, act, read back. |
| X3 | Money is `numeric(14,2)` in EGP; percentages are `numeric(5,2)`; no float anywhere in a money path. | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) and `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) compute money five ways from one amount. A float would make the five figures disagree by a piaster. |
| X4 | Every `timestamptz` is stored in UTC and rendered in `Africa/Cairo` by two helpers only (`fmtCairo`, `dayKeyCairo`). A day a report groups by is a stored `date` written at the moment of the fact (`attendance.work_day`, `sales.sale_date`, `targets.period_month`). | `A-SHELL-10.R1` and `O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`) require a past day not to change when a setting changes. A stored date cannot move; a derived one can. |
| X5 | `attempts` gains `voided boolean not null default false`, `voided_at`, `voided_by`, and the undo keeps the row. Migration 61 in the live database removes the row instead; that stops in stage 2. | `S-LEAD-13.R1` excludes voided attempts from the list and the count, which presumes a row that can be excluded. Keeping it also makes `S-PIPE-06.R3` auditable. |
| X6 | Optimistic concurrency is one column: `crm_save_result` takes `p_expected_updated_at timestamptz` and refuses when `lead_state.updated_at` is newer. | `O-PERF-03.R1` needs a refused overwrite with the newer value kept, and one column is enough to detect it. |
| X7 | `settings` keeps one row (`id = 1`) and gains the target columns; `notification_defaults` is a `jsonb` column keyed by event then role. | `O-OPS-03.R1` needs defaults per event and per role; a jsonb column keeps one settings row and one settings log entry per change. |
| X8 | The retention periods are data: `retention_policy(table_name, keep_months, enabled)` seeded from `D7`, read by `crm_purge_retention`. | `D7` gives a period per data type and `O-OPS-04.R1` requires the purge to follow it. A table means a period changes in one row, which is what `D7` asks for. |
| X9 | `audit_log` keeps its live shape: `action` carries the log kind, `entity` the table, `entity_id` the row as text, and `detail` a jsonb of `field`, `old_value`, `new_value` and `meta`. The design extends that table and that writer; it never creates a second one. | The table and `crm_audit_write` are live since 0099b, the settings log already writes and reads them (0110), and 0113 calls the same writer for the freelancer money. A second shape would leave two writers and two readers on one fact (`O-AUDIT-02` to `O-AUDIT-05`). |
| X10 | The ROI calculator is the `tools` tab for the seller, the team lead and the owner, and a «حاسبة» sub-tab of the `kpi` module for the head of sales. | `S-TOOLS-01` names all four roles, and the head of sales has no `tools` tab inside the ten `A-AUTH-06.R1` fixes. The surface has to sit inside one of those ten, and the numbers module is its home (`S-TOOLS-01.R1`, `S-TOOLS-01.R3`, `S-TOOLS-01.R4` (was `S-TOOLS-01.R2`)). |
| X11 | The distribution screen's buckets are source buckets: one per `lists` row still holding an unassigned lead, one per campaign label, one «إدخال يدوي», and one «رجع من البول» for a lead with `pull_count > 0`. A cooling lead is in no bucket and is counted on its own line. | `O-DIST-01.R1` names buckets and not their key. The source is the only key on `leads` a manager already works by, and D1 keeps a cooling lead out of the pool count, so it cannot be in a bucket either (`O-DIST-01.R1`, `D1`). |
| X12 | A table that is purged only with its parent carries `retention_policy.enabled = false` instead of a null period. | The live table's `keep_months` is `not null` and `> 0`, so "kept with the parent" cannot be a period. `enabled = false` says it in a column that exists, and the parent's purge deletes the child (`D7`, `O-OPS-04.R1`). |

---

**One-way doors.**

| Door | Why it cannot be undone | The pre-check before it is run |
| --- | --- | --- |
| 0092's backfill of `logged_by` and the source columns | It rewrites a column on every existing lead from three different sources; the original values of `case_owner_id` survive, but the decision about which source won does not | Run on the restore project first and diff the three candidate counts; keep a `pg_dump` of `leads` before it |
| 0117's backfill of the meeting details from `meetings.result` | A jsonb blob is read once into six columns; the blob is kept, so the door is only half closed, and it closes fully in 81 | Count the meetings with a non-empty `result` and assert the backfilled rows equal it; keep `result` until 81 |
| 0090 and 0091, the policy rewrite | Replacing 60-odd policies by generated text is the one migration that can open a hole silently | `policy_backup` is written first, the matrix-forcing case runs against the new policies before the deploy is promoted, and the reverse is one `insert` loop from the backup, which is what 0090 and 0091 already did on live |
| 0127 dropping `case_owner_id`, `locked_until` and `meetings.result` | A dropped column and its data are gone | No code reads any of the three for one full release; `locked_until` has been null on every row for 14 consecutive days; `meetings.result` has been read-only for one release |
| `crm_save_result` replaced in 0121 | The old definition is the live behaviour; replacing it changes what every save does | The old body is kept under `-- reverse` in the same file, and the save cases run on the restore project before the deploy |

## 2. Schema
- Primary keys are `uuid default gen_random_uuid()`, except `attempts.id` (`bigint generated always as identity`), `profiles.id` (the auth user id), `settings.id` (always 1) and `audit_log.id` (`bigint identity`).
- Every table carries `created_at timestamptz not null default now()`. Rows people edit carry `updated_at timestamptz not null default now()` and `updated_by uuid references profiles(id)`.
- Every foreign key names its delete action. `restrict` is the default; `cascade` only where `D7` purges the child with the parent.
- Every table has `alter table ... enable row level security` and `force row level security`, and no policy grants `anon`.
- Text columns that hold a closed set carry a `check` constraint or a foreign key to a lookup table, never a free string.
- Enum-like columns are `text` with a `check`, so adding a value is a migration and not a type change.

### 2.2 Table inventory
| Table | State | Module | Migration | Serves |
| --- | --- | --- | --- | --- |
| `leads` | Live, attribution and pool clock added; `cooling_until` pending | H2, H7 | 0092 live, 72 pending | `S-PIPE`, `S-LEAD`, `O-DIST`, `O-IMPORT` |
| `lead_state` | Live | H2 | none | `S-LEAD-01` to `S-LEAD-11` |
| `lead_status` | Live; `behaviour` and `active` pending | H2 | 71 pending | `D4`, `S-LEAD-21.R1` |
| `attempts` | Live; void columns pending | H2 | 72 pending | `S-PIPE-06`, `S-LEAD-13`, `M1` to `M3` |
| `batches`, `batch_leads` | Live; `batch_leads.result` pending | H2 | 72 pending | `S-PIPE-01` to `S-PIPE-04`, `S-PIPE-17` |
| `meetings` | Live; detail columns pending | H3 | 71 pending | `S-LEAD-05`, `S-LEAD-17`, `S-CAL-06` |
| `roleplays`, `lead_cil` | Live | H2 | none | `S-LEAD-12`, `S-LEAD-18` |
| `sales` | Live, three commission lines | H2 | 0094, 0114 | `S-DEAL-01`, `S-DEAL-02`, `M8` |
| `sale_split_history` | Live | H2 | 0094 | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `labels`, `lead_labels`, `routing`, `lists` | Live; the `routing` split and `lists.kind` pending | H5, H7 | 76 pending | `S-LABEL`, `O-PIPE-05` |
| `suppression` | Live; reason and who pending | H7 | 71 pending | `D4`, `O-DND-01` |
| `resale_units`, `resale_unit_owner`, `resale_interests` | Live | H4 | none | `S-RESALE`, `D6` |
| `contact_requests`, `broadcasts`, `broadcast_recipients` | Live | H4 | none | `S-REQ`, `S-BCAST` |
| `notifications`, `notification_settings`, `push_subscriptions` | Live, `event` and `pushed_at` added | H3 | 0099b | `S-NOTIF` |
| `profiles` | Live, `load_cap`, `pool_days`, `cooling_hours`, `deleted_at` added | H8 | 0089 | `A-AUTH`, `O-USERS`, `O-DIST-06` |
| `profile_phone_history` | Live | H8 | none | `O-USERS-02.R3`, `O-USERS-02.R4` (was `O-USERS-02.R1`) |
| `office_points`, `attendance` | Live, `late_minutes` and `early_minutes` added; `distance_m` pending | H8 | 0116 live, 80 pending | `O-ATT`, `S-ATT` |
| `settings` | Live, `batch_size` and the three sale rates added; the rest pending | H6 | 0110, 0114 live, 76 and 79 pending | `O-OPS-03`, `S-PIPE-16`, `D1`, `D2` |
| `lead_events` | Live; the field detail pending | H6 | 78 pending | `O-AUDIT-01` |
| `audit_log` | Live, in its own shape (2.3.12) | H6 | 0099b, 0110 | `O-AUDIT-02` to `O-AUDIT-05` |
| `targets` | Live | H6 | 0115 | `O-KPI-06` |
| `saved_filters` | Live | H6 | none | `O-DATA-02` |
| `freelancers` | Live | H7 | 0093 | `O-FREE-01`, `D9` |
| `freelancer_payouts` | Live, void columns added | H7 | 0093, 0113 | `O-FREE-05` |
| `freelancer_adjustments` | Live | H7 | 0113 | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `retention_policy` | Live | H6 | 0115 | `D7`, `O-OPS-04` |
| `ops_faults` | Live | H6 | 0115 | `O-OPS-02` |
| `backup_jobs` | Live | H6 | 0111 | `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`), `O-OPS-01.R3` |
| `knowledge_pages`, `knowledge_files`, `map_points` | Live | H5 | none | `S-KNOW` |
| `lead_pool` (view) | Live, redefined | H2, H7 | 73 pending | `D1`, `S-PIPE-20.R5` |

### 2.3 Tables, column by column
For a live table, only the columns this design adds or constrains are listed, and the line begins with `+`. Every other column stays as it is in the database. For a new table, every column is listed.

#### 2.3.1 `leads` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | all |
| `full_name` | text | no | | `length(btrim(full_name)) between 1 and 120` | `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`) |
| `phone_e164` | text | no | | `phone_e164 ~ '^\+[1-9][0-9]{7,14}$'` | `A-SHELL-02.R2`, `O-IMPORT-02.R3` |
| `phone_raw` | text | yes | | | live |
| `project` | text | yes | | | `S-PIPE-05.R3` |
| `owner_id` | uuid | yes | | fk `profiles(id)` on delete set null | `D5` |
| `case_owner_id` | uuid | yes | | fk `profiles(id)` on delete set null. Read and written by nothing after stage 1; dropped in stage 3 | live, retired |
| `source_text` | text | yes | | written once by `crm_add_lead` and by nothing else | `D3` |
| + `source_seller_id` | uuid | yes | | fk `profiles(id)` on delete set null | `D3` |
| + `source_campaign_id` | uuid | yes | | fk `labels(id)` on delete set null | `D3` |
| + `logged_by` | uuid | no | | fk `profiles(id)` on delete restrict | `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) |
| + `freelancer_id` | uuid | yes | | fk `freelancers(id)` on delete restrict | `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`) |
| + `list_id` | uuid | yes | | fk `lists(id)` on delete set null | `O-IMPORT-01.R1` |
| `attempt_count` | integer | no | 0 | `>= 0` | display cache for `S-PIPE-05.R3` |
| `last_attempt_at` | timestamptz | yes | | | `S-LEAD-13.R2` |
| `entered_at` | timestamptz | no | `now()` | | `O-OVER-01.R2`, paging |
| `is_dnc` | boolean | no | false | | `D4`, `S-LEAD-14` |
| `dnc_reason` | text | yes | | `is_dnc or dnc_reason is null` | `S-PIPE-05.R1` |
| `future_note` | text | yes | | | `S-PIPE-10.R2` |
| + `cooling_until` | timestamptz | yes | | | `D1`, `S-PIPE-20.R1` |
| + `pool_flag` | boolean | no | false | | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `Q1` |
| + `pool_entered_at` | timestamptz | yes | | | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| + `pool_clock_at` | timestamptz | yes | | | `D2`, `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| + `private_pool_until` | timestamptz | yes | | | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| `locked_until` | timestamptz | yes | | written by something outside this repository today; read by nothing after stage 2; dropped in stage 3 | `S-PIPE-20.R4` (replaced) |
| `pull_count` | integer | no | 0 | `>= 0` | `S-PIPE-19.R1` |

Rules the columns carry, not the screens:

- `owner_id` is written only by `crm_assign_lead`, `crm_claim_leads` and `crm_release_lead`. A policy refuses every other writer, a function included (`D5`, `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`)).
- `source_text`, `source_seller_id` and `source_campaign_id` are written only in the insert inside `crm_add_lead`. No function has an update path for them (`D3`).
- `logged_by` is set from `auth.uid()` inside `crm_add_lead` and from the importing account inside `crm_import_rows`. It has no update path (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`)).
- `pool_clock_at` is the later of the last recorded attempt, the last saved result, the next callback time and the next meeting time, computed at write. `private_pool_until` is `pool_clock_at + the resolved pool_days` (`D2`, `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `Q5`).
- `pool_flag` is set by `crm_release_lead` and cleared by `crm_claim_leads` (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-PIPE-22.R3`).

#### 2.3.2 `lead_state` (live)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `lead_id` | uuid | no | | pk, fk `leads(id)` on delete cascade | one row per lead, `S-LEAD-05.R3` |
| `status_code` | text | no | `'new'` | fk `lead_status(code)` on update cascade | `D4` |
| `callback_at` | timestamptz | yes | | `status_code <> 'interested' or callback_at is not null` (deferred inside the save function) | `S-LEAD-04.R2` |
| `budget_band`, `budget_other` | text | yes | | | `S-LEAD-11.R2` |
| `payment_type` | text | yes | | `in ('cash','installment')` or null | `S-LEAD-11.R1` |
| `down_payment_code`, `down_payment_other` | text | yes | | `down_payment_code is null or payment_type = 'installment'` | `S-LEAD-11.R1` |
| `interest_type`, `interest_area` | text | yes | | | `S-LEAD-04.R1` |
| `note` | text | yes | | | `S-LEAD-01.R1` |
| `updated_at` | timestamptz | no | `now()` | | `O-PERF-03.R1` |
| `updated_by` | uuid | yes | | fk `profiles(id)` | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |

#### 2.3.3 `lead_status` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `code` | text | no | | pk | `D4` |
| `name_ar`, `name_en` | text | no | | | `A-SHELL-04.R1` |
| + `behaviour` | text | no | `'return'` | `in ('keep','return','block')` | `D4`, `S-LEAD-21.R1` |
| `sort` | integer | no | 100 | | `S-LEAD-02.R1` |
| + `active` | boolean | no | true | | `D4` |

Seed after migration 71, matching `D4` exactly:

| code | name_ar | behaviour |
| --- | --- | --- |
| `new` | جديد | return |
| `wrong_number` | رقم غلط | block |
| `not_interested` | مش مهتم | block |
| `broker` | بروكر | block |
| `has_resale` | ريسيل | return |
| `interested` | مهتم ومتابعة | keep |
| `meeting_set` | الالتزام بالميتنج | keep |
| `future_potential` | اهتمام مستقبلي | keep |

`no_answer` is not a picker result. It exists as a value the no-answer path writes to `lead_state.status_code` today and it stays as a row with `behaviour = 'return'` and `active = false`, so the column's foreign key keeps working and the picker never offers it (`S-PIPE-06.R1`, `D4`).

#### 2.3.4 `attempts` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | bigint identity | no | | pk | `M1` |
| `lead_id` | uuid | no | | fk `leads(id)` on delete cascade | `S-LEAD-13.R1` |
| `seller_id` | uuid | no | | fk `profiles(id)` on delete restrict | `M1`, `O-KPI-02.R1` |
| `batch_id` | uuid | yes | | fk `batches(id)` on delete set null | `S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`) |
| `channel` | text | no | `'call'` | `in ('call','whatsapp')` | `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`) |
| `outcome` | text | no | | fk `lead_status(code)` | `M2`, `M3` |
| `note` | text | yes | | | `S-LEAD-13.R1` |
| `attempted_at` | timestamptz | no | `now()` | | `M1`, `D2` |
| + `voided` | boolean | no | false | | `S-PIPE-06.R1`, `M1` |
| + `voided_at`, `voided_by` | timestamptz, uuid | yes | | fk `profiles(id)` | `S-PIPE-06.R3` |

#### 2.3.5 `batches`, `batch_leads` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `batches.id` | uuid | no | `gen_random_uuid()` | pk | `M9` |
| `batches.seller_id` | uuid | no | | fk `profiles(id)` | `S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`) |
| `batches.size` | integer | no | | `between 1 and 50` | `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) |
| `batches.status` | text | no | `'open'` | `in ('open','closed')` | `S-PIPE-02.R1` |
| `batches.opened_at` | timestamptz | no | `now()` | | `M9` |
| + `batches.closed_at` | timestamptz | yes | | | `S-PIPE-03.R1` |
| `batch_leads.batch_id` | uuid | no | | fk `batches(id)` on delete cascade, pk part | `S-PIPE-02.R1` |
| `batch_leads.lead_id` | uuid | no | | fk `leads(id)` on delete cascade, pk part | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`) |
| `batch_leads.added_at` | timestamptz | no | `now()` | | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`) |
| `batch_leads.closed_at` | timestamptz | yes | | | `S-PIPE-03.R1` |
| + `batch_leads.result` | text | yes | | fk `lead_status(code)` | `S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`) |

A partial unique index enforces one open batch per seller: `create unique index batches_one_open on batches(seller_id) where status = 'open'` (`S-PIPE-01.R4`).

#### 2.3.6 `meetings` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | `S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`) |
| `lead_id` | uuid | no | | fk `leads(id)` on delete cascade, **unique** | `S-LEAD-05.R3` |
| `seller_id` | uuid | no | | fk `profiles(id)` | `M5` |
| `scheduled_at` | timestamptz | no | | | `S-CAL-01.R1` |
| `kind` | text | no | `'visit'` | `in ('visit','call')` | live |
| `held` | boolean | no | false | | `S-PIPE-13.R1` |
| `note` | text | yes | | | live |
| + `approach_code` | text | yes | | | `D8`, `S-LEAD-17.R2` |
| + `developer_name` | text | yes | | | `D8` |
| + `project_name` | text | yes | | | `D8` |
| + `place_code` | text | yes | | | `D8` |
| + `direct_sales_name` | text | yes | | | `D8` |
| + `feedback` | text | yes | | | `S-LEAD-17.R2`, `S-CAL-06.R1` |
| `result` | jsonb | yes | | read-only after migration 71, dropped in stage 3 | retired |

The unique on `lead_id` is what makes "never a second meeting" a database fact rather than a convention (`S-LEAD-05.R3`).

#### 2.3.7 `sales` (live since 0094, three commission lines since 0114)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | `S-DEAL-01.R1` |
| `lead_id` | uuid | no | | fk `leads(id)` on delete cascade, **unique** | `S-DEAL-01.R1`, `M8` |
| `unit_id` | uuid | yes | | fk `resale_units(id)` on delete set null | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |
| `amount` | numeric(14,2) | no | | `> 0` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `sale_date` | date | no | `(now() at time zone 'Africa/Cairo')::date` | | `M8`, `A-SHELL-10.R1` |
| `closing_seller_id` | uuid | no | | fk `profiles(id)` on delete restrict | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `M8` |
| `source_seller_id` | uuid | yes | | fk `profiles(id)` on delete set null, copied from `leads.source_seller_id` at insert | `D3` |
| `split_pct_closing` | numeric(5,2) | no | 100 in the column; the function passes `settings.sale_rate_closing` (0.5) | `between 0 and 100` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `split_pct_tl` | numeric(5,2) | no | 0.2 | `between 0 and 100` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `split_pct_source` | numeric(5,2) | no | 0 | `between 0 and 100`; written as 0 from 0114 on, kept for the rows that carry it | `D3`, retired |
| `commission_closing` | numeric(14,2) | no | | `>= 0` and `= round(amount * split_pct_closing / 100, 2)` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `commission_tl` | numeric(14,2) | no | 0 | `>= 0` and `= round(amount * split_pct_tl / 100, 2)` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `commission_source` | numeric(14,2) | no | | `>= 0` and `= round(amount * split_pct_source / 100, 2)`; 0 on every row written from 0114 on | `D3`, retired |
| `freelancer_id` | uuid | yes | | fk `freelancers(id)` on delete restrict | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| `freelancer_term_kind` | text | yes | | `in ('pct','fixed')` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| `freelancer_term_value` | numeric(12,2) | yes | | `>= 0` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| `freelancer_commission` | numeric(14,2) | no | 0 | `>= 0` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| `freelancer_payout_id` | uuid | yes | | fk `freelancer_payouts(id)` on delete set null | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `voided_at` | timestamptz | yes | | | `S-DEAL-01.R1` |
| `voided_by` | uuid | yes | | fk `profiles(id)` | `O-AUDIT-02.R1` |
| `void_reason` | text | yes | | | `O-AUDIT-02.R1` |
| `created_by` | uuid | no | | fk `profiles(id)` | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| `created_at`, `updated_at`, `updated_by` | | | | | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |

The money is three rates off the sale price, never a share of a commission pool. 0114 replaced the old rule, and the change is the reason the section reads the way it does.

| Line | Rate, from `settings` | Column | Rate as it stands | Who it pays |
| --- | --- | --- | --- | --- |
| The seller who closed | `sale_rate_closing` | `split_pct_closing` / `commission_closing` | 0.5% | `closing_seller_id` |
| The team lead | `sale_rate_tl` | `split_pct_tl` / `commission_tl` | 0.2% | the closing seller's team lead |
| The freelancer who brought the lead | the register's own term, not a rate in settings | `freelancer_term_value` / `freelancer_commission` | 1% until the register says otherwise | `freelancer_id` |
| The source line | cancelled on the owner's word | `split_pct_source` / `commission_source` | 0 | nobody; the pair stays for history |

Constraints that hold the arithmetic together:

- `sales_pct_total`: `split_pct_closing + split_pct_tl + split_pct_source <= 100`. 0114 dropped `sales_pct_sum`, which forced the closing and source percentages to add to 100 and is what made the old default pay the closer the whole sale.
- `sales_comm_closing`, `sales_comm_tl` and `sales_comm_source`: each commission equals `round(amount * its own percentage / 100, 2)`, so a hand edit cannot break the arithmetic.
- `freelancer_commission` is not derived from the split and is not subtracted from it; it is its own amount (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
- A voided sale stays on the row with `voided_at`, is excluded from every report and every payout, and reopens its lead (`S-DEAL-01.R1`).

The five figures the sale screen shows, and the only place each comes from:

| Figure | Expression | Serves |
| --- | --- | --- |
| The amount | `sales.amount` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| The closing seller's commission | `sales.commission_closing` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| The team lead's commission | `sales.commission_tl` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| The freelancer's commission | `sales.freelancer_commission` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| The net left to the company | `amount - commission_closing - commission_tl - freelancer_commission` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |

One fact the row does not carry: the team lead's line has no person on it. There is no `tl_id` column, so a report attributes it through the closing seller's `profiles.team_lead_id` as that column stands at read time, and a seller who moves team moves their past team-lead lines with them. Section 9.4 names it and section 10 asks the owner whether the sale should store the team lead when the reports start paying it.

#### 2.3.8 `sale_split_history` (new)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | bigint identity | no | | pk | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `sale_id` | uuid | no | | fk `sales(id)` on delete cascade | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `changed_by` | uuid | no | | fk `profiles(id)` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `changed_at` | timestamptz | no | `now()` | | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `old_pct_closing`, `new_pct_closing` | numeric(5,2) | no | | | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `old_commission_closing`, `new_commission_closing` | numeric(14,2) | no | | | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `old_commission_source`, `new_commission_source` | numeric(14,2) | no | | | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |

#### 2.3.9 `freelancers`, `freelancer_payouts` and `freelancer_adjustments` (live since 0093 and 0113)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `freelancers.id` | uuid | no | `gen_random_uuid()` | pk | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancers.name` | text | no | | `length(btrim(name)) between 1 and 120` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancers.phone_e164` | text | no | | **unique**, `~ '^\+[1-9][0-9]{7,14}$'` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-06.R1` |
| `freelancers.term_kind` | text | no | | `in ('pct','fixed')` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancers.term_value` | numeric(12,2) | no | | `> 0`, `term_kind <> 'pct' or term_value <= 100` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancers.active` | boolean | no | true | | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancers.created_by`, `updated_by` | uuid | no / yes | | fk `profiles(id)` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancer_payouts.id` | uuid | no | `gen_random_uuid()` | pk | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.freelancer_id` | uuid | no | | fk `freelancers(id)` on delete restrict | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.period_month` | date | no | | `date_trunc('month', period_month) = period_month` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.seq` | integer | no | 1 | `>= 1`; unique `(freelancer_id, period_month, seq)` | decision 19 |
| `freelancer_payouts.amount` | numeric(14,2) | no | | `>= 0`; the claimed lines plus the adjustments it absorbs | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.paid_at` | timestamptz | yes | | | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.paid_by` | uuid | yes | | fk `profiles(id)`, `(paid_at is null) = (paid_by is null)` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| + `freelancer_payouts.voided_at` | timestamptz | yes | | | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| + `freelancer_payouts.void_reason` | text | yes | | | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts.created_by` | uuid | no | | fk `profiles(id)` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.id` | uuid | no | `gen_random_uuid()` | pk | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.freelancer_id` | uuid | no | | fk `freelancers(id)` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.sale_id` | uuid | yes | | fk `sales(id)`; set on a clawback the void wrote | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.payout_id` | uuid | yes | | fk `freelancer_payouts(id)`; the payout the void reversed | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.period_month` | date | no | | the month the adjustment belongs to, which for a clawback is the month after the paid payout | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.amount` | numeric | no | | signed: a clawback is negative | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.reason` | text | yes | | | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.applied_payout_id` | uuid | yes | | fk `freelancer_payouts(id)`; null until a payout absorbs it | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_adjustments.created_by`, `created_at` | uuid, timestamptz | yes / no | `now()` | fk `profiles(id)` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |

Rules the three tables carry, all live since 0113:

- A payout claims its sale lines: `sales.freelancer_payout_id` is written when the payout is created, so a line belongs to at most one payout and the month's money is a sum of lines, never an inference.
- A payout is never deleted. An unpaid payout that is reversed keeps its row with `voided_at` and `void_reason`, releases its lines, and `seq` stays honest for the month.
- A paid payout is not reversed. Voiding a sale inside it records a negative `freelancer_adjustments` row dated the following month, which the next payout absorbs, so money that left is recovered instead of rewritten.
- A sale cannot move out of its payout's month, and a payout whose net is zero or negative is refused rather than created.

#### 2.3.10 `profiles` (live, extended)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | | pk, references `auth.users(id)` | `A-AUTH-01.R1` |
| `username` | text | no | | unique, `~ '^[a-z0-9._-]{3,32}$'` | `O-USERS-01.R2` |
| `full_name`, `email`, `phone_e164`, `phone_raw` | | | | | `O-USERS-02` |
| `role_code` | text | no | `'seller'` | + `in ('seller','team_lead','head_of_sales','owner')` | `A-AUTH-06.R1` |
| `team_lead_id` | uuid | yes | | fk `profiles(id)` on delete set null, `team_lead_id <> id` | `in_my_team` |
| `active` | boolean | no | true | | `A-AUTH-05.R1` |
| + `deleted_at` | timestamptz | yes | | | `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`) |
| + `load_cap` | integer | yes | | `between 1 and 1000`; null means the company default | `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) |
| + `pool_days` | integer | yes | | `between 1 and 365`; on a seller it is that seller's period, on a team lead it is the team's | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| + `cooling_hours` | integer | yes | | `between 0 and 720` | `D1` |

`deleted_at` is what holds the username: the unique index on `username` stays, and the delete path does not touch it (`O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`)).

#### 2.3.11 `settings` (live, extended, one row)
| Column | Type | Null | Default | Check | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | integer | no | 1 | `id = 1` | one row |
| `office_label`, `office_lat`, `office_lng`, `office_radius_m`, `work_start`, `work_end` | live | | | | `O-ATT-02`, `O-ATT-03` |
| + `batch_size` | integer | no | 10 | `between 1 and 50` | `S-PIPE-16.R3`, `S-PIPE-16.R4` (was `S-PIPE-16.R1`), `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) |
| + `sale_rate_closing` | numeric | no | 0.5 | `between 0 and 100`; owner or head of sales only | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| + `sale_rate_tl` | numeric | no | 0.2 | `between 0 and 100`; owner or head of sales only | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| + `sale_rate_freelancer` | numeric | no | 1 | `between 0 and 100`; the default a new freelancer's percentage starts from | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| + `attempt_cap` | integer | no | 3 | `between 1 and 20` | `D2` |
| + `attempt_window_days` | integer | no | 3 | `between 1 and 30` | `D2` |
| + `cooling_hours` | integer | no | 48 | `between 0 and 720` | `D1` |
| + `pool_days` | integer | no | 14 | `between 1 and 365` | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| + `load_cap` | integer | no | 50 | `between 1 and 1000` | `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) |
| + `pool_alert_days` | integer | no | 3 | `between 0 and 90` | `O-OVER-01.R4` |
| + `batch_age_alert_hours` | integer | no | 48 | `>= 1` | `O-OVER-03.R1` |
| + `holidays` | date[] | no | `'{}'` | | `O-OPS-03.R1` |
| + `notification_defaults` | jsonb | no | `'{}'` | keys are event codes, values are objects of role to boolean | `O-OPS-03.R1`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`) |
| + `notification_log_months` | integer | no | 12 | `between 1 and 120` | decision 12 |

#### 2.3.12 `audit_log` (live, in its own shape) and `lead_events` (live, extended)
`audit_log` is live since 0099b and 0110 and it is **not** the shape this design first drew. It carries one row per change in four columns, and the four logs are its `action`. The design extends that table and that writer; it never creates a second one.

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `audit_log.id` | bigint identity | no | | pk | every log |
| `audit_log.at` | timestamptz | no | `now()` | | every log |
| `audit_log.actor_id` | uuid | yes | | fk `profiles(id)` | every log |
| `audit_log.action` | text | no | | the log kind: `account`, `export`, `distribution`, `settings` | decision 6, `O-AUDIT-02` to `O-AUDIT-05` |
| `audit_log.entity` | text | no | | the table the changed row belongs to | `O-AUDIT-02.R1` |
| `audit_log.entity_id` | text | yes | | the changed row's id, as text | `O-AUDIT-02.R1` |
| `audit_log.detail` | jsonb | no | `'{}'` | `field`, `old_value`, `new_value`, `meta`; for `export` the filter summary and the row count, for `distribution` the count, the reason and the two sellers | `O-AUDIT-03.R1`, `O-AUDIT-04.R1`, `O-AUDIT-05.R1` |

The read side is a filter on `action`: the settings log already reads `action = 'settings'` through `crm_settings_log`, and 4.29.7's `crm_audit_page` reads the same column for the other three. A row's audience is a policy on `action`, not on a column that has to be added (3.2.5).

`lead_events` keeps its live columns and gains the field detail the trail needs:

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `lead_events.id` | bigint identity | no | | pk | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| `lead_events.lead_id` | uuid | no | | fk `leads(id)` on delete cascade | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| `lead_events.event_type` | text | no | | live value set | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| `lead_events.actor_id`, `at`, `note`, `meta` | live | | | | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| + `lead_events.field` | text | yes | | | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| + `lead_events.old_value`, `new_value` | text | yes | | | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| + `lead_events.reason` | text | yes | | | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |

#### 2.3.13 `targets`, `retention_policy` and `ops_faults` (live since 0115)
| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `targets.id` | uuid | no | `gen_random_uuid()` | pk | `O-KPI-06.R1` |
| `targets.scope` | text | no | | `in ('company','seller')` | `O-KPI-06.R1` |
| `targets.seller_id` | uuid | yes | | fk `profiles(id)` on delete cascade; null only when `scope = 'company'`, and the pair is held by `targets_scope_seller` | `O-KPI-06.R1` |
| `targets.period_month` | date | no | | first day of the Cairo month | `O-KPI-06.R1` |
| `targets.metric` | text | no | | `in ('calls','qualified','meetings','held','sales','units','revenue')` | `O-KPI-06.R1` |
| `targets.target_value` | numeric | no | | `>= 0` | `O-KPI-06.R1` |
| `targets.created_by` | uuid | yes | | fk `profiles(id)` | `O-KPI-06.R1` |
| `targets.created_at`, `updated_at` | timestamptz | no | `now()` | | `O-KPI-06.R1` |
| `retention_policy.id` | uuid | no | `gen_random_uuid()` | pk | `D7` |
| `retention_policy.table_name` | text | no | | **unique** | `D7` |
| `retention_policy.keep_months` | integer | no | | `> 0` | `D7`, `O-OPS-04.R1` |
| `retention_policy.enabled` | boolean | no | true | false means the table is purged only with its parent (decision X12) | `D7`, `O-OPS-04.R1` |
| `retention_policy.updated_by`, `updated_at` | uuid, timestamptz | yes / no | `now()` | fk `profiles(id)` | `O-AUDIT-05.R1` |
| `ops_faults.id` | uuid | no | `gen_random_uuid()` | pk | `O-OPS-02.R1` |
| `ops_faults.at` | timestamptz | no | `now()` | | `O-OPS-02.R1` |
| `ops_faults.kind` | text | no | | `save`, `pull`, `close`, `export`, `import`, `job`, `screen` | `O-OPS-02.R1` |
| `ops_faults.message` | text | yes | | what the caller says failed | `O-OPS-02.R1` |
| `ops_faults.context` | jsonb | no | `'{}'` | the facts the caller passes: the screen, the lead, the refusal code | `O-OPS-02.R1` |
| `ops_faults.build` | text | yes | | the client's build stamp | `A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`) |
| `ops_faults.actor_id` | uuid | yes | | fk `profiles(id)` | `O-OPS-02.R1` |
| `ops_faults.created_at` | timestamptz | no | `now()` | | `O-OPS-02.R1` |
| + `ops_faults.severity` | text | no | `'info'` | `in ('info','warn','fault')` | `O-OPS-02.R2` |
| + `ops_faults.notified_at` | timestamptz | yes | | | `O-OPS-02.R2` |

Three facts about the live tables the old text did not carry:

- **The metric set is seven, not three.** The live check allows `calls`, `qualified`, `meetings`, `held`, `sales`, `units` and `revenue`. The three `O-KPI-06.R1` names are carried as `calls` (leads worked, `M1`), `meetings` (`M5`) and `sales` (`M8`), and the target screen shows those three by default with the other four behind «مقاييس تانية».
- **A team target has no scope of its own.** The live check allows `company` and `seller` only, and `O-KPI-06.R1` asks for a target per team. A team is its team lead (decision 2), so a team's target is the row whose `scope = 'seller'` and whose `seller_id` is the team lead's own profile id. That is the same resolution decision 2 uses for `pool_days`, and it needs no column.
- **The retention seed keeps two logs on a period `D7` does not give them.** 0115 seeds `audit_log` 36, `lead_events` 36, `ops_faults` 12 and `backup_jobs` 24. `D7` says an account's logs are kept with the account, so the seed is the shorter promise. The design follows the seed because the database is right, and the difference is recorded here so the purge's behaviour is not a surprise later.

Seed as it stands, with the rows this design adds:

| table_name | keep_months | enabled | Why |
| --- | --- | --- | --- |
| `leads` | 36 | true | the lead and its contact data, 36 months after the last activity (`D7`, `O-OPS-04.R1`) |
| `attempts`, `meetings`, `lead_cil`, `roleplays`, `sales`, `sale_split_history`, `freelancer_adjustments` | 36 | false | purged with the lead they hang off, in the same pass (`D7`) |
| `audit_log` | 36 | true | seeded live |
| `lead_events` | 36 | true | seeded live |
| `ops_faults` | 12 | true | seeded live |
| `backup_jobs` | 24 | true | seeded live |
| `notifications` | 12 | true | the notification log's period, decision 12 |
| `resale_units`, `profiles` | 36 | false | kept with the unit and with the account (`D7`) |

#### 2.3.14 Reference tables that do not change
`labels`, `lead_labels`, `lists`, `suppression`, `resale_units`, `resale_unit_owner`, `resale_interests`, `contact_requests`, `broadcasts`, `broadcast_recipients`, `notifications`, `notification_settings`, `push_subscriptions`, `profile_phone_history`, `office_points`, `attendance`, `saved_filters`, `knowledge_pages`, `knowledge_files`, `map_points`, `roleplays`, `lead_cil` keep their live columns. The migrations add:

- `routing.mode text not null default 'shares' check (mode in ('fixed','round_robin','shares'))`, `routing.is_campaign boolean not null default false` (migration 76). This is the split the HLD requires between a label's shares, changed by a team lead and above, and a campaign's mode, priority and caps, changed by the head of sales and the owner (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)).
- `notifications.pushed_at timestamptz` and `notifications.event text not null default 'lead_new'` (migration 79).
- `notification_settings` gains nothing; the defaults move to `settings.notification_defaults` and a user's row is the override (`S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)).
- `attendance.late_minutes integer` and `early_minutes integer` are live since 0116, stamped by a trigger on the punch from the work hours that were in force; `attendance.distance_m integer` is the design's and still pending (migration 80), written at punch time (`O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`), `O-ATT-03.R1`).
- `lists.kind` is the design's, not live: the import form's list kind is added with the other `O-IMPORT-01.R1` columns (migration 76).
- `suppression.reason text`, `blocked_by uuid`, `blocked_at timestamptz` (migration 71), for `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`).

### 2.4 Indexes, and the query each one serves
| Index | Definition | Query it serves | Serves |
| --- | --- | --- | --- |
| `leads_owner_entered` | `(owner_id, entered_at desc, id desc)` | The batch tab and every owned list: `where owner_id = $1 order by entered_at desc, id desc` with keyset paging | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `S-PIPE-04.R2` |
| `leads_pool` | `(entered_at desc, id desc) where owner_id is null and is_dnc = false` | The general pool count and the pull's candidate selection | `D1`, `S-PIPE-20.R5` |
| `leads_sweep` | `(private_pool_until) where owner_id is not null and private_pool_until is not null` | The 25,000-lead sweep: `where owner_id is not null and private_pool_until < now() order by private_pool_until limit 500` | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| `leads_data_page` | `(entered_at desc, id desc)` | The data table's default page | `O-DATA-03.R1` |
| `leads_data_page_name` | `(full_name, id)` | The data table sorted by name | `O-DATA-03.R1` |
| `leads_data_page_phone` | `(phone_e164, id)` | The data table sorted by phone | `O-DATA-03.R1` |
| `leads_name_trgm` | `gin (full_name gin_trgm_ops)` | The header search from 2 characters and the row filter | `A-SHELL-01.R1`, `S-PIPE-07.R1` |
| `leads_phone_key` | `(phone_e164)` | The duplicate check in add, import and profile save | `S-PIPE-14.R2`, `O-IMPORT-03.R2` |
| `leads_source_campaign` | `(source_campaign_id) where source_campaign_id is not null` | The per-campaign report and the per-list report | `O-PIPE-05.R4`, `O-IMPORT-05.R1` |
| `leads_source_seller` | `(source_seller_id) where source_seller_id is not null` | Source credit in the reports | `O-IMPORT-05.R1`, `M8` |
| `leads_freelancer` | `(freelancer_id) where freelancer_id is not null` | The freelancer statement's lead count | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `leads_logged_by` | `(logged_by)` | The import report and the audit of who logged what | `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) |
| `state_followup` | `(callback_at, lead_id) where status_code = 'interested'` | The follow-up tab and the late count | `S-PIPE-11.R1`, `S-PIPE-11.R3`, `O-PIPE-02.R1` |
| `state_status` | `(status_code, updated_at)` | The result mix per seller and the qualified metric | `O-KPI-03.R2`, `M4` |
| `attempts_lead_time` | `(lead_id, attempted_at desc) where voided = false` | The attempt cap and the call history grouped by batch | `D2`, `S-LEAD-13.R1` |
| `attempts_seller_time` | `(seller_id, attempted_at) where voided = false` | The per-seller and per-period report | `M1`, `O-KPI-02.R1` |
| `attempts_batch` | `(batch_id) where batch_id is not null` | Per-batch history and the close's worked check | `S-PIPE-17.R1`, `S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`) |
| `meetings_time` | `(scheduled_at)` | The month and week range and the day list | `S-CAL-01.R2` |
| `meetings_seller_time` | `(seller_id, scheduled_at)` | A seller's calendar and the held list | `S-CAL-05.R1`, `S-PIPE-13.R1` |
| `batches_one_open` | unique `(seller_id) where status = 'open'` | The pull's open-batch refusal | `S-PIPE-01.R4` |
| `sales_date` | `(sale_date)` | The sale metric per period | `M8`, `O-KPI-02.R1` |
| `sales_freelancer` | `(freelancer_id, sale_date) where freelancer_id is not null` | The freelancer statement per period | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `audit_action_time` | `(action, at desc)` | The four logs, newest first | `O-AUDIT-02.R1` to `O-AUDIT-05.R1` |
| `audit_entity` | `(action, entity, entity_id)` | A lead's distribution history and an account's trail | `O-AUDIT-04.R1` |
| `lead_events_lead_time` | `(lead_id, at desc)` | The lead's trail | `O-AUDIT-01.R2` |
| `notifications_user_time` | `(user_id, created_at desc)` | The bell list and the badge | `S-NOTIF-01.R1` |
| `notifications_unpushed` | `(created_at) where pushed_at is null` | The push sender | `S-NOTIF-04.R1` |
| `targets_unique_idx` | unique `(scope, coalesce(seller_id, '00000000-…'::uuid), period_month, metric)` | The target against actual, and the upsert's conflict key | `O-KPI-06.R1` |
| `ops_faults_at_idx` | `(at desc)` | The fault list, newest first | `O-OPS-02.R1` |
| `backup_jobs_created_at_idx` | `(created_at desc)` | The backup list | `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`) |
| `freelancer_adjustments_lookup_idx` | `(freelancer_id, period_month)` | The unabsorbed adjustments a payout takes | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancers_phone` | unique `(phone_e164)` | The refusal in `O-FREE-06.R1` | `O-FREE-06.R1` |

Two indexes are deliberately absent. There is no index on `leads.updated_at` (the pool clock does not read it, `D2`), and there is no index on `attempts.outcome` alone (every query that filters by outcome also filters by seller or lead, and a single-column index would be dead weight at 25,000 leads).

### 2.5 Migrations
The live database is at **0116**, not at 65, and it got there without this document's numbering. The first draft planned migrations 66 to 81; the build that ran used its own numbers, and five of the planned steps landed in a different shape than the plan drew. The two tables below are the reconciliation: the first says where every planned step actually landed, the second is the work that is still open, numbered from 0117 so a file number can never be reused.

A migration marked **reversible** ships with its reverse SQL in the same file, commented under `-- reverse`. A migration marked **one-way** has no safe reverse and is deployed on its own, after the app stops reading the thing it removes.

**Where the plan landed**

| Planned | Live file | State | What is actually there |
| --- | --- | --- | --- |
| 66 | `0089_stage1_roles_helpers.sql` | live | `head_of_sales`, `deleted_at`, `load_cap`, `pool_days`, `cooling_hours`, the helper predicates |
| 67 | `0090_policy_rewrite.sql`, `0091_policy_rewrite_rest.sql` | live | Every policy rewritten onto the helpers, `policy_backup` written first |
| 68 | `0092_lead_attribution.sql` | live | `source_seller_id`, `source_campaign_id`, `logged_by`, `list_id`, `pool_flag`, `pool_entered_at`, `pool_clock_at`, `private_pool_until`; the backfill ran |
| 69 | `0093_freelancers.sql` | live | `freelancers`, `freelancer_payouts`, `leads.freelancer_id`, `crm_freelancer_save`, `crm_normalize_phone` |
| 70 | `0094_sales.sql`, `0095_grants_new_tables.sql`, `0100_sale_closes_lead.sql`, `0101_void_sale_audit.sql`, `0112_freelancer_money_fixes.sql`, `0114_sale_commission_lines.sql` | live, in a different shape | The sale, its split history and the three writers; then the lead-closing rule, the void with its audit, the freelancer money fixes, and the three commission lines that replaced the 100% split |
| 71 | none | pending | `lead_status.behaviour` and `active`, the six meeting detail columns, `suppression.reason` / `blocked_by` / `blocked_at` |
| 72 | none | pending | `attempts.voided` / `voided_at` / `voided_by`, `batch_leads.result`, `leads.cooling_until` |
| 73 | none | pending | `crm_pool_clock`, `crm_pool_sweep`, `crm_release_lead`, the redefined `lead_pool` view, the schedule |
| 74 | none | pending | `crm_claim_leads`, `crm_assign_lead`, and the pull and routing rewired onto them |
| 75 | none | pending | the `crm_save_result` of 4.8 |
| 76 | none | pending | `routing.mode` / `is_campaign`, `lists.kind`, `crm_distribute`, `crm_reassign`, `crm_set_load_cap`, `crm_set_pool_days`, `crm_lift_block`, the settings columns |
| 77 | `0115_reporting_tables.sql` | partly live | `targets` landed; `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix`, `crm_overview`, `crm_exceptions`, `crm_data_page`, `crm_campaign_report`, `crm_list_report`, `crm_target_upsert` are all pending (4.29) |
| 78 | `0099b_freelancer_and_closed_deals.sql`, `0110_settings_log.sql` | partly live | `audit_log` and `crm_audit_write` are live in the `action` / `entity` / `entity_id` / `detail` shape, and the settings log already writes and reads them; the field triggers and the four read policies are pending |
| 79 | none | pending | `notification_events`; `notifications.event` and `pushed_at` are already live |
| 80 | `0115_reporting_tables.sql`, and 0116 (the attendance lateness trigger, applied to live and not yet committed when this was written) | partly live | `retention_policy` and `ops_faults` landed, and `attendance.late_minutes` / `early_minutes` are stamped by a trigger; `crm_purge_retention`, `crm_anonymize_lead`, `crm_fault`, `ops_faults.severity` and `attendance.distance_m` are pending |
| 81 | none | pending | the drop of `case_owner_id`, `locked_until` and `meetings.result` |

Seven live migrations were never in the plan and the design has to carry them: `0102b_client_deals` and `0103_resale_unit_developer` (a client's past deals, `resale_units.developer`), `0104b_pool_clock_cooling`, `0105_pull_open_batch_link`, `0106_save_internal_flag`, `0107_set_dnc`, `0108_test_scalar_branches`, `0110_settings_log` and `0111_backup_jobs`. Their functions are named in 4.34 and their columns in 2.3.14.

**What is still open, numbered from 0117**

| # | File | Stage | What it does | Reversible |
| --- | --- | --- | --- | --- |
| 0117 | `0117_results_and_meetings.sql` | 2 | `lead_status.behaviour` and `active` with the eight seeded rows; the six meeting detail columns and the backfill from `meetings.result`; `suppression.reason`, `blocked_by`, `blocked_at` | yes for the columns; the backfill is one-way |
| 0118 | `0118_attempts_and_cooling.sql` | 2 | `attempts.voided`, `voided_at`, `voided_by`, `batch_leads.result`, `leads.cooling_until`; `crm_void_attempt`, `crm_mark_no_answer`; the attempt cap in the save | yes |
| 0119 | `0119_assignment.sql` | 1 | `crm_claim_leads` and `crm_assign_lead`; `pull_batch` and `crm_route_leads` rewired onto them; execute revoked from `public` and `anon` | yes |
| 0120 | `0120_pool_clock.sql` | 2 | `crm_resolve_pool_days`, `crm_pool_clock`, `crm_cooling_until`, `crm_pool_sweep`, `crm_release_lead`; the `lead_pool` view redefined; the sweep scheduled | yes, except the schedule |
| 0121 | `0121_save_result.sql` | 2 | the `crm_save_result` of 4.8, with the previous body kept under `-- reverse` | yes |
| 0122 | `0122_distribution.sql` | 3 | `routing.mode` / `is_campaign`, `lists.kind`, `crm_distribute`, `crm_reassign`, `crm_set_load_cap`, `crm_set_pool_days`, `crm_lift_block`, and the settings columns of 2.3.11 | yes |
| 0123 | `0123_reports.sql` | 3 | The twelve read functions of 4.29 and `crm_target_upsert` | yes |
| 0124 | `0124_audit.sql` | 3 | The field triggers on `leads`, `lead_state`, `meetings` and `sales`; the four select policies on `audit_log.action`; `lead_events.field`, `old_value`, `new_value`, `reason` | yes |
| 0125 | `0125_notifications.sql` | 3 | `notification_events`, the defaults moved into `settings.notification_defaults`, the push sender | yes |
| 0126 | `0126_retention_and_faults.sql` | 3 | `crm_purge_retention`, `crm_anonymize_lead`, `crm_fault`, `ops_faults.severity` and `notified_at`, `attendance.distance_m`, the rest of the retention seed, the monthly purge schedule | yes, except the schedule |
| 0127 | `0127_drop_retired_columns.sql` | 3, separate deploy | Drops `leads.case_owner_id`, `leads.locked_until`, `meetings.result` | **one-way** |

Two ordering notes. 0119 belongs to stage 1 even though it is numbered after 0117 and 0118: stage 1's app calls `crm_assign_lead` from the pull, and stage 1 is deployed before stage 2 starts, so the application order is 0117, 0118, 0119 only if the stages slip together; the build order stays 0119 first, then 0117 and 0118, and the file numbers stay in application order because that is what `builds/*/ROLLBACK.md` records. And 0127 is deployed alone, at least one release after 0126, once no code reads the three columns (`S-PIPE-20.R4`, decision 17).

**What each stage does to live rows.**

| Stage | What the existing rows look like after it | What could look different to a seller |
| --- | --- | --- |
| 1 | Every lead has a `logged_by` and its source resolved; every lead keeps its owner, its attempts and its meetings; `pull_count` is already backfilled from `batch_leads` by migration 63 | Nothing in the pipeline changes shape. A pull adds a pull count and clears a flag nobody displays yet. The panel shows three new read-only facts |
| 2 | Leads gain a pool clock at their next save; a lead with no activity for 14 days starts returning to the pool; a fourth attempt on one lead is refused; `no_answer` results written before the stage are left as they are | A seller can lose a lead to the pool that today they would keep, and a lead can refuse a fourth call. Both are the requirements, and both are visible |
| 3 | Leads older than 36 months are deleted with their dependants; `case_owner_id`, `locked_until` and `meetings.result` are dropped in 81 | The numbers screens may change a figure that was previously computed differently. The blocked-numbers list and the audit screens appear |

## 3. Row-level security
### 3.1 Helper predicates
Every policy is built from these and from nothing else. A policy that names a role code is a defect (decision 11).

| Helper | Definition | State |
| --- | --- | --- |
| `my_role()` | `select role_code from profiles where id = auth.uid()` | live |
| `is_owner()` | `my_role() = 'owner'` | live |
| `is_company_wide()` | `my_role() in ('head_of_sales','owner')` | new, 66 |
| `is_team_lead()` | `my_role() = 'team_lead'` | live |
| `is_staff()` | `my_role() in ('team_lead','head_of_sales','owner')` | live, redefined in 66 |
| `my_team_lead_id()` | `select coalesce(p.team_lead_id, p.id) from profiles p where p.id = auth.uid()` | new, 66 |
| `same_team(user_id)` | `user_id = auth.uid() or my_team_lead_id() = (select coalesce(team_lead_id, id) from profiles where id = user_id)` and `is_team_lead()` | new, 66 |
| `in_my_team(lead_id)` | The lead's owner reports to the caller | live |
| `can_view_lead(lead_id)` | `is_company_wide()` or the lead's owner is the caller, or `is_team_lead()` and `in_my_team(lead_id)` | live, redefined in 66 |
| `can_edit_lead_labels(lead_id)` | `is_staff()` and `can_view_lead(lead_id)` | live |
| `seller_can_work(lead_id)` | The caller owns the lead and is active | live |
| `crm_scope_ok(user_id)` | `user_id = auth.uid()` or `is_company_wide()` or (`is_team_lead()` and `same_team(user_id)`) | live, redefined in 66 |
| `notif_push_enabled(event)` | The caller's switch for that event | live |
| `internal()` | `current_setting('crm.internal', true) = 'on'` | live, `sql/57`, `sql/59` |
| `can_decide_request(request_id)` | The unit's lister, or `is_staff()` in scope | new, 76 |
| `my_load_cap()` | `coalesce(profiles.load_cap, settings.load_cap)` for the caller | new, 76 |

### 3.2 Policies, table by table
`S` is seller, `T` team lead, `H` head of sales, `O` owner. Every table below is `enable` and `force row level security`, and no policy is granted to `anon`. Where a row says "all four", the predicate is written so that it also holds for a role that is added later, which is why it calls a helper.

#### 3.2.1 The lead and what hangs off it
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `leads` | select | `can_view_lead(id)` | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`), `O-PIPE-07.R1` |
| `leads` | insert | `auth.uid() is not null` and `owner_id = auth.uid()` or `is_staff()` and `owner_id is null` or `owner_id` is a seller in scope; `logged_by = auth.uid()` is forced by a `with check` on the column default | `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `O-IMPORT-04.R1` |
| `leads` | update | `is_staff()` and `can_view_lead(id)` and `owner_id` unchanged and `source_text`, `source_seller_id`, `source_campaign_id`, `logged_by` unchanged, or `internal()` | `D3`, `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) |
| `leads` | delete | `false` (no role deletes a lead; the purge and the anonymise path run as the owner of the function) | `D7`, `O-OPS-04.R1` |
| `lead_state` | select | `can_view_lead(lead_id)` | `S-LEAD-01.R1` |
| `lead_state` | insert, update | `seller_can_work(lead_id)` or (`is_staff()` and `can_view_lead(lead_id)` and `my_role() in ('head_of_sales','owner')`), or `internal()` | `O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`), `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) |
| `lead_state` | delete | `false` | `D7` |
| `lead_status` | select | `auth.uid() is not null` | `S-LEAD-02.R1` |
| `lead_status` | insert, update, delete | `is_owner()` | `D4` |
| `attempts` | select | `can_view_lead(lead_id)` | `S-LEAD-13.R1`, `O-PIPE-07.R1` |
| `attempts` | insert | `seller_can_work(lead_id)` and `seller_id = auth.uid()` and `voided = false` | `S-LEAD-10.R1` |
| `attempts` | update | `false` (only `crm_void_attempt` writes, and it is `security definer`) | `S-PIPE-06.R3` |
| `attempts` | delete | `false` | `M1` |
| `batches` | select | `seller_id = auth.uid()` or `is_staff()` and `crm_scope_ok(seller_id)` | `S-PIPE-02.R1`, `O-PIPE-01.R1` |
| `batches` | insert, update | `false` (only `pull_batch` and `close_batch`) | `S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`), `S-PIPE-03.R3` |
| `batch_leads` | select | the batch's predicate | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`) |
| `batch_leads` | insert, update, delete | `false` | `S-PIPE-03.R3` |
| `meetings` | select | `can_view_lead(lead_id)` | `S-CAL-01.R1` |
| `meetings` | insert, update | `seller_can_work(lead_id)` and `seller_id = auth.uid()`, or `is_company_wide()`, or `internal()` | `S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`), `S-LEAD-17.R2` |
| `meetings` | delete | `false` | `S-LEAD-05.R3` |
| `roleplays` | select | `can_view_lead(lead_id)` or `with_id = auth.uid()` | `S-LEAD-18.R3`, `S-LEAD-18.R4` (was `S-LEAD-18.R1`) |
| `roleplays` | insert | `author_id = auth.uid()` and `can_view_lead(lead_id)` | `S-LEAD-18.R3`, `S-LEAD-18.R4` (was `S-LEAD-18.R1`) |
| `roleplays` | delete | `author_id = auth.uid()` or `is_staff()` | `S-LEAD-18.R2` |
| `lead_cil` | select | `can_view_lead(lead_id)` | `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`) |
| `lead_cil` | insert, update | `seller_can_work(lead_id)` or `is_company_wide()` | `S-LEAD-12.R1` |
| `sales` | select | `can_view_lead(lead_id)` | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |
| `sales` | insert, update, delete | `false` (only `crm_create_sale`, `crm_update_sale`, `crm_set_sale_split`) | `S-DEAL-01.R1` |
| `sale_split_history` | select | `can_view_lead((select lead_id from sales where id = sale_id))` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `sale_split_history` | insert, update, delete | `false` | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `lead_events` | select | `can_view_lead(lead_id)` | `O-AUDIT-01.R2` |
| `lead_events` | insert | `false` (trigger only) | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |
| `lead_events` | update, delete | `false` | `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) |

#### 3.2.2 Intake, labels and routing
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `lists` | select, insert, update, delete | `is_owner()`, except `select`, which is `is_company_wide()`: the list report is the head of sales' (`O-IMPORT-05.R1`) and every import path is the owner's (`O-IMPORT-01` to `O-IMPORT-04`) | `O-IMPORT-01.R1`, `O-IMPORT-05.R1` |
| `suppression` | select | `auth.uid() is not null`: every signed-in user reads the blocked-number list, because a seller who cannot check a number will call it, and lifting a block is still a manager's (`O-DND-01.R2`) | `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`), `S-LEAD-03.R2`, `S-LEAD-03.R3` (was `S-LEAD-03.R1`) |
| `suppression` | insert | `is_staff()` | `S-LEAD-03.R2`, `S-LEAD-03.R3` (was `S-LEAD-03.R1`) |
| `suppression` | delete | `is_owner()` | `sql/59`, `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`) |
| `labels` | select | `auth.uid() is not null` | `S-PIPE-08.R2`, `S-PIPE-08.R3` (was `S-PIPE-08.R1`) |
| `labels` | insert, update, delete | `is_staff()` | `S-LABEL-01.R1` |
| `lead_labels` | select | `can_view_lead(lead_id)` | `S-PIPE-05.R3` |
| `lead_labels` | insert, update, delete | `can_edit_lead_labels(lead_id)` | `S-LEAD-19.R1`, `S-LEAD-19.R2` |
| `routing` | select | `is_staff() and (is_campaign = false or is_company_wide())`: one table carries label shares for a team lead and campaign routing for the head of sales and the owner | `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `O-PIPE-05.R7` |
| `routing` | insert, update, delete, `is_campaign = false` | `is_staff()` | `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `S-LABEL-03.R7`, `S-LABEL-03.R8` (was `S-LABEL-03.R2`) |
| `routing` | insert, update, delete, `is_campaign = true` | `is_company_wide()` | `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) |
| `freelancers` | select | `auth.uid() is not null` (the panel shows the name on a lead) | `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`) |
| `freelancers` | insert, update, delete | `is_company_wide()` | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) |
| `freelancer_payouts` | select, insert, update | `is_company_wide()` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `freelancer_payouts` | delete | `false` | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |

Two of these need a column-level guard, because the row predicate cannot see the column: `routing` carries both settings in one table, so the campaign columns (`mode`, `priority`, `daily_cap`) are protected by a `before insert or update` trigger `trg_routing_split` that raises `refused:routing_not_yours` when a non-company-wide caller changes one of them, and by the row policy for the rest (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)).

#### 3.2.3 Resale, requests and broadcasts
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `resale_units` | select | `created_by = auth.uid()` or (`is_team_lead()` and `same_team(created_by)`) or `is_company_wide()`: a seller has no units list, and another team's units are not theirs to read | `S-RESALE-01.R1`, `S-RESALE-05.R1` |
| `resale_units` | insert | `auth.uid() is not null` (a seller saves from the lead, a manager from the screen) | `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`) |
| `resale_units` | update | `created_by = auth.uid()` or `is_staff()` | `S-RESALE-05.R1` |
| `resale_units` | delete | `false` | `D7` |
| `resale_unit_owner` | select | `is_staff()` or `exists (select 1 from contact_requests r where r.unit_id = unit_id and r.requester_id = auth.uid() and r.status = 'approved')` or `exists (select 1 from resale_units u where u.id = unit_id and u.created_by = auth.uid())` | `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`) |
| `resale_unit_owner` | insert, update | `is_staff()` or the unit's lister | `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`) |
| `resale_interests` | select | `can_view_lead(lead_id)` or `is_staff()` | `D6` |
| `resale_interests` | insert, delete | `can_view_lead(lead_id)` | `S-RESALE-03.R1` |
| `contact_requests` | select | `requester_id = auth.uid()` or `lister_id = auth.uid()` or `is_staff()` | `S-REQ-01.R1` |
| `contact_requests` | insert | `requester_id = auth.uid()` and `status = 'pending'` | `S-REQ-01.R1` |
| `contact_requests` | update | `false` (only `crm_decide_request`) | `S-REQ-02.R2` |
| `broadcasts` | select | `sender_id = auth.uid()` or `exists (select 1 from broadcast_recipients r where r.broadcast_id = id and r.user_id = auth.uid())` or `is_company_wide()` | `S-BCAST-02.R1` |
| `broadcasts` | insert | `sender_id = auth.uid()` and `is_staff()` | `S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`) |
| `broadcast_recipients` | select | `user_id = auth.uid()` or the broadcast's sender or `is_company_wide()` | `S-BCAST-02.R1` |
| `broadcast_recipients` | update | `user_id = auth.uid()` (the `read_at` mark only, guarded by a trigger) | `S-BCAST-03.R1` |

#### 3.2.4 Notifications
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `notifications` | select | `user_id = auth.uid()` | `S-NOTIF-01.R1` |
| `notifications` | update | `user_id = auth.uid()` and only `read_at` changes | `S-NOTIF-02.R1` |
| `notifications` | insert, delete | `false` (trigger and `notif_write`) | `S-NOTIF-01.R1` |
| `notification_settings` | select, insert, update | `user_id = auth.uid()` | `S-NOTIF-03.R2`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`) |
| `notification_events` | select | `auth.uid() is not null` | `S-NOTIF-03.R1` |
| `notification_events` | insert, update, delete | `is_owner()` | `S-NOTIF-03.R1` |
| `push_subscriptions` | select, insert, delete | `user_id = auth.uid()` | `S-NOTIF-04.R1` |

#### 3.2.5 People, attendance, settings
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `profiles` | select | `id = auth.uid()` or `is_company_wide()` or (`is_team_lead()` and `same_team(id)`) or (`my_role() = 'seller'` and `id in (select team_lead_id from profiles where id = auth.uid())`) | `A-AUTH-06.R1`, `O-PIPE-07.R1` |
| `profiles` | update | `id = auth.uid()` and only the contact columns change (a trigger refuses a role, manager, active or deleted change), or `is_owner()` | `A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`), `O-USERS-02.R3`, `O-USERS-02.R4` (was `O-USERS-02.R1`) |
| `profiles` | insert, delete | `false` (the `admin-users` edge function holds the service key; the row is written there) | `O-USERS-01.R1`, `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`) |
| `profile_phone_history` | select | the `profiles` predicate for `profile_id` | `O-USERS-02.R3`, `O-USERS-02.R4` (was `O-USERS-02.R1`) |
| `profile_phone_history` | insert | `is_owner()` or `profile_id = auth.uid()` | `A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`) |
| `office_points` | select | `auth.uid() is not null` | `S-ATT-01.R1` |
| `office_points` | insert, update, delete | `is_owner()` | `O-ATT-02.R1` |
| `attendance` | select | `profile_id = auth.uid()` or `is_company_wide()` or (`is_team_lead()` and `same_team(profile_id)`) | `O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`) |
| `attendance` | insert, update, delete | `false` (only `crm_attendance_punch`) | `S-ATT-01.R2` |
| `settings` | select | `auth.uid() is not null` | `S-PIPE-16.R3`, `S-PIPE-16.R4` (was `S-PIPE-16.R1`) |
| `settings` | update | `false` (only `crm_settings_update`, which checks each column's owner) | `O-OPS-03.R1`, `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) |
| `targets` | select | `is_staff()` and (`seller_id is null` or `crm_scope_ok(seller_id)`) | `O-KPI-06.R1` |
| `targets` | insert, update, delete | `is_staff()` and `crm_scope_ok(seller_id)` | `O-KPI-06.R1` |
| `audit_log` | select, `action = 'account'` | `is_owner()` | `O-AUDIT-02.R1` |
| `audit_log` | select, `action = 'export'` | `is_company_wide()` | `O-AUDIT-03.R1` |
| `audit_log` | select, `action = 'distribution'` | `is_staff()` and `crm_scope_ok(((detail -> 'meta') ->> 'to_seller')::uuid)` | `O-AUDIT-04.R1` |
| `audit_log` | select, `action = 'settings'` | `is_company_wide()` | `O-AUDIT-05.R1` |
| `audit_log` | insert, update, delete | `false` (writers only) | decision 6 |
| `retention_policy` | select | `is_company_wide()` | `O-OPS-04.R1` |
| `ops_faults` | select | `is_company_wide()` | `O-OPS-02.R1` |
| `ops_faults` | insert | any signed-in user, for their own failure only (`actor_id = auth.uid()`) | `O-OPS-02.R1` |
| `retention_policy` | insert, update, delete | `false` (the job and `crm_purge_retention` only) | `O-OPS-04.R1` |
| `ops_faults` | update, delete | `false` (nobody edits a fault) | `O-OPS-02.R1` |
| `saved_filters` | all | `user_id = auth.uid()` | `O-DATA-02.R1` |
| `knowledge_pages`, `knowledge_files`, `map_points` | select | `auth.uid() is not null` | `S-KNOW-01.R1` |
| `knowledge_pages`, `knowledge_files`, `map_points` | insert, update, delete | `is_staff()` | `S-KNOW-03.R2`, `S-KNOW-03.R3` (was `S-KNOW-03.R1`) |

The live `audit_log` policy is the owner's; 0124 replaces it with the four below, one per `action`, and the settings log's `crm_settings_log` already reads through the same table. The four `audit_log` select policies are four permissive policies on one table. Permissive policies are OR-ed, and each one is restricted by `action`, so a row of one action can only be reached through its own policy. That is what lets one table carry four audiences (decision 6).

### 3.3 Rules a policy cannot express, and the function that enforces each
A policy answers "may this person touch this row". It cannot answer a question that depends on the old value, the clock, a count, or a second table read in the same statement. Each rule below is enforced in the function named, and the function re-checks it even when the policy has already passed.

| Rule | Why a policy cannot hold it | Enforced by | Codes |
| --- | --- | --- | --- |
| A result may only be saved by the seller who owns the lead, or staff in scope, and only with the fields that result needs | Depends on the old `status_code` and on which fields arrived | `crm_save_result` | `S-LEAD-10.R1`, `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) |
| A pull needs no open batch and a load under the cap | A count and a second table | `pull_batch` | `S-PIPE-01.R4`, `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) |
| A batch closes only when every lead has a result or an attempt | A count over `attempts` and `batch_leads` | `close_batch` | `S-PIPE-17.R1` |
| A lead may not be pulled inside its cooling period or over the attempt cap | Two clocks and a rolling count | `pull_batch`, `crm_save_result` | `D1`, `D2` |
| A lead is assigned through one operation only | A policy sees one row, not the path that reached it | `crm_claim_leads`, `crm_assign_lead` | `D5` |
| A sale exists once per lead and its split is set by the owner or the head of sales | A uniqueness rule with a role, and a money computation | `crm_create_sale`, `crm_set_sale_split` | `S-DEAL-01.R1`, `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| A freelancer's commission is computed with the seller's, in the same transaction | Two amounts that must agree | `crm_create_sale` | `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) |
| A second decision on a request is refused | Depends on the row's current status | `crm_decide_request` | `S-REQ-02.R2` |
| A save that would overwrite a newer change is refused | Depends on `updated_at` at the moment of the write | `crm_save_result` | `O-PERF-03.R1` |
| A block is lifted by a manager only | A role test on a table whose rows every seller may read | `crm_lift_block` | `O-DND-01.R2` |
| A batch size, a cap or a period is changed by the role the requirement names | One row holds many settings with different owners | `crm_settings_update`, `crm_set_load_cap`, `crm_set_pool_days` | `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`), `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| The undo belongs to the caller and lasts two minutes | A clock and an identity | `crm_void_attempt` | `S-PIPE-06.R3` |
| An account cannot delete itself or an owner | Two identity tests | `crm_account_delete`, called by the edge function | `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`) |
| A freelancer is never a user | A check across two tables | `crm_freelancer_save` | `O-FREE-06.R1` |

### 3.4 Adding the head-of-sales role without rewriting every policy
Three steps, all in 0089, 0090 and 0091, and nothing after them.

1. **0089 adds the code and the helpers.** `profiles.role_code` accepts `head_of_sales`. `is_company_wide()`, `my_team_lead_id()` and `same_team()` are created. `is_staff()` becomes `my_role() in ('team_lead','head_of_sales','owner')`, which makes every existing policy that already calls `is_staff()` admit the head of sales with no edit. `can_view_lead` and `crm_scope_ok` are redefined to call `is_company_wide()`, which gives the head of sales company scope on the lead, attempt, meeting and sale reads.
2. **0090 and 0091 remove every literal role code from every policy.** The migration reads `pg_policies`, and for each policy whose `qual` or `with_check` contains `'owner'`, `'team_lead'` or `'seller'`, replaces the literal test with the helper that means the same thing, then re-creates the policy. Before it re-creates anything it copies the old definition into `policy_backup(name, table_name, cmd, roles, qual, with_check, created_at)`, which is the reverse. A test asserts the end state: no row in `pg_policies` where `qual || with_check` matches `'owner'|'team_lead'|'seller'`.
3. **Nothing after 0091 mentions a role.** The next role, if there is one, is a `check` value plus a helper change, and the policies follow (`A-AUTH-06.R1`).

The one place the head of sales differs from the owner is written as its own predicate rather than as an exception inside a policy: `is_company_wide()` is true for both, `is_owner()` only for the owner, and the four owner-only writers (`lists`' writes, `office_points`, `retention_policy`'s writers, `audit_log` of action `account`) call `is_owner()` (`O-IMPORT-01.R1`, `O-ATT-02.R1`, `O-AUDIT-02.R1`).

### 3.5 The internal flag
`crm.internal` stays the only bypass, and it stays exactly as `sql/57` and `sql/59` left it: a transaction-local setting, set with `set_config('crm.internal','on',true)` immediately around one write and back to `'off'` immediately after, reachable only from inside a `security definer` function.

The four places it may be used, and no others:

| Function | Why the write needs it | Codes |
| --- | --- | --- |
| `crm_lead_result_routing` | Clearing the owner is the system's act, not the seller's | `S-PIPE-15.R2`, `sql/57` |
| `crm_release_lead` | The return to the pool clears the owner and the clock | `O-DIST-02.R2`, `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| `crm_pool_sweep` | The sweep has no user at all | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) |
| `crm_account_delete` | Returning a deleted account's leads has no user either | `O-USERS-03.R2` |

A fifth use is a defect. Migration 74 adds a comment on the setting and a `check` in the test suite that greps the repository's `sql/` for `crm.internal` and fails on a file that sets it outside those four functions.

### 3.6 Storage
| Bucket | Read policy | Write policy | Codes |
| --- | --- | --- | --- |
| `cil` (private) | `bucket_id = 'cil' and can_view_lead(((storage.foldername(name))[1])::uuid)` | same, on insert | `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`), `sql/57` |
| `resale` (public link) | public read | `auth.uid() is not null` on insert, `created_by = auth.uid()` or `is_staff()` on delete | `S-RESALE-02.R2` |

#### 3.2.7 The storage buckets
| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `storage.objects` | select, bucket `cil` | `bucket_id = 'cil' and can_view_lead(((storage.foldername(name))[1])::uuid)` | `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`), `sql/57` |
| `storage.objects` | insert, bucket `cil` | `bucket_id = 'cil' and can_view_lead(((storage.foldername(name))[1])::uuid)` | `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`), `sql/57` |
| `storage.objects` | select, bucket `resale` | public read | `S-RESALE-02.R2` |
| `storage.objects` | insert, bucket `resale` | `auth.uid() is not null` | `S-RESALE-02.R2` |
| `storage.objects` | delete, bucket `resale` | `created_by = auth.uid()` or `is_staff()` | `S-RESALE-02.R2` |

Written on 2026-12-30: section 3.6 described the two buckets and this table carried no row for either, so the storage policies existed in `sql/57` and in no design item.

Nothing private goes in `resale`, and the CIL bucket is never made public. That is the posture `8.5` of the HLD states and this design keeps.

---

## 4. Functions
### 4.0 Refusal codes and the strings they render as
Every function below raises `refused:<code>` with SQLSTATE `P0001`. The app reads the code, looks up `err.<code>` in `i18n.js`, and shows the value for the current language. The Arabic column is the value of that key in Arabic, which is the string the requirement names, so a case asserts the code and the Arabic text together (decision 16, `A-SHELL-04.R1`).

| Code | Arabic value | Named by |
| --- | --- | --- |
| `login_failed` | اسم المستخدم أو الباسورد غلط. | `A-AUTH-02.R1` |
| `short_password` | اكتب اسم المستخدم وباسورد 6 حروف على الأقل. | `A-AUTH-02.R2` |
| `inactive` | الحساب ده مش مفعّل | `A-AUTH-05.R1` |
| `phone_taken` | الرقم ده مستخدم على حساب تاني | `A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`) |
| `dup_phone` | موجود بالفعل | `S-PIPE-14.R2` |
| `label_edit` | تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس | `S-LEAD-19.R2` |
| `callback_required` | حدد معاد المكالمة الجاية الأول | `S-LEAD-04.R2` |
| `meeting_required` | حدد معاد الميتنج الأول | `S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`) |
| `import_no_phone` | ظبط عمود الموبايل الأول | `O-IMPORT-02.R2` |
| `bcast_empty` | اكتب الرسالة الأول | `S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`) |
| `bcast_no_pick` | اختار حد على الأقل | `S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`) |
| `pull_open_batch` | اقفل السحبة الأول | `S-PIPE-01.R4` |
| `close_open_leads` | فيه ليدز لسه ماتعملتش: | `S-PIPE-17.R1` |
| `over_cap` | وصلت للحد بتاعك، اقفل شغل الأول | `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) |
| `cooling` | الليد في فترة تبريد، جرّب بعدين | `D1` |
| `attempt_cap` | الليد وصل الحد الأقصى للمحاولات | `S-PIPE-20.R1` |
| `second_no_answer` | مردش متسجل على العميل ده خلاص في السحبة دي | `S-PIPE-06.R2` |
| `undo_window` | الوقت خلص، مش هينفع ترجع | `S-PIPE-06.R3` |
| `second_sale` | فيه بيعة متسجلة على الليد ده | `S-DEAL-01.R1` |
| `second_decision` | الريكوست ده اترد عليه خلاص | `S-REQ-02.R2` |
| `stale_save` | حد تاني عدّل الليد، حدّث وشوف | `O-PERF-03.R1` |
| `split_not_yours` | تقسيم البيعة لصاحب الشركة أو مدير المبيعات | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| `freelancer_is_user` | الرقم ده لحساب مستخدم، مش فريلانسر | `O-FREE-06.R1` |
| `seller_cannot_lift` | فك الحظر للإدارة بس | `O-DND-01.R2` |
| `not_my_team` | خارج نطاق فريقك | `O-DIST-04.R1` |
| `not_yours` | مش مسموح | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) |
| `outside_radius` | انت بعيد عن المكتب | `O-ATT-02.R2` |
| `location_unreadable` | معرفناش نقرا الموقع | `S-ATT-01.R2` |
| `batch_not_open` | السحبة دي مقفولة | `S-PIPE-03.R1` |
| `sale_required` | مفيش بيعة على الليد ده | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |
| `nothing_due` | مفيش مستحقات جديدة في الشهر ده | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `payout_paid` | المستخلص ده مدفوع للفريلانسر. الفلوس اللى خرجت بتتسجل تسوية على الشهر الجاي، مش بيتلغي | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `payout_voided` | المستخلص ده ملغي بالفعل | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `sale_in_paid_payout` | البيعة دي في مستخلص مدفوع. سجل تسوية على الشهر الجاي بدل ما تلغيها | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `sale_in_payout_month` | البيعة دي متضمنة في مستخلص شهر سابق. اعكس المستخلص الأول وبعدين انقلها | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `net_not_positive` | صافي الشهر مش موجب، فيه تسويات أكبر من المستحقات | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `adjustment_zero` | قيمة التسوية مش ينفع تكون صفر | `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `rate_not_yours` | نسب العمولة لصاحب الشركة أو الهيد أوف سيلز | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |

The last nine are live today as Arabic text raised by the freelancer and sale functions of 0112 to 0114, not yet as codes. Until stage 2 rewrites them, the app matches the sentence, and the code column is what it becomes (`A-SHELL-04.R1`, decision 16).

### 4.1 `crm_normalize_phone(p_raw text) returns text`
| | |
| --- | --- |
| Definer | no, `immutable`, `security invoker` |
| Reads | nothing |
| Writes | nothing |
| Transaction | none, it is a pure function |
| Refuses | returns `null` for a value that cannot be a number (too short, too long, letters only); the caller counts it as a bad number |
| Returns | `+20XXXXXXXXXX` for any Egyptian local form (`01xxxxxxxxx`, `00201…`, `+201…`, `201…`), `+<country><number>` for a number that already carries a non-Egyptian country code, `null` otherwise |

Rules: strips spaces, dashes, parentheses and a leading `00`; a leading `0` with 11 digits becomes `+20` plus the last 10; 12 or 13 digits starting `20` becomes `+20` plus the rest; any other number keeps its `+` and digits when it has 8 to 15 digits after the plus. This one function is the only normaliser (`O-IMPORT-02.R3`, `A-SHELL-02.R2`, `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`)).

### 4.2 `crm_add_lead(...) returns jsonb`
Signature: `crm_add_lead(p_full_name text, p_phone text, p_project text default null, p_source_text text default null, p_source_seller uuid default null, p_source_campaign uuid default null, p_freelancer uuid default null, p_labels uuid[] default '{}', p_assign_to uuid default null, p_result text default null, p_callback_at timestamptz default null, p_meeting_at timestamptz default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes, `set search_path = public` |
| Reads | `profiles` (role, active), `leads` (duplicate phone), `suppression`, `freelancers`, `settings` (pool days) |
| Writes | one `leads` row (`logged_by = auth.uid()`, `source_*` as passed, `owner_id` per the rule below), `lead_labels`, and through `crm_assign_lead` when `p_assign_to` is set; `lead_state` and `attempts` when `p_result` is given |
| Transaction | one; a failure writes nothing |
| Refuses | `refused:dup_phone` (موجود بالفعل) when the normalised phone already exists or is suppressed; `refused:over_cap` when `p_assign_to` is at its cap; `refused:callback_required` when the result is follow-up and no time is given; `refused:meeting_required` when the result is meeting commitment and no time is given |
| Returns | `{ok, lead_id, assigned, logged_by, source_text}` |

Ownership rule: a seller's own add gets `owner_id = auth.uid()`; a manager's add with `p_assign_to` goes through `crm_assign_lead` and therefore adds one pull; a manager's add without `p_assign_to` leaves `owner_id` null and the lead sits in the pool. `source_text` is whatever the caller typed and may be empty. Being the adder never writes the source (`D3`, `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`)).

### 4.3 `crm_assign_lead(p_lead_id uuid, p_to_seller uuid, p_kind text, p_reason text default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `leads` (owner, `is_dnc`, `cooling_until`), `profiles` (target role, active, `load_cap`), `settings.load_cap`, `count(leads)` for the target's owned leads |
| Writes | `leads.owner_id`, `leads.pull_count + 1`, `leads.pool_flag = false`, `leads.pool_entered_at`, `leads.pool_clock_at`, `leads.private_pool_until`; one `audit_log` row whose action is `distribution` |
| Transaction | one, with `select ... for update` on the lead row so two callers cannot both claim it |
| Refuses | `refused:over_cap` when the target owns at or over the cap; `refused:not_my_team` when the caller is a team lead and the target is outside the team; `refused:not_yours` when the caller is a seller; `refused:cooling` when `p_kind = 'pull'` and the lead is cooling |
| Returns | `{ok, lead_id, owner_id, pull_count}` |

`p_kind` is one of `pull`, `distribute`, `reassign`, `route`, `pool_take`, and it is only used for the log and for the cooling check. It never writes `source_*` (`D5`, `D3`, `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `O-AUDIT-04.R1`).

### 4.4 `crm_claim_leads(p_lead_ids uuid[], p_to_seller uuid, p_kind text, p_reason text default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads and writes | as 4.3, set-based: one `update leads ... where id = any(p_lead_ids) and owner_id is distinct from p_to_seller` with the cap check applied once to the target, not once per lead |
| Transaction | one; all leads move or none does |
| Refuses | the codes of 4.3, plus `refused:over_cap` computed as `existing owned + cardinality(p_lead_ids) > cap`, which refuses the whole batch rather than a part of it |
| Returns | `{ok, assigned, skipped, pull_counts}` |
| Granted to | nothing. It is called only from `pull_batch`, `crm_route_leads`, `crm_distribute` and `crm_reassign` (`D5`, `O-PERF-02.R1`) |

### 4.5 `crm_release_lead(p_lead_id uuid, p_kind text, p_reason text default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `leads`, `lead_state`, `batches` (the open batch holding the lead) |
| Writes | `owner_id = null`, `pool_flag = true`, `pool_entered_at = now()`, `pool_clock_at` and `private_pool_until` cleared, `lead_state.status_code = 'new'` and `callback_at = null`, `batch_leads.closed_at` on the open batch row, one `distribution` audit row when a person caused it |
| Transaction | one |
| Refuses | `refused:not_yours` when a seller calls it for a lead they do not own; nothing else, because a release is always allowed to the system |
| Returns | `{ok, lead_id, released, meeting_kept, unit_kept}` |

The meeting is not deleted and `resale_interests` is not touched, so the history and the unit link survive (`O-DIST-02.R2`, `D6`, `S-PIPE-15.R3`). The function sets `crm.internal` around the owner write (section 3.5).

### 4.6 `pull_batch() returns jsonb`
No arguments that identify the seller: the seller comes from the token (`S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`)).

| | |
| --- | --- |
| Definer | yes |
| Reads | `auth.uid()`, `batches` (open batch), `settings.batch_size`, `profiles.load_cap`, the pool selection over `leads` joined to `suppression` and `lead_state` |
| Writes | one `batches` row, `batch_leads` rows, then `crm_claim_leads` for the claimed set |
| Transaction | one; a failure leaves no batch |
| Refuses | `refused:pull_open_batch` (اقفل السحبة الأول) when an open batch exists; `refused:over_cap`; `refused:not_yours` when the caller is not a seller |
| Returns | `{ok, batch_id, size, leads: [{lead_id, full_name, phone_e164, project, attempt_count, pull_count}]}` |

Selection, in one statement: `owner_id is null and is_dnc = false and (cooling_until is null or cooling_until < now()) and not exists (suppression match) and (the rolling attempt count < settings.attempt_cap)`, ordered by `entered_at`, limited to `settings.batch_size`, `for update skip locked`. Taking what is left rather than refusing is the same statement with a smaller result (`S-PIPE-01.R3`, `S-PIPE-20.R5`, `D1`, `D2`, `O-PERF-02.R1`).

### 4.7 `close_batch(p_batch_id uuid) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `batches` (owner, status), `batch_leads`, `lead_state`, `attempts` (non-voided) |
| Writes | `batch_leads.closed_at` and `batch_leads.result` for every lead, `batches.status = 'closed'`, `batches.closed_at`, and through `crm_release_lead` for each lead the release rule releases |
| Transaction | one; a failure leaves the batch open with every lead in it |
| Refuses | `refused:batch_not_open`; `refused:not_yours` when the caller is not the batch's seller; `refused:close_open_leads` with the names of the leads that block it, when any lead has neither a `lead_state` row nor a non-voided attempt |
| Returns | `{ok, closed, stayed, released, blocking: [{lead_id, full_name}]}` |

Which leads stay and which go is `D4` applied to each lead's result, never a rule inside the close (`S-PIPE-03.R1`, `S-PIPE-15.R5`, `S-PIPE-15.R6` (was `S-PIPE-15.R1`), `S-PIPE-17.R1`).

### 4.8 `crm_save_result(...) returns jsonb`
Signature: `crm_save_result(p_lead_id uuid, p_status text, p_callback_at timestamptz default null, p_budget text default null, p_budget_other text default null, p_pay text default null, p_dp text default null, p_dp_other text default null, p_type text default null, p_area text default null, p_note text default null, p_future_note text default null, p_mtg_at timestamptz default null, p_dnc boolean default false, p_dnc_reason text default null, p_batch_id uuid default null, p_channel text default 'call', p_expected_updated_at timestamptz default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `leads` (owner, phone, cooling, source), `profiles` (role, team), `lead_state` (old status, `updated_at`), `lead_status.behaviour`, `attempts` (rolling count), `settings` (cap, window, cooling, pool days), `meetings` (the existing one) |
| Writes | `lead_state` (all result fields, `updated_at`, `updated_by`), one `attempts` row with `channel = p_channel`, the meeting (insert or update, never a second), `leads.is_dnc` and `suppression`, `leads.future_note`, `leads.attempt_count`, `leads.last_attempt_at`, `leads.cooling_until` when the cap is reached, the pool clock columns, and `lead_events` through the trigger |
| Transaction | one. A failure writes nothing (`S-LEAD-10.R1`) |
| Refuses | `refused:not_yours` (owner or staff in scope only); `refused:callback_required` (حدد معاد المكالمة الجاية الأول) when the result is follow-up with no time; `refused:meeting_required` when the result is meeting commitment with no time; `refused:stale_save` (حد تاني عدّل الليد) when `p_expected_updated_at` is older than `lead_state.updated_at`; `refused:attempt_cap` when the rolling count is at the cap |
| Returns | `{ok, attempt_id, meeting_id, returned_to_pool, status, cooling_until, pool_until, stale_check}` |

A save that changes nothing writes nothing: `crm_save_result` compares the incoming fields with the stored `lead_state` and the meeting, and when none of them differs it returns `{ok: true, unchanged: true}` with no attempt, no `lead_events` row and no meeting update (`S-PIPE-15.R4`). That check sits before the attempt insert, so the no-op path cannot bump the cap either.

Order inside the transaction, which matters: resolve the caller, read the lead and the old state, check the clock and the cap, call `crm_lead_result_routing` (which decides keep, return or block from `lead_status.behaviour` and calls `crm_release_lead` when the result returns the lead), write the state, write the attempt, upsert the meeting, write the DND and the suppression row, write the pool clock. That order is what makes a save one transaction and one attempt (`S-LEAD-10.R1`, `S-PIPE-15.R2`, `S-PIPE-18.R3`, `S-PIPE-18.R4`, `S-PIPE-18.R5` (was `S-PIPE-18.R1`), `D4`).

### 4.9 `crm_lead_result_routing(p_lead_id uuid, p_new_status text) returns boolean`
| | |
| --- | --- |
| Definer | yes |
| Reads | `leads.owner_id`, `profiles.role_code`, `lead_state.status_code`, `lead_status.behaviour` |
| Writes | through `crm_release_lead` when the new result's behaviour is `return`, and the suppression row when it is `block`; nothing else |
| Transaction | the caller's; it never opens its own |
| Refuses | `refused:not_yours` when the caller neither owns the lead nor is staff in scope |
| Returns | `true` when the lead was released, `false` otherwise |

The live version carries the rule as a literal list of two statuses (`sql/53`, `sql/55`, `sql/57`, `sql/59`). The target reads `lead_status.behaviour`, so a ninth result is a row (`D4`, `S-LEAD-21.R1`).

### 4.10 `crm_mark_no_answer(p_lead_id uuid, p_batch_id uuid default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `leads`, `attempts` (a no-answer already recorded in this batch), `lead_status` |
| Writes | one `attempts` row with `outcome = 'no_answer'`, `lead_state.status_code = 'no_answer'`, then `crm_release_lead`, then `leads.cooling_until = now() + settings.cooling_hours` |
| Transaction | one |
| Refuses | `refused:second_no_answer` (مردش متسجل على العميل ده خلاص في السحبة دي) when a non-voided `no_answer` exists for this lead and this batch; `refused:not_yours` |
| Returns | `{ok, attempt_id, cooling_until, returned}` |

A later batch may record a fresh one, and the cap still counts every no-answer across batches (`S-PIPE-06.R2`, `S-PIPE-18.R3`, `S-PIPE-18.R4`, `S-PIPE-18.R5` (was `S-PIPE-18.R1`), `D1`, `D2`).

### 4.11 `crm_void_attempt(p_attempt_id bigint) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `attempts` (seller, time, outcome), the state the attempt replaced (from `lead_events`) |
| Writes | `attempts.voided = true`, `voided_at`, `voided_by`; restores `lead_state` to the previous result and callback; `leads.attempt_count - 1`; clears `cooling_until` when the voided attempt set it |
| Transaction | one |
| Refuses | `refused:not_yours` when the attempt belongs to another seller; `refused:undo_window` (الوقت خلص، مش هينفع ترجع) after two minutes |
| Returns | `{ok, attempt_id, voided, restored_status}` |

The eight seconds is only how long the button shows; the server's window is two minutes (`S-PIPE-06.R1`, `S-PIPE-06.R3`).

### 4.12 `crm_sale_commission(p_amount numeric, p_pct numeric) returns numeric`
`immutable`, invoker, no reads, no writes, `round(p_amount * p_pct / 100, 2)`. It is the only place a commission percentage becomes money, and every function that needs a commission calls it (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)).

### 4.13 `crm_create_sale(p_lead_id uuid, p_amount numeric, p_split_pct_closing numeric default null, p_unit_id uuid default null, p_freelancer_id uuid default null, p_sale_date date default null, p_split_pct_tl numeric default null) returns jsonb`
Live since 0094, rewritten by 0112 and 0114. The six-argument version is dropped, so PostgREST has one candidate for the name.

| | |
| --- | --- |
| Definer | yes |
| Reads | `leads` (owner, `source_seller_id`, `freelancer_id`, `closed_at`), `settings` (`sale_rate_closing`, `sale_rate_tl`), `sales` (an existing sale), `freelancers` (term, active) |
| Writes | one `sales` row: `closing_seller_id = coalesce(lead.owner_id, auth.uid())`, `source_seller_id` copied from the lead, `split_pct_closing` and `split_pct_tl` from the arguments or the settings rates, `split_pct_source = 0`, the three commission lines, the freelancer term copied from the register as it stands now; then closes the lead (`closed_at`, `closed_by`, `closed_sale_id`, pool flag cleared, `private_pool_until` and `locked_until` cleared); one `lead_events` row of type `sale_recorded` |
| Transaction | one |
| Refuses | `refused:second_sale` when a live sale exists on the lead; `refused:not_yours` when the caller may not view the lead; `refused:not_yours` on a closed lead; a rate outside 0 to 100 |
| Returns | `{ok, sale_id, amount, split_pct_closing, commission_closing, split_pct_tl, commission_tl, split_pct_source: 0, commission_source: 0, freelancer_id, freelancer_commission, net_to_company, lead_closed}` |

The freelancer falls back to the lead's own: a sale recorded with the picker empty pays the freelancer the lead carries (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)). `net_to_company = amount - commission_closing - commission_tl - freelancer_commission`, computed in the function so the screen paints five figures without a second query (`S-DEAL-01.R1`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).

### 4.14 `crm_update_sale(p_sale_id uuid, p_amount numeric default null, p_unit_id uuid default null, p_sale_date date default null, p_closing_seller uuid default null, p_client_name text default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `sales`, `leads`, `freelancers` |
| Writes | the sale's own facts and the two commissions recomputed through `crm_sale_commission`; a `lead_events` row per changed field |
| Transaction | one |
| Refuses | `refused:not_yours` for a seller who does not own the lead; `refused:sale_required` when the id is not a sale |
| Returns | the five figures of 4.13 |

`p_closing_seller` is the only party column it can change. `source_seller_id` and `freelancer_id` are not parameters, so no correction can move them (`D3`, `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `O-FREE-04.R1`).

### 4.15 `crm_set_sale_split(p_sale_id uuid, p_split_pct_closing numeric default null, p_split_pct_tl numeric default null) returns jsonb`
Live since 0094, rewritten by 0114 for the three lines. The two-argument version is dropped.

| | |
| --- | --- |
| Definer | yes |
| Reads | `sales` (amount, current split), `profiles` (the caller's role) |
| Writes | `split_pct_closing` and `split_pct_tl` as given, both commissions recomputed through `crm_sale_commission`, `split_pct_source` and `commission_source` set to 0, one `sale_split_history` row carrying the old and new closing and source pairs |
| Transaction | one |
| Refuses | `refused:rate_not_yours` unless the caller is the owner or the head of sales; a rate outside 0 to 100 |
| Returns | `{ok, sale_id, split_pct_closing, commission_closing, split_pct_tl, commission_tl, split_pct_source: 0, commission_source: 0}` |

The team lead's line is set beside the seller's, so a split change is one call for both rates, and the history row keeps the old pair (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`), `Q2`). The three rates together may not exceed 100 (`sales_pct_total`).

### 4.16 `crm_freelancer_save(p_id uuid default null, p_name text default null, p_phone text default null, p_term_kind text default null, p_term_value numeric default null, p_active boolean default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `freelancers`, `profiles` (a user with this phone), `sales` (a recorded sale for this freelancer, for the term lock) |
| Writes | one `freelancers` row; one `audit_log` row whose action is `account` with the old and new term |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is the owner or the head of sales; `refused:freelancer_is_user` (الرقم ده لحساب مستخدم، مش فريلانسر) when `profiles.phone_e164` holds the number; `refused:dup_phone` when another freelancer holds it |
| Returns | `{ok, freelancer_id, term_kind, term_value}` |

A term change never touches a recorded sale, because the sale carries its own copy (`O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-04.R1`, `O-FREE-06.R1`).

### 4.17 `crm_freelancer_statement(p_freelancer_id uuid, p_period date default null) returns jsonb`
Live since 0093, rewritten by 0112 and 0113. Owner or head of sales only.

| | |
| --- | --- |
| Definer | yes |
| Reads | `freelancers`, `sales` for that freelancer in that Cairo month with `voided_at is null`, `freelancer_adjustments` for the same month, `freelancer_payouts` for the same month with `voided_at is null`, `leads` for the leads they brought |
| Writes | nothing |
| Transaction | read only |
| Refuses | `refused:not_yours` unless the caller is the owner or the head of sales |
| Returns | `{freelancer_id, name, phone_e164, term_kind, term_value, active, period_month, leads_brought, leads_brought_period, sales: [{sale_id, lead_id, lead_name, sale_date, amount, freelancer_commission, payout_id}], adjustments: [{adjustment_id, amount, reason, sale_id, applied_payout_id, created_at}], adjustments_total, payouts: [{payout_id, seq, amount, paid_at, paid_by, voided_at, void_reason}], owed, paid, remaining, overpaid}` |

The five figures the screen shows, each with one definition:

| Figure | Definition |
| --- | --- |
| `owed` | the month's non-voided `freelancer_commission` lines plus the month's `adjustments_total` |
| `paid` | the sum of the month's payouts that are not voided |
| `remaining` | `owed - paid`, which is negative only if a payout was created before a correction landed |
| `overpaid` | `greatest(paid - owed, 0)`, so a negative remaining is never read as a debt the freelancer owes |
| `adjustments_total` | the sum of the month's signed adjustments, a clawback being negative |

It is derived every time and stored nowhere (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`), decision 19).

### 4.18 `crm_freelancer_payout(p_freelancer_id uuid, p_period date default null) returns jsonb`
Live since 0093, rewritten by 0112 and 0113. Owner or head of sales only.

| | |
| --- | --- |
| Definer | yes |
| Reads | the month's non-voided `sales` lines with `freelancer_payout_id is null`, `freelancer_adjustments` with `applied_payout_id is null and period_month <= the month`, `freelancer_payouts` for the next `seq` |
| Writes | one `freelancer_payouts` row with `amount = sales_total + adjustments`, `sales.freelancer_payout_id` on each claimed line, `freelancer_adjustments.applied_payout_id` on each absorbed adjustment, one `audit_log` row of `action = 'account'` |
| Transaction | one |
| Refuses | `refused:nothing_due` when there is no line and no adjustment; `refused:net_not_positive` when the sum is zero or less, so a month whose only line is a clawback cannot become a negative payout; `refused:not_yours` for anyone else |
| Returns | `{ok, payout_id, freelancer_id, period_month, seq, amount, lines, sales_total, adjustments, adjustment_lines}` |

A sale that lands after the month's payout was marked paid creates `seq = 2` for the same month and claims only the new line, so a line is counted in one payout and the month's total still adds up (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

### 4.19 `crm_freelancer_payout_paid(p_payout_id uuid) returns jsonb`
Live since 0093. Owner or head of sales. Writes `paid_at = now()`, `paid_by = auth.uid()`, and one `audit_log` row of `action = 'account'`. Refuses `refused:not_yours` for anyone else, `refused:payout_voided` when the payout is voided, and `refused:second_decision` when it is already paid (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

### 4.19a `crm_freelancer_payout_reverse(p_payout_id uuid, p_reason text default null) returns jsonb`
Live since 0113. Owner or head of sales. The only way out of an unpaid payout.

| | |
| --- | --- |
| Definer | yes |
| Reads | `freelancer_payouts` (paid state, void state), `sales` claimed by it |
| Writes | `sales.freelancer_payout_id = null` on every non-voided line it holds, `freelancer_payouts.voided_at` and `void_reason`, one `audit_log` row of `action = 'account'` carrying the released line count |
| Transaction | one |
| Refuses | `refused:not_yours` for anyone else; `refused:payout_voided` when it is already voided; `refused:payout_paid` when it is paid, because money that left is settled with an adjustment, not by rewriting the row |
| Returns | `{payout_id, voided: true, released_sales}` |

The row is never deleted, so the month keeps its trace and `seq` stays honest (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

### 4.19b `crm_freelancer_adjustment_add(p_freelancer_id uuid, p_amount numeric, p_reason text default null, p_period date default null) returns jsonb`
Live since 0113. Owner or head of sales. Writes one signed `freelancer_adjustments` row dated the month given or the current Cairo month, and one `audit_log` row of `action = 'account'`. Refuses `refused:adjustment_zero` on a zero amount and `refused:not_yours` for anyone else. A negative amount is a clawback, and the next payout of that freelancer absorbs it (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

The automatic clawback is not this function: `crm_void_sale` writes one itself, dated the month after the paid payout, when a sale inside a paid payout is voided (`S-DEAL-01.R1`, `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)).

### 4.20 `crm_pool_sweep(p_limit integer default 500) returns jsonb`
| | |
| --- | --- |
| Definer | yes, called by `pg_cron`, with no `auth.uid()` |
| Reads | `leads` where `owner_id is not null and private_pool_until < now()`, `profiles` for the period resolution |
| Writes | through `crm_release_lead` for each selected lead, with `pool_flag = true` |
| Transaction | one pass, one transaction; the advisory lock is taken and released inside it |
| Refuses | nothing; a second concurrent call returns `{skipped: true}` |
| Returns | `{scanned, released, skipped}` |

Idempotent because the predicate it selects on is false after its own write, and safe to run twice because the second run finds nothing (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-PIPE-20.R4`, HLD 4.7).

### 4.21 `crm_import_rows(p_list_id uuid, p_rows jsonb, p_labels uuid[] default '{}') returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `lists` (the list's labels), `leads` (phone match), `suppression`, `settings` |
| Writes | `leads` rows with `logged_by = auth.uid()`, `list_id = p_list_id`, `source_campaign_id` from the list's campaign label, `lead_labels`, and `leads.source_text = the list's name` only when the row carries no source of its own |
| Transaction | one per chunk of 500 rows |
| Refuses | `refused:not_yours` unless the caller is the owner; `refused:import_no_phone` (ظبط عمود الموبايل الأول) when no row carries a phone |
| Returns | `{read, added, dup_in_file, dup_in_db, bad_number, blocked, lead_ids}` where the five categories add to `read` |

A row that is both a duplicate and a bad number counts once, as the duplicate (`O-IMPORT-03.R5`).

### 4.22 `crm_decide_request(p_request_id uuid, p_approve boolean) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `contact_requests` (status, `lister_id`), `resale_units` (lister), `profiles` (role, team) |
| Writes | `status`, `decided_by`, `decided_at`; one notification for the requester |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is the unit's lister or staff in scope; `refused:second_decision` (الريكوست ده اترد عليه خلاص) when a decision exists |
| Returns | `{ok, status, decided_by, decided_at}` |

The owner's number is released only through the `resale_unit_owner` policy after `status = 'approved'` (`S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`), `S-REQ-02.R2`).

### 4.23 `crm_send_broadcast(p_audience text, p_body text, p_user_ids uuid[] default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `profiles` (the sender's scope: team, company, everyone) |
| Writes | one `broadcasts` row, one `broadcast_recipients` row per person, one notification each |
| Transaction | one |
| Refuses | `refused:bcast_empty` (اكتب الرسالة الأول); `refused:bcast_no_pick` (اختار حد على الأقل); `refused:not_yours` for a seller; `refused:not_my_team` when a team lead names a seller outside the team |
| Returns | `{ok, broadcast_id, recipients}` |

### 4.24 `crm_distribute(p_lead_ids uuid[], p_to_seller uuid, p_reason text) returns jsonb` and `crm_reassign(p_from_seller uuid, p_lead_ids uuid[], p_to_seller uuid, p_reason text) returns jsonb`
Both are thin: scope check, then `crm_claim_leads` (or `crm_release_lead` per lead when `p_to_seller` is null), then one `audit_log` row whose action is `distribution` carrying `from`, `to`, the count and the reason. `crm_reassign` refuses `refused:not_my_team` outside a team lead's team and `refused:over_cap` at the target's cap. Neither opens its own transaction beyond the one it is in (`O-DIST-02.R1`, `O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`), `O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`), `O-DIST-04.R1`, `O-AUDIT-04.R1`).

### 4.25 `crm_route_leads(p_lead_ids uuid[], p_label_id uuid) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `routing` for the label (`mode`, `priority`, `share_pct`, `daily_cap`, `active`), `profiles` (active, `load_cap`), the day's assignment count per seller |
| Writes | through `crm_claim_leads`, one lead at a time in `fixed`, in priority order in `round_robin`, and to the seller furthest below their share in `shares` |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is staff; `refused:split_not_yours` when the caller changes a campaign setting |
| Returns | `{ok, routed, left_in_pool: [lead_id], reason}` |

A lead that finds nobody eligible stays in the pool, and the screen and the exception list both say why (`S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`), `S-LABEL-03.R7`, `S-LABEL-03.R8` (was `S-LABEL-03.R2`), `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`), `O-PIPE-05.R3`).

### 4.26 `crm_set_load_cap(p_seller uuid, p_cap integer) returns jsonb`, `crm_set_pool_days(p_scope text, p_id uuid, p_days integer) returns jsonb`
Both check the caller: a team lead may set a value for a seller in their team, the head of sales and the owner for anyone. Both write one `audit_log` row whose action is `settings` with the old and new value, and both refuse `refused:not_my_team` and `refused:not_yours` (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `O-AUDIT-05.R1`).

### 4.27 `crm_settings_update(p_patch jsonb) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `settings`, `profiles` (the caller's role) |
| Writes | the patched columns, one `audit_log` row whose action is `settings` per changed column with old and new, and, when `batch_size` changes, nothing else, because an open batch keeps its own size |
| Transaction | one |
| Refuses | `refused:not_yours` for a column the caller's role does not own: `batch_size`, `notification_defaults` and the company hours are the owner's and the head of sales'; the office points are the owner's; `attempt_cap`, `cooling_hours` and `pool_days` are the head of sales' and the owner's |
| Returns | `{ok, changed: [column]}` |

`S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) names the batch size as the head of sales' and the owner's, and `O-OPS-03.R1` names the settings as the owner's; the split above is the resolution, and it is recorded as decided (`S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`), `O-OPS-03.R1`, `O-AUDIT-05.R1`).

### 4.28 `crm_lift_block(p_suppression_id uuid) returns jsonb`
Manager only. Deletes the `suppression` row, clears `leads.is_dnc` and `dnc_reason` on the matching phone, writes one `lead_events` row per affected lead. Refuses `refused:seller_cannot_lift` (فك الحظر للإدارة بس) for a seller and a team lead (`O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`), `O-DND-01.R2`).

### 4.29 The read functions the reports and the lists call
Fourteen functions: the twelve the reports, the two lists, the trail and the fault log call, plus `crm_lead_page` and `crm_target_upsert`. Each figure a screen paints comes from one of them, and each is the only place its own arithmetic exists, so the KPI screen, the overview and the data table cannot disagree about a number (`O-KPI-05.R1`, `M7`). Twelve of them are `stable` and write nothing; `crm_fault` writes one fault row and `crm_target_upsert` writes one target row. The database is where a figure is computed, not the screen (`O-KPI-05.R1`, `O-DATA-01.R1`).

### 4.29.0 The rules all twelve share
| # | Rule | Why |
| --- | --- | --- |
| R1 | The range is two Cairo dates, both inclusive: `p_from` becomes `(p_from::timestamp at time zone 'Africa/Cairo')` and `p_to` becomes `((p_to + 1)::timestamp at time zone 'Africa/Cairo')`. A null bound is open on that side. | `A-SHELL-10.R1` and `O-KPI-01.R1` fix the range on the Cairo calendar; a timestamptz bound would drop or add a day |
| R2 | Every count that reads `attempts` filters `voided = false`; every count that reads `sales` filters `voided_at is null`. | `M1`, `O-KPI-02.R2`, `O-DATA-04.R3` |
| R3 | A lead is counted once per measure with `count(distinct lead_id)`, never by summing rows. The company figure is distinct across the company and is never the sum of the seller rows. | `M6`, `O-KPI-01.R3` |
| R4 | A rate is one numerator and one denominator from the same range, and it is `null` when the denominator is 0, never 0. | `M7`, `O-KPI-03.R1` |
| R5 | A `security definer` function repeats the scope check in its first block and raises `refused:not_yours`; an invoker function leaves the scope to the policy and says so in its row. | `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`), `3.3` |
| R6 | An empty scope is a row of zeros, never a missing row, and an inactive seller is still a row, marked. | `O-KPI-05.R3` |
| R7 | Money is `numeric` and is rounded once, at the return, to 2 places; a rate is returned unrounded. | `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) |
| R8 | A function that must aggregate rows the caller may not read one by one is `security definer` and takes its scope as arguments; nothing else is. | `3.2`, `9.4` |

| Function | Signature | Returns | Roles | Serves |
| --- | --- | --- | --- | --- |
| `crm_lead_page` | `(p_tab text, p_scope text default 'mine', p_scope_id uuid default null, p_ref uuid default null, p_cursor jsonb default null, p_limit int default 300)` | one tab's rows plus `next_cursor` and `total` | S, T, H, O | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `S-PIPE-04.R2`, `O-PIPE-01.R1` to `O-PIPE-07.R1` |
| `crm_data_page` | `(p_filters jsonb default '{}', p_sort text default 'entered_at', p_dir text default 'desc', p_cursor jsonb default null, p_limit int default 50)` | rows plus `total` and `next_cursor` | T, H, O | `O-DATA-01.R1`, `O-DATA-01.R2`, `O-DATA-03.R1`, `O-DATA-07.R1` |
| `crm_kpi_seller` | `(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)` | one row per seller, plus the pool size | T, H, O | `O-KPI-02.R1`, `O-KPI-05.R1` to `O-KPI-05.R3` |
| `crm_kpi_company` | `(p_from date, p_to date)` | the company figures, the team roll-up and the pool block | H, O | `O-KPI-01.R3`, `O-OVER-01.R3` |
| `crm_kpi_funnel` | `(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)` | the six steps and the rate at each | T, H, O | `O-KPI-03.R1` |
| `crm_kpi_mix` | `(p_from date, p_to date, p_scope text default 'company', p_id uuid default null)` | the count of each result per seller | T, H, O | `O-KPI-03.R2` |
| `crm_overview` | `(p_scope text default 'company', p_id uuid default null)` | the four figures, the pool block, the newest leads | T, H, O | `O-OVER-01.R1`, `O-OVER-01.R2`, `O-OVER-01.R4` |
| `crm_exceptions` | `(p_scope text default 'company', p_id uuid default null)` | the five cases of `O-OVER-03.R1` with their counts | T, H, O | `O-OVER-03.R1` |
| `crm_campaign_report` | `(p_label uuid, p_from date default null, p_to date default null)` | the eight figures of a campaign | T, H, O | `O-PIPE-05.R4` |
| `crm_list_report` | `(p_list uuid, p_from date default null, p_to date default null)` | the six figures and the two costs of a bought list | H, O | `O-IMPORT-05.R1`, `O-IMPORT-05.R2` |
| `crm_lead_trail` | `(p_lead uuid, p_actor uuid default null, p_from date default null, p_to date default null, p_limit int default 200)` | the lead's events, newest first | T, H, O | `O-AUDIT-01.R2` |
| `crm_audit_page` | `(p_action text, p_cursor jsonb default null, p_limit int default 50, p_actor uuid default null, p_from date default null, p_to date default null)` | one of the four logs, scoped to its audience | T (distribution), H (export, settings), O (all four) | `O-AUDIT-02.R1` to `O-AUDIT-05.R1` |
| `crm_fault` | `(p_kind text, p_message text default null, p_context jsonb default '{}', p_build text default null, p_severity text default 'info')` | the row it wrote | any signed-in user | `O-OPS-02.R1`, `O-OPS-02.R2` |
| `crm_target_upsert` | `(p_period date, p_scope text, p_seller_id uuid, p_metric text, p_value numeric)` | the row, plus one settings audit entry | T, H, O | `O-KPI-06.R1` |

### 4.29.1 `crm_lead_page(...) returns jsonb`: the one reader behind every pipeline tab
| | |
| --- | --- |
| Definer | no; the policy on `leads` is the scope, so a team lead cannot page another team by asking |
| Reads | `leads`, `lead_state`, `meetings`, `attempts`, `lead_labels`, `profiles`, `batches`, `batch_leads` |
| Returns | `{rows: [row], next_cursor, total}` where a row is `{lead_id, full_name, phone_e164, project, owner_id, owner_name, status_code, callback_at, meeting_at, meeting_held, attempt_count, pull_count, last_attempt_at, entered_at, is_dnc, late_seconds, labels: [code]}` |
| Refuses | nothing; an unknown tab is a defect the case catches, not a runtime refusal |
| Serves | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `S-PIPE-04.R2`, `O-PIPE-01.R1`, `O-PIPE-02.R1`, `O-PIPE-03.R1`, `O-PIPE-04.R1`, `O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`) |

The tab argument is the whole of the difference between the seller's tabs and the manager's:

| `p_tab` | Predicate | Order | Serves |
| --- | --- | --- | --- |
| `batch` | the caller's open batch's leads unioned with the caller's owned leads that have no result; for staff, the batch named by `p_ref` | `entered_at desc, id desc` | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `O-PIPE-01.R1` |
| `owned` | `owner_id = auth.uid()` | `entered_at desc, id desc` | `S-PIPE-04.R2` |
| `follow` | `status_code = 'interested' and callback_at is not null` | `callback_at asc` | `S-PIPE-11.R1` |
| `meeting` | `status_code = 'meeting_set'` | `meeting_at asc nulls last` | `S-PIPE-12.R1` |
| `held` | the lead's meeting has `held = true` | `meeting_at desc` | `S-PIPE-13.R1` |
| `future` | `status_code = 'future_potential'` | `entered_at desc` | `S-PIPE-10.R1` |
| `campaign` | the lead carries a campaign-kind label | `entered_at desc` | `S-PIPE-09.R1` |
| `batches` | one row per `batches` row in scope, not per lead: `{batch_id, seller_id, seller_name, size, state, opened_at, closed_at, worked, left}` | `opened_at desc` | `O-PIPE-01.R1` |

`p_scope` is `mine` for a seller's own tabs, `team` for a team lead (resolved to the team's sellers through `profiles.team_lead_id`), and `company` for the head of sales and the owner; `p_scope_id` narrows a company or team scope to one seller. `late_seconds` is `greatest(extract(epoch from (now() - callback_at)), 0)`, so the follow-up screen never computes a delay on the device and two phones agree (`O-PIPE-02.R1`).

### 4.29.2 `crm_kpi_seller(p_from date, p_to date, p_scope text default 'company', p_id uuid default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, because it must read every seller's attempts and sales to aggregate them, including a seller whose rows the caller may not open |
| Scope check | `is_company_wide()` for `company`; `is_team_lead()` and `p_id` in the caller's team for `team`; `refused:not_yours` otherwise |
| Reads | `profiles`, `attempts`, `leads`, `lead_state`, `meetings`, `sales`, `batches`, `batch_leads` |
| Returns | `{range: {from, to}, pool: {size}, rows: [row], totals: row}` |
| Refuses | `refused:not_yours` for a seller, and for a team lead naming another team |
| Serves | `O-KPI-02.R1`, `O-KPI-02.R2`, `O-KPI-05.R1`, `O-KPI-05.R2`, `O-KPI-05.R3` |

One row per seller in scope, and a seller with no activity in the range is a row of zeros rather than a missing row (`O-KPI-05.R3`):

| Field | Type | Definition |
| --- | --- | --- |
| `seller_id`, `full_name` | uuid, text | the seller |
| `state` | text | `active` or `inactive`, from `profiles.active`; an inactive seller still carries their period's numbers and is marked «موقوف» (`O-KPI-05.R3`) |
| `batches` | integer | `M9`: one per `batches` row with `opened_at` in the range, whatever its state now |
| `leads` | integer | `M6`: `count(distinct lead_id)` of the leads the seller held in the range, dated by the assignment that gave it to them |
| `calls` | integer | `M1`: one per non-voided `attempts` row with `attempted_at` in the range and `seller_id` the row's seller, «مردش» included |
| `answered` | integer | `M2`: distinct leads with at least one non-voided attempt in the range whose `outcome` is not `no_answer`, counted once and dated at the first such attempt |
| `no_answer` | integer | `M3`: distinct leads whose non-voided attempts in the range are `no_answer` only, dated at the last one |
| `qualified` | integer | `M4`: distinct leads with at least one non-voided attempt in the range whose `outcome` is `interested`, `meeting_set` or `future_potential`, dated at the earliest such attempt |
| `followups` | integer | distinct leads whose `lead_state.status_code = 'interested'` and whose `callback_at` falls in the range |
| `meetings` | integer | `M5`: every `meetings` row with `scheduled_at` in the range |
| `held` | integer | the subset of `meetings` with `held = true`; a held meeting is counted in both measures and never twice in one |
| `sales` | integer | `M8`: non-voided `sales` rows with `sale_date` in the range and `closing_seller_id` the row's seller |
| `open_batch_leads` | integer | distinct leads the seller holds in a batch that is still `open`, counted now rather than in the range (`O-KPI-05.R2`) |

`pool.size` is the company's general pool at the moment of the call, the same number `crm_overview` returns, so a team lead's screen can show it beside the rows without a second call (`O-KPI-05.R2`). `totals` repeats the same fields at scope level, with `leads` distinct across the scope and never the sum of the rows (`M6`).

### 4.29.3 `crm_kpi_company(p_from date, p_to date) returns jsonb`
| | |
| --- | --- |
| Definer | yes, with `is_company_wide()` in its first block |
| Reads | as 4.29.2, plus `profiles` for the team roll-up |
| Returns | `{range, company: row, teams: [row], pool: {size, cooling, never_pulled, never_called}}` |
| Refuses | `refused:not_yours` for a seller and a team lead |
| Serves | `O-KPI-01.R3`, `O-OVER-01.R3` |

`company` carries the same field names as a 4.29.2 row and is distinct across the company (`M6`); `teams` repeats it per team with the team's team lead as the key. The company figure is not the sum of `teams` and the screen labels it that way (`O-KPI-01.R3`).

### 4.29.4 `crm_kpi_funnel(p_from date, p_to date, p_scope text default 'company', p_id uuid default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, scope check as 4.29.2 |
| Reads | `batch_leads`, `audit_log` (`action = 'distribution'`), `attempts`, `lead_state`, `meetings`, `sales` |
| Returns | `{steps: [{key, count, rate_from_previous, rate_from_pulled}], range}` for `pulled`, `answered`, `followup`, `meeting`, `held`, `sale` |
| Refuses | `refused:not_yours` as 4.29.2 |
| Serves | `O-KPI-03.R1` |

| Step | One-sentence definition a case can assert |
| --- | --- |
| `pulled` | distinct leads that entered the scope inside the range: a `batch_leads.added_at` in the range, or an `audit_log` row of `action = 'distribution'` in the range whose `entity_id` is the lead, never the lead's current owner |
| `answered` | `M2` over the pulled set: distinct leads with at least one non-voided attempt in the range whose outcome is not `no_answer` |
| `followup` | distinct leads with `lead_state.status_code = 'interested'` whose `callback_at` falls in the range |
| `meeting` | `M5`: every meeting row scheduled in the range |
| `held` | the meeting rows of `meeting` with `held = true` |
| `sale` | `M8`: non-voided sales with `sale_date` in the range |

Every `rate_from_previous` is the step's count divided by the previous step's count, and `rate_from_pulled` is the step's count divided by `pulled`; both are `null` when the denominator is 0, and both come from one range (`M7`, `O-KPI-03.R1`). Changing the range moves every count and every rate in the same call.

### 4.29.5 `crm_kpi_mix(p_from date, p_to date, p_scope text default 'company', p_id uuid default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, scope check as 4.29.2 |
| Reads | `attempts` joined to `lead_status` for the order and the name |
| Returns | `{rows: [{seller_id, status_code, name_ar, name_en, count}], range}` |
| Refuses | `refused:not_yours` as 4.29.2 |
| Serves | `O-KPI-03.R2` |

The mix counts attempts, not leads: one non-voided attempt in the range adds one to its seller's row for the outcome it recorded, so a lead called four times with three different results contributes three, and a seller burning leads on «مش مهتم» and «رقم غلط» is visible without opening a lead (`O-KPI-03.R2`). Rows are ordered by `lead_status.sort`.

### 4.29.6 `crm_data_page(p_filters jsonb default '{}', p_sort text default 'entered_at', p_dir text default 'desc', p_cursor jsonb default null, p_limit int default 50) returns jsonb`
| | |
| --- | --- |
| Definer | no; the policy on `leads` is the scope, and `total` is a `count(*)` over the same predicate so a team lead's total is their team's |
| Reads | `leads`, `lead_state`, `profiles`, `lead_labels`, `attempts` (the last call), `lists`, `labels`, `suppression` |
| Returns | `{rows: [row], total, next_cursor, sort, dir}` with the row shape of 4.29.1 |
| Refuses | nothing; an unknown sort column falls back to `entered_at` |
| Serves | `O-DATA-01.R1`, `O-DATA-01.R2`, `O-DATA-03.R1`, `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`), `O-DATA-07.R1` |

The filter keys, every one applied in the query and never on the page: `q` (name or phone, from 2 characters), `seller`, `status`, `label`, `project`, `list`, `campaign`, `source`, `dnd`, `from`, `to`, `has_meeting`, `freelancer`. A key that is absent is not a filter; a key that is present with `null` means "is null". `q` is the search row's term, so a term carried in from the global search is visible in the box rather than filtering invisibly (`O-DATA-07.R1`).

Sorting is keyset: the allowed columns are `entered_at`, `full_name`, `phone_e164`, `last_attempt_at`, `attempt_count` and `pull_count`; the cursor carries `[sort value, id]`, the query orders by the pair, and `next_cursor` is the last row's pair, so a page never drifts when a row is written during the walk (`O-DATA-03.R1`, `O-PERF-01.R2`).

### 4.29.7 `crm_audit_page(p_action text, p_cursor jsonb default null, p_limit int default 50, p_actor uuid default null, p_from date default null, p_to date default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, because it joins `profiles` for the actor's name and a team lead may not read every profile |
| Audience check | `account` needs `is_owner()`; `export` and `settings` need `is_company_wide()`; `distribution` needs `is_staff()` and the row's target seller in scope; `refused:not_yours` otherwise |
| Reads | `audit_log`, `profiles` |
| Returns | `{rows: [{id, at, action, entity, entity_id, actor_id, actor_name, field, old_value, new_value, meta}], next_cursor, total}` |
| Refuses | `refused:not_yours` when the caller's role does not own that log |
| Serves | `O-AUDIT-02.R1`, `O-AUDIT-03.R1`, `O-AUDIT-04.R1`, `O-AUDIT-05.R1` |

The four logs are four values of `action` on one table, and `field`, `old_value` and `new_value` are read out of `detail`, which is where the live writer puts them (2.3.12, 4.32).

### 4.29.8 `crm_lead_trail(p_lead uuid, p_actor uuid default null, p_from date default null, p_to date default null, p_limit int default 200) returns jsonb`
| | |
| --- | --- |
| Definer | no; `can_view_lead` is the scope and it is the same predicate the lead itself obeys |
| Reads | `lead_events`, `profiles` |
| Returns | `{rows: [{id, at, event_type, actor_id, actor_name, field, old_value, new_value, note, meta}]}` newest first |
| Refuses | nothing; a lead the caller may not see returns no rows, exactly as the lead's own row would |
| Serves | `O-AUDIT-01.R2` |

`p_actor` narrows to one person and the two dates narrow to a range, both inclusive of the Cairo day (`O-AUDIT-01.R2`).

### 4.29.9 `crm_exceptions(p_scope text default 'company', p_id uuid default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, scope check as 4.29.2 |
| Reads | `lead_state`, `attempts`, `batches`, `meetings`, `leads`, `profiles`, `settings` |
| Returns | `{cases: [{key, count, filter}], scope}` where `filter` is the `crm_data_page` filter object that opens the rows behind the case |
| Refuses | `refused:not_yours` as 4.29.2 |
| Serves | `O-OVER-03.R1` |

| Case | Definition |
| --- | --- |
| `late_followups` | leads in scope with `lead_state.status_code = 'interested'` and `callback_at < now()` |
| `no_calls_today` | sellers in scope with no non-voided attempt since Cairo midnight |
| `stale_batches` | batches still `open` whose `opened_at` is older than `settings.batch_age_alert_hours` |
| `unheld_past_meetings` | meetings in scope with `scheduled_at < now()` and `held = false` |
| `never_pulled` | leads in the pool with `pull_count = 0` whose `entered_at` is older than `settings.pool_alert_days` days |

Each case carries the count and the filter that opens its rows, so the screen never re-derives a case in JavaScript (`O-OVER-03.R1`).

### 4.29.10 `crm_campaign_report(p_label uuid, p_from date default null, p_to date default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, `is_staff()` in its first block; a team lead reads a campaign but changes nothing |
| Reads | `leads`, `attempts`, `lead_state`, `meetings`, `sales`, `labels` |
| Returns | `{label_id, label_name, leads, handed_out, left, calls, answered, interested, meetings, held, sales, range}` |
| Refuses | `refused:not_yours` for a seller |
| Serves | `O-PIPE-05.R4` |

| Field | Definition |
| --- | --- |
| `leads` | leads whose `source_campaign_id` is the label |
| `handed_out` | those with an owner |
| `left` | those with no owner |
| `calls` | `M1` over those leads in the range |
| `answered` | `M2` over those leads in the range |
| `interested` | distinct leads among them whose result is `interested`, `meeting_set` or `future_potential` |
| `meetings`, `held`, `sales` | `M5`, the held subset, and `M8` over those leads in the range |

Every figure is attributed by the lead's source, not by whoever holds it now, so a campaign's numbers do not move when a lead is handed over (`D3`, `O-PIPE-05.R4`).

### 4.29.11 `crm_list_report(p_list uuid, p_from date default null, p_to date default null) returns jsonb`
| | |
| --- | --- |
| Definer | yes, `is_company_wide()` in its first block |
| Reads | `lists`, `leads`, `attempts`, `lead_state`, `meetings`, `sales` |
| Returns | `{list_id, name, vendor, price, leads, called, answered, interested, meetings, held, sales, cost_per_sale, per_hundred: {answered, interested, meetings, sales}, range}` |
| Refuses | `refused:not_yours` for anyone but the owner and the head of sales |
| Serves | `O-IMPORT-05.R1`, `O-IMPORT-05.R2` |

| Field | Definition |
| --- | --- |
| `leads` | leads whose `list_id` is the list |
| `called` | distinct leads among them with a non-voided attempt in the range (`M1` at lead granularity) |
| `answered`, `interested`, `meetings`, `held`, `sales` | `M2`, `M4`, `M5`, the held subset and `M8`, each attributed to the lead's list and not to the seller who held it |
| `cost_per_sale` | `lists.price / sales`, `null` when there is no sale or no price |
| `per_hundred` | each count divided by `leads` and multiplied by 100, `null` when the list is empty, so two lists of the same size rank by what they produced and not by how many rows they added (`O-IMPORT-05.R2`) |

### 4.29.12 `crm_fault(p_kind text, p_message text default null, p_context jsonb default '{}', p_build text default null, p_severity text default 'info') returns jsonb`
| | |
| --- | --- |
| Definer | yes, so a signed-in user can report their own failure without a policy that would let them write any row they like |
| Reads | `profiles` (for the notification recipients) |
| Writes | one `ops_faults` row with `actor_id = auth.uid()`; at `severity = 'fault'` one notification to every owner and head of sales; nothing at `info` |
| Refuses | nothing; a fault report never blocks the operation that failed |
| Returns | `{ok, fault_id, severity}` |
| Serves | `O-OPS-02.R1`, `O-OPS-02.R2` |

| Severity | What it means | Who hears about it |
| --- | --- | --- |
| `fault` | the operation stopped work: a failed save, a failed close, a pull that could not run | every owner and head of sales at once |
| `warn` | a repeated error that does not stop work | the day's summary |
| `info` | a single refused action, a wrong password | the log only |

`p_kind` is one of `save`, `pull`, `close`, `export`, `import`, `job`, `screen`, and `p_context` carries the facts: the screen, the lead id and the refusal code. A wrong password is `info` and never a `fault` (`O-OPS-02.R1`, `O-OPS-02.R2`).

### 4.29.13 `crm_target_upsert(p_period date, p_scope text, p_seller_id uuid, p_metric text, p_value numeric) returns jsonb`
| | |
| --- | --- |
| Definer | yes |
| Reads | `targets`, `profiles` (the caller's role and the seller's team) |
| Writes | one `targets` row, inserted or updated on `targets_unique_idx`, and one `audit_log` row of `action = 'settings'` with the old and new value |
| Refuses | `refused:not_yours` for a seller; `refused:not_my_team` when a team lead sets a target for a seller outside their team |
| Returns | `{ok, target_id, scope, seller_id, period_month, metric, target_value}` |
| Serves | `O-KPI-06.R1` |

`p_scope` is `company` or `seller`; a team's target is the row whose seller is the team lead (2.3.13). `p_metric` is one of the seven the live check allows, and the screen shows the three `O-KPI-06.R1` names by default.

### 4.30 `crm_purge_retention(p_dry_run boolean default false) returns jsonb`, `crm_anonymize_lead(p_lead_id uuid) returns jsonb`
| Function | What it does | Refuses | Serves |
| --- | --- | --- | --- |
| `crm_purge_retention` | Reads `retention_policy` where `enabled`, and for each row deletes what is past `keep_months`: `leads` older than their period with the child tables that carry `enabled = false` (attempts, meetings, `lead_cil`, roleplays, sales, `sale_split_history`, `freelancer_adjustments`) in one statement per table and one transaction per batch of 200; then `audit_log`, `lead_events`, `ops_faults` and `backup_jobs` on their own periods; `notifications` at 12 months. A dry run counts instead of deleting and writes nothing. | nothing; it runs as a job and as the owner | `O-OPS-04.R1`, `D7` |
| `crm_anonymize_lead` | Masks `full_name` and `phone_e164`, keeps the row, its attempts, its meetings and its audit, and inserts the number into `suppression` permanently | `refused:not_yours` unless the caller is the owner or the head of sales | `O-OPS-04.R3` |

The policy is keyed by table name and not by data type, so a period is one row and a table purged only with its parent is `enabled = false` (2.3.13, decision X12). The fault writer is `crm_fault` of 4.29.12, which writes `ops_faults` and notifies at `severity = 'fault'` (`O-OPS-02.R1`, `O-OPS-02.R2`).

### 4.31 `crm_account_delete(p_target uuid) returns jsonb`
Called by the `admin-users` edge function with the caller's own token, never with the service key, so the checks below run as the caller.

| | |
| --- | --- |
| Definer | yes |
| Reads | `profiles` (target role, caller role), `leads` (the target's owned leads) |
| Writes | `profiles.deleted_at`, `active = false`; through `crm_release_lead` for each owned lead; one `audit_log` row whose action is `account` |
| Transaction | one; the auth user is disabled by the edge function after this call returns |
| Refuses | `refused:not_yours` unless the caller is the owner; `refused:second_decision` when the caller targets themselves or another owner |
| Returns | `{ok, released_leads, batches_kept, username_held}` |

The profile row stays so batches, roleplays and audit keep the name (`O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`), `O-USERS-03.R2`).

### 4.32 The four audit logs and the writer behind each
One internal writer, `crm_audit_write(p_kind text, p_target_table text, p_target_id uuid, p_field text default null, p_old text default null, p_new text default null, p_meta jsonb default '{}') returns bigint`, `security definer`, granted to nobody, called only from the functions below and from the two triggers. It is live since 0099b and it writes the live table: `action = p_kind`, `entity = p_target_table`, `entity_id = p_target_id::text`, and `detail = {field, old_value, new_value, meta}`. It never updates and never deletes (`O-AUDIT-02.R1` to `O-AUDIT-05.R1`, decision 6, decision X9).

| Log (`action`) | Writer | When it writes | The row it leaves | Codes |
| --- | --- | --- | --- | --- |
| `account` | `crm_account_delete`, `crm_freelancer_save`, `crm_freelancer_payout`, `crm_freelancer_payout_paid`, `crm_freelancer_payout_reverse`, `crm_freelancer_adjustment_add`, `crm_void_sale`, and `admin-users` through `crm_audit_write` for a create, a role change, a manager change, a disable, an enable, a phone change and a password reset | on every account, term or money change | `action = 'account'`, `entity` the table, `entity_id` the row, `detail` the field, the old value, the new value and the meta | `O-AUDIT-02.R1`, `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) |
| `export` | the export path in `js/reports.js`, which calls `crm_audit_write` before the file is written | on every export | `detail.meta = {filters, rows, scope}` | `O-AUDIT-03.R1`, `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`) |
| `distribution` | `crm_assign_lead`, `crm_claim_leads`, `crm_distribute`, `crm_reassign` | on every handover, reassignment, routing and pool take | `detail.meta = {from, to, count, reason, path}` | `O-AUDIT-04.R1` |
| `settings` | the `settings_audit` and `office_points_audit` triggers (live, 0110), `crm_settings_update`, `crm_set_load_cap`, `crm_set_pool_days`, `crm_target_upsert` | on every company setting, cap, period and target change | `detail = {field, old_value, new_value, meta}`, one row per changed column | `O-AUDIT-05.R1`, `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) |

The settings log already reads its own rows through `crm_settings_log(p_from date, p_to date, p_limit int)`, live since 0110 and gated to the owner and the head of sales; `crm_audit_page` of 4.29.7 reads the same `action` for the other three, so one table carries four audiences and the audience is a predicate on `action` (3.2.5).

The lead trail is separate and is written by four triggers, not by these functions: `trg_audit_lead` on `leads` (owner, phone, DND, name), `trg_audit_state` on `lead_state` (result, note, callback), `trg_audit_meeting` on `meetings` (time, held, the six detail fields) and `trg_audit_sale` on `sales` (amount, closing seller, the three rates). Each writes one `lead_events` row per changed field with the old and the new value, so `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) holds for a change made by any path, including one the app does not offer (`O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`), `O-AUDIT-01.R2`).

### 4.33 The cooling clock
Three functions, all `immutable` or `stable`, invoker, and each used in more than one place so the rule exists once.

| Function | Signature | What it answers | Codes |
| --- | --- | --- | --- |
| `crm_resolve_pool_days` | `(p_seller uuid) returns integer` | `coalesce(seller.pool_days, team_lead.pool_days, settings.pool_days, 14)`, resolved once per seller | `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), decision 2 |
| `crm_pool_clock` | `(p_seller uuid, p_last_activity timestamptz, p_next_scheduled timestamptz) returns timestamptz` | the later of the two, or the activity when there is no scheduled date | `D2`, `Q5` |
| `crm_cooling_until` | `(p_seller uuid) returns timestamptz` | `now() + coalesce(seller.cooling_hours, settings.cooling_hours, 48) hours` | `D1` |

`crm_save_result`, `crm_mark_no_answer` and `crm_claim_leads` call them and store their answers in the columns of 2.3.1, so a read never recomputes a clock and a job never clears one (decision 3).

### 4.34 Functions kept as they are, and the live ones the first draft never named
`crm_directory`, `crm_update_my_contact`, `crm_attendance_punch` (extended in 0126 to write `late_minutes`, `early_minutes` and `distance_m` at punch time), `notif_write`, `notif_pending_push`, `remind_contact_request`, `crm_is_owner`, `crm_is_bcast_recipient`, `crm_bcast_sender`. Their signatures and behaviour are unchanged, and `sql/56`'s revoke-then-grant pattern is repeated at the end of every migration that adds a function: `revoke all on function ... from public, anon` then `grant execute ... to authenticated`, and `crm_claim_leads` and `crm_audit_write` granted to nobody.

Seven functions are live and were never in this document. They keep their signatures, and a change to any of them is a change to a screen that works today:

| Function | What it does | Serves |
| --- | --- | --- |
| `crm_client_deals(p_lead uuid)` | The client's past deals, before and inside the CRM: unit, project, developer, price, who closed it, when | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `D6` |
| `crm_client_deal_flags(...)` | Flags a client that has a past deal on the lead card | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |
| `crm_add_client_deal(...)` | Records a deal that predates the CRM against a lead, with `resale_units.developer` | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `D6` |
| `crm_lead_set_freelancer(p_lead uuid, p_freelancer uuid)` | Records the freelancer on a lead after it was added | `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`) |
| `crm_set_dnc(p_lead uuid, p_dnc boolean, p_reason text)` | Saves the DND flag on its own, without touching the status or the owner | `S-LEAD-14.R1` |
| `crm_return_to_pool(p_lead uuid, p_reason text)` | The release path the live app calls; the design's `crm_release_lead` replaces it in 0120 | `S-PIPE-15.R2`, `O-DIST-02.R2` |
| `crm_set_batch_size(p_size int)` | The live batch-size setter; `crm_settings_update` absorbs it in 0122 | `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) |

`crm_settings_log(p_from date, p_to date, p_limit int)` is live since 0110 and is the settings log's read (4.32). `crm_sweep_test_leads` is a test-only hook and is not part of the design.

---

## 5. Screens
### 5.1 The rail and where every surface lives
The rail is a module home (decision X1). A role's tab count is exactly what `A-AUTH-06.R1` names, and a surface that role needs beyond those tabs is a sub-tab inside the module that owns the data.

| Role | Tabs | Count |
| --- | --- | --- |
| Seller | pipeline, calendar, knowledge, requests, broadcasts, notifications, tools | 7 |
| Team lead | the seller's 7 plus resale and labels | 9 |
| Head of sales | overview, kpi, data, pipeline, calendar, labels, resale, requests, broadcasts, notifications | 10 |
| Owner | notifications, overview, kpi, data, labels, import, users, distribution, attendance, calendar, knowledge, pipeline, resale, requests, broadcasts, tools | 16 |

The four counts are what `A-AUTH-06.R1` names, and they nest in one direction only: the owner's 16 is the head of sales' 10 plus the six owner-only surfaces (users, import, distribution, attendance, knowledge, tools), and the team lead's 9 is the seller's 7 plus resale and labels. The head of sales' 10 is the management rail: overview, kpi, data, pipeline, calendar, labels, resale, requests, broadcasts, notifications (`A-AUTH-06.R1`).

Every surface and its home, so nothing is unreachable:

| Surface | Home | Roles | Codes |
| --- | --- | --- | --- |
| Batch, campaign, future interest, follow-up, meeting, held meetings | pipeline sub-tabs | all four | `S-PIPE-04` to `S-PIPE-13` |
| Closed deals | pipeline sub-tab | all four | `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) |
| Distribution and reassignment | pipeline sub-tab (owner also has the distribution tab) | T, H, O | `O-DIST-01`, `O-DIST-03`, `O-DIST-04` |
| The team data table | pipeline sub-tab «جدول» | T | `O-DATA-06.R1` |
| Blocked numbers | data sub-tab | H, O | `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`) |
| The four audit logs | data sub-tab | T (distribution), H (export, settings), O (all four) | `O-AUDIT-02` to `O-AUDIT-05` |
| Freelancer register and statement | data sub-tab | H, O | `O-FREE-01`, `O-FREE-05` |
| Attendance log, office points and work hours | attendance tab | O | `O-ATT-01`, `O-ATT-02`, `O-ATT-03`, `O-OPS-03.R1` |
| Targets and the two-period comparison | kpi sub-tabs | T, H, O | `O-KPI-06.R1`, `O-KPI-06.R2` |
| Exception list and pool age | overview sub-tab | T, H, O | `O-OVER-03.R1`, `O-OVER-01.R4` |
| Campaign routing mode, priority and caps | labels sub-tab | H, O | `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) |
| The manager batch, follow-up, meeting, held, campaign and future-interest screens | pipeline sub-tabs (5.7.1 to 5.7.7) | T, H, O | `O-PIPE-01` to `O-PIPE-07` |
| The ROI calculator | the `tools` tab for S, T and O; a «حاسبة» sub-tab of `kpi` for H, who has no `tools` tab inside the ten `A-AUTH-06.R1` fixes | S, T, H, O | `S-TOOLS-01.R1`, `S-TOOLS-01.R3`, `S-TOOLS-01.R4` (was `S-TOOLS-01.R2`) |
| Label routing shares | labels sub-tab | T, H, O | `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`) |

### 5.2 H1 Access and the shell
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Login card (`#screen-login`) | card > form > username, password + eye, submit, message | nothing before submit | submit calls Supabase Auth with `username@crm.local`; then reads `profiles`; `active = false` signs out | n/a | `#login-msg[data-code="err.login_failed"]` shows اسم المستخدم أو الباسورد غلط. and the card stays (`A-AUTH-02.R1`); `err.short_password` refuses before any request (`A-AUTH-02.R2`) |
| Header (`#top`) | brand, search `#q` + `#q-res`, punch, bell `#bell-btn` + `#bell-badge`, language, avatar menu | `profiles`, `notifications` unread count | search reads `leads` from 2 characters (`A-SHELL-01.R1`); a result opens the panel on its tab (`A-SHELL-01.R2`); sign-out clears every `crm*` key except build, lang, theme and empties `#seller` and `#owner` (`A-AUTH-04.R1`, `A-AUTH-04.R2`) | search shows «مفيش نتايج» | n/a |
| My account (`#screen-account`) | card > name, phone, email, save | `profiles` | save calls `crm_update_my_contact` | n/a | `err.phone_taken` shows الرقم ده مستخدم على حساب تاني (`A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`)) |
| Install row | row > text + button | `display-mode` | hides when standalone (`A-SHELL-06.R1`) | row absent | n/a |
| Update notice | banner | `CRM_BUILD` vs stored | reloads once on a mismatch (`A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`)) | absent | n/a |
| Crash screen | `#fatal` | the thrown error | lands the user on the pipeline with a toast (`A-SHELL-08.R1`) | n/a | the message names the failure |

At boot the app restores an existing session and skips the login card, and when it cannot read the session it falls back to the card within about seven seconds rather than hanging on a blank screen (`A-AUTH-07.R1`, `A-AUTH-07.R2`). The avatar menu's «خروج» is the control that ends the session, and the only one (`A-AUTH-03.R1`). The landing tab is the one saved for the user and the role home is only the fallback, so a reload returns to the last tab and a first sign-in opens the pipeline (`A-AUTH-06.R2`). Theme and language are read from device storage before the first paint, so a reload in dark shows dark from the first frame and a reload in Arabic opens in Arabic and RTL (`A-SHELL-03.R1`, `A-SHELL-04.R2`), and the dictionary covers the management screens as well as the seller ones, table headers and empty states included (`A-SHELL-05.R1`). A draft is written per user, screen and field as it is typed and restored on redraw; it lives on the device only and is dropped on sign-out, when the lead behind it is no longer visible to that user at the next load, and at 30 days (`A-SHELL-09.R2`, `A-SHELL-09.R3`, `A-SHELL-09.R4`, `A-SHELL-09.R5` (was `A-SHELL-09.R1`)).

### 5.3 H2 Working the pipeline
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Pipeline (`#screen-pipeline`) | tabs `[data-sub]` > toolbar (count, filter, label picker) > `table#lead-table` > `tr[data-lead]` > panel `#lead-panel` | `crm_lead_page` for the tab, `lead_status`, `labels` | «اسحب سحبة» calls `pull_batch`; «اقفل السحبة» calls `close_batch`; row filter is client-side on name, phone, project (`S-PIPE-07.R1`); label filter reads `labels` only when labels exist (`S-PIPE-08.R2`, `S-PIPE-08.R3` (was `S-PIPE-08.R1`)) | each tab has its own message and never an error card (`S-PIPE-10.R1`, `S-PIPE-11.R2`) | `err.pull_open_batch` replaces «اسحب سحبة» with «اقفل السحبة» (`S-PIPE-01.R4`); `err.close_open_leads` lists the blocking lead names (`S-PIPE-17.R1`); a refused pull leaves the list as it was (`S-PIPE-01.R2`) |
| Batch header | two figures `[data-t="batch-count"]` and `[data-t="owned-count"]` | `crm_lead_page` totals | none | «مفيش ليدز» per figure | n/a (`S-PIPE-04.R2`) |
| Row (`tr[data-lead]`) | name, phone, project, last call, attempt count, pull count, chips `[data-chip]` | `leads`, `lead_state`, `lead_labels` | «مردش» calls `crm_mark_no_answer`; the 8 second undo calls `crm_void_attempt` (`S-PIPE-06.R1`, `S-PIPE-06.R3`) | n/a | `err.second_no_answer` unticks and says why (`S-PIPE-06.R2`) |
| Lead panel (`#lead-panel`) | eight boxes `[data-box]`, each a `fieldset` with a title, the result picker `[data-f="result"]`, «سجّل» `[data-act="save-result"]` | `leads`, `lead_state`, `meetings`, `lead_cil`, `attempts`, `lead_labels`, `freelancers` | «سجّل» calls `crm_save_result`; «اتصال» and «واتساب» write nothing and set the remembered channel (`S-LEAD-15.R1`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`), `S-LEAD-16.R1`); DND tick calls `crm_save_result` with `p_dnc` (`S-LEAD-14.R1`) | an empty box keeps its title and shows a dash per field (`A-UI-07.R1`) | `err.callback_required` (`S-LEAD-04.R2`); `err.meeting_required`; `err.stale_save` (`O-PERF-03.R1`); `err.label_edit` on the label control (`S-LEAD-19.R2`); a failed save keeps the panel and the typed note (`O-PERF-04.R1`) |
| Add client (`#dlg-add-lead`) | dialog > name, phone, project, source text, source seller, source campaign, freelancer, labels, optional result + time | `profiles` (source sellers), `labels`, `freelancers` | «حفظ» calls `crm_add_lead` | n/a | `err.dup_phone` shows موجود بالفعل and creates nothing (`S-PIPE-14.R2`) |
| Call history (`[data-box="history"]`) | list grouped by batch, newest batch first | `attempts` | none | «مفيش مكالمات» | n/a (`S-LEAD-13.R3`) |
| CIL box | question, mail text, photo, «CIL اتبعت» | `lead_cil` | photo upload to the `cil` bucket, then a direct `lead_cil` update | unmarked chip | n/a (`S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`)) |
| Roleplay | list, add form, delete | `roleplays` | insert, delete | «مفيش رول بلاي» | delete hidden for a non-author non-manager (`S-LEAD-18.R2`) |
| Resale form from the lead | the same form as the resale screen, opened from «ريسيل» | `resale_units` | `resale_units` insert, then `resale_interests` insert | n/a | n/a (`S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`), `S-RESALE-03.R1`) |
| Sale form (`#dlg-sale`) | amount, unit, date, closing seller, split (read-only for a seller), the five figures | `sales`, `leads`, `resale_units` | «سجّل البيعة» calls `crm_create_sale`; the split control calls `crm_set_sale_split` and only renders for the owner and the head of sales | n/a | `err.second_sale` (`S-DEAL-01.R1`); `err.split_not_yours` (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)) |
| Closed deals (`#sub-closed`) | table newest first > row > correction form | `sales` | corrections call `crm_update_sale`; the split calls `crm_set_sale_split` | «مفيش بيعات» | the source seller is text, never an input (`D3`, `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`)) |

The pull count is a column on every list of leads, not only the seller's tabs: the six pipeline tabs, the data table, the distribution screen and the CSV export all render `pull_count` from `crm_lead_page` or the export query, so one lead shows one number everywhere (`S-PIPE-19.R2`). A lead handed over by a team lead opens no batch: it lands in the seller's own list beside a hand-added lead, takes the same results, adds one to `pull_count` and leaves the seller's open batch count untouched (`S-PIPE-21.R7`, `S-PIPE-21.R8` (was `S-PIPE-21.R2`)).

The row's CIL chip has two states, not sent and sent, and «CIL اتبعت» is what moves it to the second (`S-PIPE-05.R2`). A row is read from the database when the list loads and is never patched from a live stream: another user's change, a manager setting DND for instance, shows at the next load of that tab (`S-PIPE-05.R4`).

### 5.4 H3 Calendar and notifications
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Calendar (`#screen-calendar`) | month/week switch, title, grid, day list `#cal-day` | `meetings` and `lead_state.callback_at` inside the visible range only | a press on a day or an event opens the panel on its tab (`S-CAL-03.R1`) | «مفيش مواعيد» | n/a (`S-CAL-01.R2`) |
| Day list (`#cal-day`) | the same `[data-box]` declaration in `read` mode | the day's meetings with their details | none | «مفيش» | n/a (`S-CAL-06.R1`, `A-UI-06.R1`) |
| Seller picker | select | `profiles` by scope | reloads the range | n/a | a team lead sees their team and themselves only (`S-CAL-05.R1`) |
| Notifications (`#screen-notifs`) | list newest first, «علّم الكل مقروء» | `notifications` | mark all read is a direct update of `read_at` | «مفيش إشعارات» | n/a (`S-NOTIF-02.R1`) |
| Switches (`#notif-settings`) | one row per event in the role's list, each a switch | `notification_events`, `notification_settings`, `settings.notification_defaults` | save is a direct `notification_settings` write, reverted on failure | n/a | a failed save reverts and says so (`S-NOTIF-03.R2`) |
| Reminder popup | `#reminder` | device state | snooze and dismiss write device state | absent | n/a (`S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`)) |

Month and week are two renderings of one selected day: the switch keeps the day the user picked, and «التالي» and «السابق» step one month or one week to match the view in hand (`S-CAL-02.R1`, `S-CAL-04.R1`).

Every notice carries the screen it belongs to: a request opens the requests screen, a broadcast the broadcasts screen, a meeting the calendar, and everything else the notifications list (`S-NOTIF-01.R2`).

### 5.5 H4 Resale and team coordination
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Units (`#screen-resale`) | filter > list > card > photos > interested clients | `resale_units`, `resale_unit_owner`, `resale_interests` | status change is a direct `resale_units` update | «مفيش وحدات» | n/a (`S-RESALE-01.R1`, `S-RESALE-05.R1`) |
| Unit form (`#dlg-unit`) | fields, photos, save | nothing | `resale_units` insert; the code comes back from the server | n/a | n/a (`S-RESALE-02.R3`) |
| Unit card | code, price, remaining, owner block | `resale_units`, `resale_unit_owner` | «اطلب رقم المالك» inserts a `contact_requests` row | owner block hidden | the number stays hidden until a decision (`S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`)) |
| Requests (`#screen-requests`) | three lists with counts, decide buttons | `contact_requests` | decide calls `crm_decide_request`; remind calls `remind_contact_request` | each list says it is empty (`S-REQ-01.R1`) | `err.second_decision` (`S-REQ-02.R2`) |
| Broadcasts (`#screen-bcast`) | composer, sent list with read marks | `broadcasts`, `broadcast_recipients` | send calls `crm_send_broadcast` | «مفيش برودكاست» | `err.bcast_empty`, `err.bcast_no_pick` (`S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`)) |

The units filter narrows the list and leaves the count where it was, so a filtered view never reads as a smaller inventory (`S-RESALE-01.R2`). The requests tab carries a badge equal to the pending count for that viewer, and the pending popup appears once per session (`S-REQ-03.R2`, `S-REQ-03.R3` (was `S-REQ-03.R1`)).

### 5.6 H5 Labels, knowledge and tools
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Labels (`#screen-labels`) | list with counts, create, rename, delete, shares | `labels`, `lead_labels`, `routing` | create, rename, delete are direct writes; the delete is one transaction (a `before delete` trigger removes the links and the routing rows); shares save to `routing` with `is_campaign = false` | «مفيش ليبلز» | shares that do not sum to 100 are refused before the write (`S-LABEL-03.R7`, `S-LABEL-03.R8` (was `S-LABEL-03.R2`)) |
| Campaign routing | mode, priority, caps | `routing` with `is_campaign = true` | `crm_settings_update`-style write guarded by the trigger of 3.2.2 | n/a | `err.split_not_yours` for a team lead (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)) |
| Campaign upload | file or paste, mapping, report | `labels`, `lists` | `crm_import_rows` | n/a | `err.import_no_phone` (`O-IMPORT-02.R2`) |
| Knowledge map | map, pin list, sections | `map_points`, `knowledge_pages`, `knowledge_files` | add pin is a direct insert for staff | «مفيش» per node (`S-KNOW-02.R1`) | no add control for a seller (`S-KNOW-03.R2`, `S-KNOW-03.R3` (was `S-KNOW-03.R1`)) |
| ROI (`#screen-tools`) | inputs, year table with a rate per year, results; the same component on the `tools` tab for S, T and O and on the `kpi` sub-tab for H | device storage only, one sheet per user | none | zeros | n/a (`S-TOOLS-01.R1`, `S-TOOLS-01.R3`, `S-TOOLS-01.R4` (was `S-TOOLS-01.R2`), decision X10) |

Pressing a name in the pin list centres the map on that pin (`S-KNOW-01.R2`). Labels are added to chosen leads and removed from them on the labels screen, and the row's chips repaint from the write (`S-LABEL-02.R1`).

### 5.7 H6 Management views and reporting
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Overview (`#screen-overview`) | four figures, open batches and owned leads as two figures, team roll-up, five newest leads, pool age | `crm_overview` | none | a zero figure, never a blank (`O-KPI-05.R3`) | n/a (`O-OVER-01.R1`) |
| KPI (`#screen-kpi`) | range picker, the pool size `[data-t="pool"]`, the per-seller table with its columns `[data-col]`, each row's state `[data-t="seller-state"]` and open-batch count `[data-t="open-batch-leads"]`, the company column, the funnel, the mix | `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix` | range change reloads | zeros per seller, never a missing row; an inactive seller keeps the period's numbers with an «موقوف» mark (`O-KPI-05.R3`) | n/a (`O-KPI-01.R1`) |
| Targets | month, scope, three metrics, actual and share | `targets` | `crm_target_upsert` | «مفيش تارجت» | n/a (`O-KPI-06.R1`) |
| Data (`#screen-data`) | a search row `[data-f="q"]` that is always on screen, the filter bar, the column picker, the table with `th[data-sort]`, the pager, saved filters, «امسح الفلاتر» `[data-act="clear-filters"]`, export | `crm_data_page` | export calls `crm_audit_write` with action `export` then writes the file; a saved filter writes `saved_filters` | «مفيش نتايج» with the filter count (`O-DATA-01.R1`); a term carried in from the global search shows in the search row (`O-DATA-07.R1`) | an export holds only what the exporter may see (`O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`)) |
| Blocked numbers | list with reason, who and when, lift | `suppression`, `leads` | lift calls `crm_lift_block` | «مفيش أرقام محظورة» | `err.seller_cannot_lift` (`O-DND-01.R2`) |
| Audit | action switch, list, filters by person and date | `crm_audit_page` over `audit_log.action`, `crm_lead_trail` over `lead_events.event_type` | none | «مفيش» per action | each action visible only to its audience (3.2.5) |
| Freelancers | register list, term editor, statement per period, mark paid | `freelancers`, `crm_freelancer_statement` | `crm_freelancer_save`, `crm_freelancer_payout`, `crm_freelancer_payout_paid` | «مفيش فريلانسرز» | `err.freelancer_is_user` (`O-FREE-06.R1`) |
| Import (`#screen-import`) | list form, file, mapping, paste, report | `lists`, `labels` | `crm_import_rows` per 500 rows | n/a | `err.import_no_phone` |
| Distribution (`#screen-dist`) | source buckets `[data-bucket]` with a count each `[data-t="bucket-count"]`, «اختار الكل» per bucket, a cooling line, seller picker, the three load figures | `leads`, `profiles`, `crm_lead_page` | handover calls `crm_distribute`; return calls `crm_release_lead` | each bucket says it is empty (`O-DIST-01.R1`) | `err.over_cap` names the cap (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`)) |
| Reassignment | seller picker, ticks, reason, count | `leads`, `profiles` | `crm_reassign` | n/a | `err.not_my_team`; a move that would leave two owners is refused (`O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`)) |
| Exception list | five cases with counts | `crm_exceptions` | opens the rows behind a case | each case says it is empty (`O-OVER-03.R1`) | n/a |
| Settings | company hours, holidays, batch size, caps, periods, notification defaults | `settings` | `crm_settings_update` | n/a | per-column role refusal of 4.27 |
| Manager batches (`[data-sub="batches"]`) | one row per batch in scope | `crm_lead_page` with `p_tab = 'batches'` | none; a row expands its leads | «مفيش سحبات» | n/a (`O-PIPE-01.R1`, 5.7.1) |

The comparison puts two periods, two teams or two sellers side by side on the same metric definitions the KPI table uses, so a figure means the same thing on both sides (`O-KPI-06.R2`). The data screen clears every filter in one press (`O-DATA-02.R2`), remembers each user's chosen columns across reloads (`O-DATA-03.R2`), and labels a lead from its row and repaints that row without a reload (`O-DATA-05.R1`). An export and a print are scoped to the exporter's role and scope exactly as the screens behind them are, and each export writes its scope to the audit log (`O-OPS-04.R2`).
| Manager follow-ups (`[data-sub="follow"]`) | the team's interested leads with a late flag and a per-seller late count | `crm_lead_page` with `p_tab = 'follow'` | none | «مفيش متابعات» | a manager changes no callback (`O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`), 5.7.2) |
| Manager meetings (`[data-sub="meeting"]`) | meetings in scope with held state, result and a late flag | `crm_lead_page` with `p_tab = 'meeting'` | none | «مفيش ميتنجز» | n/a (`O-PIPE-03.R1`, 5.7.3) |
| Held meetings (`[data-sub="held"]`) | held meetings newest first with seller and the six details | `crm_lead_page` with `p_tab = 'held'` | none | «مفيش ميتنجز اتعملت» | n/a (`O-PIPE-04.R1`, 5.7.4) |
| Campaign (`[data-sub="campaign"]`) | the campaign's report, its leads, its upload and its routing | `crm_campaign_report`, `crm_lead_page` with `p_tab = 'campaign'`, `labels`, `routing` | `crm_import_rows`, `routing` update, `crm_distribute`, `crm_route_leads` | «مفيش كامبينات» | `err.split_not_yours` for a team lead (`O-PIPE-05`, 5.7.5) |
| Future interest (`[data-sub="future"]`) | future-interest leads with result, note and date | `crm_lead_page` with `p_tab = 'future'` | `crm_save_result` for the head of sales and the owner | «مفيش اهتمام مستقبلي» | `err.not_yours` for a team lead's forced write (`O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`), 5.7.6) |

The twelve `O-PIPE` requirements are the six manager screens that follow, and they are sub-tabs of the pipeline module rather than of this one (`X1`). Each has its own subsection because each has its own fields, its own actions and its own refusals, and every one of them reads through `crm_lead_page` so a manager's list and a seller's list are the same query with a different scope (4.29.1).

### 5.7.1 Manager batches (`[data-sub="batches"]`)
| | |
| --- | --- |
| Purpose | A manager sees every batch in their scope with its size and its state, and can open the leads inside one |
| Who sees it | Team lead (their team), head of sales and owner (the company). A seller has no such sub-tab and sees only their own open batch in the batch tab |
| Reads | `crm_lead_page(p_tab => 'batches', p_scope => 'team' or 'company', p_scope_id => null)`; a row expands through `crm_lead_page(p_tab => 'batch', p_scope => 'company', p_ref => batch_id)` |
| Serves | `O-PIPE-01.R1`, `O-PIPE-07.R1` |

Columns, and where each comes from:

| Column | Source | What it shows |
| --- | --- | --- |
| Batch | `batches.id`, shortened | the batch, with `data-ref` carrying the id |
| Seller | `profiles.full_name` of `batches.seller_id` | who holds it |
| Size | `batches.size` | the size the pull asked for, not the number of rows it got |
| State | `batches.status` | «مفتوحة» or «مقفولة» |
| Opened, closed | `batches.opened_at`, `closed_at` | Cairo time, `fmtCairo` |
| Worked, left | `batch_leads` joined to `attempts` and `lead_state` | worked = leads with a result or a non-voided attempt; left = the rest |
| Late | `opened_at` against `settings.batch_age_alert_hours` | a «متأخرة» chip on a batch open past the limit (`O-OVER-03.R1`) |

| Action | Call | What it writes |
| --- | --- | --- |
| «افتح الليدز» | `crm_lead_page(p_tab => 'batch', p_ref => batch_id)` | nothing |
| Sort by seller, size, state, opened | the same call with a different order | nothing |

States: no batch in scope shows «مفيش سحبات» in the body, never an error card; a batch with no rows yet shows size 0 and its opened time; a closed batch keeps its row and its closed time. Nothing on this screen writes, so there is no refusal state (`O-PIPE-01.R1`, `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`)).

Test hooks: `[data-sub="batches"] tr[data-ref]` with `[data-t="batch-size"]`, `[data-t="batch-state"]` and `[data-t="batch-seller"]`; the case opens the same row as a team lead and as the head of sales and asserts the scope changes from team to company.

### 5.7.2 Manager follow-ups (`[data-sub="follow"]`)
| | |
| --- | --- |
| Purpose | Every interested lead in scope, most overdue first, with its callback time, its seller, a late flag with the delay, and the late count per seller |
| Who sees it | Team lead, head of sales, owner. Read only for all three: a manager does not change a callback (`O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`)) |
| Reads | `crm_lead_page(p_tab => 'follow', p_scope => …)`; the per-seller late count is `count(*) filter (where late_seconds > 0)` over the same rows |
| Serves | `O-PIPE-02.R1`, `O-PIPE-07.R1` |

| Column | Source | What it shows |
| --- | --- | --- |
| Lead, phone | `leads.full_name`, `phone_e164` | the client |
| Seller | `owner_name` | who owes the call |
| Callback | `lead_state.callback_at` | Cairo time |
| Late | `late_seconds` from the reader | «متأخر» with the delay in hours and minutes when it is past, nothing when it is not |
| Result | `lead_state.status_code` | always «مهتم ومتابعة» in this tab |
| Last call, attempts | `last_attempt_at`, `attempt_count` | the two facts a manager checks first |

| Action | Call | What it writes |
| --- | --- | --- |
| «افتح» | the panel in `read` mode (5.9) | nothing |
| Sort by callback, seller or delay | the same call with a different order | nothing |

States: no follow-up shows «مفيش متابعات»; a seller with nothing late shows a late count of 0 rather than no figure (`O-KPI-05.R3` applies here too); a lead whose callback is in the future is listed without a chip; a lead with no callback is in no tab here, because the save refuses it (`S-LEAD-04.R2`).

Test hooks: `[data-sub="follow"] tr[data-lead]`, `[data-t="late-count"][data-seller]`, `[data-chip="late"]`; the case sets a callback two hours back and asserts the delay text and that the per-seller count equals the number of late rows.

### 5.7.3 Manager meetings (`[data-sub="meeting"]`)
| | |
| --- | --- |
| Purpose | Meetings in scope with their time, seller, held state and the lead's saved result, and a late flag on a meeting whose time passed unheld |
| Who sees it | Team lead, head of sales, owner. Read only |
| Reads | `crm_lead_page(p_tab => 'meeting', p_scope => …)`, ordered by the meeting time with unknown times last |
| Serves | `O-PIPE-03.R1`, `O-PIPE-07.R1` |

| Column | Source | What it shows |
| --- | --- | --- |
| Lead, phone | `leads` | the client |
| Seller | `owner_name` | who committed the meeting |
| Meeting | `meetings.scheduled_at` | Cairo time |
| Kind | `meetings.kind` | «زيارة» or «مكالمة» |
| Held | `meetings.held` | a «تم» chip when held, «لسه» when not |
| Result | `lead_state.status_code` | the stored result, so a meeting with a changed result is visible |
| Late | `scheduled_at < now() and not held` | a «متأخر» chip with the delay |

States: no meeting shows «مفيش ميتنجز»; a future meeting carries no late chip; a meeting marked held on the same day moves to 5.7.4 and still appears here with its chip; a meeting whose lead has no `lead_state` row shows the result as «—».

Test hooks: `[data-sub="meeting"] tr[data-lead]`, `[data-chip="held"]`, `[data-chip="late"]`; the case holds one meeting and leaves one past and unheld, and asserts one carries the result and the other the late chip.

### 5.7.4 Held meetings (`[data-sub="held"]`)
| | |
| --- | --- |
| Purpose | The held meetings in scope, newest first, with the seller and the details that were saved on the meeting |
| Who sees it | Team lead, head of sales, owner. Read only |
| Reads | `crm_lead_page(p_tab => 'held', p_scope => …)`; the details come with the row, so the list is one call |
| Serves | `O-PIPE-04.R1`, `O-PIPE-07.R1` |

| Column | Source | What it shows |
| --- | --- | --- |
| Lead, phone, seller | `leads`, `owner_name` | the client and who closed the visit |
| Meeting time | `meetings.scheduled_at` | newest first |
| The three rows | `approach_code` + `developer_name`, `project_name` + `place_code`, `direct_sales_name` + `feedback` | the same grouping and the same wording as box 6 of the panel (`A-UI-05.R1`, `A-UI-06.R1`) |
| Sale | `sales.amount` when the lead has one | the amount, or nothing |

| Action | Call | What it writes |
| --- | --- | --- |
| «افتح» | the panel in `read` mode | nothing |
| A meeting with no details | the three rows show a dash per empty field (`A-UI-07.R1`) | nothing |

States: nothing held shows «مفيش ميتنجز اتعملت»; a held meeting whose lead was later voided off its sale keeps its row and loses the amount; a meeting whose details were saved before the detail columns existed shows the backfilled values, and a dash where the old blob had none.

Test hooks: `[data-sub="held"] tr[data-lead]`; the case marks a meeting held and asserts the new row is first, with the seller and the three labelled rows.

### 5.7.5 Campaign (`[data-sub="campaign"]`)
| | |
| --- | --- |
| Purpose | One campaign's leads, what it produced, the upload that fills it, and the routing that hands it out |
| Who sees it | Team lead (read, and hand distribution inside their team), head of sales and owner (all of it, including the routing settings) |
| Reads | `labels` where the label is campaign-kind, `crm_campaign_report(p_label)`, `crm_lead_page(p_tab => 'campaign')` filtered to the label, `routing` with `is_campaign = true`, `lists` |
| Serves | `O-PIPE-05.R1`, `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`), `O-PIPE-05.R3`, `O-PIPE-05.R4` |

The report card `[data-t="campaign-report"]`, one figure each, all from `crm_campaign_report` (4.29.10): leads, handed out, left, calls, answered, interested, meetings, held, sales.

| Action | Control | Call | What it writes |
| --- | --- | --- | --- |
| Upload a list | file or paste, then the mapping | `crm_import_rows(p_list_id, p_rows, p_labels => [the campaign label])` in chunks of 500 | `leads` with `source_campaign_id` the label, `logged_by` the caller, the labels; the report card repaints with what was dropped (`O-PIPE-05.R1`) |
| Turn routing on or off, choose the mode, order the sellers, set a cap | `[data-f="route-mode"]`, `[data-f="route-priority"]`, `[data-f="route-cap"]` | a direct `routing` write guarded by `trg_routing_split` | `routing.mode`, `priority`, `daily_cap`; a team lead's forced write is refused `err.split_not_yours` (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)) |
| Route now | «وزّع» | `crm_route_leads(p_lead_ids, p_label_id)` | through `crm_claim_leads`: the owner, one pull each, one distribution audit row |
| Hand out by hand | tick rows, pick a seller, «سلّم» | `crm_distribute(p_lead_ids, p_to_seller, p_reason)` | the same writes; a team lead may name only their own team (`O-PIPE-05.R3`) |

States: no campaign shows «مفيش كامبينات»; a campaign with no leads left shows left 0 and the distribute control disabled; a campaign whose mode is `fixed` shows one seller and no priority list; a team lead sees no control that changes the mode, the priority or a cap, and a forced write is refused (`O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`)); a lead that found nobody eligible stays in the pool and the row says why (`O-PIPE-05.R3`).

Test hooks: `[data-t="campaign-report"]`, `[data-f="route-mode"]`, `[data-act="distribute"]`; the cases are the four `O-PIPE-05` rows of 7.11.

### 5.7.6 Future interest (`[data-sub="future"]`)
| | |
| --- | --- |
| Purpose | The future-interest leads in scope, and the only manager screen where a result is edited |
| Who sees it | Team lead (read only), head of sales and owner (read and edit) |
| Reads | `crm_lead_page(p_tab => 'future', p_scope => …)` |
| Serves | `O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`), `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) |

| Column | Source | What it shows |
| --- | --- | --- |
| Lead, phone | `leads` | the client |
| Seller | `owner_name` | who holds it |
| Result | `lead_state.status_code` | «اهتمام مستقبلي», and the picker `[data-f="status"]` for the head of sales and the owner |
| Date | `lead_state.callback_at` | the future date, `[data-f="when"]` for the two roles that may change it |
| Note | `lead_state.note` | `[data-f="note"]` for the two roles |
| Passed | `callback_at < now()` | a «فات» chip, so a future lead whose date passed is visible without opening it |

| Action | Call | What it writes |
| --- | --- | --- |
| Save a changed result, date or note | `crm_save_result` with the lead's own fields and `p_expected_updated_at` | `lead_state`, one attempt, the pool clock, `lead_events`; the seller sees it at their next load (`O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`), `O-PERF-03.R1`) |
| «افتح» | the panel in `read` mode for a team lead, `edit` for the other two | nothing |

States: nothing in the tab shows «مفيش اهتمام مستقبلي»; a team lead sees the same rows with no control, and a forced write is refused `err.not_yours` (`O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`)); a save that would overwrite a newer change is refused `err.stale_save` (`O-PERF-03.R1`); the seller keeps the lead, and the manager's save is the seller's own result changing under them, which is why the attempt is written (`O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`)).

Test hooks: `[data-sub="future"] [data-f="status"]`, `[data-f="when"]`, `[data-f="note"]`, `[data-chip="passed"]`; the case saves as the head of sales and reads the row back, then tries the same as a team lead and asserts `err.not_yours`.

### 5.7.7 What a team lead may and may not do
`O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) is one requirement with nine rights and seven refusals, and this table is the design for it. Every row is enforced twice: the rail does not paint the control, and the database refuses the call if it is forced.

| The team lead | Where it is enforced | Codes |
| --- | --- | --- |
| Reads the team's leads with their notes, callbacks, meetings and attempts | `can_view_lead` and `in_my_team` on `leads`, `lead_state`, `attempts`, `meetings`; 5.7.1 to 5.7.6 read through it | `O-PIPE-07.R1`, `O-PIPE-07.R2` |
| Changes labels on a lead in the team | `can_edit_lead_labels` on `lead_labels` | `S-LEAD-19.R1` |
| Decides a request they are asked to decide | `crm_decide_request` | `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`) |
| Distributes and reassigns inside the team, through the one assignment operation | `crm_distribute`, `crm_reassign`, `crm_claim_leads`, all with `crm_scope_ok` | `O-DIST-04.R1`, `O-PIPE-05.R3`, `D5` |
| Reads the future-interest list | 5.7.6, read mode | `O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`) |
| Does **not** change a result, a note, a callback or a meeting | `crm_save_result` refuses a caller who neither owns the lead nor is company-wide; the `lead_state` policy allows a staff write only for `is_company_wide()` | `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) |
| Does **not** change DND | `crm_save_result`'s DND path and `crm_set_dnc` are the seller's and the owner's | `S-LEAD-14.R1` |
| Does **not** change the contact data of a lead | `leads` update policy refuses a staff write to the phone and the name; `trg_audit_lead` records any that land | `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) |
| Does **not** change the owner directly | the one assignment operation is the only writer of `owner_id` | `D5`, `S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`) |

A lead a team lead wants moved they move by reassignment, never by editing it (`O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`), `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`)). The matrix-forcing case `A-AUTH-08.R2` walks this table cell by cell and is what keeps it true after the next change.

### 5.8 H7 intake, H8 people
| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| List report | per list: leads, called, answered, meetings, held, sales, cost per sale (price over sales, zero when a list has no sale yet) | `crm_list_report` | none | zeros | n/a (`O-IMPORT-05.R1`) |
| Owner add-client | as the seller's dialog plus an assigned seller | `profiles`, `labels` | `crm_add_lead` with `p_assign_to` | n/a | `err.over_cap` (`O-IMPORT-04.R1`) |
| Users (`#screen-users`) | list, new user, edit, disable, delete, phone history, org chart | `profiles`, `profile_phone_history` | `admin-users` edge function for create, delete and reset; `profiles` update for the rest; delete calls `crm_account_delete` | «مفيش» | a self-delete and an owner delete are refused (`O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`)) |
| Attendance log | range or day, per user, last movement | `attendance` | none | «مفيش حضور» | n/a (`O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`)) |
| Punch button | button in the header | `attendance`, `office_points` | `crm_attendance_punch` | «تسجيل حضور» | `err.outside_radius` with the distance (`O-ATT-02.R2`); `err.location_unreadable` (`S-ATT-01.R2`) |

A new label is created from inside the import form and reaches the pickers without leaving it (`O-IMPORT-01.R2`). The upload reads xlsx, xls and csv, offers the workbook's sheets, and requires every column to be mapped to a field or to Ignore before the import runs (`O-IMPORT-02.R1`); pasted lines follow the same rules as a file, one lead per line with its fields comma-separated (`O-IMPORT-03.R1`). A user's password and phone are set from the users screen, and a phone already on another account is refused (`O-USERS-02.R2`). The org chart draws every user under their manager and saves a manager change made on the chart (`O-USERS-04.R2`, `O-USERS-04.R3` (was `O-USERS-04.R1`)). An inactive seller pulls nothing, keeps their leads until a manager redistributes them, and has their follow-ups flagged unattended in the manager lists, while their period's numbers stay in the team reports marked with the account's state (`O-USERS-05.R2`, `O-USERS-05.R3`, `O-USERS-05.R4` (was `O-USERS-05.R1`)).

### 5.9 The box declaration
`js/panel.js` exports one array. The seller panel renders it in `edit` mode, the manager lead view and the calendar day list render it in `read` mode, and the order is the array order (`A-UI-01.R1`, `A-UI-02.R1`, `A-UI-06.R1`, decision 14).

| # | Box id | Title (ar) | Fields | `showsFor` | Codes |
| --- | --- | --- | --- | --- | --- |
| 1 | `lead_info` | بيانات الليد | `full_name`, `phone_e164`, `source_text`, `source_seller`, `source_campaign`, `logged_by`, `freelancer`, `labels` (all read only) | always | `D8`, `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`) |
| 2 | `result` | النتيجة | `status_code` picker, `is_dnc` tick | `['*']`: every result, because the picker never hides on a lead the seller owns, in a batch or not | `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`) |
| 3 | `interest` | الاهتمام | `budget_band`, `budget_other`, `payment_type`, `down_payment_code`, `down_payment_other`, `interest_type`, `interest_area` | `interested`, `meeting_set`, `future_potential` | `S-LEAD-04.R1`, `S-LEAD-11.R1` |
| 4 | `cil` | CIL | `needs_cil`, the mail text, `photo_path`, «CIL اتبعت» | `interested`, `meeting_set` | `S-LEAD-12.R1`, `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`) |
| 5 | `when` | المتابعة for a follow-up, الميتنج for a meeting commitment (one slot, the title follows the result) | `callback_at` or `scheduled_at` | `interested`, `meeting_set` | `S-LEAD-04.R1`, `A-UI-04.R1`, `A-UI-02.R1` |
| 6 | `meeting` | تفاصيل الميتنج | three labelled rows under the time: who (`approach_code`, `developer_name`), what (`project_name`, `place_code`), the outcome (`direct_sales_name`, `feedback`) | `meeting_set`, and after a held meeting | `A-UI-05.R1`, `S-LEAD-17.R1` |
| 7 | `note` | الملاحظة | `note` | always | `S-LEAD-01.R1`, `S-LEAD-08.R1` |
| 8 | `history` | تاريخ المكالمات | the attempts grouped by batch, newest batch first | always | `S-LEAD-13.R3` |

Rules the declaration carries: a box the result asks for stays on screen when empty, with a dash per field (`A-UI-07.R1`); the required field of the chosen result and «سجّل» sit inside the first screen of a phone panel, which the order above gives because box 5 (the time the result requires) is the fifth block and box 7 (the note) comes after it (`A-UI-04.R1`); the row's chips (`[data-chip="result"]`, `dnd`, `cil`, `label:*`) sit together in one cell (`A-UI-08.R1`); `history` renders in `read` mode on the calendar day list as a count, not a list, so the day list stays one screen.

The panel is a renderer, not a form: adding a field to a box is one line in the array, and a box that shows for a ninth result is one entry in `showsFor` (`D4`, `D8`).

---

## 6. The flows
Each step names the function or the read. The codes are the acceptance.

### 6.1 The pull and its batch (`S-PIPE-01`, `S-PIPE-02`, `S-PIPE-03`, `S-PIPE-16`, `S-PIPE-17`, `S-PIPE-19`, `D1`, `D2`, `D5`, `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `O-PERF-02.R1`)
1. The seller presses «اسحب سحبة». The app calls `pull_batch()` with no seller argument (`S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`)).
2. `pull_batch` reads `auth.uid()`, the caller's `profiles` row and any open `batches` row. An open batch raises `refused:pull_open_batch` (`S-PIPE-01.R4`).
3. It counts the caller's owned leads against `coalesce(profiles.load_cap, settings.load_cap)` and raises `refused:over_cap` at the cap (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`)).
4. It reads `settings.batch_size` (10 until changed) and selects candidates from the pool: `owner_id is null`, not `is_dnc`, not suppressed, `cooling_until` in the past, rolling attempt count under `settings.attempt_cap`, `for update skip locked`, ordered by `entered_at`, limited to the size (`D1`, `D2`, `S-PIPE-20.R5`).
5. It inserts the `batches` row and the `batch_leads` rows, then calls `crm_claim_leads` for the selected set, which writes the owner, adds one pull each and clears the pool flag in one statement (`D5`, `O-PERF-02.R1`, `S-PIPE-19.R1`).
6. It returns the leads. The batch tab paints `[data-t="batch-count"]` from the batch and `[data-t="owned-count"]` from `crm_lead_page`'s total, as two figures (`S-PIPE-04.R2`).
7. The tab shows the open batch's leads unioned with the seller's owned leads that have no result, newest first, 300 at a time with `[data-act="load-more"]` (`S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`)).
8. «اقفل السحبة» calls `close_batch(p_batch_id)`. It refuses with the names of the leads that have neither a result nor an attempt, `no_answer` counted as worked (`S-PIPE-17.R1`).
9. On success it writes `batch_leads.closed_at` and `batch_leads.result`, releases through `crm_release_lead` every lead `D4` releases, and sets `batches.status = 'closed'` in the same transaction (`S-PIPE-03.R1`, `S-PIPE-03.R3`, `S-PIPE-15.R5`, `S-PIPE-15.R6` (was `S-PIPE-15.R1`)).

The batch tab is never called empty while the batch still holds leads: when every lead in it has moved to follow-up, meeting commitment or future interest, the tab says no lead is waiting and names how many moved on instead of painting the empty-batch card, and `[data-t="batch-count"]` counts the batch's own leads, not only those still waiting (`S-PIPE-02.R2`). A refused pull leaves the tab as it was and shows the server's message; the app never clears the list before the call returns (`S-PIPE-01.R2`).

### 6.2 The call and the result (`S-LEAD-10`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`), `S-PIPE-06`, `S-LEAD-01` to `S-LEAD-09`, `D4`, `D8`)
«رقم غلط» blocks the number the way «مش مهتم» and «بروكر» do, so a wrong number is never handed out again (`S-LEAD-20.R1`, `D4`).

1. The seller opens a row. `renderPanel` paints the eight boxes in the declared order and hides the ones `showsFor` excludes (`A-UI-01.R1`, `A-UI-02.R1`, `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`)).
2. بيانات الليد shows name, phone, source text, source seller, source campaign, logged by, freelancer and labels, all read only (`S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `D3`, `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`)).
3. «اتصال» opens a `tel:` link and «واتساب» opens `wa.me`. Neither writes anything; the app remembers the last one pressed (`S-LEAD-15.R1`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`), `S-LEAD-16.R1`).
4. The seller picks a result. The picker repaints the boxes for that result's `showsFor` and leaves the others hidden (`S-LEAD-02.R1` to `S-LEAD-09.R2`, `S-LEAD-09.R3` (was `S-LEAD-09.R1`)).
5. «سجّل» calls `crm_save_result` with the fields, the channel and `p_expected_updated_at`. The function checks scope, the cap and the clock, calls `crm_lead_result_routing`, then writes the state, the attempt, the meeting, the DND flag and the suppression row in one transaction (`S-LEAD-10.R1`, `S-PIPE-03.R3`).
6. `crm_lead_result_routing` reads `lead_status.behaviour`: `keep` leaves the lead with the seller and restarts the clock, `return` calls `crm_release_lead`, `block` does both and inserts the suppression row (`S-PIPE-15.R2`, `D4`).
7. A meeting result upserts the one `meetings` row, never a second (`S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`), `S-LEAD-05.R3`).
8. The app closes the panel and toasts «اتسجل» (`S-LEAD-10.R2`).
9. «مردش» from the row calls `crm_mark_no_answer`, which writes the attempt, releases the lead and sets the cooling, and offers the 8 second undo; the undo calls `crm_void_attempt`, which is open for two minutes and for the caller only (`S-PIPE-06.R1`, `S-PIPE-06.R2`, `S-PIPE-06.R3`, `S-PIPE-18.R3`, `S-PIPE-18.R4`, `S-PIPE-18.R5` (was `S-PIPE-18.R1`)).
10. A lead the seller added by hand has no batch and still shows the result box and its picker (`A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`), `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`)).

### 6.3 The follow-up and its clock (`S-PIPE-11`, `S-LEAD-04`, `S-PIPE-22`, `D2`, `S-NOTIF-05`, `Q5`)
1. Saving follow-up with no next-call time raises `refused:callback_required` and writes nothing (`S-LEAD-04.R2`).
2. The follow-up tab reads `lead_state` where `status_code = 'interested'` ordered by `callback_at`, most overdue first, and shows the due today, late and coming counts above the list (`S-PIPE-11.R1`, `S-PIPE-11.R3`).
3. The reminder pops inside its window while the app is open, once per event, with snooze and dismiss; a window that passed while the app was closed is not replayed (`S-NOTIF-05.R1`, `S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`)).
4. The lead's `pool_clock_at` is the later of the last attempt, the last saved result, the next callback and the next meeting, written by `crm_save_result` (`D2`, `Q5`).
5. `crm_pool_sweep` runs every 15 minutes, selects leads whose `private_pool_until` has passed, and releases each through `crm_release_lead` with `pool_flag = true` (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`)).
6. The first seller who pulls it takes it through `crm_claim_leads`, the previous seller stays in `lead_events`, and `source_*` is untouched (`S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`), `S-PIPE-22.R3`, `D3`).
7. A lead that returns to the pool goes back at جديد, keeps its unit link, and keeps only its block (`S-PIPE-15.R3`, `D4`, `D6`).

### 6.4 Meeting, held, sale, and the freelancer's five figures (`S-LEAD-05`, `S-LEAD-17`, `S-CAL-06`, `S-DEAL-01`, `S-DEAL-02`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `O-FREE-04.R1`, `M5`, `M8`, `Q2`, `D9`)
1. Meeting commitment requires the time and upserts the meeting in the same save (`S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`)).
2. The detail fields stay locked until «الميتنج تم» is ticked; then they save onto the meeting columns and appear in the calendar day list under the event (`S-LEAD-17.R1`, `S-LEAD-17.R2`, `S-CAL-06.R1`).
3. Marking it held moves the lead into the held-meetings tab, one row per lead (`S-PIPE-13.R1`, `M5`).
4. «سجّل البيعة» calls `crm_create_sale(p_lead_id, p_unit_id, p_amount, p_sale_date)`. It refuses a second sale on the same lead (`S-DEAL-01.R1`).
5. It copies `closing_seller_id = the lead's owner`, `source_seller_id = leads.source_seller_id`, and, when the lead carries a freelancer, `freelancer_id`, `freelancer_term_kind` and `freelancer_term_value` as the register holds them at that moment (`D3`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `O-FREE-04.R1`).
6. It computes `commission_closing = crm_sale_commission(amount, split_pct_closing)` and `commission_tl = crm_sale_commission(amount, split_pct_tl)` from the two rates, defaulting to `settings.sale_rate_closing` (0.5) and `settings.sale_rate_tl` (0.2), and writes `split_pct_source = 0` and `commission_source = 0` (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`), 0114).
7. It computes `freelancer_commission = case when term_kind = 'pct' then crm_sale_commission(amount, term_value) else term_value end`, as its own amount, reducing neither commission and not part of the split (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`)).
8. It returns the five figures: amount, `commission_closing`, `commission_tl`, `freelancer_commission`, and `net_company = amount - commission_closing - commission_tl - freelancer_commission`. The sale form paints them and the arithmetic between them (`O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`)).
9. The owner or the head of sales changes the two rates through `crm_set_sale_split`, before or after the save, alone; every change writes `sale_split_history` and a `lead_events` row (`S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`), `S-DEAL-02.R2`, `Q2`).
10. The closed-deals tab corrects the sale through `crm_update_sale`, which cannot move the source seller or the freelancer (`S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `O-FREE-04.R1`).
11. `crm_freelancer_statement` derives the period's lines, its adjustments and the paid marks; `crm_freelancer_payout` claims the unpaid lines and the unabsorbed adjustments into a payout row; `crm_freelancer_payout_paid` marks it paid with who and when; `crm_freelancer_payout_reverse` voids an unpaid payout and releases its lines; a void of a sale inside a paid payout writes a clawback dated the next month (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`), 0113).

### 6.5 Distribution and reassignment (`O-DIST-01` to `O-DIST-06`, `S-PIPE-21`, `D5`, `O-AUDIT-04`, `Q3`)
1. The distribution screen reads its buckets from `crm_lead_page`, and a bucket is a source, not an age (decision X11). In this order: one bucket per `lists` row that still holds an unassigned lead, labelled with the list's name; one bucket per campaign label that still holds an unassigned lead; one «إدخال يدوي» bucket for an unassigned lead with neither a list nor a campaign; and one «رجع من البول» bucket for an unassigned lead with `pull_count > 0`, which is every lead a seller held and gave back. A cooling lead is in no bucket: `cooling_until > now()` is counted on its own «مستنية التبريد» line, because D1 keeps a cooling lead out of the pool count and out of every pull. Each bucket carries its count, «اختار الكل» ticks the bucket on screen, and the selected count is the ticks (`O-DIST-01.R1`). Beside the buckets the screen shows each seller's load as three figures: owned leads, open batches, late follow-ups (`O-DIST-05.R1`).
2. Handing selected leads calls `crm_distribute`, which checks scope and the cap, then `crm_claim_leads`, then writes one `distribution` audit row (`O-DIST-02.R1`, `D5`, `O-AUDIT-04.R1`).
3. A seller at or over the cap receives nothing from any path; the refusal names the cap (`O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`), `Q3`).
4. Returning selected leads calls `crm_release_lead` per lead: owner cleared, result to جديد, callback cleared, open batch row closed, previous seller notified, meeting kept, unit link kept (`O-DIST-02.R2`, `D6`).
5. Reassignment calls `crm_reassign`, which shows the count before it runs, records the reason, refuses a move that would leave a lead with two owners, and moves the leads in one transaction (`O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`), `O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`)).
6. A team lead's move outside their team is refused with `refused:not_my_team`; the head of sales and the owner move anywhere (`O-DIST-04.R1`, `S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`)).
7. A handover that pushes a seller far above their team's load warns and still runs when confirmed (`S-PIPE-21.R3`).

### 6.6 Resale and the owner's number (`S-RESALE`, `S-REQ`, `D6`)
1. The seller picks «ريسيل» in the panel and saves the unit from the form inside the lead, with no review step (`S-LEAD-07.R1`, `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`)).
2. The code comes back from the server, so two simultaneous saves get two codes (`S-RESALE-02.R3`).

3. The save links the lead as an interested client through `resale_interests` (`S-RESALE-03.R1`, `D6`).
4. «اطلب رقم المالك» inserts a `contact_requests` row and the number stays hidden (`S-REQ-01.R1`, `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`)).
5. The lister decides, whatever their role, or any staff member in scope, through `crm_decide_request`, which records the author and the time and refuses a second decision (`S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`), `S-REQ-02.R2`).
6. The link survives a change of owner, a reset to جديد and a return to the pool, and the card names whoever holds the lead now (`D6`).

### 6.7 Notifications (`S-NOTIF-01` to `S-NOTIF-05`)
1. `trg_notif_lead` writes a notice when a lead is assigned outside a pull and one when a lead is taken away, and writes nothing for a pull (`S-NOTIF-01.R1`, `sql/54`).
2. Six of the nine codes the HLD fixes have a writer: `lead_new` and `lead_moved` through `trg_notif_lead` (0134:135, 0134:139), and `request_waiting`, `request_reply`, `broadcast` and `label_change` through `notif_write` (0133:494, 0133:496, 0133:454, 0133:479). `meeting_soon`, `reminder_due` and `batch_open` have no writer in the tree (`S-NOTIF-01.R1`).
3. The bell and the rail badge read the unread count; «علّم الكل مقروء» writes `read_at` (`S-NOTIF-01.R1`, `S-NOTIF-02.R1`).
4. Each role's switch list is a filter over `notification_events`, and the event set is the nine codes the HLD fixes: eight name the seller, nine name the team lead, nine the head of sales and nine the owner, because `request_reply` names the requester rather than a role and `batch_open` does not name the seller (`S-NOTIF-03.R1`).
5. A switch saves on the account immediately and reverts on failure (`S-NOTIF-03.R2`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`)).
6. The push sender reads `notifications` where `pushed_at is null`, joins `push_subscriptions` and `notification_settings`, sends, and stamps `pushed_at` (`S-NOTIF-04.R1`, `S-NOTIF-04.R2`).

7. Every event names who receives it, its priority and whether it needs an action, and those three are owner-set settings rather than values fixed here, so a manager can tell a notice that demands work from one that is only news (`S-NOTIF-03.R3`).

### 6.8 Reporting (`M1` to `M9`, `O-OVER`, `O-KPI`, `O-DATA`)
1. The range is Cairo time, inclusive of both days; today starts at midnight and the 7 and 30 day windows count back from now (`O-KPI-01.R1`).
2. Each figure is computed by the function that owns its definition, on the date `M1` to `M9` gives it: `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix` (`M1` to `M9`).
3. Voided attempts are excluded by the `voided = false` predicate in every one of those functions (`M1`, `O-KPI-02.R2`).
4. The company total is distinct and the seller rows are their own column, never added and never used to check each other (`M6`, `O-KPI-01.R3`).
5. A rate is one numerator and one denominator from one range (`M7`, `O-KPI-03.R1`).
6. The data table sends every filter to `crm_data_page`, which applies them together and returns the true count (`O-DATA-01.R1`, `O-DATA-01.R2`).
7. The export reads the filtered rows, not the page, writes a UTF-8 BOM and the Arabic header, neutralises a leading `=`, `+`, `-`, `@` or tab, and calls `crm_audit_write` with kind `export` before the file is written (`O-DATA-04.R1` to `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`), `O-AUDIT-03.R1`).

---

## 7. Test hooks
Every requirement gets one case, named after its code, in the spec file for its area. The suite is Playwright, as `README-BUILD.txt` records. Three helpers carry every case:

- `db(table, match)` reads a row back with the service client, which is the only way a case proves a write landed.
- `as(user)` returns a client carrying that user's token, for the cases that must prove a refusal by the database rather than by a missing button.
- `run(code)` asserts a refusal: it reads `#toast[data-code]` and compares the rendered text with the Arabic value in section 4.0.

The selector column uses the declared ids of decision X2: `data-t` on an element, `data-act` on a control, `data-f` on a field, `data-box` on a panel box, `data-chip` on a row chip, `data-lead` on a row, `data-code` on a refusal toast.

Spec files: `20-auth`, `21-shell`, `22-ui`, `23-pipe`, `24-lead`, `25-deal`, `26-cal`, `27-notif`, `28-resale`, `29-req`, `30-bcast`, `31-tools`, `32-know`, `33-label`, `34-opipe`, `35-over`, `36-kpi`, `37-audit`, `38-ops`, `39-data`, `40-import`, `41-dist`, `42-dnd`, `43-free`, `44-users`, `45-att`, `46-stress`.

### 7.1 A-AUTH (`e2e/20-auth.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `A-AUTH-01.R1` | `#username`, `#password`, `#login-form` | submit with a valid pair | `#login` hidden, `#screen-pipeline` visible |
| `A-AUTH-01.R2` | `#pw-eye`, `#password` | click the eye twice | `#password[type="text"]` then `[type="password"]` |
| `A-AUTH-02.R1` | `#login-msg` | submit an unknown username, then a wrong password | both `data-code="err.login_failed"`, `#login` still visible |
| `A-AUTH-02.R2` | `#login-msg` | submit a 5 character password | `data-code="err.short_password"`, zero requests to the auth host |
| `A-AUTH-03.R1` | `[data-act="logout"]` | click | `#login` visible, `#seller` hidden, session null |
| `A-AUTH-04.R1` | `localStorage` | sign out | keys are exactly `crm_build`, `crm_lang`, `crm_theme` |
| `A-AUTH-04.R2` | `#seller`, `#owner` | sign out, reload | both `innerHTML` empty before and after the reload |
| `A-AUTH-05.R1` | `#login-msg` | owner sets `active = false`, then the user signs in | `data-code="err.inactive"`, session null |
| `A-AUTH-06.R1` | `nav.rail [data-tab]` | sign in as each of the four roles | 7, 9, 10 and 16 tabs, each list exactly as section 5.1 |
| `A-AUTH-06.R2` | `nav.rail [data-tab="calendar"]` | open calendar, reload | calendar open; a fresh account lands on pipeline |
| `A-AUTH-07.R1` | `#screen-pipeline` | reload with a live session | no `#login` at any frame |
| `A-AUTH-07.R2` | `#screen-login` | block the network, reload | login card within 7 s |
| `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`) | none | `as(sellerA)` select `leads`, `attempts`, `meetings` for a lead of sellerB | 0 rows from each |
| `A-AUTH-08.R2` | none | `as(role)` write every matrix cell marked no, and every own cell on another seller's row | each refused with `42501` or `P0001`; the yes cells succeed |

### 7.2 A-SHELL (`e2e/21-shell.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `A-SHELL-01.R1` | `#q`, `#q-res [data-lead]` | type 2 characters of a lead's name | the lead listed with its phone; `as(seller)` never returns another seller's lead |
| `A-SHELL-01.R2` | `#q-res [data-lead]` | click the first result | `#lead-panel[data-lead]` visible and the owning `[data-sub]` marked |
| `A-SHELL-02.R3`, `A-SHELL-02.R4` (was `A-SHELL-02.R1`) | `#screen-account [data-f="phone"]`, `[data-act="save"]` | save a phone another account holds | `data-code="err.phone_taken"`, `db.profiles` unchanged |
| `A-SHELL-02.R2` | same | save `01012345678` | `db.profiles.phone_e164 = '+201012345678'` |
| `A-SHELL-03.R1` | `html[data-theme]` | reload with dark stored | attribute present at first paint, no light frame in a screenshot |
| `A-SHELL-04.R1` | `#screen-pipeline`, `#screen-calendar`, `#screen-notifs` | switch to EN | no Arabic character in the text, allow-list excluded; back to AR, no Latin word outside the allow-list |
| `A-SHELL-04.R2` | `html[lang]`, `html[dir]` | switch, reload | `en`/`ltr` preserved |
| `A-SHELL-05.R1` | every management screen | run the leak check on each, both languages | zero leaks per screen |
| `A-SHELL-06.R1` | `[data-t="install-row"]` | emulate `display-mode: standalone` | row absent |
| `A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`) | `window.CRM_BUILD` | assert the three stamps are equal, then deploy a bumped copy | exactly one reload, new stamp shown |
| `A-SHELL-08.R1` | `#toast` | make a tab throw | toast shown, rail usable, pipeline open |
| `A-SHELL-09.R2`, `A-SHELL-09.R3`, `A-SHELL-09.R4`, `A-SHELL-09.R5` (was `A-SHELL-09.R1`) | `[data-box="note"] [data-f="note"]` | type, leave, return | value restored; after sign-out absent; a lead the user lost at next load absent; a 31 day old draft absent (clock) |
| `A-SHELL-10.R1` | `[data-t="time"]`, `#cal-day` | save at 23:30 Cairo with the device in UTC | the same Cairo day and time on the panel, the row and the day list |

### 7.3 A-UI (`e2e/22-ui.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `A-UI-01.R1` | `#lead-panel [data-box]`, `[data-f]` | open a follow-up lead | every field inside exactly one box, no field outside except name, chips and «سجّل» |
| `A-UI-02.R1` | `#lead-panel [data-box]` | open a follow-up lead and a meeting lead | the same order of titles in both; الاهتمام above الملاحظة in both |
| `A-UI-03.R2`, `A-UI-03.R3` (was `A-UI-03.R1`) | `[data-box="result"]`, `[data-f="result"]` | a new lead, then switch to follow-up, then open a self-added lead | `new` shows بيانات الليد, النتيجة, الملاحظة; follow-up adds الاهتمام, CIL, المتابعة in place; the picker present on the self-added lead |
| `A-UI-04.R1` | `[data-box="when"]`, `[data-act="save-result"]` | open a follow-up lead and a meeting lead at 390x844 | both inside the first viewport, no scroll |
| `A-UI-05.R1` | `[data-box="meeting"] [data-row]` | open a held meeting | three labelled rows in order who, what, the outcome, feedback last |
| `A-UI-06.R1` | `[data-box]` on the manager view and `#cal-day` | compare titles and labels across the three surfaces | identical strings in both languages |
| `A-UI-07.R1` | `[data-box="interest"]` | open a follow-up lead with no budget | box present with a dash per empty field, panel height unchanged |
| `A-UI-08.R1` | `tr[data-lead] [data-chip]` | open a lead with a result, DND and two labels | four chips in one cell, one line of text on the row |

### 7.4 S-PIPE (`e2e/23-pipe.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-PIPE-01.R5`, `S-PIPE-01.R6`, `S-PIPE-01.R7` (was `S-PIPE-01.R1`) | `[data-act="pull"]` | click as a seller | `db.batches` one open row for that seller, `db.batch_leads` count = size, `db.leads.owner_id` = the seller, `pull_count` +1 each; no blocked, cooling or over-cap lead among them |
| `S-PIPE-01.R2` | `#toast`, `table#lead-table` | force a refused pull | `data-code` shown, row count unchanged |
| `S-PIPE-01.R3` | `[data-t="batch-count"]` | pool of 6, size 10, pull | batch of 6, `db.batches.size = 6` |
| `S-PIPE-01.R4` | `[data-act="pull"]` | pull with a batch open | control reads «اقفل السحبة»; a forced `pull_batch` raises `err.pull_open_batch` |
| `S-PIPE-02.R1` | `[data-t="batch-count"]`, `[data-act="close-batch"]` | open a batch | «سحبة N ليد» and the close control visible |
| `S-PIPE-03.R1` | `[data-act="close-batch"]` | confirm | empty state, released leads unowned, `db.batches.status = 'closed'`, a new pull possible |
| `S-PIPE-03.R3` | none | force a failure inside the close (a trigger that raises on the third lead) | `db.batches.status` still `open`, `db.batch_leads` count unchanged |
| `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`) | `[data-act="load-more"]` | a seller with 320 owned leads | 300 rows, then the rest; a follow-up lead absent from the batch tab and present in its own |
| `S-PIPE-04.R2` | `[data-t="batch-count"]`, `[data-t="owned-count"]` | batch of 10, 40 owned | 10 and 40 as two figures with their own labels |
| `S-PIPE-05.R1` | `[data-chip="dnd"]` | open a DND lead | chip with its reason in the row |
| `S-PIPE-05.R2` | `[data-chip="cil"]` | before and after «CIL اتبعت» | unmarked then marked |
| `S-PIPE-05.R3` | `tr[data-lead]` | open the batch | name, phone, project, last call, attempt count, pull count on the row |
| `S-PIPE-05.R4` | `tr[data-lead] [data-chip="dnd"]` | a manager sets DND, the seller reloads the tab | chip present after the reload only |
| `S-PIPE-06.R1` | `[data-act="no-answer"]`, `[data-act="undo"]` | tick then undo within 8 s | `db.attempts.voided = true`, `attempt_count` back, tick cleared |
| `S-PIPE-06.R2` | `[data-act="no-answer"]` | twice in one batch, then a new batch | second refused `err.second_no_answer`; the new batch accepts one |
| `S-PIPE-06.R3` | none | `as(sellerB)` void sellerA's attempt, then one older than 2 min | both `err.undo_window` or `err.not_yours`, `db.attempts.voided` unchanged |
| `S-PIPE-07.R1` | `[data-t="row-filter"]` | type a phone fragment in mixed case | only matching rows, count matches |
| `S-PIPE-08.R2`, `S-PIPE-08.R3` (was `S-PIPE-08.R1`) | `[data-t="label-filter"]` | with labels and without | picker absent with no labels; picking one filters, «كل الليبلز» restores |
| `S-PIPE-09.R1` | `[data-sub="campaign"]` | a lead with a campaign label and no open batch | listed with its campaign name |
| `S-PIPE-02.R2` | `[data-sub="batch"]`, `[data-t="batch-count"]` | an open batch of two leads, both saved as follow-ups | the tab says no lead is waiting and names two moved on, no empty-batch card, the figure reads 2, the close button present |
| `S-PIPE-10.R1` | `[data-sub="future"]` | open with and without future leads | rows or the empty message, never an error card |
| `S-PIPE-10.R2` | `[data-f="future_note"]` | type, save, reopen | `db.leads.future_note` holds it |
| `S-PIPE-11.R1` | `[data-sub="follow"] tr[data-lead]` | two leads, one overdue | overdue first, then by `callback_at` |
| `S-PIPE-11.R2` | `[data-sub="follow"]` | open with none | empty message, no error card |
| `S-PIPE-11.R3` | `[data-t="due-today"]`, `[data-t="late"]`, `[data-t="coming"]` | open the tab | the three counts equal the rows behind them and change with the clock |
| `S-PIPE-12.R1` | `[data-sub="meeting"]` | two meetings, one with no time | ordered by time, unknown last, one row per lead |
| `S-PIPE-13.R1` | `[data-sub="held"]` | mark a meeting held | one row with its details and result, newest first |
| `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`) | `#dlg-add-lead` | add with name, phone, source text and a follow-up result | row present at once, in the follow-up tab, `db.leads.source_text` as typed, `owner_id` = the seller |
| `S-PIPE-14.R2` | `#dlg-add-lead [data-t="err"]` | add an existing phone | `data-code="err.dup_phone"`, dialog open, `db.leads` count unchanged |
| `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) | `[data-box="lead_info"] [data-f="logged_by"]` | add by hand, then import | the adder's name, then the importer's name; no input on the field; changing the source leaves it |
| `S-PIPE-15.R5`, `S-PIPE-15.R6` (was `S-PIPE-15.R1`) | `[data-sub]`, `db.leads.owner_id` | save each of the eight results | keep results stay in their tab; the other five release at the save |
| `S-PIPE-15.R2` | `db.leads`, `db.suppression` | save «مش مهتم» | unowned, `is_dnc`, one suppression row, not pullable until lifted |
| `S-PIPE-15.R3` | `[data-chip="result"]`, unit card | release a lead with a unit | result «جديد», unit card still lists the lead with its new holder |
| `S-PIPE-16.R3`, `S-PIPE-16.R4` (was `S-PIPE-16.R1`) | `[data-act="pull"]` | a fresh install | batch of 10; a seller and a team lead have no control that changes the size |
| `S-PIPE-16.R5`, `S-PIPE-16.R6`, `S-PIPE-16.R7` (was `S-PIPE-16.R2`) | settings batch size | set 8, then pull from two sellers | both pull 8; a batch opened before keeps its size; a team lead's write refused; `db.audit_log` one `settings` row |
| `S-PIPE-17.R1` | `[data-act="close-batch"]`, `[data-t="blocking"]` | one untouched lead | refused `err.close_open_leads` with that lead named; all worked, no-answers included, closes |
| `S-PIPE-17.R3`, `S-PIPE-17.R4` (was `S-PIPE-17.R2`) | `[data-box="history"]` | pull a lead twice | two groups, the first batch's attempts readable, neither overwritten; `db.batch_leads.result` per batch |
| `S-PIPE-18.R3`, `S-PIPE-18.R4`, `S-PIPE-18.R5` (was `S-PIPE-18.R1`) | `[data-act="no-answer"]` | record a no-answer | `owner_id` null, result «جديد», `db.attempts` one row, `cooling_until` in the future, absent from the pool count |
| `S-PIPE-18.R2` | `[data-act="pull"]` | pull after cooling ends, as another seller and as the same one | the lead appears in either batch |
| `S-PIPE-19.R1` | none | pull, distribute, reassign | `db.leads.pull_count` +1 for each of the three |
| `S-PIPE-19.R2` | `[data-t="pull-count"]` in each list | open the six tabs, the data table, distribution and the export | the same number in all of them |
| `S-PIPE-20.R1` | none | three attempts in 3 days, then a fourth | fourth refused `err.attempt_cap`, `cooling_until` set |
| `S-PIPE-20.R4` | `db.leads`, distribution screen | a lead whose cooling passed overnight | in the pool, marked ready, no job run |
| `S-PIPE-20.R5` | `[data-t="pool-count"]` | 6 ready and 4 cooling, pull 10 | batch of 6, pool count 6 |
| `S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`) | none | the five paths that assign | one owner, one more pull, flag cleared, `source_*` unchanged, no lead with two owners |
| `S-PIPE-21.R7`, `S-PIPE-21.R8` (was `S-PIPE-21.R2`) | `[data-sub="batch"]` | hand a lead to a seller with an open batch | lead in the seller's own list, takes a result, batch count unchanged |
| `S-PIPE-21.R3` | `[data-t="load-warning"]` | hand to a seller at twice the team load | warning shown, confirmed, handover runs |
| `S-PIPE-22.R4`, `S-PIPE-22.R5`, `S-PIPE-22.R6`, `S-PIPE-22.R7`, `S-PIPE-22.R8` (was `S-PIPE-22.R1`) | `db.leads` | a follow-up lead idle 14 days, and one with a callback 3 weeks out | first released and flagged, second still owned until the callback passes; previous seller in `lead_events`, source unchanged |
| `S-PIPE-22.R9`, `S-PIPE-22.R10` (was `S-PIPE-22.R2`) | `[data-sub="follow"]` | seller adds a lead with follow-up | in the tab at once, `private_pool_until` set, `source_text` as typed including empty |
| `S-PIPE-22.R3` | `[data-act="pull"]` | pull a flagged lead | owner is the puller, flag cleared, previous seller in `lead_events`, source unchanged |

### 7.5 S-LEAD (`e2e/24-lead.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-LEAD-01.R1` | `#lead-panel[data-lead]` | open two leads | the first closed, the second with its own boxes |
| `S-LEAD-02.R1` | `[data-box]` | result «جديد» | only note and the DND tick visible, النتيجة present |
| `S-LEAD-03.R2`, `S-LEAD-03.R3` (was `S-LEAD-03.R1`) | `[data-box="note"]`, `db.suppression` | save «مش مهتم» | one suppression row with the status as its reason, lead on the DND list |
| `S-LEAD-04.R1` | `[data-box]` | result follow-up | budget, payment, type, area, CIL, note, المتابعة visible; no meeting, no resale |
| `S-LEAD-04.R2` | `[data-act="save-result"]` | save follow-up with no time | `data-code="err.callback_required"`, `db.lead_state` unchanged |
| `S-LEAD-05.R4`, `S-LEAD-05.R5` (was `S-LEAD-05.R1`) | `[data-f="meeting_at"]`, `#screen-calendar` | save meeting commitment | one `db.meetings` row at that time, lead in the meeting tab, event on the calendar |
| `S-LEAD-05.R2` | `[data-box="meeting"]` | tick «الميتنج تم» | box stays, fields editable |
| `S-LEAD-05.R3` | `db.meetings` | change the time twice | one row carrying the last time |
| `S-LEAD-06.R1` | `[data-box="note"]` | result future interest with no open batch | only the note box, lead reachable in «اهتمام مستقبلي» |
| `S-LEAD-07.R1` | `[data-act="new-unit"]`, `#dlg-unit` | click on a resale result | the same form, saved with no review step, unit in the list with a code |
| `S-LEAD-08.R1` | `[data-box]` | result «رقم غلط» | only the note box |
| `S-LEAD-09.R2`, `S-LEAD-09.R3` (was `S-LEAD-09.R1`) | `[data-f="result"]` | pick «بروكر» | option present, chip shown, lead unowned, on the blocked list |
| `S-LEAD-10.R1` | none | force a failure inside the save | `db.lead_state`, `db.attempts`, `db.meetings` all unchanged |
| `S-LEAD-10.R2` | `#toast`, `tr[data-lead]` | save | panel closed, toast «اتسجل», row repainted |
| `S-LEAD-11.R1` | `[data-f="payment_type"]`, `[data-f="down_payment_code"]` | cash then تقسيط then «أخرى» | picker hidden and cleared on cash; free-text only on «أخرى» |
| `S-LEAD-11.R2` | `[data-f="budget_band"]` | save, reopen | same values |
| `S-LEAD-12.R1` | `[data-f="needs_cil"]` | answer yes, reopen | same answer selected, `db.lead_cil.needs_cil` |
| `S-LEAD-12.R3`, `S-LEAD-12.R4` (was `S-LEAD-12.R2`) | `[data-act="cil-sent"]`, `[data-chip="cil"]` | tick yes, upload a photo, send | mail text offered, photo in the `cil` bucket, chip marked |
| `S-LEAD-13.R1` | `[data-box="history"]` | two attempts, void one | voided absent from the list and from the count |
| `S-LEAD-13.R2` | `[data-t="last-call"]`, `[data-t="last-result"]`, `[data-t="last-update"]` | a save after a call | three different times, the update the newest |
| `S-LEAD-13.R3` | `[data-box="history"] [data-group]` | a lead pulled twice | two groups, newest first, the current group holding only its own attempts |
| `S-LEAD-14.R1` | `[data-f="is_dnc"]` | tick, then force the write to fail | «اتسجل: DND» and the chip; on failure the tick reverts |
| `S-LEAD-14.R2` | `[data-act="pull"]` | a blocked lead in the pool | never handed out |
| `S-LEAD-15.R1` | `[data-act="call"]` | click | `tel:` link with the `+20` number |
| `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`) | `db.attempts` | call then save; whatsapp then save; call without save | channel `call`, then `whatsapp`, then no row at all |
| `S-LEAD-16.R1` | `[data-act="whatsapp"]` | click | `wa.me` opened in a new tab |
| `S-LEAD-17.R1` | `[data-box="meeting"] [data-f]` | before the tick | fields locked with the message |
| `S-LEAD-17.R2` | `[data-f="feedback"]`, `#cal-day` | tick held, save the feedback | `db.meetings.feedback` set, the line under the event |
| `S-LEAD-18.R3`, `S-LEAD-18.R4` (was `S-LEAD-18.R1`) | `[data-act="roleplay-add"]` | save a developer roleplay and a shared one | two rows; the other agent sees it under «رول بلاي مشترك معاك» |
| `S-LEAD-18.R2` | `[data-act="roleplay-del"]` | delete as the author, then as a manager | gone for both sides, the lead and the other roleplays unchanged |
| `S-LEAD-19.R1` | `[data-act="label-add"]` | a manager adds and removes a label | chips repaint without a reload |
| `S-LEAD-19.R2` | `[data-act="label-add"]`, `#toast` | as a seller, then forced | no control; forced write `data-code="err.label_edit"` |
| `S-LEAD-20.R1` | `db.suppression` | save «رقم غلط» | row present, lead never handed out again |
| `S-LEAD-21.R1` | none | save each of the eight results | the state `D4` names for each, and a blocked lead not handed out until lifted |

### 7.6 S-DEAL (`e2e/25-deal.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-DEAL-01.R1` | `#dlg-sale`, `[data-act="save-sale"]` | save a sale, then a second on the same lead | one `db.sales` row; second refused `err.second_sale`; the closed-deals tab shows the same row |
| `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`) | `[data-t="commission-closing"]`, `[data-t="split"]` | set a split as the owner alone, change it as the head of sales | both take effect; two `db.sale_split_history` rows; `db.audit_log`/`lead_events` per change; a team lead and a seller refused `err.split_not_yours` |
| `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`) | `[data-sub="closed"]` | correct the closing seller | the same row changes, `source_seller_id` unchanged and not an input |
| `S-DEAL-02.R2` | `[data-t="split"]` | as a team lead, then as the head of sales | read only for the team lead, editable for the head of sales, each change recorded |

### 7.7 S-CAL (`e2e/26-cal.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-CAL-01.R1` | `#screen-calendar .dot`, `[data-t="legend"]` | a 23:30 Cairo meeting with the device in UTC | the dot on its own Cairo day, legend present |
| `S-CAL-01.R2` | `[data-t="cal-range"]` | open a month | only that range's events |
| `S-CAL-02.R1` | `[data-act="view-week"]` | switch with a day selected | the same events for the same days, selection kept |
| `S-CAL-03.R1` | `.event[data-lead]` | click as a seller and as a team lead on the team calendar | the panel opens, the owning tab marked |
| `S-CAL-04.R1` | `[data-act="next"]`, `[data-act="prev"]` | press twice each way | the title and the range move one month or week per press |
| `S-CAL-05.R1` | `[data-t="seller-picker"]` | a team lead, then the head of sales | the team plus self; any seller for the head of sales |
| `S-CAL-06.R1` | `#cal-day [data-box="meeting"]`, `[data-chip="held"]` | a held meeting with feedback | the feedback line under the event with its chip; an empty one shows no summary |

### 7.8 S-NOTIF (`e2e/27-notif.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-NOTIF-01.R1` | `#screen-notifs li`, `#bell-badge`, `nav.rail [data-tab="notifications"] .badge` | three notices, one read | newest first, the badge equals the unread count on both, and drops as they are read |
| `S-NOTIF-01.R2` | `#screen-notifs li[data-target]` | tap a request notice | the requests tab opens |
| `S-NOTIF-02.R1` | `[data-act="mark-all-read"]` | click | badge gone, `db.notifications.read_at` set on every row |
| `S-NOTIF-03.R1` | `#notif-settings [data-event]` | open as each role | seller 8 events, team lead 9, head of sales 9, owner 9, the same set for the head of sales and the owner, no repeat |
| `S-NOTIF-03.R2` | `[data-event] input` | a switch whose write fails | error shown, switch back to its old state |
| `S-NOTIF-03.R3` | `[data-event]` | open the list | each row carries recipient, priority and whether it needs an action |
| `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`) | `[data-event] input` | turn one off, sign in on another device | still off; a new account starts on its role default |
| `S-NOTIF-04.R1` | `[data-t="push-state"]` | subscribe | `db.push_subscriptions` one row for the user, screen reports subscribed |
| `S-NOTIF-04.R2` | `[data-t="push-state"]` | unsupported, denied, no key | three different messages, never a silent failure |
| `S-NOTIF-05.R1` | `#reminder` | an event due, snooze, dismiss | pops once, returns at the snooze time, a dismissed one does not |
| `S-NOTIF-05.R3`, `S-NOTIF-05.R4` (was `S-NOTIF-05.R2`) | `#reminder` | a window that passed while closed | no reminder on reopen; the reminded mark on the device |

### 7.9 S-RESALE and S-REQ and S-BCAST (`e2e/28-resale`, `29-req`, `30-bcast`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-RESALE-01.R1` | `#screen-resale [data-t="count"]`, `.unit-card` | open the list | the count equals the rows, newest first |
| `S-RESALE-01.R2` | `[data-t="status-filter"]` | choose «متاح» | only available units, the count unchanged in meaning |
| `S-RESALE-02.R4`, `S-RESALE-02.R5` (was `S-RESALE-02.R1`) | `#dlg-unit` | save from the lead and from the screen | the same form and code both ways, no approval step |
| `S-RESALE-02.R2` | `[data-t="unit-photos"]` | upload two photos | both on the card in the order added |
| `S-RESALE-02.R3` | `[data-t="unit-code"]` | two saves in the same second | `RS-0008` and `RS-0009` |
| `S-RESALE-03.R1` | unit card | save a unit from a lead | the lead listed as an interested client, link survives a change of owner |
| `S-RESALE-04.R1` | `#screen-requests [data-list="waiting"]` | a pending request, then decide | leaves the pending list, carries author and time, the requester sees the answer |
| `S-RESALE-05.R1` | `[data-t="status-filter"]` | set a unit «متباع» | absent from «متاح» |
| `S-RESALE-06.R1` | `[data-t="remaining"]` | change the price | remaining recomputed, never typed |
| `S-REQ-01.R1` | `[data-list]` | three lists with and without items | each count its own, each empty state its own, a raised request in the right list per viewer |
| `S-REQ-02.R3`, `S-REQ-02.R4`, `S-REQ-02.R5` (was `S-REQ-02.R1`) | `[data-act="decide"]` | the lister, a manager, and an unrelated seller | first two see and decide; the third does not; the number appears only after a yes |
| `S-REQ-02.R2` | `[data-act="decide"]` | decide twice | second refused `err.second_decision`, the first answer and author kept |
| `S-REQ-03.R2`, `S-REQ-03.R3` (was `S-REQ-03.R1`) | `[data-tab="requests"] .badge`, `#req-popup` | two pending, then dismiss | badge 2; the popup shows once per session |
| `S-BCAST-01.R3`, `S-BCAST-01.R4` (was `S-BCAST-01.R1`) | `#screen-bcast [data-act="send"]` | empty body, empty pick, then a valid send | `err.bcast_empty`, `err.bcast_no_pick`, then the recipient list equals the sender's scope |
| `S-BCAST-01.R2` | `db.broadcast_recipients` | send to a team | one row per person |
| `S-BCAST-02.R1` | `[data-list="sent"]` | a recipient opens it | marked read for the sender |
| `S-BCAST-03.R1` | `[data-tab="broadcasts"] .badge` | read the message | badge drops |

### 7.10 S-TOOLS, S-KNOW, S-LABEL (`e2e/31-tools`, `32-know`, `33-label`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-TOOLS-01.R1` | `[data-t="roi-end"]`, `[data-t="roi-cum"]` | 3 years, 10%, 10,000,000 | 13,310,000 and 33.1% |
| `S-TOOLS-01.R3`, `S-TOOLS-01.R4` (was `S-TOOLS-01.R2`) | `[data-f="year-rate"]` | change year 2's rate, reload | only that year and the total move; the sheet restored |
| `S-KNOW-01.R1` | `.pin`, `[data-t="pin-count"]` | open the map | pins inside Egypt, the caption equals the count |
| `S-KNOW-01.R2` | `[data-t="pin-list"] button` | press a name | the map centres on that pin |
| `S-KNOW-02.R1` | `[data-node]` | open each node and its nested level | a list or an honest empty state, never an error card |
| `S-KNOW-03.R2`, `S-KNOW-03.R3` (was `S-KNOW-03.R1`) | `[data-act="pin-add"]` | a manager adds a point; a seller looks | the point appears; a seller has no control |
| `S-LABEL-01.R1` | `[data-act="label-create"]` | create, rename, delete | in every picker, then renamed, then gone from leads |
| `S-LABEL-01.R2` | `[data-t="label-count"]` | open the list | the count equals the leads carrying it |
| `S-LABEL-01.R3` | none | force a failure inside the delete | the label, its links and its routing rows all still there |
| `S-LABEL-02.R1` | `[data-act="label-apply"]` | apply to three leads | the count rises by three, chips repaint |
| `S-LABEL-03.R4`, `S-LABEL-03.R5`, `S-LABEL-03.R6` (was `S-LABEL-03.R1`) | `[data-f="share"]` | 60/40 over ten leads | six and four; a seller at their cap and an inactive one skipped; nobody eligible leaves the lead in the pool with the reason on screen and in the exception list |
| `S-LABEL-03.R7`, `S-LABEL-03.R8` (was `S-LABEL-03.R2`) | `[data-f="share"]` | shares summing to 90% | refused, nothing saved; an inactive seller out of the split |

### 7.11 O-PIPE (`e2e/34-opipe.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-PIPE-01.R1` | `[data-sub="batches"] tr` | a new pull, as a team lead and as the head of sales | the batch with its size, seller and state; scope team then company |
| `O-PIPE-02.R1` | `[data-sub="follow"] tr[data-lead]`, `[data-t="late-count"]` | a callback two hours past | late flag with the delay, per-seller late count equal to the rows |
| `O-PIPE-03.R1` | `[data-sub="meeting"] tr` | a held meeting and a past unheld one | held marked with its result, the other late |
| `O-PIPE-04.R1` | `[data-sub="held"] tr` | mark one held | newest first with seller and details |
| `O-PIPE-05.R1` | `#screen-import` under a campaign | paste a list with a duplicate and a blocked number | leads created under the campaign, the report says what was dropped |
| `O-PIPE-05.R6`, `O-PIPE-05.R7` (was `O-PIPE-05.R2`) | `[data-f="route-mode"]` | set round robin, then route | next lead to the next seller in priority order up to the cap; a team lead has no control and a forced write is refused `err.split_not_yours` |
| `O-PIPE-05.R3` | `[data-act="distribute"]` | a team lead hands campaign leads to the team | each lead +1 pull, routing settings unchanged |
| `O-PIPE-05.R4` | `[data-t="campaign-report"]` | open a campaign | leads, handed out, left, attempts, answers, interested, meetings |
| `O-PIPE-06.R2`, `O-PIPE-06.R3` (was `O-PIPE-06.R1`) | `[data-sub="future"] [data-f="status"]` | the head of sales edits status, date and note; a team lead tries | saved and visible to the seller; the team lead refused |
| `O-PIPE-07.R1` | `[data-sub]` on the team pipeline | a team lead opens each sub-tab | the team's leads with phone, result, note, attempts and dates |
| `O-PIPE-07.R2` | `[data-sub]` | a team lead's lists | no seller from another team appears |
| `O-PIPE-07.R4`, `O-PIPE-07.R5`, `O-PIPE-07.R6` (was `O-PIPE-07.R3`) | none | force each right and each refusal of the list | matches the permission matrix cell for cell |

The element ids 5.7.1 to 5.7.7 declare, so a case and the build agree on one name: `[data-sub="batches"]` with `[data-t="batch-size"]`, `[data-t="batch-state"]` and `[data-t="batch-seller"]` on a `tr[data-ref]`; `[data-sub="follow"]` with `[data-t="late-count"][data-seller]` and `[data-chip="late"]`; `[data-sub="meeting"]` with `[data-chip="held"]`; `[data-sub="held"]`; `[data-sub="campaign"]` with `[data-t="campaign-report"]`, `[data-f="route-mode"]`, `[data-f="route-priority"]` and `[data-f="route-cap"]`; `[data-sub="future"]` with `[data-f="status"]`, `[data-f="when"]`, `[data-f="note"]` and `[data-chip="passed"]`.

### 7.12 O-OVER and O-KPI (`e2e/35-over`, `36-kpi`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-OVER-01.R1` | `[data-t="pool"]`, `[data-t="week-calls"]`, `[data-t="qualified"]`, `[data-t="week-meetings"]`, `[data-t="open-batches"]`, `[data-t="owned"]` | open the overview | the four figures equal the KPI screen for the same week; open batches and owned leads as two figures |
| `O-OVER-01.R2` | `[data-t="newest-leads"]` | open | the five newest by `entered_at`, each with a way into the data screen |
| `O-OVER-01.R3` | `[data-t="team-rollup"]` | a lead held by two teams | once in the company figure, once in each team row |
| `O-OVER-01.R4` | `[data-t="pool-age"]`, `[data-t="never-called"]` | a lead nine days in the pool | nine days, the never-pulled and never-called counts equal to the rows |
| `O-OVER-03.R1` | `[data-case]` | open the exception list | five cases with counts, each opening its rows, each with an empty state |
| `O-KPI-01.R1` | `[data-t="range"]` | today, 7, 30 and a custom range | only that day's rows; 7 is the 168 hours before now, on the Cairo calendar |
| `O-KPI-01.R3` | `[data-t="company-total"]`, `[data-t="seller-rows"]` | a lead held by two sellers | once in the company total, once in each seller row, labelled distinct |
| `O-KPI-02.R1` | `[data-col]` | one lead with only a no-answer, one answered «رقم غلط» | called and not answered; answered and not qualified; every column except distinct adds across rows |
| `O-KPI-02.R2` | `[data-col="calls"]` | void an attempt | no figure moves; the no-answer lead raises calls only |
| `O-KPI-03.R1` | `[data-t="funnel"]` | change the range | every rate equals its two counts divided, all from one range |
| `O-KPI-03.R2` | `[data-t="mix"]` | a seller burning «مش مهتم» and «رقم غلط» | the count of each result in that seller's row |
| `O-KPI-05.R1` | `[data-screen="team"] [data-col]` | a team lead opens the numbers screen | the same seller row as the company screen for the same range |
| `O-KPI-05.R2` | `[data-t="pool"]`, `[data-t="open-batch-leads"]` | open the team screen | the pool size and each seller's open-batch lead count |
| `O-KPI-05.R3` | `[data-t="seller-state"]` | a seller deactivated mid-month, one with no activity | the first still shows that month's numbers with «موقوف», the second a row of zeros |
| `O-KPI-06.R1` | `[data-t="target"]` | target 40 meetings against 32 | 80% |
| `O-KPI-06.R2` | `[data-act="compare"]` | two months | side by side with the change, the same figure reading the same in both |

### 7.13 O-AUDIT (`e2e/37-audit.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-AUDIT-01.R3`, `O-AUDIT-01.R4` (was `O-AUDIT-01.R1`) | `db.lead_events` | change the result, DND, owner, phone, note, callback, meeting details, labels and the split | one row per change with actor, time, field, old and new; rows survive until the lead is purged |
| `O-AUDIT-01.R2` | `[data-t="trail"]` | open a lead's trail, filter by person and date | newest first with the three facts, the filter narrowing |
| `O-AUDIT-02.R1` | `[data-kind="account"]` | change a role and a manager | one row naming the person, the old and the new; visible to the owner only |
| `O-AUDIT-03.R1` | `[data-kind="export"]` | export | a row with the date and the filter summary, visible to the head of sales and the owner |
| `O-AUDIT-04.R1` | `[data-kind="distribution"]` | hand over 15 leads | one row with both names, the count and the reason |
| `O-AUDIT-05.R1` | `[data-kind="settings"]` | batch size 10 to 8 | one row holding both numbers |

### 7.14 O-OPS and O-PERF (`e2e/38-ops`, `46-stress`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`) | none | read the runbook and the plan | a daily backup for each of the last 7 days recorded; the runbook names who restores and how long |
| `O-OPS-01.R2` | none | the quarter's restore test | a written record with date, duration, what was checked, rows and photos counted, passwords reset |
| `O-OPS-01.R3` | none | restore the monthly dump | a copy older than the plan's window restores |
| `O-OPS-01.R4` | none | restore into a fresh project | leads back and unit photos back from the bucket export |
| `O-OPS-02.R1` | `[data-faults]` | a failed save and a wrong password | the save appears with time, user and severity; the password does not |
| `O-OPS-02.R2` | `[data-faults] [data-severity]` | a failed close, a single refused pull | the close reaches the owner and the head of sales at once; the refusal is only logged |
| `O-OPS-03.R1` | `#settings` | change a default, then create an account of that role | the new account starts on the default; a user's own switch still wins |
| `O-OPS-04.R1` | none | a lead untouched 36 months, one active | the first purged with its attempts, meetings and audit rows; the second untouched |
| `O-OPS-04.R2` | `[data-act="export"]` | a team lead's export and print | their team's rows only, the export log naming the scope |
| `O-OPS-04.R3` | none | anonymise a lead | no name, no phone, attempts and meetings kept, KPI unchanged, re-import of the number refused |
| `O-PERF-01.R1` | none | the stress profile case | first screen under 3 s, list page under 2 s, search under 1 s, panel under 1 s, and the normal suite untouched |
| `O-PERF-01.R2` | `[data-act="load-more"]` | every list at 25,000 leads and 50 sellers | every list pages, none truncates |
| `O-PERF-02.R1` | none | two pulls at the same moment over one lead | one holder, the other refused, no lead in two hands |
| `O-PERF-03.R1` | `[data-act="save-result"]` | save with a stale `p_expected_updated_at` | `err.stale_save`, the other user's value kept |
| `O-PERF-04.R1` | `[data-box="note"]` | drop the connection, then retry | the panel and the note kept, nothing written half way, the retry lands once |

### 7.15 O-DATA (`e2e/39-data.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-DATA-01.R1` | `[data-t="result-count"]` | two filters including a date | the count equals the rows, the date filter selecting on the date it names |
| `O-DATA-01.R2` | `[data-f="seller"]`, `[data-f="dnd"]` | seller plus DND | only that seller's blocked leads |
| `O-DATA-02.R1` | `[data-act="save-filter"]` | save and reapply | the same rows as when saved |
| `O-DATA-02.R2` | `[data-act="clear-filters"]` | click | the unfiltered table |
| `O-DATA-03.R1` | `th[data-sort]` | sort by last call, page, reverse | the order kept across pages, both directions |
| `O-DATA-03.R2` | `[data-act="columns"]` | change the set, reload | the same set |
| `O-DATA-04.R1` | the downloaded file | export | starts with `EF BB BF`, the header holds «العميل» and «التليفون», the name is `crm-leads-YYYY-MM-DD.csv` |
| `O-DATA-04.R2` | the downloaded file | a name starting with `=` | written so it cannot run as a formula; a plain number untouched |
| `O-DATA-04.R3` | the downloaded file | a lead whose only attempt was voided | zero calls in the file |
| `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`) | the downloaded file | a team lead's filtered export | their team's rows only, the row count equal to the screen count, not the page |
| `O-DATA-05.R1` | `[data-act="label-apply"]` on a row | apply | the chip appears without a reload |
| `O-DATA-06.R1` | `#screen-data` as a team lead | open with every control | team rows only, the seller filter listing only that team |
| `O-DATA-07.R1` | `[data-f="q"]` | a profile that never saved a filter; then a phone fragment; then a term carried in from the global search | the search row is on screen at every step, the rows and the count narrow to the fragment, and the carried term is visible in the box |

### 7.16 O-IMPORT (`e2e/40-import.spec.ts`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-IMPORT-01.R1` | `#screen-import [data-f]` | save a list with name, vendor, price, kind and labels | `db.lists` row, imported leads carry the labels |
| `O-IMPORT-01.R2` | `[data-act="label-create-inline"]` | create a label from the form | ticked and applied to this import |
| `O-IMPORT-02.R1` | `[data-t="mapping"]` | a three-column sheet | every column mapped or Ignore, the three imported |
| `O-IMPORT-02.R2` | `[data-t="err"]` | no phone column | `data-code="err.import_no_phone"`, nothing written |
| `O-IMPORT-02.R3` | `[data-t="report"]` | `01012345678`, `00201012345678`, `+201012345678`, `+447700900123`, `12345` | the first three one lead, the fourth as it is, the fifth counted as a bad number |
| `O-IMPORT-03.R1` | `[data-f="paste"]` | paste a comma-separated row | one lead with its mapped fields |
| `O-IMPORT-03.R2` | `[data-t="report"]` | a phone already in the database | in the duplicate count, not imported |
| `O-IMPORT-03.R5` | `[data-t="report"]` | any file | read = added + dup in file + dup in db + bad + blocked; a duplicate that is also bad counts once, as the duplicate |
| `O-IMPORT-04.R1` | owner add-client | create with a seller and labels | in that seller's pipeline at once |
| `O-IMPORT-05.R1` | `[data-t="list-report"]` | a list with sales after a change of seller | the sale counts to its source list, the same definitions as KPI, cost per sale = price / sales |
| `O-IMPORT-05.R2` | `[data-t="source-rank"]` | two lists of the same size | ranked by answers, not by rows |

### 7.17 O-DIST, O-DND, O-FREE (`e2e/41-dist`, `42-dnd`, `43-free`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-DIST-01.R1` | `[data-bucket]`, `[data-t="selected-count"]` | tick some and «اختار الكل» | the selected count equals the ticks, the bucket's leads all ticked |
| `O-DIST-02.R1` | `[data-act="assign"]` | hand to a seller | the seller sees them at the next load, the unassigned count drops |
| `O-DIST-02.R2` | `[data-act="return"]` | return selected | unowned, «جديد», no callback, open batch row closed, previous seller notified, meeting and unit link kept |
| `O-DIST-03.R4`, `O-DIST-03.R5` (was `O-DIST-03.R1`) | `[data-act="reassign"]` | a team lead outside the team, then inside | refused `err.not_my_team`; inside, each lead +1 pull, source kept |
| `O-DIST-03.R6`, `O-DIST-03.R7` (was `O-DIST-03.R2`) | `[data-t="move-count"]` | a move of five | count shown first, reason recorded, no lead with two owners |
| `O-DIST-04.R1` | `#screen-dist` as a team lead | open, then pick another team's seller | their team's sellers listed, the other refused |
| `O-DIST-05.R1` | `[data-t="load"]` | a seller with 40 owned and 2 open batches | three figures apart, never one number |
| `O-DIST-06.R2`, `O-DIST-06.R3`, `O-DIST-06.R4` (was `O-DIST-06.R1`) | `[data-act="assign"]` | a seller at 50, then raised to 60 | nothing from pull, handover, routing or reassignment at 50; the next handover goes through at 60; a campaign cap change moves nothing |
| `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`) | `[data-sub="blocked"]` | find a mistaken block and lift it | reason, who and when shown; the lead pullable afterwards |
| `O-DND-01.R2` | `[data-act="lift"]` | as a seller, then forced | no control; forced write `err.seller_cannot_lift`; the block stands |
| `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`) | `[data-sub="freelancers"]` | add one with a percentage, one with a fixed amount | both saved; a team lead and a seller refused; one `db.audit_log` row each |
| `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`) | `[data-box="lead_info"] [data-f="freelancer"]` | add a lead with a freelancer, then sell it | name in بيانات الليد read only; after the sale the field cannot change; a name not in the register cannot be typed |
| `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`) | `[data-t="freelancer-commission"]`, `[data-t="net-company"]` | a 2% freelancer on a sale | the amount beside the seller's commission, the seller's share unchanged, net lower by exactly that amount |
| `O-FREE-04.R1` | `db.sales` | change the register from 2% to a fixed amount | the earlier sale's amount unchanged, `freelancer_commission` not editable |
| `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`) | `[data-t="statement"]` | two sales, one payout marked | owed, paid, remaining; a team lead and a seller cannot open it |
| `O-FREE-06.R1` | `[data-sub="freelancers"]` | add with an existing account's phone | refused `err.freelancer_is_user`; no role or login can be given to a freelancer |

### 7.18 O-USERS, O-ATT, S-ATT (`e2e/44-users`, `45-att`)
| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-USERS-01.R1` | `#screen-users [data-act="new"]` | create with a unique username, 6+ password and a role | the new user signs in and sees the role's screens |
| `O-USERS-01.R2` | `[data-t="err"]` | an existing username | refused with the name |
| `O-USERS-02.R3`, `O-USERS-02.R4` (was `O-USERS-02.R1`) | `[data-f="phone"]` | change a phone | one `db.profile_phone_history` row with the old number, the caller and the time; the profile carries the new one |
| `O-USERS-02.R2` | `[data-act="reset"]` | set a new password and a taken phone | the new password signs in; the phone refused by name |
| `O-USERS-03.R4`, `O-USERS-03.R5` (was `O-USERS-03.R1`) | `[data-act="delete"]` | delete a seller, then self, then an owner | the first: blocked sign-in, row kept, leads in the pool, attempts and meetings still named, periods still in the reports, username held; the other two refused |
| `O-USERS-03.R2` | `db.leads` | delete an account | every lead unowned and pullable, `source_*` unchanged, batches readable |
| `O-USERS-04.R2`, `O-USERS-04.R3` (was `O-USERS-04.R1`) | `[data-t="org-chart"]` | drag a user under a new manager | under the new manager after a reload |
| `O-USERS-05.R2`, `O-USERS-05.R3`, `O-USERS-05.R4` (was `O-USERS-05.R1`) | `[data-act="pull"]`, `[data-case]` | an inactive seller | pulls nothing, keeps their leads, late follow-ups in the exception list, past numbers still shown |
| `O-ATT-01.R3`, `O-ATT-01.R4` (was `O-ATT-01.R1`) | `[data-t="late"]` | 09:15 against 09:00, then move the start to 10:00 | 15 minutes late, unchanged by the later setting |
| `O-ATT-01.R2` | `[data-t="last-movement"]` | open the list | each seller's latest punch |
| `O-ATT-02.R1` | `[data-act="point-pause"]` | create, edit, pause, delete a point | a paused point accepts no punch |
| `O-ATT-02.R2` | `[data-act="punch"]` | 2 km away | refused `err.outside_radius` with the distance and the radius |
| `O-ATT-03.R1` | `[data-f="work_start"]` | set 10:00 | the next 09:15 check-in is on time |
| `S-ATT-01.R1` | `[data-act="punch"]` | check in, then out | «تسجيل حضور», then «تسجيل انصراف», then the time and disabled |
| `S-ATT-01.R2` | `[data-act="punch"]` | a second check-in, an out without an in, an unreadable location | each refused, nothing written, the location message `err.location_unreadable` |

Counting the rows above gives 349 requirements, which is the whole set. A case is one flow: sign in as the role the requirement names, reach the selector, act, read the row back. No case drives a helper that owns the element, because that is what lost the element in the current suite.

---

## 8. The staged build plan
Three stages, in this order. Each is shippable on its own: its own migrations, its own cases, its own deploy, and a live app that works while the next stage is being built. A stage is done when its migrations are applied in order, its cases pass, the matrix-forcing case (`A-AUTH-08.R2`) passes, and the previous build's snapshot still rolls back cleanly.

### 8.1 Stage 1: the foundations
**What is in it**

| Item | Detail | Codes |
| --- | --- | --- |
| The fourth role | `head_of_sales` in `profiles.role_code`, the helpers of 3.1, every policy rewritten to call a helper, the head-of-sales rail of 10 tabs and its sub-tabs | `A-AUTH-06.R1`, `A-AUTH-06.R2`, `A-AUTH-08.R4`, `A-AUTH-08.R5` (was `A-AUTH-08.R1`), `A-AUTH-08.R2` |
| One assignment operation | `crm_claim_leads` and `crm_assign_lead`, `pull_batch` and `crm_route_leads` rewired onto them, every direct owner write removed from `app.js` | `D5`, `S-PIPE-19.R1`, `S-PIPE-21.R4`, `S-PIPE-21.R5`, `S-PIPE-21.R6` (was `S-PIPE-21.R1`), `O-PERF-02.R1` |
| Attribution | `source_text` becomes what the adder types, `source_seller_id`, `source_campaign_id`, `logged_by`, `list_id`, the add-client form, the import writing `logged_by` and the campaign, بيانات الليد showing all of it read only | `D3`, `S-PIPE-14.R4`, `S-PIPE-14.R5`, `S-PIPE-14.R6` (was `S-PIPE-14.R1`), `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`), `O-IMPORT-01.R1` |
| Freelancers | the register, `leads.freelancer_id`, the picker on the lead, `crm_freelancer_save` and its refusals | `O-FREE-01.R2`, `O-FREE-01.R3` (was `O-FREE-01.R1`), `O-FREE-02.R2`, `O-FREE-02.R3`, `O-FREE-02.R4` (was `O-FREE-02.R1`), `O-FREE-06.R1` |
| The sale | `sales`, `sale_split_history`, `crm_create_sale`, `crm_update_sale`, `crm_set_sale_split`, the sale form with its five figures, the closed-deals tab | `S-DEAL-01.R1`, `S-DEAL-01.R3`, `S-DEAL-01.R4` (was `S-DEAL-01.R2`), `S-DEAL-02.R4`, `S-DEAL-02.R5`, `S-DEAL-02.R6` (was `S-DEAL-02.R1`), `S-DEAL-02.R2`, `O-FREE-03.R2`, `O-FREE-03.R3`, `O-FREE-03.R4` (was `O-FREE-03.R1`), `O-FREE-04.R1`, `M8` |

Migrations: 0092, 0093, 0094, 0112 and 0114 are live; 0119 (`crm_claim_leads` and `crm_assign_lead`) is the one this stage still needs.

**What it depends on**

Nothing. It is the first stage, and every later stage calls what it creates.

**What it changes in the live app**

A fourth role exists and the owner can create one; the rail for each role is the list in 5.1. بيانات الليد shows the source, who logged the lead and the freelancer, all read only, and the add-client form collects them. A sale can be recorded from a held meeting, corrected in the closed-deals tab, and its split set by the owner or the head of sales. A pull produces the same row state as today plus one pull count and a cleared pool flag, because it now goes through `crm_assign_lead` (`D5`).

**How it is verified**

`20-auth` (06.R1, 06.R2, 08.R1, 08.R2), `23-pipe` (01.R1, 19.R1, 21.R1), `24-lead` (14.R1, 14.R3), `25-deal` (all four), `43-free` (01, 02, 03, 04, 06), `41-dist` (06.R1 in its first form: the cap check in the assignment), and the matrix-forcing case on all 14 kinds and 8 operations. The migration is rehearsed on the restore project against a copy of production, and the gate is three counts: zero leads with a null `logged_by`, zero rows where `case_owner_id` disagrees with `logged_by`, and zero policies naming a role code.

**What it deliberately leaves out**

The eight boxes, so the panel is still the current long form; the result behaviour table, so routing still carries the literal status list; the cooling period, the attempt cap and the pool clock; the void and the no-answer rewrite; distribution and reassignment; the reports and the KPIs; the four audit logs; the notification settings; the retention and the fault log. The sale is recorded, corrected and split, and no report reads it yet.

Build in stage order, and inside a stage in migration-number order (2.5).

### 8.2 Stage 2: the panel and the result behaviour
**What is in it**

| Item | Detail | Codes |
| --- | --- | --- |
| The box declaration | `js/panel.js` with the eight boxes, `renderPanel` in `edit` and `read` modes, the seller panel, the manager lead view and the calendar day list all built from it | `A-UI-01.R1` to `A-UI-08.R1`, `D8`, `S-CAL-06.R1` |
| The result behaviour | `lead_status.behaviour` seeded from `D4` (0117), the routing function reading it, the tab filters and the box visibility reading it, «رقم غلط» blocking | `D4`, `S-LEAD-21.R1`, `S-LEAD-20.R1`, `S-PIPE-15.R5`, `S-PIPE-15.R6` (was `S-PIPE-15.R1`) |
| The clock and the cap | `cooling_until`, the rolling attempt cap, `crm_mark_no_answer`, `crm_void_attempt` with its two-minute window, the pool clock columns written by the save, `crm_pool_sweep` scheduled | `D1`, `D2`, `S-PIPE-06`, `S-PIPE-18`, `S-PIPE-20`, `S-PIPE-22` |
| The save | `crm_save_result` rewritten: expected `updated_at`, channel, cap, cooling, meeting upsert, per-batch result, pool clock | `S-LEAD-10.R1`, `S-LEAD-15.R4`, `S-LEAD-15.R5` (was `S-LEAD-15.R3`), `O-PERF-03.R1`, `O-PERF-04.R1` |
| The list behaviour | 300 at a time with `load-more`, the batch count and the owned count as two figures, the follow-up counts above the list, the history grouped by batch, the three times on a lead | `S-PIPE-04.R3`, `S-PIPE-04.R4` (was `S-PIPE-04.R1`), `S-PIPE-04.R2`, `S-PIPE-11.R3`, `S-LEAD-13.R2`, `S-LEAD-13.R3` |
| The meeting | detail columns, the JSON backfill, the three labelled rows, the held flow, the day-list line | `S-LEAD-05.R3`, `S-LEAD-17.R1`, `S-LEAD-17.R2`, `A-UI-05.R1` |

Migrations: 0117, 0118, 0120 and 0121.

**What it depends on**

Stage 1, because the panel reads `logged_by`, the source and the freelancer, and the sale form sits inside the panel that stage 2 rebuilds.

**What it changes in the live app**

The panel is rebuilt from one declaration, so a box cannot move between two leads and cannot hide on a lead the seller owns. A no-answer now returns the lead at once and cools it, where today it stays with the seller. A fourth attempt on one lead is refused. A lead with no activity for its period returns to the pool by itself, which is new behaviour the seller will notice. The batch tab gains the load-more control and a second count.

**How it is verified**

`22-ui` (all eight), `23-pipe` (01 to 18, 20, 22), `24-lead` (01 to 21), `26-cal` (06), `25-deal` (the sale now needs a held meeting and the details columns). The pool clock is verified with a clock override on the restore project, not by waiting 14 days. The sweep's first production run is made by hand with `p_limit = 1` and its returned row inspected before the schedule is enabled.

**What it deliberately leaves out**

Distribution and reassignment, so a team lead still cannot move leads; the reports and the KPIs, so nothing reads the sale yet; the four audit logs, so `lead_events` still carries only the actor and the time; the notification settings, so the nine hardcoded events stay; the retention and the fault log; the drop of `case_owner_id`, `locked_until` and `meetings.result`, which waits for 81.

### 8.3 Stage 3: distribution, reports, the logs and the settings
**What is in it**

| Item | Detail | Codes |
| --- | --- | --- |
| Distribution and reassignment | the buckets, the three load figures, the handover, the return, the reason and the count, the cap per seller, the team lead's scope, the distribution log | `O-DIST-01` to `O-DIST-06`, `S-PIPE-21.R7`, `S-PIPE-21.R8` (was `S-PIPE-21.R2`), `S-PIPE-21.R3`, `O-PIPE-05.R3`, `O-AUDIT-04.R1` |
| Reports and KPIs | `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix`, `crm_overview`, `crm_exceptions`, the campaign report, the list report, the source report, the team screen, targets and the comparison | `O-OVER-01`, `O-OVER-03`, `O-KPI-01` to `O-KPI-06`, `O-PIPE-05.R4`, `O-IMPORT-05`, `O-KPI-05` |
| The data table | `crm_data_page`, keyset paging, every filter combined, the team lead's table, the export with its log, the blocked-numbers sub-tab and its lift | `O-DATA-01` to `O-DATA-06`, `O-DND-01.R3`, `O-DND-01.R4` (was `O-DND-01.R1`), `O-DND-01.R2` |
| The four logs | `audit_log`, the field triggers on the lead, the account, the export, the distribution and the settings writers, the four read surfaces, the lead trail with old and new | `O-AUDIT-01` to `O-AUDIT-05` |
| Notification settings | `notification_events`, the per-role defaults in `settings`, the nine codes and the sets they name, the push sender | `S-NOTIF-03.R1`, `S-NOTIF-03.R3`, `S-NOTIF-03.R6`, `S-NOTIF-03.R7` (was `S-NOTIF-03.R5`), `S-NOTIF-04`, `O-OPS-03.R1` |
| Ops | the retention policy and the purge, the anonymise path, the fault log and its routing, the attendance columns, the freelancer statement and payout | `O-OPS-02`, `O-OPS-04`, `O-ATT-01`, `O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`), `D7` |
| The drop | `81_drop_retired_columns.sql`, deployed alone at least one release later | `S-PIPE-20.R4`, decision 17 |

Migrations: 0122, 0123, 0124, 0125, 0126, then 0127 on its own.

**What it depends on**

Stages 1 and 2. The reports read the sale (stage 1) and the attempt void (stage 2); the distribution log reads the assignment operation (stage 1); the notification defaults read the fourth role (stage 1).

**What it changes in the live app**

A manager can move leads between sellers with a reason and a count, and a seller at their cap stops receiving work from every path. The numbers screens read the metric definitions instead of their own arithmetic, so a figure can change where it was previously wrong. The four logs appear. The switch list becomes one event table with per-role defaults. A lead older than 36 months is deleted with its attempts and meetings.

**How it is verified**

`27-notif`, `34-opipe`, `35-over`, `36-kpi`, `37-audit`, `38-ops`, `39-data`, `40-import`, `41-dist`, `42-dnd`, `43-free` (05), `44-users`, `45-att`, and `46-stress` on the Q4 profile (50 sellers, 25,000 leads, a low-end Android phone on 3G, 25 concurrent users) as its own separate case. The purge is first run with `p_dry_run = true` and its counts compared with a direct query.

**What it deliberately leaves out**

Nothing the requirement set asks for, except the four items in section 10 that need the owner's call: the backup plan's cost, the restore project's cost, the notification log's period, and the answer about what writes `leads.locked_until` today. The visual design system beyond the panel is out of scope by the HLD's own statement.

---

## 9. Risks and the one-way doors
### 9.2 Data that must be backfilled
| Data | Where it is now | What the backfill does | The risk if it is wrong |
| --- | --- | --- | --- |
| Existing leads with no source | `leads.source_text` holds a system string: «إدخال يدوي» for a hand add, the list name for an import, the label name for a campaign add (`app.js` writes all three) | A campaign or list string moves into `source_campaign_id` / `list_id`; a hand add keeps «إدخال يدوي» as its text; the column then accepts only what a person types | A wrong move credits a campaign that did not bring the lead, and the source report (`O-IMPORT-05.R1`) reports the wrong thing |
| Existing leads with no `logged_by` | `leads.case_owner_id` holds the adder on the hand-add path and is null on the import path; `lists.imported_by` holds the importer | `coalesce(case_owner_id, lists.imported_by, owner_id)` | A wrong fallback makes the wrong person the logger, which `S-PIPE-14.R7`, `S-PIPE-14.R8` (was `S-PIPE-14.R3`) makes uneditable afterwards |
| Meetings stored as JSON | `meetings.result` holds the details; the real columns are written only when they happen to exist (`app.js`, the `update(body)` fallback) | Six columns filled from the blob, the blob kept read-only | A lost detail is a lost history line in the day list (`S-CAL-06.R1`) |
| `leads.locked_until` written outside this repository | Nothing in the repo writes it; the HLD records that whatever does is outside | Nothing. It is read by nothing after stage 2 and dropped in 81 | Dropping it could break a job nobody in the repository can see, which is why the 14-day null check is a gate and not a formality |
| `lead_state.status_code = 'no_answer'` on existing rows | The live no-answer path writes it | Kept as an inactive `lead_status` row so the foreign key holds | Removing it would break the existing rows, so it stays and the picker hides it |

### 9.4 The risks worth naming
| Risk | Why it is real here | The mitigation |
| --- | --- | --- |
| The assignment rewrite strands leads | `pull_batch` is the operation every seller runs several times a day, and it now goes through two new functions | 74 keeps the signature and the row state, is rehearsed on a 25,000-lead copy, and the gate compares `count(leads where owner_id is not null)` before and after a 50-pull run |
| A policy rewrite opens a read | 67 regenerates every policy in `public` | `policy_backup`, the matrix-forcing case, and a query that fails the deploy when any policy mentions a role code |
| The pool sweep releases leads too early | `private_pool_until` is computed at write from a period that can be set per seller and per team | The first run is manual with `p_limit = 1`, the returned row is read before the schedule is enabled, and the sweep writes nothing a `crm_release_lead` call could not produce by hand |
| The module split breaks the update loop | `A-SHELL-07.R2`, `A-SHELL-07.R3` (was `A-SHELL-07.R1`) depends on three stamps agreeing, and the split adds a fourth place where a version can be stale | `tools/bump-build.mjs` writes all of them, and a case asserts the three stamps and every import `?v=` are equal |
| The reports disagree with the old screens | The old KPI computed some figures its own way | Each figure comes from one function, and `O-KPI-05.R1` asserts the team screen and the company screen read the same seller row identically |
| RLS at 25,000 leads is slow | A policy that calls `can_view_lead` per row is a function call per row | The list and report functions are `security definer` with the scope checked once, the policies on the hot tables are written with `(select ...)` initplans so Postgres hoists them, and `46-stress` measures the four targets on the Q4 profile |
| The export holds the page instead of the filter | The current export already reads every row, and the new paging makes the mistake easy | `O-DATA-04.R5`, `O-DATA-04.R6` (was `O-DATA-04.R4`) asserts the file's row count equals the screen count, not the page size |
| The team lead's commission has no person on the sale | `sales` carries `commission_tl` and no `tl_id`, so a report must attribute the line through the closing seller's current team lead, and a seller who moves team moves their history | The reports of 0123 attribute by the closing seller's `profiles.team_lead_id` as it stands, the row is named in 2.3.7, and section 10 asks the owner whether the sale should store the team lead before a report pays it |
| A late sale lands in a closed freelancer month | The statement is per month and a sale can be recorded afterwards | `seq` gives the month a supplementary payout and the line is claimed once, so the month's total still adds up (`O-FREE-05.R2`, `O-FREE-05.R3` (was `O-FREE-05.R1`)) |

**The operational checks that keep a restore possible.** `O-OPS-01.R2` is a quarterly test on a separate project: the database restored, the `resale` and `cil` buckets restored, the policies, the roles and the permissions re-applied, the relationships read back, and any custom role password the backup does not carry reset by hand, with the date, the duration and what failed written down. `O-OPS-01.R4` exports those two buckets on the same schedule as the database dump, because a dump carries their metadata and not their bytes. `O-PERF-01.R1` is met on the stress profile of `46-stress`: 50 sellers, 25,000 leads, a low-end Android phone on 3G and 25 concurrent users, with the first screen under 3 s, a list page under 2 s, a search under 1 s and a lead's panel under 1 s, and it is its own case rather than a note on another one (`O-OPS-01.R2`, `O-OPS-01.R4`, `O-PERF-01.R1`).

---

## 10. The short list that needs the owner
Five items, and nothing else in this document waits on him. The design above is buildable as written; these four change a cost or a period, not the shape of the build.

1. **The database plan's cost.** `O-OPS-01.R5`, `O-OPS-01.R6` (was `O-OPS-01.R1`) requires a paid plan so the project does not pause and so the daily backup exists: 7 days of backup on Pro, 14 on Team. The change note records this as the one pending cost decision, at about 25 dollars a month for Pro. Stages 1 to 3 run on whatever plan the project is on today; this decision only fixes which backup window the runbook promises.
2. **The restore-test project.** `O-OPS-01.R2` requires a separate Supabase project for the quarterly restore test, and decision 13 reuses it as the migration rehearsal target. If that project does not exist yet, it is a second bill. Every stage is better for having it, and no stage is blocked without it.
3. **The notification log's period.** `D7` states no period for it. This document proposes 12 months, purged monthly (decision 12). It is a policy call, and the number lives in one settings column.
4. **The team lead's commission has no person on the sale.** `sales.commission_tl` is a real amount since 0114 and the row carries no `tl_id`, so a report has to attribute the line through the closing seller's current team lead (2.3.7, 9.4). Storing the team lead on the sale when the reports start paying it is one nullable column and one line in `crm_create_sale`; whether to add it is his call, because it changes what a past sale means when a seller moves team.
5. **What writes `leads.locked_until` today.** Nothing in the repository writes it and the HLD records that whatever does is outside. It is read by nothing after stage 2 and dropped in migration 81, so the question is only whether something outside the repository still depends on it. If the answer is that a job he runs elsewhere writes it, 81 waits.

Everything else is decided in section 1, and the build agent should treat those decisions as final until a case proves one wrong. The five items above change a cost, a period or one column; none of them changes the shape of the build.

---
