# Low-Level Design: Brokerage CRM

Status: build-ready, 30 December 2026. No app code, no migration applied, no repo push, no deploy.
Audience: the build agent, then the reviewer.
Inputs: `requirements.json` at the requirements head (272 requirements, 161 sub-features, 27 areas, definitions D1-D9, metrics M1-M9, decisions Q1-Q5, the permission matrix), the HLD `docs/HLD.md` (sections 3 to 11), the repository `github.com/eslamelshazley/eslam-crm` at `main` (`sql/53` to `sql/59`, `app.js`, `sw.js`, `index.html`, `config.js`, `builds/20261230-0611/ROLLBACK.md`), and the live app `https://eslam-crm.vercel.app`. The repository's `index.html` carries build `20261230-0601`, its newest snapshot folder is `builds/20261230-0611`, and the repository's own notes report the live build as `20261230-0607`; this design does not depend on which of the three is live, because every change is additive and the stamps move together (`A-SHELL-07.R1`).

How to read this document. Every statement ends with the requirement codes it serves. **Live** means it exists in the repository or the database today. **New** means the target adds it. Section 1 settles the decisions the HLD left open, including the two it numbered 19 and 20. Section 2 is the schema and the migrations. Section 3 is row-level security. Section 4 is the functions. Section 5 is the screens and the box declaration. Section 6 is the flows. Section 7 is the test hooks, one row per requirement. Section 8 is the staged build plan. Section 9 is the risks and the one-way doors. Section 10 is the short list that needs the owner's money or policy call, kept apart from the design.

A requirement code is the acceptance. Where this document and a requirement disagree, the requirement wins and the disagreement is a defect in this document.

---

## 1. Decisions

The HLD left 19 decisions open in its section 11. All 19 are decided here, none is left open, and each carries the reason in one or two lines. Eight more decisions the HLD did not list were needed to make the design buildable; they are marked `X`.

### 1.1 The HLD's open decisions

| HLD §11 | Decision | Why |
| --- | --- | --- |
| 1. The assignment function's shape | One public function `crm_assign_lead(p_lead_id, p_to_seller, p_kind, p_reason)` and one internal function `crm_claim_leads(p_lead_ids, p_to_seller, p_kind, p_reason)` that only other `security definer` functions call. Bulk paths (pull, routing, distribution, reassignment) call the internal one so a batch or a handover stays one statement and one log row. Retirement order: stage 1 makes `pull_batch` and `crm_route_leads` call them, stage 1 removes every direct `update leads set owner_id` from the app, stage 3 moves distribution and reassignment onto `crm_claim_leads`. | `D5` needs one code path for the owner write, the pull count and the pool flag, and `O-PERF-02.R1` needs the claim inside one statement. A per-lead public function would make a 300-lead handover 300 round trips. |
| 2. Where the time settings live | Company defaults are columns on the single `settings` row. Per-seller overrides are columns on `profiles` (`load_cap`, `pool_days`, `cooling_hours` nullable). Per-team overrides are the same columns on the team lead's own `profiles` row, which is the team's record because a team is its team lead (`profiles.team_lead_id`). Resolution is `coalesce(seller.pool_days, team_lead.pool_days, settings.pool_days, 14)`. The sweep resolves it once per seller in a CTE, never once per lead. | A `teams` table would duplicate an organisation the schema already holds, and a settings row per team would need a join per lead. Two nullable columns and one `coalesce` resolve 25,000 leads in one pass. |
| 3. How the cooling end is enforced | Stored `leads.cooling_until`, written in the same transaction as the attempt that caused it. Expiry is a comparison (`cooling_until > now()`), never a job that clears it. | A stored value that is compared cannot drift, and no job is needed for the lead to become pullable again (`D1`, `S-PIPE-20.R4`). A job that clears the column would only add a way for the two to disagree. |
| 4. The sweep's cadence and shape | `pg_cron` every 15 minutes calling `crm_pool_sweep(p_limit int default 500)`. One set-based pass, ordered by `private_pool_until`, limited. Idempotent because the predicate it selects on is false after its own write. Overlap is refused by `pg_try_advisory_lock(hashtext('crm_pool_sweep'))`, which returns false on a second concurrent run instead of waiting. It returns `{scanned, released, skipped}`. | `S-PIPE-22.R1` needs the return to happen with no screen open, and `S-PIPE-20.R4` needs it to happen without anyone acting. A 15 minute cadence bounds the worst case a lead sits stale by 15 minutes at a cost of 96 small statements a day. |
| 5. The sale's split | Split percentages and the money amounts they produce are stored on `sales` (`split_pct_closing`, `split_pct_source`, `commission_closing`, `commission_source`), and every change writes a row to `sale_split_history` with old and new percentages and old and new amounts. The commission is recomputed only by `crm_set_sale_split` and `crm_update_sale`, never by a report. | `S-DEAL-01.R2` says the commission is calculated in one place and every change is recorded. Storing the amounts keeps a later split change from silently rewriting a past period's numbers, which a live recomputation would do (`O-KPI-02.R1`, `O-IMPORT-05.R1`). |
| 6. The four logs | One table `audit_log(kind, ...)` with `kind` in `account`, `export`, `distribution`, `settings`, one policy per kind, and one writer function per kind. The lead trail stays in `lead_events` and gains field, old value and new value. | The four logs share a shape, an audience rule that is a function of `kind`, and one retention rule (`D7` keeps them with the account). The lead trail has a different retention (purged with the lead) and a different audience (every role in scope), so it stays apart (`O-AUDIT-01.R1`). |
| 7. Targets | One table `targets(period_month, scope_kind, scope_id, metric, target_value)` with a unique key on all four and `metric` in `leads_worked`, `meetings`, `sales`. `period_month` is the first day of the Cairo month as a `date`. | A ninth metric becomes a row, and a month is one value that cannot be read in two timezones (`A-SHELL-10.R1`, `O-KPI-06.R1`). |
| 8. Paging | Keyset everywhere. The batch tab orders by `(entered_at desc, id desc)` and pages 300 at a time through `crm_lead_page`. The data table orders by the chosen column plus `id` and pages 50 through `crm_data_page`. Both return `next_cursor` as the last row's key, and neither uses `offset`. Counts are separate `count(*)` queries with the same predicate. | `S-PIPE-04.R1` names 300 and `O-PERF-01.R2` forbids a ceiling. Keyset at 25,000 rows stays flat where `offset` degrades, and a cursor is the only thing the "load the rest" control needs to hold. |
| 9. Import at scale | The file is parsed in the browser as today, and rows are written in chunks of 500 through `crm_import_rows(p_list_id, p_rows jsonb, p_labels uuid[])`. Phone normalisation is the SQL function `crm_normalize_phone(text)`, used by the import, the add-client form and the profile save. | 25,000 single-row PostgREST inserts is the slow part, not the parse. One function per 500 rows keeps each call bounded, and normalisation in SQL is the only way the three paths share one rule (`O-IMPORT-02.R3`, `A-SHELL-02.R2`). |
| 10. Meeting details | Real columns on `meetings`: `approach_code`, `developer_name`, `project_name`, `place_code`, `direct_sales_name`, `feedback`. Migration 71 backfills them from `meetings.result` and the app stops writing `result`. The column `result` is kept read-only for one release, then dropped in its own one-way migration. | `S-LEAD-17.R2` and `S-CAL-06.R1` need one store the day list can read. A jsonb store cannot be indexed per field or audited per field (`O-AUDIT-01.R1`). |
| 11. The head-of-sales role | A fourth `role_code` value `head_of_sales`, plus one migration that rewrites every policy to call helper predicates instead of naming a role code. From then on a policy never contains `'owner'` or `'team_lead'` as a literal. | The fourth code is needed because the rail, the notification defaults and the reports distinguish the head of sales from the owner. Helpers are what make the next role cheap: a policy that names a code has to be found and edited, a policy that calls `is_company_wide()` does not. |
| 12. The notification log's retention | 12 months from creation, purged monthly by the retention job. This is the one period the requirement set does not state, so it is on the owner's list in section 10. | `D7` leaves the row open. 12 months is the shortest period that keeps a full year of notices comparable, and the purge is a single `delete` with an index on `created_at`. |
| 13. Staging | No separate staging environment. The restore-test project required by `O-OPS-01.R2` doubles as the migration rehearsal target: every migration is applied there first and its reverse SQL is proved there before production. | A staging environment is a second project with a second bill. The restore project already has to exist and already holds a production copy, so it costs nothing extra to rehearse on it. |
| 14. The panel renderer | One declaration `PANEL_BOXES` in `js/panel.js`, an array of eight box objects, each with `id`, `titleAr`, `titleEn`, `fields[]` and `showsFor[]`. `renderPanel(lead, mode)` paints the seller panel, the manager lead view and the calendar day list from it, with `mode` of `edit` or `read`. | `A-UI-06.R1` requires the same titles, order and wording on three surfaces. A declaration is the only way three surfaces cannot drift, and `showsFor` is where `A-UI-03.R1` lives. |
| 15. The app's shape | Keep one static entry `app.js` and split the modules into ES modules under `js/` (`core.js`, `panel.js`, `pipeline.js`, `deals.js`, `dist.js`, `reports.js`, `admin.js`, `audit.js`, `i18n` stays at the root). No bundler. A 30-line `tools/bump-build.mjs` rewrites the three stamps and every `?v=` in the imports. | Sales, targets and the four logs are three more screens on top of 460 KB of one file. ES modules need no build step, so the deploy stays static (`A-SHELL-07.R1`), and the bump script is what makes the three stamps move together without a hand edit. |
| 16. Refusal messages | No Arabic string ever comes from the server. A function raises `refused:<code>` (SQLSTATE `P0001`), and every Arabic string the requirements name lives in `i18n.js` under `err.<code>`, with an English value beside it. Section 4.0 lists the codes. | `A-SHELL-04.R1` forbids an Arabic string left on screen in English, so a server-side Arabic message would break the language switch. The codes are stable, so a test can assert the exact Arabic value of `err.dup_phone` (`S-PIPE-14.R2`). |
| 17. `case_owner_id` | New column `leads.logged_by uuid not null`. `case_owner_id` keeps its live meaning (the account that added the lead) only as a backfill source, is written by nothing after stage 1, is read by nothing after stage 1, and is dropped in stage 3's one-way migration. | One fact, one column. Two columns that both mean "the adder" is how they end up disagreeing, and `S-PIPE-14.R3` requires the value to be uneditable and read only in بيانات الليد. |
| 19. The freelancer payout model | One row per freelancer per period in `freelancer_payouts(period_month, seq, amount, paid_at, paid_by)`, plus `sales.freelancer_payout_id` nullable. A payout claims its sale lines when it is created, so a line belongs to at most one payout. A sale that lands after its period's payout was marked paid gets a supplementary payout for the same month (`seq = 2`). | A paid mark on each sale line cannot answer "what did we pay this person this month" without a sum over lines, and a single row per period cannot absorb a late sale without either editing a paid record or dropping the sale. Claiming lines answers both and keeps every figure derivable. |
| 20. The result set | Keep `lead_status` as data with `code`, `name_ar`, `name_en`, `behaviour` in `keep`/`return`/`block`, `sort`, `active`. The routing function, the panel's box visibility, the tab filters and the pull selection all read `behaviour`. | `D4` says one table decides what a result does. An enum plus a table is two homes for one decision, and a ninth result must be an `insert` (`S-LEAD-21.R1`). |

### 1.2 Decisions the HLD did not list

| # | Decision | Why |
| --- | --- | --- |
| X1 | The rail is a module home, not a screen. Each role's tab count is exactly what `A-AUTH-06.R1` names (seller 7, team lead 9, head of sales 10, owner 16), and the surfaces a role needs beyond those tabs are sub-tabs inside the module that owns the data. Section 5.1 lists every surface and its home per role. | `A-AUTH-06.R1` fixes four counts and the target adds six surfaces (closed deals, distribution for a team lead, the team data table, freelancers, audit, company settings). Growing the rail past the stated counts would fail the requirement; a sub-tab is the pattern the app already uses inside the pipeline. |
| X2 | Test ids are declared, not discovered: every element a case touches carries `data-t="<slug>"`, every screen carries `id="screen-<module>"`, every lead row carries `data-lead="<uuid>"`, and every refusal toast carries `data-code="err.<code>"`. Section 7 is written against these. | The current suite fails because it drove the UI through helper functions that lost the element. A declared id makes a case one flow: select, act, read back. |
| X3 | Money is `numeric(14,2)` in EGP; percentages are `numeric(5,2)`; no float anywhere in a money path. | `S-DEAL-01.R2` and `O-FREE-03.R1` compute money five ways from one amount. A float would make the five figures disagree by a piaster. |
| X4 | Every `timestamptz` is stored in UTC and rendered in `Africa/Cairo` by two helpers only (`fmtCairo`, `dayKeyCairo`). A day a report groups by is a stored `date` written at the moment of the fact (`attendance.work_day`, `sales.sale_date`, `targets.period_month`). | `A-SHELL-10.R1` and `O-ATT-01.R1` require a past day not to change when a setting changes. A stored date cannot move; a derived one can. |
| X5 | `attempts` gains `voided boolean not null default false`, `voided_at`, `voided_by`, and the undo keeps the row. Migration 61 in the live database removes the row instead; that stops in stage 2. | `S-LEAD-13.R1` excludes voided attempts from the list and the count, which presumes a row that can be excluded. Keeping it also makes `S-PIPE-06.R3` auditable. |
| X6 | Optimistic concurrency is one column: `crm_save_result` takes `p_expected_updated_at timestamptz` and refuses when `lead_state.updated_at` is newer. | `O-PERF-03.R1` needs a refused overwrite with the newer value kept, and one column is enough to detect it. |
| X7 | `settings` keeps one row (`id = 1`) and gains the target columns; `notification_defaults` is a `jsonb` column keyed by event then role. | `O-OPS-03.R1` needs defaults per event and per role; a jsonb column keeps one settings row and one settings log entry per change. |
| X8 | The retention periods are data: `retention_policy(data_type, months, purge_mode)` seeded from `D7`, read by `crm_purge_retention`. | `D7` gives a period per data type and `O-OPS-04.R1` requires the purge to follow it. A table means a period changes in one row, which is what `D7` asks for. |

---

## 2. Schema

### 2.1 Conventions

- Primary keys are `uuid default gen_random_uuid()`, except `attempts.id` (`bigint generated always as identity`), `profiles.id` (the auth user id), `settings.id` (always 1) and `audit_log.id` (`bigint identity`).
- Every table carries `created_at timestamptz not null default now()`. Rows people edit carry `updated_at timestamptz not null default now()` and `updated_by uuid references profiles(id)`.
- Every foreign key names its delete action. `restrict` is the default; `cascade` only where `D7` purges the child with the parent.
- Every table has `alter table ... enable row level security` and `force row level security`, and no policy grants `anon`.
- Text columns that hold a closed set carry a `check` constraint or a foreign key to a lookup table, never a free string.
- Enum-like columns are `text` with a `check`, so adding a value is a migration and not a type change.

### 2.2 Table inventory

| Table | State | Module | Migration | Serves |
| --- | --- | --- | --- | --- |
| `leads` | Live, columns added | H2, H7 | 68, 72 | `S-PIPE`, `S-LEAD`, `O-DIST`, `O-IMPORT` |
| `lead_state` | Live | H2 | none | `S-LEAD-01` to `S-LEAD-11` |
| `lead_status` | Live, `behaviour` added | H2 | 71 | `D4`, `S-LEAD-21.R1` |
| `attempts` | Live, void columns added | H2 | 72 | `S-PIPE-06`, `S-LEAD-13`, `M1` to `M3` |
| `batches`, `batch_leads` | Live, `result` added | H2 | 72 | `S-PIPE-01` to `S-PIPE-04`, `S-PIPE-17` |
| `meetings` | Live, detail columns added | H3 | 71 | `S-LEAD-05`, `S-LEAD-17`, `S-CAL-06` |
| `roleplays`, `lead_cil` | Live | H2 | none | `S-LEAD-12`, `S-LEAD-18` |
| `sales` | New | H2 | 70 | `S-DEAL-01`, `S-DEAL-02`, `M8` |
| `sale_split_history` | New | H2 | 70 | `S-DEAL-01.R2` |
| `labels`, `lead_labels`, `routing`, `lists` | Live, `routing` split | H5, H7 | 76 | `S-LABEL`, `O-PIPE-05` |
| `suppression` | Live | H7 | 71 | `D4`, `O-DND-01` |
| `resale_units`, `resale_unit_owner`, `resale_interests` | Live | H4 | none | `S-RESALE`, `D6` |
| `contact_requests`, `broadcasts`, `broadcast_recipients` | Live | H4 | 76 | `S-REQ`, `S-BCAST` |
| `notifications`, `notification_settings`, `push_subscriptions` | Live, `pushed_at` added | H3 | 79 | `S-NOTIF` |
| `profiles` | Live, `load_cap`, `pool_days`, `cooling_hours`, `deleted_at` added | H8 | 66, 76 | `A-AUTH`, `O-USERS`, `O-DIST-06` |
| `profile_phone_history` | Live | H8 | none | `O-USERS-02.R1` |
| `office_points`, `attendance` | Live, `late_minutes`, `early_minutes`, `distance_m` added | H8 | 80 | `O-ATT`, `S-ATT` |
| `settings` | Live, columns added | H6 | 76, 79 | `O-OPS-03`, `S-PIPE-16`, `D1`, `D2` |
| `lead_events` | Live, field detail added | H6 | 78 | `O-AUDIT-01` |
| `audit_log` | New | H6 | 78 | `O-AUDIT-02` to `O-AUDIT-05` |
| `targets` | New | H6 | 77 | `O-KPI-06` |
| `saved_filters` | Live | H6 | none | `O-DATA-02` |
| `freelancers` | New | H7 | 69 | `O-FREE-01`, `D9` |
| `freelancer_payouts` | New | H7 | 69 | `O-FREE-05` |
| `retention_policy` | New | H6 | 80 | `D7`, `O-OPS-04` |
| `ops_faults` | New | H6 | 80 | `O-OPS-02` |
| `knowledge_pages`, `knowledge_files`, `map_points` | Live | H5 | none | `S-KNOW` |
| `lead_pool` (view) | Live, redefined | H2, H7 | 73 | `D1`, `S-PIPE-20.R5` |

### 2.3 Tables, column by column

For a live table, only the columns this design adds or constrains are listed, and the line begins with `+`. Every other column stays as it is in the database. For a new table, every column is listed.

#### 2.3.1 `leads` (live, extended)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | all |
| `full_name` | text | no | | `length(btrim(full_name)) between 1 and 120` | `S-PIPE-14.R1` |
| `phone_e164` | text | no | | `phone_e164 ~ '^\+[1-9][0-9]{7,14}$'` | `A-SHELL-02.R2`, `O-IMPORT-02.R3` |
| `phone_raw` | text | yes | | | live |
| `project` | text | yes | | | `S-PIPE-05.R3` |
| `owner_id` | uuid | yes | | fk `profiles(id)` on delete set null | `D5` |
| `case_owner_id` | uuid | yes | | fk `profiles(id)` on delete set null. Read and written by nothing after stage 1; dropped in stage 3 | live, retired |
| `source_text` | text | yes | | written once by `crm_add_lead` and by nothing else | `D3` |
| + `source_seller_id` | uuid | yes | | fk `profiles(id)` on delete set null | `D3` |
| + `source_campaign_id` | uuid | yes | | fk `labels(id)` on delete set null | `D3` |
| + `logged_by` | uuid | no | | fk `profiles(id)` on delete restrict | `S-PIPE-14.R3` |
| + `freelancer_id` | uuid | yes | | fk `freelancers(id)` on delete restrict | `O-FREE-02.R1` |
| + `list_id` | uuid | yes | | fk `lists(id)` on delete set null | `O-IMPORT-01.R1` |
| `attempt_count` | integer | no | 0 | `>= 0` | display cache for `S-PIPE-05.R3` |
| `last_attempt_at` | timestamptz | yes | | | `S-LEAD-13.R2` |
| `entered_at` | timestamptz | no | `now()` | | `O-OVER-01.R2`, paging |
| `is_dnc` | boolean | no | false | | `D4`, `S-LEAD-14` |
| `dnc_reason` | text | yes | | `is_dnc or dnc_reason is null` | `S-PIPE-05.R1` |
| `future_note` | text | yes | | | `S-PIPE-10.R2` |
| + `cooling_until` | timestamptz | yes | | | `D1`, `S-PIPE-20.R1` |
| + `pool_flag` | boolean | no | false | | `S-PIPE-22.R1`, `Q1` |
| + `pool_entered_at` | timestamptz | yes | | | `S-PIPE-22.R1` |
| + `pool_clock_at` | timestamptz | yes | | | `D2`, `S-PIPE-22.R1` |
| + `private_pool_until` | timestamptz | yes | | | `S-PIPE-22.R1` |
| `locked_until` | timestamptz | yes | | written by something outside this repository today; read by nothing after stage 2; dropped in stage 3 | `S-PIPE-20.R4` (replaced) |
| `pull_count` | integer | no | 0 | `>= 0` | `S-PIPE-19.R1` |

Rules the columns carry, not the screens:

- `owner_id` is written only by `crm_assign_lead`, `crm_claim_leads` and `crm_release_lead`. A policy refuses every other writer, a function included (`D5`, `A-AUTH-08.R1`).
- `source_text`, `source_seller_id` and `source_campaign_id` are written only in the insert inside `crm_add_lead`. No function has an update path for them (`D3`).
- `logged_by` is set from `auth.uid()` inside `crm_add_lead` and from the importing account inside `crm_import_rows`. It has no update path (`S-PIPE-14.R3`).
- `pool_clock_at` is the later of the last recorded attempt, the last saved result, the next callback time and the next meeting time, computed at write. `private_pool_until` is `pool_clock_at + the resolved pool_days` (`D2`, `S-PIPE-22.R1`, `Q5`).
- `pool_flag` is set by `crm_release_lead` and cleared by `crm_claim_leads` (`S-PIPE-22.R1`, `S-PIPE-22.R3`).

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
| `updated_by` | uuid | yes | | fk `profiles(id)` | `O-AUDIT-01.R1` |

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
| `batch_id` | uuid | yes | | fk `batches(id)` on delete set null | `S-PIPE-17.R2` |
| `channel` | text | no | `'call'` | `in ('call','whatsapp')` | `S-LEAD-15.R3` |
| `outcome` | text | no | | fk `lead_status(code)` | `M2`, `M3` |
| `note` | text | yes | | | `S-LEAD-13.R1` |
| `attempted_at` | timestamptz | no | `now()` | | `M1`, `D2` |
| + `voided` | boolean | no | false | | `S-PIPE-06.R1`, `M1` |
| + `voided_at`, `voided_by` | timestamptz, uuid | yes | | fk `profiles(id)` | `S-PIPE-06.R3` |

#### 2.3.5 `batches`, `batch_leads` (live, extended)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `batches.id` | uuid | no | `gen_random_uuid()` | pk | `M9` |
| `batches.seller_id` | uuid | no | | fk `profiles(id)` | `S-PIPE-01.R1` |
| `batches.size` | integer | no | | `between 1 and 50` | `S-PIPE-16.R2` |
| `batches.status` | text | no | `'open'` | `in ('open','closed')` | `S-PIPE-02.R1` |
| `batches.opened_at` | timestamptz | no | `now()` | | `M9` |
| + `batches.closed_at` | timestamptz | yes | | | `S-PIPE-03.R1` |
| `batch_leads.batch_id` | uuid | no | | fk `batches(id)` on delete cascade, pk part | `S-PIPE-02.R1` |
| `batch_leads.lead_id` | uuid | no | | fk `leads(id)` on delete cascade, pk part | `S-PIPE-04.R1` |
| `batch_leads.added_at` | timestamptz | no | `now()` | | `S-PIPE-04.R1` |
| `batch_leads.closed_at` | timestamptz | yes | | | `S-PIPE-03.R1` |
| + `batch_leads.result` | text | yes | | fk `lead_status(code)` | `S-PIPE-17.R2` |

A partial unique index enforces one open batch per seller: `create unique index batches_one_open on batches(seller_id) where status = 'open'` (`S-PIPE-01.R4`).

#### 2.3.6 `meetings` (live, extended)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | `S-LEAD-05.R1` |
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

#### 2.3.7 `sales` (new)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | `gen_random_uuid()` | pk | `S-DEAL-01.R1` |
| `lead_id` | uuid | no | | fk `leads(id)` on delete cascade, **unique** | `S-DEAL-01.R1`, `M8` |
| `unit_id` | uuid | yes | | fk `resale_units(id)` on delete set null | `S-DEAL-02.R1` |
| `amount` | numeric(14,2) | no | | `> 0` | `S-DEAL-01.R2` |
| `sale_date` | date | no | `(now() at time zone 'Africa/Cairo')::date` | | `M8`, `A-SHELL-10.R1` |
| `closing_seller_id` | uuid | no | | fk `profiles(id)` on delete restrict | `S-DEAL-02.R1`, `M8` |
| `source_seller_id` | uuid | yes | | fk `profiles(id)` on delete set null, copied from `leads.source_seller_id` at insert | `D3` |
| `split_pct_closing` | numeric(5,2) | no | 100 | `between 0 and 100` | `S-DEAL-01.R2` |
| `split_pct_source` | numeric(5,2) | no | 0 | `between 0 and 100` | `S-DEAL-01.R2` |
| `commission_closing` | numeric(14,2) | no | | `>= 0` | `S-DEAL-01.R2` |
| `commission_source` | numeric(14,2) | no | | `>= 0` | `S-DEAL-01.R2` |
| `freelancer_id` | uuid | yes | | fk `freelancers(id)` on delete restrict | `O-FREE-03.R1` |
| `freelancer_term_kind` | text | yes | | `in ('pct','fixed')` | `O-FREE-03.R1` |
| `freelancer_term_value` | numeric(12,2) | yes | | `>= 0` | `O-FREE-03.R1` |
| `freelancer_commission` | numeric(14,2) | no | 0 | `>= 0` | `O-FREE-03.R1` |
| `freelancer_payout_id` | uuid | yes | | fk `freelancer_payouts(id)` on delete set null | `O-FREE-05.R1` |
| `created_by` | uuid | no | | fk `profiles(id)` | `O-AUDIT-01.R1` |
| `created_at`, `updated_at`, `updated_by` | | | | | `S-DEAL-02.R1` |

Constraints that hold the arithmetic together:

- `split_pct_closing + split_pct_source = 100` (`S-DEAL-01.R2`).
- `commission_closing = round(amount * split_pct_closing / 100, 2)` and `commission_source = round(amount * split_pct_source / 100, 2)`, checked by the same constraint pair so a hand edit cannot break it (`S-DEAL-01.R2`).
- `freelancer_commission` is not derived from the split and is not subtracted from it; it is its own amount (`O-FREE-03.R1`).

The five figures the sale screen shows, and the only place each comes from:

| Figure | Expression | Serves |
| --- | --- | --- |
| The amount | `sales.amount` | `O-FREE-03.R1` |
| The closing seller's commission | `sales.commission_closing` | `S-DEAL-01.R2` |
| The split | `split_pct_closing` / `split_pct_source` and `commission_closing` / `commission_source` | `S-DEAL-01.R2` |
| The freelancer's commission | `sales.freelancer_commission` | `O-FREE-03.R1` |
| The net left to the company | `amount - commission_closing - commission_source - freelancer_commission` | `O-FREE-03.R1` |

#### 2.3.8 `sale_split_history` (new)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | bigint identity | no | | pk | `S-DEAL-01.R2` |
| `sale_id` | uuid | no | | fk `sales(id)` on delete cascade | `S-DEAL-01.R2` |
| `changed_by` | uuid | no | | fk `profiles(id)` | `S-DEAL-01.R2` |
| `changed_at` | timestamptz | no | `now()` | | `S-DEAL-01.R2` |
| `old_pct_closing`, `new_pct_closing` | numeric(5,2) | no | | | `S-DEAL-01.R2` |
| `old_commission_closing`, `new_commission_closing` | numeric(14,2) | no | | | `S-DEAL-01.R2` |
| `old_commission_source`, `new_commission_source` | numeric(14,2) | no | | | `S-DEAL-01.R2` |

#### 2.3.9 `freelancers` and `freelancer_payouts` (new)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `freelancers.id` | uuid | no | `gen_random_uuid()` | pk | `O-FREE-01.R1` |
| `freelancers.name` | text | no | | `length(btrim(name)) between 1 and 120` | `O-FREE-01.R1` |
| `freelancers.phone_e164` | text | no | | **unique**, `~ '^\+[1-9][0-9]{7,14}$'` | `O-FREE-01.R1`, `O-FREE-06.R1` |
| `freelancers.term_kind` | text | no | | `in ('pct','fixed')` | `O-FREE-01.R1` |
| `freelancers.term_value` | numeric(12,2) | no | | `> 0`, `term_kind <> 'pct' or term_value <= 100` | `O-FREE-01.R1` |
| `freelancers.active` | boolean | no | true | | `O-FREE-01.R1` |
| `freelancers.created_by`, `updated_by` | uuid | no / yes | | fk `profiles(id)` | `O-FREE-01.R1` |
| `freelancer_payouts.id` | uuid | no | `gen_random_uuid()` | pk | `O-FREE-05.R1` |
| `freelancer_payouts.freelancer_id` | uuid | no | | fk `freelancers(id)` on delete restrict | `O-FREE-05.R1` |
| `freelancer_payouts.period_month` | date | no | | `date_trunc('month', period_month) = period_month` | `O-FREE-05.R1` |
| `freelancer_payouts.seq` | integer | no | 1 | `>= 1`; unique `(freelancer_id, period_month, seq)` | decision 19 |
| `freelancer_payouts.amount` | numeric(14,2) | no | | `>= 0`, computed at insert | `O-FREE-05.R1` |
| `freelancer_payouts.paid_at` | timestamptz | yes | | | `O-FREE-05.R1` |
| `freelancer_payouts.paid_by` | uuid | yes | | fk `profiles(id)`, `(paid_at is null) = (paid_by is null)` | `O-FREE-05.R1` |
| `freelancer_payouts.created_by` | uuid | no | | fk `profiles(id)` | `O-FREE-05.R1` |

#### 2.3.10 `profiles` (live, extended)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | uuid | no | | pk, references `auth.users(id)` | `A-AUTH-01.R1` |
| `username` | text | no | | unique, `~ '^[a-z0-9._-]{3,32}$'` | `O-USERS-01.R2` |
| `full_name`, `email`, `phone_e164`, `phone_raw` | | | | | `O-USERS-02` |
| `role_code` | text | no | `'seller'` | + `in ('seller','team_lead','head_of_sales','owner')` | `A-AUTH-06.R1` |
| `team_lead_id` | uuid | yes | | fk `profiles(id)` on delete set null, `team_lead_id <> id` | `in_my_team` |
| `active` | boolean | no | true | | `A-AUTH-05.R1` |
| + `deleted_at` | timestamptz | yes | | | `O-USERS-03.R1` |
| + `load_cap` | integer | yes | | `between 1 and 1000`; null means the company default | `O-DIST-06.R1` |
| + `pool_days` | integer | yes | | `between 1 and 365`; on a seller it is that seller's period, on a team lead it is the team's | `S-PIPE-22.R1` |
| + `cooling_hours` | integer | yes | | `between 0 and 720` | `D1` |

`deleted_at` is what holds the username: the unique index on `username` stays, and the delete path does not touch it (`O-USERS-03.R1`).

#### 2.3.11 `settings` (live, extended, one row)

| Column | Type | Null | Default | Check | Serves |
| --- | --- | --- | --- | --- | --- |
| `id` | integer | no | 1 | `id = 1` | one row |
| `office_label`, `office_lat`, `office_lng`, `office_radius_m`, `work_start`, `work_end` | live | | | | `O-ATT-02`, `O-ATT-03` |
| + `batch_size` | integer | no | 10 | `between 1 and 50` | `S-PIPE-16.R1`, `S-PIPE-16.R2` |
| + `attempt_cap` | integer | no | 3 | `between 1 and 20` | `D2` |
| + `attempt_window_days` | integer | no | 3 | `between 1 and 30` | `D2` |
| + `cooling_hours` | integer | no | 48 | `between 0 and 720` | `D1` |
| + `pool_days` | integer | no | 14 | `between 1 and 365` | `S-PIPE-22.R1` |
| + `load_cap` | integer | no | 50 | `between 1 and 1000` | `O-DIST-06.R1` |
| + `pool_alert_days` | integer | no | 3 | `between 0 and 90` | `O-OVER-01.R4` |
| + `batch_age_alert_hours` | integer | no | 48 | `>= 1` | `O-OVER-03.R1` |
| + `holidays` | date[] | no | `'{}'` | | `O-OPS-03.R1` |
| + `notification_defaults` | jsonb | no | `'{}'` | keys are event codes, values are objects of role to boolean | `O-OPS-03.R1`, `S-NOTIF-03.R5` |
| + `notification_log_months` | integer | no | 12 | `between 1 and 120` | decision 12 |

#### 2.3.12 `audit_log` (new) and `lead_events` (live, extended)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `audit_log.id` | bigint identity | no | | pk | `O-AUDIT-02` to `O-AUDIT-05` |
| `audit_log.kind` | text | no | | `in ('account','export','distribution','settings')` | decision 6 |
| `audit_log.actor_id` | uuid | no | | fk `profiles(id)` on delete restrict | every log |
| `audit_log.at` | timestamptz | no | `now()` | | every log |
| `audit_log.target_table` | text | yes | | | `O-AUDIT-02.R1` |
| `audit_log.target_id` | uuid | yes | | | `O-AUDIT-02.R1` |
| `audit_log.field` | text | yes | | | `O-AUDIT-05.R1` |
| `audit_log.old_value`, `new_value` | text | yes | | | `O-AUDIT-02.R1`, `O-AUDIT-05.R1` |
| `audit_log.meta` | jsonb | no | `'{}'` | for `export`: the filter summary and the row count; for `distribution`: the count, the reason, the source seller and the target seller | `O-AUDIT-03.R1`, `O-AUDIT-04.R1` |
| `lead_events.id` | bigint identity | no | | pk | `O-AUDIT-01.R1` |
| `lead_events.lead_id` | uuid | no | | fk `leads(id)` on delete cascade | `O-AUDIT-01.R1` |
| `lead_events.actor_id`, `at` | live | | | | `O-AUDIT-01.R1` |
| + `lead_events.field` | text | yes | | | `O-AUDIT-01.R1` |
| + `lead_events.old_value`, `new_value` | text | yes | | | `O-AUDIT-01.R1` |
| + `lead_events.reason` | text | yes | | | `O-AUDIT-01.R1` |

#### 2.3.13 `targets`, `retention_policy`, `ops_faults` (new)

| Column | Type | Null | Default | Check / FK | Serves |
| --- | --- | --- | --- | --- | --- |
| `targets.period_month` | date | no | | first of month, Cairo | `O-KPI-06.R1` |
| `targets.scope_kind` | text | no | | `in ('seller','team','company')` | `O-KPI-06.R1` |
| `targets.scope_id` | uuid | yes | | null only for `company`; fk `profiles(id)` otherwise | `O-KPI-06.R1` |
| `targets.metric` | text | no | | `in ('leads_worked','meetings','sales')` | `O-KPI-06.R1` |
| `targets.target_value` | integer | no | | `>= 0` | `O-KPI-06.R1` |
| | | | | unique `(period_month, scope_kind, scope_id, metric)` | decision 7 |
| `retention_policy.data_type` | text | no | | pk | `D7` |
| `retention_policy.months` | integer | yes | | null means kept until the parent goes | `D7` |
| `retention_policy.purge_mode` | text | no | | `in ('delete','anonymise','keep')` | `O-OPS-04.R1`, `O-OPS-04.R3` |
| `ops_faults.id` | bigint identity | no | | pk | `O-OPS-02.R1` |
| `ops_faults.at` | timestamptz | no | `now()` | | `O-OPS-02.R1` |
| `ops_faults.actor_id` | uuid | yes | | fk `profiles(id)` | `O-OPS-02.R1` |
| `ops_faults.kind` | text | no | | `in ('save','pull','close','export','import','job')` | `O-OPS-02.R1` |
| `ops_faults.severity` | text | no | | `in ('info','warn','fault')` | `O-OPS-02.R2` |
| `ops_faults.code` | text | no | | the refusal code or the error class | `O-OPS-02.R1` |
| `ops_faults.detail` | jsonb | no | `'{}'` | | `O-OPS-02.R1` |
| `ops_faults.notified_at` | timestamptz | yes | | | `O-OPS-02.R2` |

Seed for `retention_policy`, from `D7`:

| data_type | months | purge_mode |
| --- | --- | --- |
| `lead` | 36 | delete (with its attempts, meetings, meeting details, lead_events) |
| `resale_unit` | null | keep with the unit |
| `account` | null | keep with the account, including a marked deleted row |
| `audit_log` | null | keep with the account |
| `notification` | 12 | delete |
| `ops_faults` | 12 | delete |
| `draft` | 30 days on the device | cleared at sign-out |
| `suppression` | null | keep permanently after a deletion request |

#### 2.3.14 Reference tables that do not change

`labels`, `lead_labels`, `lists`, `suppression`, `resale_units`, `resale_unit_owner`, `resale_interests`, `contact_requests`, `broadcasts`, `broadcast_recipients`, `notifications`, `notification_settings`, `push_subscriptions`, `profile_phone_history`, `office_points`, `attendance`, `saved_filters`, `knowledge_pages`, `knowledge_files`, `map_points`, `roleplays`, `lead_cil` keep their live columns. The migrations add:

- `routing.mode text not null default 'shares' check (mode in ('fixed','round_robin','shares'))`, `routing.is_campaign boolean not null default false` (migration 76). This is the split the HLD requires between a label's shares, changed by a team lead and above, and a campaign's mode, priority and caps, changed by the head of sales and the owner (`S-LABEL-03.R1`, `O-PIPE-05.R2`).
- `notifications.pushed_at timestamptz` and `notifications.event text not null default 'lead_new'` (migration 79).
- `notification_settings` gains nothing; the defaults move to `settings.notification_defaults` and a user's row is the override (`S-NOTIF-03.R5`).
- `attendance.late_minutes integer`, `early_minutes integer`, `distance_m integer` (migration 80), written at punch time (`O-ATT-01.R1`).
- `suppression.reason text`, `blocked_by uuid`, `blocked_at timestamptz` (migration 71), for `O-DND-01.R1`.

### 2.4 Indexes, and the query each one serves

| Index | Definition | Query it serves | Serves |
| --- | --- | --- | --- |
| `leads_owner_entered` | `(owner_id, entered_at desc, id desc)` | The batch tab and every owned list: `where owner_id = $1 order by entered_at desc, id desc` with keyset paging | `S-PIPE-04.R1`, `S-PIPE-04.R2` |
| `leads_pool` | `(entered_at desc, id desc) where owner_id is null and is_dnc = false` | The general pool count and the pull's candidate selection | `D1`, `S-PIPE-20.R5` |
| `leads_sweep` | `(private_pool_until) where owner_id is not null and private_pool_until is not null` | The 25,000-lead sweep: `where owner_id is not null and private_pool_until < now() order by private_pool_until limit 500` | `S-PIPE-22.R1` |
| `leads_cooling` | `(cooling_until) where cooling_until is not null` | The distribution screen's "cooling" bucket and the ready count | `S-PIPE-20.R4`, `O-DIST-01.R1` |
| `leads_data_page` | `(entered_at desc, id desc)` plus `(full_name, id)`, `(phone_e164, id)` for the two sorted pages | The data table's default page and its two text sorts | `O-DATA-03.R1` |
| `leads_name_trgm` | `gin (full_name gin_trgm_ops)` | The header search from 2 characters and the row filter | `A-SHELL-01.R1`, `S-PIPE-07.R1` |
| `leads_phone_key` | `(phone_e164)` | The duplicate check in add, import and profile save | `S-PIPE-14.R2`, `O-IMPORT-03.R2` |
| `leads_source_campaign` | `(source_campaign_id) where source_campaign_id is not null` | The per-campaign report and the per-list report | `O-PIPE-05.R4`, `O-IMPORT-05.R1` |
| `leads_source_seller` | `(source_seller_id) where source_seller_id is not null` | Source credit in the reports | `O-IMPORT-05.R1`, `M8` |
| `leads_freelancer` | `(freelancer_id) where freelancer_id is not null` | The freelancer statement's lead count | `O-FREE-05.R1` |
| `leads_logged_by` | `(logged_by)` | The import report and the audit of who logged what | `S-PIPE-14.R3` |
| `state_followup` | `(callback_at, lead_id) where status_code = 'interested'` | The follow-up tab and the late count | `S-PIPE-11.R1`, `S-PIPE-11.R3`, `O-PIPE-02.R1` |
| `state_status` | `(status_code, updated_at)` | The result mix per seller and the qualified metric | `O-KPI-03.R2`, `M4` |
| `attempts_lead_time` | `(lead_id, attempted_at desc) where voided = false` | The attempt cap and the call history grouped by batch | `D2`, `S-LEAD-13.R1` |
| `attempts_seller_time` | `(seller_id, attempted_at) where voided = false` | The per-seller and per-period report | `M1`, `O-KPI-02.R1` |
| `attempts_batch` | `(batch_id) where batch_id is not null` | Per-batch history and the close's worked check | `S-PIPE-17.R1`, `S-PIPE-17.R2` |
| `meetings_time` | `(scheduled_at)` | The month and week range and the day list | `S-CAL-01.R2` |
| `meetings_seller_time` | `(seller_id, scheduled_at)` | A seller's calendar and the held list | `S-CAL-05.R1`, `S-PIPE-13.R1` |
| `batches_one_open` | unique `(seller_id) where status = 'open'` | The pull's open-batch refusal | `S-PIPE-01.R4` |
| `sales_date` | `(sale_date)` | The sale metric per period | `M8`, `O-KPI-02.R1` |
| `sales_freelancer` | `(freelancer_id, sale_date) where freelancer_id is not null` | The freelancer statement per period | `O-FREE-05.R1` |
| `audit_kind_time` | `(kind, at desc)` | The four logs, newest first | `O-AUDIT-02.R1` to `O-AUDIT-05.R1` |
| `audit_target` | `(kind, target_id)` | A lead's distribution history and an account's trail | `O-AUDIT-04.R1` |
| `lead_events_lead_time` | `(lead_id, at desc)` | The lead's trail | `O-AUDIT-01.R2` |
| `notifications_user_time` | `(user_id, created_at desc)` | The bell list and the badge | `S-NOTIF-01.R1` |
| `notifications_unpushed` | `(created_at) where pushed_at is null` | The push sender | `S-NOTIF-04.R1` |
| `targets_key` | unique `(period_month, scope_kind, scope_id, metric)` | The target against actual | `O-KPI-06.R1` |
| `freelancers_phone` | unique `(phone_e164)` | The refusal in `O-FREE-06.R1` | `O-FREE-06.R1` |

Two indexes are deliberately absent. There is no index on `leads.updated_at` (the pool clock does not read it, `D2`), and there is no index on `attempts.outcome` alone (every query that filters by outcome also filters by seller or lead, and a single-column index would be dead weight at 25,000 leads).

### 2.5 Migrations

Numbering continues from 65, which is the last migration applied in the live database (`builds/20261230-0611/ROLLBACK.md`). One migration per coherent step, in dependency order. A migration marked **reversible** ships with its reverse SQL in the same file, commented under `-- reverse`. A migration marked **one-way** has no safe reverse and is deployed on its own, after the app stops reading the thing it removes.

| # | File | Stage | What it does | Reversible |
| --- | --- | --- | --- | --- |
| 66 | `66_head_of_sales_role.sql` | 1 | Adds `head_of_sales` to the `profiles.role_code` check; adds `deleted_at`, `load_cap`, `pool_days`, `cooling_hours`; creates the helper predicates of section 3.1; redefines `is_staff`, `can_view_lead`, `crm_scope_ok` in terms of them | yes |
| 67 | `67_policy_helpers_rewrite.sql` | 1 | Rewrites every policy in `public` so no policy names a role code; every role test becomes a helper call. Dumps the previous policy definitions into a `policy_backup` table first, which is the reverse | yes, from `policy_backup` |
| 68 | `68_lead_attribution.sql` | 1 | Adds `source_seller_id`, `source_campaign_id`, `logged_by`, `list_id` and the four pool columns (`pool_flag`, `pool_entered_at`, `pool_clock_at`, `private_pool_until`); backfills `logged_by` from `case_owner_id`, then from `lists.imported_by` for imported leads, then from `leads.owner_id`; moves a campaign or list `source_text` into `source_campaign_id` / `list_id`; makes `logged_by` not null; creates `crm_add_lead` | yes for the columns; the backfill is one-way |
| 69 | `69_freelancers.sql` | 1 | Creates `freelancers`, `freelancer_payouts`, `leads.freelancer_id`, `crm_freelancer_save`, `crm_normalize_phone` | yes |
| 70 | `70_sales.sql` | 1 | Creates `sales`, `sale_split_history`, `crm_sale_commission`, `crm_create_sale`, `crm_set_sale_split`, `crm_update_sale` | yes |
| 71 | `71_results_and_meetings.sql` | 2 | Adds `lead_status.behaviour` and `active` and seeds the eight rows; adds the meeting detail columns and backfills them from `meetings.result`; adds `suppression.reason`, `blocked_by`, `blocked_at` | yes for the columns; the backfill is one-way |
| 72 | `72_attempts_and_cooling.sql` | 2 | Adds `attempts.voided`, `voided_at`, `voided_by`, `batch_leads.result`, `leads.cooling_until`; creates `crm_void_attempt`, `crm_mark_no_answer`; puts the attempt cap into the save path | yes |
| 73 | `73_pool_clock.sql` | 2 | Creates `crm_pool_clock`, `crm_pool_sweep` and `crm_release_lead`; redefines the `lead_pool` view to exclude cooling leads; schedules the sweep | yes, except the schedule |
| 74 | `74_assignment.sql` | 1 (applied before 75, after 66) | Creates `crm_claim_leads` and `crm_assign_lead`; rewires `pull_batch` and `crm_route_leads` onto them; revokes execute from `public` and `anon` and grants `authenticated` | yes |
| 75 | `75_save_result.sql` | 2 | Replaces `crm_save_result` with the version in section 4.8: expected `updated_at`, channel, cap, cooling, pool clock, meeting upsert, per-batch result | yes, the previous definition is kept under `-- reverse` |
| 76 | `76_distribution.sql` | 3 | Adds `routing.mode` and `routing.is_campaign`; creates `crm_distribute`, `crm_reassign`, `crm_set_load_cap`, `crm_set_pool_days`, `crm_lift_block`; adds the load-cap check to every assignment path | yes |
| 77 | `77_reports.sql` | 3 | Creates `targets`, `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix`, `crm_data_page`, `crm_lead_page`, `crm_campaign_report`, `crm_list_report`, `crm_target_upsert` | yes |
| 78 | `78_audit.sql` | 3 | Creates `audit_log`, `crm_audit_write`, the field triggers on `leads`, `lead_state`, `meetings` and `sales`, and the export and distribution writers | yes |
| 79 | `79_notifications.sql` | 3 | Creates `notification_events`, adds `notifications.event` and `pushed_at`, moves the defaults into `settings.notification_defaults`, redefines `notif_push_enabled`, adds the push sender job | yes |
| 80 | `80_retention_and_faults.sql` | 3 | Creates `retention_policy`, `ops_faults`, `crm_purge_retention`, `crm_anonymize_lead`, `crm_fault`; adds the attendance columns; schedules the monthly purge | yes, except the schedule |
| 81 | `81_drop_retired_columns.sql` | 3, separate deploy | Drops `leads.case_owner_id`, `leads.locked_until`, `meetings.result` | **one-way** |

Two ordering notes. Migration 74 is numbered after 73 but belongs to stage 1: stage 1's app calls `crm_assign_lead` from the pull, and stage 1 is deployed before stage 2 starts, so the order of application is 66, 67, 68, 69, 70, 74, and 71 to 73 come after. The four pool columns therefore ship in 68, in stage 1, because the assignment clears `pool_flag` from the first day. The numbers stay in application order on the live database, which is what `builds/*/ROLLBACK.md` records. And 81 is deployed alone, at least one release after 80, once no code reads the three columns (`S-PIPE-20.R4`, decision 17).

---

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
| `leads` | select | `can_view_lead(id)` | `A-AUTH-08.R1`, `O-PIPE-07.R1` |
| `leads` | insert | `auth.uid() is not null` and `owner_id = auth.uid()` or `is_staff()` and `owner_id is null` or `owner_id` is a seller in scope; `logged_by = auth.uid()` is forced by a `with check` on the column default | `S-PIPE-14.R1`, `O-IMPORT-04.R1` |
| `leads` | update | `is_staff()` and `can_view_lead(id)` and `owner_id` unchanged and `source_text`, `source_seller_id`, `source_campaign_id`, `logged_by` unchanged, or `internal()` | `D3`, `S-PIPE-14.R3`, `O-PIPE-07.R3` |
| `leads` | delete | `false` (no role deletes a lead; the purge and the anonymise path run as the owner of the function) | `D7`, `O-OPS-04.R1` |
| `lead_state` | select | `can_view_lead(lead_id)` | `S-LEAD-01.R1` |
| `lead_state` | insert, update | `seller_can_work(lead_id)` or (`is_staff()` and `can_view_lead(lead_id)` and `my_role() in ('head_of_sales','owner')`), or `internal()` | `O-PIPE-06.R1`, `O-PIPE-07.R3` |
| `lead_state` | delete | `false` | `D7` |
| `lead_status` | select | `auth.uid() is not null` | `S-LEAD-02.R1` |
| `lead_status` | insert, update, delete | `is_owner()` | `D4` |
| `attempts` | select | `can_view_lead(lead_id)` | `S-LEAD-13.R1`, `O-PIPE-07.R1` |
| `attempts` | insert | `seller_can_work(lead_id)` and `seller_id = auth.uid()` and `voided = false` | `S-LEAD-10.R1` |
| `attempts` | update | `false` (only `crm_void_attempt` writes, and it is `security definer`) | `S-PIPE-06.R3` |
| `attempts` | delete | `false` | `M1` |
| `batches` | select | `seller_id = auth.uid()` or `is_staff()` and `crm_scope_ok(seller_id)` | `S-PIPE-02.R1`, `O-PIPE-01.R1` |
| `batches` | insert, update | `false` (only `pull_batch` and `close_batch`) | `S-PIPE-01.R1`, `S-PIPE-03.R3` |
| `batch_leads` | select | the batch's predicate | `S-PIPE-04.R1` |
| `batch_leads` | insert, update, delete | `false` | `S-PIPE-03.R3` |
| `meetings` | select | `can_view_lead(lead_id)` | `S-CAL-01.R1` |
| `meetings` | insert, update | `seller_can_work(lead_id)` and `seller_id = auth.uid()`, or `is_company_wide()`, or `internal()` | `S-LEAD-05.R1`, `S-LEAD-17.R2` |
| `meetings` | delete | `false` | `S-LEAD-05.R3` |
| `roleplays` | select | `can_view_lead(lead_id)` or `with_id = auth.uid()` | `S-LEAD-18.R1` |
| `roleplays` | insert | `author_id = auth.uid()` and `can_view_lead(lead_id)` | `S-LEAD-18.R1` |
| `roleplays` | delete | `author_id = auth.uid()` or `is_staff()` | `S-LEAD-18.R2` |
| `lead_cil` | select | `can_view_lead(lead_id)` | `S-LEAD-12.R2` |
| `lead_cil` | insert, update | `seller_can_work(lead_id)` or `is_company_wide()` | `S-LEAD-12.R1` |
| `sales` | select | `can_view_lead(lead_id)` | `S-DEAL-02.R1` |
| `sales` | insert, update, delete | `false` (only `crm_create_sale`, `crm_update_sale`, `crm_set_sale_split`) | `S-DEAL-01.R1` |
| `sale_split_history` | select | `can_view_lead((select lead_id from sales where id = sale_id))` | `S-DEAL-01.R2` |
| `sale_split_history` | insert, update, delete | `false` | `S-DEAL-01.R2` |
| `lead_events` | select | `can_view_lead(lead_id)` | `O-AUDIT-01.R2` |
| `lead_events` | insert | `false` (trigger only) | `O-AUDIT-01.R1` |
| `lead_events` | update, delete | `false` | `O-AUDIT-01.R1` |

#### 3.2.2 Intake, labels and routing

| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `lists` | select, insert, update, delete | `is_owner()` | `O-IMPORT-01.R1` |
| `suppression` | select | `is_staff()` | `O-DND-01.R1` |
| `suppression` | insert | `is_staff()` | `S-LEAD-03.R1` |
| `suppression` | delete | `is_owner()` | `sql/59`, `O-DND-01.R1` |
| `labels` | select | `auth.uid() is not null` | `S-PIPE-08.R1` |
| `labels` | insert, update, delete | `is_staff()` | `S-LABEL-01.R1` |
| `lead_labels` | select | `can_view_lead(lead_id)` | `S-PIPE-05.R3` |
| `lead_labels` | insert, update, delete | `can_edit_lead_labels(lead_id)` | `S-LEAD-19.R1`, `S-LEAD-19.R2` |
| `routing` | select | `is_staff()` | `S-LABEL-03.R1` |
| `routing` | insert, update, delete, `is_campaign = false` | `is_staff()` | `S-LABEL-03.R1`, `S-LABEL-03.R2` |
| `routing` | insert, update, delete, `is_campaign = true` | `is_company_wide()` | `O-PIPE-05.R2` |
| `freelancers` | select | `auth.uid() is not null` (the panel shows the name on a lead) | `O-FREE-02.R1` |
| `freelancers` | insert, update, delete | `is_company_wide()` | `O-FREE-01.R1` |
| `freelancer_payouts` | select, insert, update | `is_company_wide()` | `O-FREE-05.R1` |
| `freelancer_payouts` | delete | `false` | `O-FREE-05.R1` |

Two of these need a column-level guard, because the row predicate cannot see the column: `routing` carries both settings in one table, so the campaign columns (`mode`, `priority`, `daily_cap`) are protected by a `before insert or update` trigger `trg_routing_split` that raises `refused:routing_not_yours` when a non-company-wide caller changes one of them, and by the row policy for the rest (`S-LABEL-03.R1`, `O-PIPE-05.R2`).

#### 3.2.3 Resale, requests and broadcasts

| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `resale_units` | select | `auth.uid() is not null` | `S-RESALE-01.R1` |
| `resale_units` | insert | `auth.uid() is not null` (a seller saves from the lead, a manager from the screen) | `S-RESALE-02.R1` |
| `resale_units` | update | `created_by = auth.uid()` or `is_staff()` | `S-RESALE-05.R1` |
| `resale_units` | delete | `false` | `D7` |
| `resale_unit_owner` | select | `is_staff()` or `exists (select 1 from contact_requests r where r.unit_id = unit_id and r.requester_id = auth.uid() and r.status = 'approved')` or `exists (select 1 from resale_units u where u.id = unit_id and u.created_by = auth.uid())` | `S-REQ-02.R1` |
| `resale_unit_owner` | insert, update | `is_staff()` or the unit's lister | `S-RESALE-02.R1` |
| `resale_interests` | select | `can_view_lead(lead_id)` or `is_staff()` | `D6` |
| `resale_interests` | insert, delete | `can_view_lead(lead_id)` | `S-RESALE-03.R1` |
| `contact_requests` | select | `requester_id = auth.uid()` or `lister_id = auth.uid()` or `is_staff()` | `S-REQ-01.R1` |
| `contact_requests` | insert | `requester_id = auth.uid()` and `status = 'pending'` | `S-REQ-01.R1` |
| `contact_requests` | update | `false` (only `crm_decide_request`) | `S-REQ-02.R2` |
| `broadcasts` | select | `sender_id = auth.uid()` or `exists (select 1 from broadcast_recipients r where r.broadcast_id = id and r.user_id = auth.uid())` or `is_company_wide()` | `S-BCAST-02.R1` |
| `broadcasts` | insert | `sender_id = auth.uid()` and `is_staff()` | `S-BCAST-01.R1` |
| `broadcast_recipients` | select | `user_id = auth.uid()` or the broadcast's sender or `is_company_wide()` | `S-BCAST-02.R1` |
| `broadcast_recipients` | update | `user_id = auth.uid()` (the `read_at` mark only, guarded by a trigger) | `S-BCAST-03.R1` |

#### 3.2.4 Notifications

| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `notifications` | select | `user_id = auth.uid()` | `S-NOTIF-01.R1` |
| `notifications` | update | `user_id = auth.uid()` and only `read_at` changes | `S-NOTIF-02.R1` |
| `notifications` | insert, delete | `false` (trigger and `notif_write`) | `S-NOTIF-01.R1` |
| `notification_settings` | select, insert, update | `user_id = auth.uid()` | `S-NOTIF-03.R2`, `S-NOTIF-03.R5` |
| `notification_events` | select | `auth.uid() is not null` | `S-NOTIF-03.R1` |
| `notification_events` | insert, update, delete | `is_owner()` | `S-NOTIF-03.R1` |
| `push_subscriptions` | select, insert, delete | `user_id = auth.uid()` | `S-NOTIF-04.R1` |

#### 3.2.5 People, attendance, settings

| Table | Operation | Predicate | Codes |
| --- | --- | --- | --- |
| `profiles` | select | `id = auth.uid()` or `is_company_wide()` or (`is_team_lead()` and `same_team(id)`) or (`my_role() = 'seller'` and `id in (select team_lead_id from profiles where id = auth.uid())`) | `A-AUTH-06.R1`, `O-PIPE-07.R1` |
| `profiles` | update | `id = auth.uid()` and only the contact columns change (a trigger refuses a role, manager, active or deleted change), or `is_owner()` | `A-SHELL-02.R1`, `O-USERS-02.R1` |
| `profiles` | insert, delete | `false` (the `admin-users` edge function holds the service key; the row is written there) | `O-USERS-01.R1`, `O-USERS-03.R1` |
| `profile_phone_history` | select | the `profiles` predicate for `profile_id` | `O-USERS-02.R1` |
| `profile_phone_history` | insert | `is_owner()` or `profile_id = auth.uid()` | `A-SHELL-02.R1` |
| `office_points` | select | `auth.uid() is not null` | `S-ATT-01.R1` |
| `office_points` | insert, update, delete | `is_owner()` | `O-ATT-02.R1` |
| `attendance` | select | `profile_id = auth.uid()` or `is_company_wide()` or (`is_team_lead()` and `same_team(profile_id)`) | `O-ATT-01.R1` |
| `attendance` | insert, update, delete | `false` (only `crm_attendance_punch`) | `S-ATT-01.R2` |
| `settings` | select | `auth.uid() is not null` | `S-PIPE-16.R1` |
| `settings` | update | `false` (only `crm_settings_update`, which checks each column's owner) | `O-OPS-03.R1`, `S-PIPE-16.R2` |
| `targets` | select | `is_staff()` and (`scope_id is null` or `crm_scope_ok(scope_id)`) | `O-KPI-06.R1` |
| `targets` | insert, update, delete | `is_staff()` and `crm_scope_ok(scope_id)` | `O-KPI-06.R1` |
| `audit_log` | select, `kind = 'account'` | `is_owner()` | `O-AUDIT-02.R1` |
| `audit_log` | select, `kind = 'export'` | `is_company_wide()` | `O-AUDIT-03.R1` |
| `audit_log` | select, `kind = 'distribution'` | `is_staff()` and `crm_scope_ok((meta->>'to_seller')::uuid)` | `O-AUDIT-04.R1` |
| `audit_log` | select, `kind = 'settings'` | `is_company_wide()` | `O-AUDIT-05.R1` |
| `audit_log` | insert, update, delete | `false` (writers only) | decision 6 |
| `retention_policy`, `ops_faults` | select | `is_company_wide()` | `O-OPS-02.R1`, `O-OPS-04.R1` |
| `retention_policy`, `ops_faults` | insert, update, delete | `false` (functions and jobs only) | `O-OPS-02.R1` |
| `saved_filters` | all | `user_id = auth.uid()` | `O-DATA-02.R1` |
| `knowledge_pages`, `knowledge_files`, `map_points` | select | `auth.uid() is not null` | `S-KNOW-01.R1` |
| `knowledge_pages`, `knowledge_files`, `map_points` | insert, update, delete | `is_staff()` | `S-KNOW-03.R1` |

The four `audit_log` select policies are four permissive policies on one table. Permissive policies are OR-ed, and each one is restricted by `kind`, so a row of one kind can only be reached through its own policy. That is what lets one table carry four audiences (decision 6).

### 3.3 Rules a policy cannot express, and the function that enforces each

A policy answers "may this person touch this row". It cannot answer a question that depends on the old value, the clock, a count, or a second table read in the same statement. Each rule below is enforced in the function named, and the function re-checks it even when the policy has already passed.

| Rule | Why a policy cannot hold it | Enforced by | Codes |
| --- | --- | --- | --- |
| A result may only be saved by the seller who owns the lead, or staff in scope, and only with the fields that result needs | Depends on the old `status_code` and on which fields arrived | `crm_save_result` | `S-LEAD-10.R1`, `A-AUTH-08.R1` |
| A pull needs no open batch and a load under the cap | A count and a second table | `pull_batch` | `S-PIPE-01.R4`, `O-DIST-06.R1` |
| A batch closes only when every lead has a result or an attempt | A count over `attempts` and `batch_leads` | `close_batch` | `S-PIPE-17.R1` |
| A lead may not be pulled inside its cooling period or over the attempt cap | Two clocks and a rolling count | `pull_batch`, `crm_save_result` | `D1`, `D2` |
| A lead is assigned through one operation only | A policy sees one row, not the path that reached it | `crm_claim_leads`, `crm_assign_lead` | `D5` |
| A sale exists once per lead and its split is set by the owner or the head of sales | A uniqueness rule with a role, and a money computation | `crm_create_sale`, `crm_set_sale_split` | `S-DEAL-01.R1`, `S-DEAL-01.R2` |
| A freelancer's commission is computed with the seller's, in the same transaction | Two amounts that must agree | `crm_create_sale` | `O-FREE-03.R1` |
| A second decision on a request is refused | Depends on the row's current status | `crm_decide_request` | `S-REQ-02.R2` |
| A save that would overwrite a newer change is refused | Depends on `updated_at` at the moment of the write | `crm_save_result` | `O-PERF-03.R1` |
| A block is lifted by a manager only | A role test on a table whose rows every seller may read | `crm_lift_block` | `O-DND-01.R2` |
| A batch size, a cap or a period is changed by the role the requirement names | One row holds many settings with different owners | `crm_settings_update`, `crm_set_load_cap`, `crm_set_pool_days` | `S-PIPE-16.R2`, `O-DIST-06.R1`, `S-PIPE-22.R1` |
| The undo belongs to the caller and lasts two minutes | A clock and an identity | `crm_void_attempt` | `S-PIPE-06.R3` |
| An account cannot delete itself or an owner | Two identity tests | `crm_account_delete`, called by the edge function | `O-USERS-03.R1` |
| A freelancer is never a user | A check across two tables | `crm_freelancer_save` | `O-FREE-06.R1` |

### 3.4 Adding the head-of-sales role without rewriting every policy

Three steps, all in migrations 66 and 67, and nothing after them.

1. **66 adds the code and the helpers.** `profiles.role_code` accepts `head_of_sales`. `is_company_wide()`, `my_team_lead_id()` and `same_team()` are created. `is_staff()` becomes `my_role() in ('team_lead','head_of_sales','owner')`, which makes every existing policy that already calls `is_staff()` admit the head of sales with no edit. `can_view_lead` and `crm_scope_ok` are redefined to call `is_company_wide()`, which gives the head of sales company scope on the lead, attempt, meeting and sale reads.
2. **67 removes every literal role code from every policy.** The migration reads `pg_policies`, and for each policy whose `qual` or `with_check` contains `'owner'`, `'team_lead'` or `'seller'`, replaces the literal test with the helper that means the same thing, then re-creates the policy. Before it re-creates anything it copies the old definition into `policy_backup(name, table_name, cmd, roles, qual, with_check, created_at)`, which is the reverse. A test asserts the end state: no row in `pg_policies` where `qual || with_check` matches `'owner'|'team_lead'|'seller'`.
3. **Nothing after 67 mentions a role.** The next role, if there is one, is a `check` value plus a helper change, and the policies follow (`A-AUTH-06.R1`).

The one place the head of sales differs from the owner is written as its own predicate rather than as an exception inside a policy: `is_company_wide()` is true for both, `is_owner()` only for the owner, and the four owner-only tables (`lists`, `office_points`, `retention_policy`'s writers, `audit_log` of kind `account`) call `is_owner()` (`O-IMPORT-01.R1`, `O-ATT-02.R1`, `O-AUDIT-02.R1`).

### 3.5 The internal flag

`crm.internal` stays the only bypass, and it stays exactly as `sql/57` and `sql/59` left it: a transaction-local setting, set with `set_config('crm.internal','on',true)` immediately around one write and back to `'off'` immediately after, reachable only from inside a `security definer` function.

The four places it may be used, and no others:

| Function | Why the write needs it | Codes |
| --- | --- | --- |
| `crm_lead_result_routing` | Clearing the owner is the system's act, not the seller's | `S-PIPE-15.R2`, `sql/57` |
| `crm_release_lead` | The return to the pool clears the owner and the clock | `O-DIST-02.R2`, `S-PIPE-22.R1` |
| `crm_pool_sweep` | The sweep has no user at all | `S-PIPE-22.R1` |
| `crm_account_delete` | Returning a deleted account's leads has no user either | `O-USERS-03.R2` |

A fifth use is a defect. Migration 74 adds a comment on the setting and a `check` in the test suite that greps the repository's `sql/` for `crm.internal` and fails on a file that sets it outside those four functions.

### 3.6 Storage

| Bucket | Read policy | Write policy | Codes |
| --- | --- | --- | --- |
| `cil` (private) | `bucket_id = 'cil' and can_view_lead(((storage.foldername(name))[1])::uuid)` | same, on insert | `S-LEAD-12.R2`, `sql/57` |
| `resale` (public link) | public read | `auth.uid() is not null` on insert, `created_by = auth.uid()` or `is_staff()` on delete | `S-RESALE-02.R2` |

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
| `phone_taken` | الرقم ده مستخدم على حساب تاني | `A-SHELL-02.R1` |
| `dup_phone` | موجود بالفعل | `S-PIPE-14.R2` |
| `label_edit` | تعديل ليبلز الليد لصاحب الشركة والتيم ليدر بس | `S-LEAD-19.R2` |
| `callback_required` | حدد معاد المكالمة الجاية الأول | `S-LEAD-04.R2` |
| `meeting_required` | حدد معاد الميتنج الأول | `S-LEAD-05.R1` |
| `import_no_phone` | ظبط عمود الموبايل الأول | `O-IMPORT-02.R2` |
| `bcast_empty` | اكتب الرسالة الأول | `S-BCAST-01.R1` |
| `bcast_no_pick` | اختار حد على الأقل | `S-BCAST-01.R1` |
| `pull_open_batch` | اقفل السحبة الأول | `S-PIPE-01.R4` |
| `close_open_leads` | فيه ليدز لسه ماتعملتش: | `S-PIPE-17.R1` |
| `over_cap` | وصلت للحد بتاعك، اقفل شغل الأول | `O-DIST-06.R1` |
| `cooling` | الليد في فترة تبريد، جرّب بعدين | `D1` |
| `attempt_cap` | الليد وصل الحد الأقصى للمحاولات | `S-PIPE-20.R1` |
| `second_no_answer` | مردش متسجل على العميل ده خلاص في السحبة دي | `S-PIPE-06.R2` |
| `undo_window` | الوقت خلص، مش هينفع ترجع | `S-PIPE-06.R3` |
| `second_sale` | فيه بيعة متسجلة على الليد ده | `S-DEAL-01.R1` |
| `second_decision` | الريكوست ده اترد عليه خلاص | `S-REQ-02.R2` |
| `stale_save` | حد تاني عدّل الليد، حدّث وشوف | `O-PERF-03.R1` |
| `split_not_yours` | تقسيم البيعة لصاحب الشركة أو مدير المبيعات | `S-DEAL-01.R2` |
| `freelancer_is_user` | الرقم ده لحساب مستخدم، مش فريلانسر | `O-FREE-06.R1` |
| `seller_cannot_lift` | فك الحظر للإدارة بس | `O-DND-01.R2` |
| `not_my_team` | خارج نطاق فريقك | `O-DIST-04.R1` |
| `not_yours` | مش مسموح | `A-AUTH-08.R1` |
| `outside_radius` | انت بعيد عن المكتب | `O-ATT-02.R2` |
| `location_unreadable` | معرفناش نقرا الموقع | `S-ATT-01.R2` |
| `batch_not_open` | السحبة دي مقفولة | `S-PIPE-03.R1` |
| `sale_required` | مفيش بيعة على الليد ده | `S-DEAL-02.R1` |

### 4.1 `crm_normalize_phone(p_raw text) returns text`

| | |
| --- | --- |
| Definer | no, `immutable`, `security invoker` |
| Reads | nothing |
| Writes | nothing |
| Transaction | none, it is a pure function |
| Refuses | returns `null` for a value that cannot be a number (too short, too long, letters only); the caller counts it as a bad number |
| Returns | `+20XXXXXXXXXX` for any Egyptian local form (`01xxxxxxxxx`, `00201…`, `+201…`, `201…`), `+<country><number>` for a number that already carries a non-Egyptian country code, `null` otherwise |

Rules: strips spaces, dashes, parentheses and a leading `00`; a leading `0` with 11 digits becomes `+20` plus the last 10; 12 or 13 digits starting `20` becomes `+20` plus the rest; any other number keeps its `+` and digits when it has 8 to 15 digits after the plus. This one function is the only normaliser (`O-IMPORT-02.R3`, `A-SHELL-02.R2`, `S-PIPE-14.R1`).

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

Ownership rule: a seller's own add gets `owner_id = auth.uid()`; a manager's add with `p_assign_to` goes through `crm_assign_lead` and therefore adds one pull; a manager's add without `p_assign_to` leaves `owner_id` null and the lead sits in the pool. `source_text` is whatever the caller typed and may be empty. Being the adder never writes the source (`D3`, `S-PIPE-14.R1`, `S-PIPE-22.R2`).

### 4.3 `crm_assign_lead(p_lead_id uuid, p_to_seller uuid, p_kind text, p_reason text default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `leads` (owner, `is_dnc`, `cooling_until`), `profiles` (target role, active, `load_cap`), `settings.load_cap`, `count(leads)` for the target's owned leads |
| Writes | `leads.owner_id`, `leads.pull_count + 1`, `leads.pool_flag = false`, `leads.pool_entered_at`, `leads.pool_clock_at`, `leads.private_pool_until`; one `audit_log` row of kind `distribution` |
| Transaction | one, with `select ... for update` on the lead row so two callers cannot both claim it |
| Refuses | `refused:over_cap` when the target owns at or over the cap; `refused:not_my_team` when the caller is a team lead and the target is outside the team; `refused:not_yours` when the caller is a seller; `refused:cooling` when `p_kind = 'pull'` and the lead is cooling |
| Returns | `{ok, lead_id, owner_id, pull_count}` |

`p_kind` is one of `pull`, `distribute`, `reassign`, `route`, `pool_take`, and it is only used for the log and for the cooling check. It never writes `source_*` (`D5`, `D3`, `O-DIST-06.R1`, `O-AUDIT-04.R1`).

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

No arguments that identify the seller: the seller comes from the token (`S-PIPE-01.R1`).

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

Which leads stay and which go is `D4` applied to each lead's result, never a rule inside the close (`S-PIPE-03.R1`, `S-PIPE-15.R1`, `S-PIPE-17.R1`).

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

Order inside the transaction, which matters: resolve the caller, read the lead and the old state, check the clock and the cap, call `crm_lead_result_routing` (which decides keep, return or block from `lead_status.behaviour` and calls `crm_release_lead` when the result returns the lead), write the state, write the attempt, upsert the meeting, write the DND and the suppression row, write the pool clock. That order is what makes a save one transaction and one attempt (`S-LEAD-10.R1`, `S-PIPE-15.R2`, `S-PIPE-18.R1`, `D4`).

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

A later batch may record a fresh one, and the cap still counts every no-answer across batches (`S-PIPE-06.R2`, `S-PIPE-18.R1`, `D1`, `D2`).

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

`immutable`, invoker, no reads, no writes, `round(p_amount * p_pct / 100, 2)`. It is the only place a commission percentage becomes money, and every function that needs a commission calls it (`S-DEAL-01.R2`).

### 4.13 `crm_create_sale(p_lead_id uuid, p_unit_id uuid default null, p_amount numeric default null, p_sale_date date default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `leads` (owner, `source_seller_id`, `freelancer_id`), `meetings` (held), `sales` (an existing sale), `freelancers` (term), `settings` |
| Writes | one `sales` row: `closing_seller_id = the lead's owner`, `source_seller_id` copied from the lead, `freelancer_id` and `freelancer_term_*` copied from the lead and the register as they stand now, `commission_closing` and `commission_source` from the split, `freelancer_commission` from the term |
| Transaction | one |
| Refuses | `refused:second_sale` (فيه بيعة متسجلة على الليد ده) when a sale exists; `refused:not_yours` when the caller does not own the lead and is not staff in scope; nothing about the meeting, because a sale on a lead without a held meeting is a manager correction |
| Returns | `{ok, sale_id, amount, commission_closing, commission_source, freelancer_commission, net_company}` |

The five figures come back from this function so the screen paints them without a second query (`S-DEAL-01.R1`, `O-FREE-03.R1`).

### 4.14 `crm_update_sale(p_sale_id uuid, p_amount numeric default null, p_unit_id uuid default null, p_sale_date date default null, p_closing_seller uuid default null, p_client_name text default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `sales`, `leads`, `freelancers` |
| Writes | the sale's own facts and the two commissions recomputed through `crm_sale_commission`; a `lead_events` row per changed field |
| Transaction | one |
| Refuses | `refused:not_yours` for a seller who does not own the lead; `refused:sale_required` when the id is not a sale |
| Returns | the five figures of 4.13 |

`p_closing_seller` is the only party column it can change. `source_seller_id` and `freelancer_id` are not parameters, so no correction can move them (`D3`, `S-DEAL-02.R1`, `O-FREE-04.R1`).

### 4.15 `crm_set_sale_split(p_sale_id uuid, p_pct_closing numeric) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `sales` (amount, current split), `profiles` (the caller's role) |
| Writes | `split_pct_closing`, `split_pct_source = 100 - p_pct_closing`, both commissions recomputed, one `sale_split_history` row, one `lead_events` row on the sale's lead |
| Transaction | one |
| Refuses | `refused:split_not_yours` (تقسيم البيعة لصاحب الشركة أو مدير المبيعات) unless the caller is the owner or the head of sales; `refused:not_yours` when the percentages do not sum to 100 |
| Returns | `{ok, split_pct_closing, split_pct_source, commission_closing, commission_source, net_company}` |

Either the owner or the head of sales may set it, alone, before or after the save, and both may change it afterwards (`S-DEAL-01.R2`, `Q2`).

### 4.16 `crm_freelancer_save(p_id uuid default null, p_name text default null, p_phone text default null, p_term_kind text default null, p_term_value numeric default null, p_active boolean default null) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `freelancers`, `profiles` (a user with this phone), `sales` (a recorded sale for this freelancer, for the term lock) |
| Writes | one `freelancers` row; one `audit_log` row of kind `account` with the old and new term |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is the owner or the head of sales; `refused:freelancer_is_user` (الرقم ده لحساب مستخدم، مش فريلانسر) when `profiles.phone_e164` holds the number; `refused:dup_phone` when another freelancer holds it |
| Returns | `{ok, freelancer_id, term_kind, term_value}` |

A term change never touches a recorded sale, because the sale carries its own copy (`O-FREE-01.R1`, `O-FREE-04.R1`, `O-FREE-06.R1`).

### 4.17 `crm_freelancer_statement(p_freelancer_id uuid, p_period date) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `sales` for that freelancer in that Cairo month, `freelancer_payouts` for the same month, `leads` for the leads they brought |
| Writes | nothing |
| Transaction | read only |
| Refuses | `refused:not_yours` unless the caller is the owner or the head of sales |
| Returns | `{leads_brought, sales: [{sale_id, lead_name, sale_date, amount, freelancer_commission, payout_id}], owed, paid, remaining}` |

`owed` is the sum of the month's sale lines, `paid` the sum of the month's payouts, `remaining` the difference. It is derived every time and stored nowhere (`O-FREE-05.R1`, decision 19).

### 4.18 `crm_freelancer_payout(p_freelancer_id uuid, p_period date) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `sales` lines of that month with `freelancer_payout_id is null`, `freelancer_payouts` for the next `seq` |
| Writes | one `freelancer_payouts` row with `amount` = the sum of the claimed lines, and `sales.freelancer_payout_id` on each claimed line |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is the owner or the head of sales; `refused:sale_required` when there is nothing to claim |
| Returns | `{ok, payout_id, period_month, seq, amount, lines}` |

A sale that lands after the month's payout was marked paid creates `seq = 2` for the same month and claims only the new line, so a line is counted in one payout and the month's total still adds up (`O-FREE-05.R1`).

### 4.19 `crm_freelancer_payout_paid(p_payout_id uuid) returns jsonb`

Owner only. Writes `paid_at = now()`, `paid_by = auth.uid()`, and one `audit_log` row of kind `account`. Refuses `refused:not_yours` for anyone else and `refused:second_decision` when it is already paid (`O-FREE-05.R1`).

### 4.20 `crm_pool_sweep(p_limit integer default 500) returns jsonb`

| | |
| --- | --- |
| Definer | yes, called by `pg_cron`, with no `auth.uid()` |
| Reads | `leads` where `owner_id is not null and private_pool_until < now()`, `profiles` for the period resolution |
| Writes | through `crm_release_lead` for each selected lead, with `pool_flag = true` |
| Transaction | one pass, one transaction; the advisory lock is taken and released inside it |
| Refuses | nothing; a second concurrent call returns `{skipped: true}` |
| Returns | `{scanned, released, skipped}` |

Idempotent because the predicate it selects on is false after its own write, and safe to run twice because the second run finds nothing (`S-PIPE-22.R1`, `S-PIPE-20.R4`, HLD 4.7).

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

The owner's number is released only through the `resale_unit_owner` policy after `status = 'approved'` (`S-REQ-02.R1`, `S-REQ-02.R2`).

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

Both are thin: scope check, then `crm_claim_leads` (or `crm_release_lead` per lead when `p_to_seller` is null), then one `audit_log` row of kind `distribution` carrying `from`, `to`, the count and the reason. `crm_reassign` refuses `refused:not_my_team` outside a team lead's team and `refused:over_cap` at the target's cap. Neither opens its own transaction beyond the one it is in (`O-DIST-02.R1`, `O-DIST-03.R1`, `O-DIST-03.R2`, `O-DIST-04.R1`, `O-AUDIT-04.R1`).

### 4.25 `crm_route_leads(p_lead_ids uuid[], p_label_id uuid) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `routing` for the label (`mode`, `priority`, `share_pct`, `daily_cap`, `active`), `profiles` (active, `load_cap`), the day's assignment count per seller |
| Writes | through `crm_claim_leads`, one lead at a time in `fixed`, in priority order in `round_robin`, and to the seller furthest below their share in `shares` |
| Transaction | one |
| Refuses | `refused:not_yours` unless the caller is staff; `refused:split_not_yours` when the caller changes a campaign setting |
| Returns | `{ok, routed, left_in_pool: [lead_id], reason}` |

A lead that finds nobody eligible stays in the pool, and the screen and the exception list both say why (`S-LABEL-03.R1`, `S-LABEL-03.R2`, `O-PIPE-05.R2`, `O-PIPE-05.R3`).

### 4.26 `crm_set_load_cap(p_seller uuid, p_cap integer) returns jsonb`, `crm_set_pool_days(p_scope text, p_id uuid, p_days integer) returns jsonb`

Both check the caller: a team lead may set a value for a seller in their team, the head of sales and the owner for anyone. Both write one `audit_log` row of kind `settings` with the old and new value, and both refuse `refused:not_my_team` and `refused:not_yours` (`O-DIST-06.R1`, `S-PIPE-22.R1`, `O-AUDIT-05.R1`).

### 4.27 `crm_settings_update(p_patch jsonb) returns jsonb`

| | |
| --- | --- |
| Definer | yes |
| Reads | `settings`, `profiles` (the caller's role) |
| Writes | the patched columns, one `audit_log` row of kind `settings` per changed column with old and new, and, when `batch_size` changes, nothing else, because an open batch keeps its own size |
| Transaction | one |
| Refuses | `refused:not_yours` for a column the caller's role does not own: `batch_size`, `notification_defaults` and the company hours are the owner's and the head of sales'; the office points are the owner's; `attempt_cap`, `cooling_hours` and `pool_days` are the head of sales' and the owner's |
| Returns | `{ok, changed: [column]}` |

`S-PIPE-16.R2` names the batch size as the head of sales' and the owner's, and `O-OPS-03.R1` names the settings as the owner's; the split above is the resolution, and it is recorded as decided (`S-PIPE-16.R2`, `O-OPS-03.R1`, `O-AUDIT-05.R1`).

### 4.28 `crm_lift_block(p_suppression_id uuid) returns jsonb`

Manager only. Deletes the `suppression` row, clears `leads.is_dnc` and `dnc_reason` on the matching phone, writes one `lead_events` row per affected lead. Refuses `refused:seller_cannot_lift` (فك الحظر للإدارة بس) for a seller and a team lead (`O-DND-01.R1`, `O-DND-01.R2`).

### 4.29 The read functions the reports and the lists call

| Function | Signature | Returns | Serves |
| --- | --- | --- | --- |
| `crm_lead_page` | `(p_tab text, p_cursor jsonb default null, p_limit int default 300)` | the rows of one seller tab plus `next_cursor` and `total` | `S-PIPE-04.R1`, `S-PIPE-04.R2` |
| `crm_data_page` | `(p_filters jsonb, p_sort text, p_dir text, p_cursor jsonb, p_limit int default 50)` | rows plus `total` and `next_cursor`, every filter combined in the query | `O-DATA-01.R1`, `O-DATA-01.R2`, `O-DATA-03.R1` |
| `crm_kpi_seller` | `(p_from timestamptz, p_to timestamptz, p_seller uuid default null)` | one row per seller: batches `M9`, distinct leads `M6`, answered `M2`, qualified `M4`, follow-ups, meetings `M5` | `O-KPI-02.R1`, `O-KPI-05.R1` |
| `crm_kpi_company` | `(p_from, p_to)` | the company figures on the same definitions, distinct, plus the team and pool roll-up | `O-KPI-01.R3`, `O-OVER-01.R3` |
| `crm_kpi_funnel` | `(p_from, p_to, p_scope text, p_id uuid)` | the six steps and the rate at each step, from one range | `O-KPI-03.R1` |
| `crm_kpi_mix` | `(p_from, p_to, p_seller uuid default null)` | the count of each result per seller | `O-KPI-03.R2` |
| `crm_overview` | `(p_scope text, p_id uuid)` | pool count, this week's calls, qualified, meetings, open batches, owned leads, five newest leads, pool age | `O-OVER-01.R1`, `O-OVER-01.R2`, `O-OVER-01.R4` |
| `crm_exceptions` | `(p_scope text, p_id uuid)` | the five cases of `O-OVER-03.R1` with their counts | `O-OVER-03.R1` |
| `crm_campaign_report` | `(p_label uuid)` | leads, handed out, left, attempts, answers, interested, meetings | `O-PIPE-05.R4` |
| `crm_list_report` | `(p_list uuid)` | leads, called, answered, meetings, held, sales, cost per sale, per hundred | `O-IMPORT-05.R1`, `O-IMPORT-05.R2` |
| `crm_target_upsert` | `(p_period date, p_scope_kind text, p_scope_id uuid, p_metric text, p_value int)` | the row, plus one settings audit entry | `O-KPI-06.R1` |
| `crm_lead_trail` | `(p_lead uuid, p_actor uuid default null, p_from date default null, p_to date default null)` | the lead's `lead_events`, newest first | `O-AUDIT-01.R2` |
| `crm_audit_page` | `(p_kind text, p_cursor jsonb, p_limit int default 50)` | one of the four logs, policy-scoped | `O-AUDIT-02.R1` to `O-AUDIT-05.R1` |

Every one of these is `stable`, `security invoker` where the policy already scopes the rows, and `security definer` only where it must aggregate rows the caller may not read one by one (`crm_kpi_company`, `crm_overview`, `crm_exceptions`). The definer ones repeat the scope check in their first block, and none of them writes.

### 4.30 `crm_purge_retention(p_dry_run boolean default false) returns jsonb`, `crm_anonymize_lead(p_lead_id uuid) returns jsonb`, `crm_fault(p_kind text, p_code text, p_severity text, p_detail jsonb) returns void`

| Function | What it does | Refuses | Serves |
| --- | --- | --- | --- |
| `crm_purge_retention` | Reads `retention_policy`, deletes leads whose last activity is older than 36 months with their attempts, meetings, `lead_cil`, `roleplays`, `sale` and `lead_events` in one statement per table, in one transaction per batch of 200; deletes notifications and faults past their period; a dry run counts instead of deleting | nothing; it runs as a job and as the owner | `O-OPS-04.R1`, `D7` |
| `crm_anonymize_lead` | Masks `full_name` and `phone_e164`, keeps the row, its attempts, its meetings and its audit, and inserts the number into `suppression` permanently | `refused:not_yours` unless the caller is the owner or the head of sales | `O-OPS-04.R3` |
| `crm_fault` | Writes one `ops_faults` row, and at `severity = 'fault'` writes one notification to every owner and head of sales | nothing; it is called from the app's error handler and from the functions' exception blocks | `O-OPS-02.R1`, `O-OPS-02.R2` |

### 4.31 `crm_account_delete(p_target uuid) returns jsonb`

Called by the `admin-users` edge function with the caller's own token, never with the service key, so the checks below run as the caller.

| | |
| --- | --- |
| Definer | yes |
| Reads | `profiles` (target role, caller role), `leads` (the target's owned leads) |
| Writes | `profiles.deleted_at`, `active = false`; through `crm_release_lead` for each owned lead; one `audit_log` row of kind `account` |
| Transaction | one; the auth user is disabled by the edge function after this call returns |
| Refuses | `refused:not_yours` unless the caller is the owner; `refused:second_decision` when the caller targets themselves or another owner |
| Returns | `{ok, released_leads, batches_kept, username_held}` |

The profile row stays so batches, roleplays and audit keep the name (`O-USERS-03.R1`, `O-USERS-03.R2`).

### 4.32 The four audit logs and the writer behind each

One internal writer, `crm_audit_write(p_kind text, p_target_table text, p_target_id uuid, p_field text, p_old text, p_new text, p_meta jsonb default '{}') returns void`, `security definer`, granted to nobody, called only from the functions below and from the two triggers. It writes one `audit_log` row with `actor_id = auth.uid()` (or the job's actor for a system write), `at = now()`, and the values it is given. It never updates and never deletes (`O-AUDIT-02.R1` to `O-AUDIT-05.R1`, decision 6).

| Log | Writer | When it writes | The row it leaves | Codes |
| --- | --- | --- | --- | --- |
| Account | `crm_account_delete`, `crm_freelancer_save`, `crm_freelancer_payout_paid`, and `admin-users` through `crm_audit_write` for a create, a role change, a manager change, a disable, an enable, a phone change and a password reset | on every account or term change | `kind = 'account'`, target the profile or the freelancer, `field`, `old_value`, `new_value` | `O-AUDIT-02.R1`, `O-FREE-01.R1` |
| Export | the export path in `js/reports.js`, which calls `crm_audit_write` before the file is written | on every export | `kind = 'export'`, `meta = {filters, rows, scope}` | `O-AUDIT-03.R1`, `O-DATA-04.R4` |
| Distribution | `crm_assign_lead`, `crm_claim_leads`, `crm_distribute`, `crm_reassign` | on every handover, reassignment, routing and pool take | `kind = 'distribution'`, `meta = {from, to, count, reason, path}` | `O-AUDIT-04.R1` |
| Settings | `crm_settings_update`, `crm_set_load_cap`, `crm_set_pool_days`, `crm_target_upsert` | on every company setting, cap, period and target change | `kind = 'settings'`, `field`, `old_value`, `new_value` | `O-AUDIT-05.R1`, `S-PIPE-16.R2` |

The lead trail is separate and is written by three triggers, not by these functions: `trg_audit_lead` on `leads` (owner, phone, DND, name), `trg_audit_state` on `lead_state` (result, note, callback), `trg_audit_meeting` on `meetings` (time, held, the six detail fields) and `trg_audit_sale` on `sales` (amount, closing seller, split). Each writes one `lead_events` row per changed field with the old and the new value, so `O-AUDIT-01.R1` holds for a change made by any path, including one the app does not offer (`O-AUDIT-01.R1`, `O-AUDIT-01.R2`).

### 4.33 The cooling clock

Three functions, all `immutable` or `stable`, invoker, and each used in more than one place so the rule exists once.

| Function | Signature | What it answers | Codes |
| --- | --- | --- | --- |
| `crm_resolve_pool_days` | `(p_seller uuid) returns integer` | `coalesce(seller.pool_days, team_lead.pool_days, settings.pool_days, 14)`, resolved once per seller | `S-PIPE-22.R1`, decision 2 |
| `crm_pool_clock` | `(p_seller uuid, p_last_activity timestamptz, p_next_scheduled timestamptz) returns timestamptz` | the later of the two, or the activity when there is no scheduled date | `D2`, `Q5` |
| `crm_cooling_until` | `(p_seller uuid) returns timestamptz` | `now() + coalesce(seller.cooling_hours, settings.cooling_hours, 48) hours` | `D1` |

`crm_save_result`, `crm_mark_no_answer` and `crm_claim_leads` call them and store their answers in the columns of 2.3.1, so a read never recomputes a clock and a job never clears one (decision 3).

### 4.34 Functions kept as they are

`crm_directory`, `crm_update_my_contact`, `crm_attendance_punch` (extended in 80 to write `late_minutes`, `early_minutes` and `distance_m` at punch time), `notif_write`, `notif_pending_push`, `remind_contact_request`, `crm_is_owner`, `crm_is_bcast_recipient`, `crm_bcast_sender`. Their signatures and behaviour are unchanged, and `sql/56`'s revoke-then-grant pattern is repeated at the end of every migration that adds a function: `revoke all on function ... from public, anon` then `grant execute ... to authenticated`, and `crm_claim_leads` and `crm_audit_write` granted to nobody.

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
| Closed deals | pipeline sub-tab | all four | `S-DEAL-02.R1` |
| Distribution and reassignment | pipeline sub-tab (owner also has the distribution tab) | T, H, O | `O-DIST-01`, `O-DIST-03`, `O-DIST-04` |
| The team data table | pipeline sub-tab «جدول» | T | `O-DATA-06.R1` |
| Blocked numbers | data sub-tab | H, O | `O-DND-01.R1` |
| The four audit logs | data sub-tab | T (distribution), H (export, settings), O (all four) | `O-AUDIT-02` to `O-AUDIT-05` |
| Freelancer register and statement | data sub-tab | H, O | `O-FREE-01`, `O-FREE-05` |
| Attendance log, office points, work hours, company settings | attendance tab | O | `O-ATT-01`, `O-ATT-02`, `O-ATT-03`, `O-OPS-03.R1` |
| Targets and the two-period comparison | kpi sub-tabs | T, H, O | `O-KPI-06.R1`, `O-KPI-06.R2` |
| Exception list and pool age | overview sub-tab | T, H, O | `O-OVER-03.R1`, `O-OVER-01.R4` |
| Campaign routing mode, priority and caps | labels sub-tab | H, O | `O-PIPE-05.R2` |
| Label routing shares | labels sub-tab | T, H, O | `S-LABEL-03.R1` |

### 5.2 H1 Access and the shell

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Login card (`#screen-login`) | card > form > username, password + eye, submit, message | nothing before submit | submit calls Supabase Auth with `username@crm.local`; then reads `profiles`; `active = false` signs out | n/a | `#login-msg[data-code="err.login_failed"]` shows اسم المستخدم أو الباسورد غلط. and the card stays (`A-AUTH-02.R1`); `err.short_password` refuses before any request (`A-AUTH-02.R2`) |
| Header (`#top`) | brand, search `#q` + `#q-res`, punch, bell `#bell-btn` + `#bell-badge`, language, avatar menu | `profiles`, `notifications` unread count | search reads `leads` from 2 characters (`A-SHELL-01.R1`); a result opens the panel on its tab (`A-SHELL-01.R2`); sign-out clears every `crm*` key except build, lang, theme and empties `#seller` and `#owner` (`A-AUTH-04.R1`, `A-AUTH-04.R2`) | search shows «مفيش نتايج» | n/a |
| My account (`#screen-account`) | card > name, phone, email, save | `profiles` | save calls `crm_update_my_contact` | n/a | `err.phone_taken` shows الرقم ده مستخدم على حساب تاني (`A-SHELL-02.R1`) |
| Install row | row > text + button | `display-mode` | hides when standalone (`A-SHELL-06.R1`) | row absent | n/a |
| Update notice | banner | `CRM_BUILD` vs stored | reloads once on a mismatch (`A-SHELL-07.R1`) | absent | n/a |
| Crash screen | `#fatal` | the thrown error | lands the user on the pipeline with a toast (`A-SHELL-08.R1`) | n/a | the message names the failure |

### 5.3 H2 Working the pipeline

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Pipeline (`#screen-pipeline`) | tabs `[data-sub]` > toolbar (count, filter, label picker) > `table#lead-table` > `tr[data-lead]` > panel `#lead-panel` | `crm_lead_page` for the tab, `lead_status`, `labels` | «اسحب سحبة» calls `pull_batch`; «اقفل السحبة» calls `close_batch`; row filter is client-side on name, phone, project (`S-PIPE-07.R1`); label filter reads `labels` only when labels exist (`S-PIPE-08.R1`) | each tab has its own message and never an error card (`S-PIPE-10.R1`, `S-PIPE-11.R2`) | `err.pull_open_batch` replaces «اسحب سحبة» with «اقفل السحبة» (`S-PIPE-01.R4`); `err.close_open_leads` lists the blocking lead names (`S-PIPE-17.R1`); a refused pull leaves the list as it was (`S-PIPE-01.R2`) |
| Batch header | two figures `[data-t="batch-count"]` and `[data-t="owned-count"]` | `crm_lead_page` totals | none | «مفيش ليدز» per figure | n/a (`S-PIPE-04.R2`) |
| Row (`tr[data-lead]`) | name, phone, project, last call, attempt count, pull count, chips `[data-chip]` | `leads`, `lead_state`, `lead_labels` | «مردش» calls `crm_mark_no_answer`; the 8 second undo calls `crm_void_attempt` (`S-PIPE-06.R1`, `S-PIPE-06.R3`) | n/a | `err.second_no_answer` unticks and says why (`S-PIPE-06.R2`) |
| Lead panel (`#lead-panel`) | eight boxes `[data-box]`, each a `fieldset` with a title, the result picker `[data-f="result"]`, «سجّل» `[data-act="save-result"]` | `leads`, `lead_state`, `meetings`, `lead_cil`, `attempts`, `lead_labels`, `freelancers` | «سجّل» calls `crm_save_result`; «اتصال» and «واتساب» write nothing and set the remembered channel (`S-LEAD-15.R1`, `S-LEAD-15.R3`, `S-LEAD-16.R1`); DND tick calls `crm_save_result` with `p_dnc` (`S-LEAD-14.R1`) | an empty box keeps its title and shows a dash per field (`A-UI-07.R1`) | `err.callback_required` (`S-LEAD-04.R2`); `err.meeting_required`; `err.stale_save` (`O-PERF-03.R1`); `err.label_edit` on the label control (`S-LEAD-19.R2`); a failed save keeps the panel and the typed note (`O-PERF-04.R1`) |
| Add client (`#dlg-add-lead`) | dialog > name, phone, project, source text, source seller, source campaign, freelancer, labels, optional result + time | `profiles` (source sellers), `labels`, `freelancers` | «حفظ» calls `crm_add_lead` | n/a | `err.dup_phone` shows موجود بالفعل and creates nothing (`S-PIPE-14.R2`) |
| Call history (`[data-box="history"]`) | list grouped by batch, newest batch first | `attempts` | none | «مفيش مكالمات» | n/a (`S-LEAD-13.R3`) |
| CIL box | question, mail text, photo, «CIL اتبعت» | `lead_cil` | photo upload to the `cil` bucket, then a direct `lead_cil` update | unmarked chip | n/a (`S-LEAD-12.R2`) |
| Roleplay | list, add form, delete | `roleplays` | insert, delete | «مفيش رول بلاي» | delete hidden for a non-author non-manager (`S-LEAD-18.R2`) |
| Resale form from the lead | the same form as the resale screen, opened from «ريسيل» | `resale_units` | `resale_units` insert, then `resale_interests` insert | n/a | n/a (`S-RESALE-02.R1`, `S-RESALE-03.R1`) |
| Sale form (`#dlg-sale`) | amount, unit, date, closing seller, split (read-only for a seller), the five figures | `sales`, `leads`, `resale_units` | «سجّل البيعة» calls `crm_create_sale`; the split control calls `crm_set_sale_split` and only renders for the owner and the head of sales | n/a | `err.second_sale` (`S-DEAL-01.R1`); `err.split_not_yours` (`S-DEAL-01.R2`) |
| Closed deals (`#sub-closed`) | table newest first > row > correction form | `sales` | corrections call `crm_update_sale`; the split calls `crm_set_sale_split` | «مفيش بيعات» | the source seller is text, never an input (`D3`, `S-DEAL-02.R1`) |

### 5.4 H3 Calendar and notifications

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Calendar (`#screen-calendar`) | month/week switch, title, grid, day list `#cal-day` | `meetings` and `lead_state.callback_at` inside the visible range only | a press on a day or an event opens the panel on its tab (`S-CAL-03.R1`) | «مفيش مواعيد» | n/a (`S-CAL-01.R2`) |
| Day list (`#cal-day`) | the same `[data-box]` declaration in `read` mode | the day's meetings with their details | none | «مفيش» | n/a (`S-CAL-06.R1`, `A-UI-06.R1`) |
| Seller picker | select | `profiles` by scope | reloads the range | n/a | a team lead sees their team and themselves only (`S-CAL-05.R1`) |
| Notifications (`#screen-notifs`) | list newest first, «علّم الكل مقروء» | `notifications` | mark all read is a direct update of `read_at` | «مفيش إشعارات» | n/a (`S-NOTIF-02.R1`) |
| Switches (`#notif-settings`) | one row per event in the role's list, each a switch | `notification_events`, `notification_settings`, `settings.notification_defaults` | save is a direct `notification_settings` write, reverted on failure | n/a | a failed save reverts and says so (`S-NOTIF-03.R2`) |
| Reminder popup | `#reminder` | device state | snooze and dismiss write device state | absent | n/a (`S-NOTIF-05.R2`) |

### 5.5 H4 Resale and team coordination

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Units (`#screen-resale`) | filter > list > card > photos > interested clients | `resale_units`, `resale_unit_owner`, `resale_interests` | status change is a direct `resale_units` update | «مفيش وحدات» | n/a (`S-RESALE-01.R1`, `S-RESALE-05.R1`) |
| Unit form (`#dlg-unit`) | fields, photos, save | nothing | `resale_units` insert; the code comes back from the server | n/a | n/a (`S-RESALE-02.R3`) |
| Unit card | code, price, remaining, owner block | `resale_units`, `resale_unit_owner` | «اطلب رقم المالك» inserts a `contact_requests` row | owner block hidden | the number stays hidden until a decision (`S-REQ-02.R1`) |
| Requests (`#screen-requests`) | three lists with counts, decide buttons | `contact_requests` | decide calls `crm_decide_request`; remind calls `remind_contact_request` | each list says it is empty (`S-REQ-01.R1`) | `err.second_decision` (`S-REQ-02.R2`) |
| Broadcasts (`#screen-bcast`) | composer, sent list with read marks | `broadcasts`, `broadcast_recipients` | send calls `crm_send_broadcast` | «مفيش برودكاست» | `err.bcast_empty`, `err.bcast_no_pick` (`S-BCAST-01.R1`) |

### 5.6 H5 Labels, knowledge and tools

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Labels (`#screen-labels`) | list with counts, create, rename, delete, shares | `labels`, `lead_labels`, `routing` | create, rename, delete are direct writes; the delete is one transaction (a `before delete` trigger removes the links and the routing rows); shares save to `routing` with `is_campaign = false` | «مفيش ليبلز» | shares that do not sum to 100 are refused before the write (`S-LABEL-03.R2`) |
| Campaign routing | mode, priority, caps | `routing` with `is_campaign = true` | `crm_settings_update`-style write guarded by the trigger of 3.2.2 | n/a | `err.split_not_yours` for a team lead (`O-PIPE-05.R2`) |
| Campaign upload | file or paste, mapping, report | `labels`, `lists` | `crm_import_rows` | n/a | `err.import_no_phone` (`O-IMPORT-02.R2`) |
| Knowledge map | map, pin list, sections | `map_points`, `knowledge_pages`, `knowledge_files` | add pin is a direct insert for staff | «مفيش» per node (`S-KNOW-02.R1`) | no add control for a seller (`S-KNOW-03.R1`) |
| ROI (`#screen-tools`) | inputs, year table, results | device storage only | none | zeros | n/a (`S-TOOLS-01.R1`) |

### 5.7 H6 Management views and reporting

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| Overview (`#screen-overview`) | four figures, open batches and owned leads as two figures, team roll-up, five newest leads, pool age | `crm_overview` | none | a zero figure, never a blank (`O-KPI-05.R3`) | n/a (`O-OVER-01.R1`) |
| KPI (`#screen-kpi`) | range picker, per-seller table, company column, funnel, mix | `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix` | range change reloads | zeros per seller, never a missing row (`O-KPI-05.R3`) | n/a (`O-KPI-01.R1`) |
| Targets | month, scope, three metrics, actual and share | `targets` | `crm_target_upsert` | «مفيش تارجت» | n/a (`O-KPI-06.R1`) |
| Data (`#screen-data`) | filter bar, column picker, table, pager, saved filters, export | `crm_data_page` | export calls `crm_audit_write` with kind `export` then writes the file | «مفيش نتايج» with the filter count (`O-DATA-01.R1`) | an export holds only what the exporter may see (`O-DATA-04.R4`) |
| Blocked numbers | list with reason, who and when, lift | `suppression`, `leads` | lift calls `crm_lift_block` | «مفيش أرقام محظورة» | `err.seller_cannot_lift` (`O-DND-01.R2`) |
| Audit | kind switch, list, filters by person and date | `crm_audit_page`, `crm_lead_trail` | none | «مفيش» per kind | each kind visible only to its audience (3.2.5) |
| Freelancers | register list, term editor, statement per period, mark paid | `freelancers`, `crm_freelancer_statement` | `crm_freelancer_save`, `crm_freelancer_payout`, `crm_freelancer_payout_paid` | «مفيش فريلانسرز» | `err.freelancer_is_user` (`O-FREE-06.R1`) |
| Import (`#screen-import`) | list form, file, mapping, paste, report | `lists`, `labels` | `crm_import_rows` per 500 rows | n/a | `err.import_no_phone` |
| Distribution (`#screen-dist`) | buckets with counts, select all, seller picker, load figures | `leads`, `profiles`, `crm_lead_page` | handover calls `crm_distribute`; return calls `crm_release_lead` | each bucket says it is empty (`O-DIST-01.R1`) | `err.over_cap` names the cap (`O-DIST-06.R1`) |
| Reassignment | seller picker, ticks, reason, count | `leads`, `profiles` | `crm_reassign` | n/a | `err.not_my_team`; a move that would leave two owners is refused (`O-DIST-03.R2`) |
| Exception list | five cases with counts | `crm_exceptions` | opens the rows behind a case | each case says it is empty (`O-OVER-03.R1`) | n/a |
| Settings | company hours, holidays, batch size, caps, periods, notification defaults | `settings` | `crm_settings_update` | n/a | per-column role refusal of 4.27 |

### 5.8 H7 intake, H8 people

| Screen | Component tree | Reads | Actions, and the function each calls | Empty state | Refusal state |
| --- | --- | --- | --- | --- | --- |
| List report | per list: leads, called, answered, meetings, held, sales, cost per sale | `crm_list_report` | none | zeros | n/a (`O-IMPORT-05.R1`) |
| Owner add-client | as the seller's dialog plus an assigned seller | `profiles`, `labels` | `crm_add_lead` with `p_assign_to` | n/a | `err.over_cap` (`O-IMPORT-04.R1`) |
| Users (`#screen-users`) | list, new user, edit, disable, delete, phone history, org chart | `profiles`, `profile_phone_history` | `admin-users` edge function for create, delete and reset; `profiles` update for the rest; delete calls `crm_account_delete` | «مفيش» | a self-delete and an owner delete are refused (`O-USERS-03.R1`) |
| Attendance log | range or day, per user, last movement | `attendance` | none | «مفيش حضور» | n/a (`O-ATT-01.R1`) |
| Punch button | button in the header | `attendance`, `office_points` | `crm_attendance_punch` | «تسجيل حضور» | `err.outside_radius` with the distance (`O-ATT-02.R2`); `err.location_unreadable` (`S-ATT-01.R2`) |

### 5.9 The box declaration

`js/panel.js` exports one array. The seller panel renders it in `edit` mode, the manager lead view and the calendar day list render it in `read` mode, and the order is the array order (`A-UI-01.R1`, `A-UI-02.R1`, `A-UI-06.R1`, decision 14).

| # | Box id | Title (ar) | Fields | `showsFor` | Codes |
| --- | --- | --- | --- | --- | --- |
| 1 | `lead_info` | بيانات الليد | `full_name`, `phone_e164`, `source_text`, `source_seller`, `source_campaign`, `logged_by`, `freelancer`, `labels` (all read only) | always | `D8`, `S-PIPE-14.R3`, `O-FREE-02.R1` |
| 2 | `result` | النتيجة | `status_code` picker, `is_dnc` tick | `['*']`: every result, because the picker never hides on a lead the seller owns, in a batch or not | `A-UI-03.R1`, `S-PIPE-22.R2` |
| 3 | `interest` | الاهتمام | `budget_band`, `budget_other`, `payment_type`, `down_payment_code`, `down_payment_other`, `interest_type`, `interest_area` | `interested`, `meeting_set`, `future_potential` | `S-LEAD-04.R1`, `S-LEAD-11.R1` |
| 4 | `cil` | CIL | `needs_cil`, the mail text, `photo_path`, «CIL اتبعت» | `interested`, `meeting_set` | `S-LEAD-12.R1`, `S-LEAD-12.R2` |
| 5 | `when` | المتابعة for a follow-up, الميتنج for a meeting commitment (one slot, the title follows the result) | `callback_at` or `scheduled_at` | `interested`, `meeting_set` | `S-LEAD-04.R1`, `A-UI-04.R1`, `A-UI-02.R1` |
| 6 | `meeting` | تفاصيل الميتنج | three labelled rows under the time: who (`approach_code`, `developer_name`), what (`project_name`, `place_code`), the outcome (`direct_sales_name`, `feedback`) | `meeting_set`, and after a held meeting | `A-UI-05.R1`, `S-LEAD-17.R1` |
| 7 | `note` | الملاحظة | `note` | always | `S-LEAD-01.R1`, `S-LEAD-08.R1` |
| 8 | `history` | تاريخ المكالمات | the attempts grouped by batch, newest batch first | always | `S-LEAD-13.R3` |

Rules the declaration carries: a box the result asks for stays on screen when empty, with a dash per field (`A-UI-07.R1`); the required field of the chosen result and «سجّل» sit inside the first screen of a phone panel, which the order above gives because box 5 (the time the result requires) is the fifth block and box 7 (the note) comes after it (`A-UI-04.R1`); the row's chips (`[data-chip="result"]`, `dnd`, `cil`, `label:*`) sit together in one cell (`A-UI-08.R1`); `history` renders in `read` mode on the calendar day list as a count, not a list, so the day list stays one screen.

The panel is a renderer, not a form: adding a field to a box is one line in the array, and a box that shows for a ninth result is one entry in `showsFor` (`D4`, `D8`).

---

## 6. The flows

Each step names the function or the read. The codes are the acceptance.

### 6.1 The pull and its batch (`S-PIPE-01`, `S-PIPE-02`, `S-PIPE-03`, `S-PIPE-16`, `S-PIPE-17`, `S-PIPE-19`, `D1`, `D2`, `D5`, `O-DIST-06.R1`, `O-PERF-02.R1`)

1. The seller presses «اسحب سحبة». The app calls `pull_batch()` with no seller argument (`S-PIPE-01.R1`).
2. `pull_batch` reads `auth.uid()`, the caller's `profiles` row and any open `batches` row. An open batch raises `refused:pull_open_batch` (`S-PIPE-01.R4`).
3. It counts the caller's owned leads against `coalesce(profiles.load_cap, settings.load_cap)` and raises `refused:over_cap` at the cap (`O-DIST-06.R1`).
4. It reads `settings.batch_size` (10 until changed) and selects candidates from the pool: `owner_id is null`, not `is_dnc`, not suppressed, `cooling_until` in the past, rolling attempt count under `settings.attempt_cap`, `for update skip locked`, ordered by `entered_at`, limited to the size (`D1`, `D2`, `S-PIPE-20.R5`).
5. It inserts the `batches` row and the `batch_leads` rows, then calls `crm_claim_leads` for the selected set, which writes the owner, adds one pull each and clears the pool flag in one statement (`D5`, `O-PERF-02.R1`, `S-PIPE-19.R1`).
6. It returns the leads. The batch tab paints `[data-t="batch-count"]` from the batch and `[data-t="owned-count"]` from `crm_lead_page`'s total, as two figures (`S-PIPE-04.R2`).
7. The tab shows the open batch's leads unioned with the seller's owned leads that have no result, newest first, 300 at a time with `[data-act="load-more"]` (`S-PIPE-04.R1`).
8. «اقفل السحبة» calls `close_batch(p_batch_id)`. It refuses with the names of the leads that have neither a result nor an attempt, `no_answer` counted as worked (`S-PIPE-17.R1`).
9. On success it writes `batch_leads.closed_at` and `batch_leads.result`, releases through `crm_release_lead` every lead `D4` releases, and sets `batches.status = 'closed'` in the same transaction (`S-PIPE-03.R1`, `S-PIPE-03.R3`, `S-PIPE-15.R1`).

### 6.2 The call and the result (`S-LEAD-10`, `S-LEAD-15.R3`, `S-PIPE-06`, `S-LEAD-01` to `S-LEAD-09`, `D4`, `D8`)

1. The seller opens a row. `renderPanel` paints the eight boxes in the declared order and hides the ones `showsFor` excludes (`A-UI-01.R1`, `A-UI-02.R1`, `A-UI-03.R1`).
2. بيانات الليد shows name, phone, source text, source seller, source campaign, logged by, freelancer and labels, all read only (`S-PIPE-14.R3`, `D3`, `O-FREE-02.R1`).
3. «اتصال» opens a `tel:` link and «واتساب» opens `wa.me`. Neither writes anything; the app remembers the last one pressed (`S-LEAD-15.R1`, `S-LEAD-15.R3`, `S-LEAD-16.R1`).
4. The seller picks a result. The picker repaints the boxes for that result's `showsFor` and leaves the others hidden (`S-LEAD-02.R1` to `S-LEAD-09.R1`).
5. «سجّل» calls `crm_save_result` with the fields, the channel and `p_expected_updated_at`. The function checks scope, the cap and the clock, calls `crm_lead_result_routing`, then writes the state, the attempt, the meeting, the DND flag and the suppression row in one transaction (`S-LEAD-10.R1`, `S-PIPE-03.R3`).
6. `crm_lead_result_routing` reads `lead_status.behaviour`: `keep` leaves the lead with the seller and restarts the clock, `return` calls `crm_release_lead`, `block` does both and inserts the suppression row (`S-PIPE-15.R2`, `D4`).
7. A meeting result upserts the one `meetings` row, never a second (`S-LEAD-05.R1`, `S-LEAD-05.R3`).
8. The app closes the panel and toasts «اتسجل» (`S-LEAD-10.R2`).
9. «مردش» from the row calls `crm_mark_no_answer`, which writes the attempt, releases the lead and sets the cooling, and offers the 8 second undo; the undo calls `crm_void_attempt`, which is open for two minutes and for the caller only (`S-PIPE-06.R1`, `S-PIPE-06.R2`, `S-PIPE-06.R3`, `S-PIPE-18.R1`).
10. A lead the seller added by hand has no batch and still shows the result box and its picker (`A-UI-03.R1`, `S-PIPE-22.R2`).

### 6.3 The follow-up and its clock (`S-PIPE-11`, `S-LEAD-04`, `S-PIPE-22`, `D2`, `S-NOTIF-05`, `Q5`)

1. Saving follow-up with no next-call time raises `refused:callback_required` and writes nothing (`S-LEAD-04.R2`).
2. The follow-up tab reads `lead_state` where `status_code = 'interested'` ordered by `callback_at`, most overdue first, and shows the due today, late and coming counts above the list (`S-PIPE-11.R1`, `S-PIPE-11.R3`).
3. The reminder pops inside its window while the app is open, once per event, with snooze and dismiss; a window that passed while the app was closed is not replayed (`S-NOTIF-05.R1`, `S-NOTIF-05.R2`).
4. The lead's `pool_clock_at` is the later of the last attempt, the last saved result, the next callback and the next meeting, written by `crm_save_result` (`D2`, `Q5`).
5. `crm_pool_sweep` runs every 15 minutes, selects leads whose `private_pool_until` has passed, and releases each through `crm_release_lead` with `pool_flag = true` (`S-PIPE-22.R1`).
6. The first seller who pulls it takes it through `crm_claim_leads`, the previous seller stays in `lead_events`, and `source_*` is untouched (`S-PIPE-22.R1`, `S-PIPE-22.R3`, `D3`).
7. A lead that returns to the pool goes back at جديد, keeps its unit link, and keeps only its block (`S-PIPE-15.R3`, `D4`, `D6`).

### 6.4 Meeting, held, sale, and the freelancer's five figures (`S-LEAD-05`, `S-LEAD-17`, `S-CAL-06`, `S-DEAL-01`, `S-DEAL-02`, `O-FREE-03.R1`, `O-FREE-04.R1`, `M5`, `M8`, `Q2`, `D9`)

1. Meeting commitment requires the time and upserts the meeting in the same save (`S-LEAD-05.R1`).
2. The detail fields stay locked until «الميتنج تم» is ticked; then they save onto the meeting columns and appear in the calendar day list under the event (`S-LEAD-17.R1`, `S-LEAD-17.R2`, `S-CAL-06.R1`).
3. Marking it held moves the lead into the held-meetings tab, one row per lead (`S-PIPE-13.R1`, `M5`).
4. «سجّل البيعة» calls `crm_create_sale(p_lead_id, p_unit_id, p_amount, p_sale_date)`. It refuses a second sale on the same lead (`S-DEAL-01.R1`).
5. It copies `closing_seller_id = the lead's owner`, `source_seller_id = leads.source_seller_id`, and, when the lead carries a freelancer, `freelancer_id`, `freelancer_term_kind` and `freelancer_term_value` as the register holds them at that moment (`D3`, `O-FREE-03.R1`, `O-FREE-04.R1`).
6. It computes `commission_closing = crm_sale_commission(amount, split_pct_closing)` and `commission_source = crm_sale_commission(amount, split_pct_source)` from the split stored on the sale, defaulting to 100/0 (`S-DEAL-01.R2`).
7. It computes `freelancer_commission = case when term_kind = 'pct' then crm_sale_commission(amount, term_value) else term_value end`, as its own amount, reducing neither commission and not part of the split (`O-FREE-03.R1`).
8. It returns the five figures: amount, `commission_closing`, the split pair, `freelancer_commission`, and `net_company = amount - commission_closing - commission_source - freelancer_commission`. The sale form paints them and the arithmetic between them (`O-FREE-03.R1`).
9. The owner or the head of sales changes the split through `crm_set_sale_split`, before or after the save, alone; every change writes `sale_split_history` and a `lead_events` row (`S-DEAL-01.R2`, `S-DEAL-02.R2`, `Q2`).
10. The closed-deals tab corrects the sale through `crm_update_sale`, which cannot move the source seller or the freelancer (`S-DEAL-02.R1`, `O-FREE-04.R1`).
11. `crm_freelancer_statement` derives the period's lines and the paid marks; `crm_freelancer_payout` claims the unpaid lines into a payout row; `crm_freelancer_payout_paid` marks it paid with who and when (`O-FREE-05.R1`).

### 6.5 Distribution and reassignment (`O-DIST-01` to `O-DIST-06`, `S-PIPE-21`, `D5`, `O-AUDIT-04`, `Q3`)

1. The distribution screen reads the pool buckets from `crm_lead_page` with the cooling predicate and shows each seller's load as three figures: owned leads, open batches, late follow-ups (`O-DIST-01.R1`, `O-DIST-05.R1`).
2. Handing selected leads calls `crm_distribute`, which checks scope and the cap, then `crm_claim_leads`, then writes one `distribution` audit row (`O-DIST-02.R1`, `D5`, `O-AUDIT-04.R1`).
3. A seller at or over the cap receives nothing from any path; the refusal names the cap (`O-DIST-06.R1`, `Q3`).
4. Returning selected leads calls `crm_release_lead` per lead: owner cleared, result to جديد, callback cleared, open batch row closed, previous seller notified, meeting kept, unit link kept (`O-DIST-02.R2`, `D6`).
5. Reassignment calls `crm_reassign`, which shows the count before it runs, records the reason, refuses a move that would leave a lead with two owners, and moves the leads in one transaction (`O-DIST-03.R1`, `O-DIST-03.R2`).
6. A team lead's move outside their team is refused with `refused:not_my_team`; the head of sales and the owner move anywhere (`O-DIST-04.R1`, `S-PIPE-21.R1`).
7. A handover that pushes a seller far above their team's load warns and still runs when confirmed (`S-PIPE-21.R3`).

### 6.6 Resale and the owner's number (`S-RESALE`, `S-REQ`, `D6`)

1. The seller picks «ريسيل» in the panel and saves the unit from the form inside the lead, with no review step (`S-LEAD-07.R1`, `S-RESALE-02.R1`).
2. The code comes back from the server, so two simultaneous saves get two codes (`S-RESALE-02.R3`).
3. The save links the lead as an interested client through `resale_interests` (`S-RESALE-03.R1`, `D6`).
4. «اطلب رقم المالك» inserts a `contact_requests` row and the number stays hidden (`S-REQ-01.R1`, `S-REQ-02.R1`).
5. The lister decides, whatever their role, or any staff member in scope, through `crm_decide_request`, which records the author and the time and refuses a second decision (`S-REQ-02.R1`, `S-REQ-02.R2`).
6. The link survives a change of owner, a reset to جديد and a return to the pool, and the card names whoever holds the lead now (`D6`).

### 6.7 Notifications (`S-NOTIF-01` to `S-NOTIF-05`)

1. `trg_notif_lead` writes a notice when a lead is assigned outside a pull and one when a lead is taken away, and writes nothing for a pull (`S-NOTIF-01.R1`, `sql/54`).
2. A request, a broadcast, a label change and a meeting soon write through `notif_write` (`S-NOTIF-01.R1`).
3. The bell and the rail badge read the unread count; «علّم الكل مقروء» writes `read_at` (`S-NOTIF-01.R1`, `S-NOTIF-02.R1`).
4. Each role's switch list is a filter over `notification_events`, and the owner's list is the manager set plus the owner events (`S-NOTIF-03.R1`).
5. A switch saves on the account immediately and reverts on failure (`S-NOTIF-03.R2`, `S-NOTIF-03.R5`).
6. The push sender reads `notifications` where `pushed_at is null`, joins `push_subscriptions` and `notification_settings`, sends, and stamps `pushed_at` (`S-NOTIF-04.R1`, `S-NOTIF-04.R2`).

### 6.8 Reporting (`M1` to `M9`, `O-OVER`, `O-KPI`, `O-DATA`)

1. The range is Cairo time, inclusive of both days; today starts at midnight and the 7 and 30 day windows count back from now (`O-KPI-01.R1`).
2. Each figure is computed by the function that owns its definition, on the date `M1` to `M9` gives it: `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix` (`M1` to `M9`).
3. Voided attempts are excluded by the `voided = false` predicate in every one of those functions (`M1`, `O-KPI-02.R2`).
4. The company total is distinct and the seller rows are their own column, never added and never used to check each other (`M6`, `O-KPI-01.R3`).
5. A rate is one numerator and one denominator from one range (`M7`, `O-KPI-03.R1`).
6. The data table sends every filter to `crm_data_page`, which applies them together and returns the true count (`O-DATA-01.R1`, `O-DATA-01.R2`).
7. The export reads the filtered rows, not the page, writes a UTF-8 BOM and the Arabic header, neutralises a leading `=`, `+`, `-`, `@` or tab, and calls `crm_audit_write` with kind `export` before the file is written (`O-DATA-04.R1` to `O-DATA-04.R4`, `O-AUDIT-03.R1`).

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
| `A-AUTH-08.R1` | none | `as(sellerA)` select `leads`, `attempts`, `meetings` for a lead of sellerB | 0 rows from each |
| `A-AUTH-08.R2` | none | `as(role)` write every matrix cell marked no, and every own cell on another seller's row | each refused with `42501` or `P0001`; the yes cells succeed |

### 7.2 A-SHELL (`e2e/21-shell.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `A-SHELL-01.R1` | `#q`, `#q-res [data-lead]` | type 2 characters of a lead's name | the lead listed with its phone; `as(seller)` never returns another seller's lead |
| `A-SHELL-01.R2` | `#q-res [data-lead]` | click the first result | `#lead-panel[data-lead]` visible and the owning `[data-sub]` marked |
| `A-SHELL-02.R1` | `#screen-account [data-f="phone"]`, `[data-act="save"]` | save a phone another account holds | `data-code="err.phone_taken"`, `db.profiles` unchanged |
| `A-SHELL-02.R2` | same | save `01012345678` | `db.profiles.phone_e164 = '+201012345678'` |
| `A-SHELL-03.R1` | `html[data-theme]` | reload with dark stored | attribute present at first paint, no light frame in a screenshot |
| `A-SHELL-04.R1` | `#screen-pipeline`, `#screen-calendar`, `#screen-notifs` | switch to EN | no Arabic character in the text, allow-list excluded; back to AR, no Latin word outside the allow-list |
| `A-SHELL-04.R2` | `html[lang]`, `html[dir]` | switch, reload | `en`/`ltr` preserved |
| `A-SHELL-05.R1` | every management screen | run the leak check on each, both languages | zero leaks per screen |
| `A-SHELL-06.R1` | `[data-t="install-row"]` | emulate `display-mode: standalone` | row absent |
| `A-SHELL-07.R1` | `window.CRM_BUILD` | assert the three stamps are equal, then deploy a bumped copy | exactly one reload, new stamp shown |
| `A-SHELL-08.R1` | `#toast` | make a tab throw | toast shown, rail usable, pipeline open |
| `A-SHELL-09.R1` | `[data-box="note"] [data-f="note"]` | type, leave, return | value restored; after sign-out absent; a lead the user lost at next load absent; a 31 day old draft absent (clock) |
| `A-SHELL-10.R1` | `[data-t="time"]`, `#cal-day` | save at 23:30 Cairo with the device in UTC | the same Cairo day and time on the panel, the row and the day list |

### 7.3 A-UI (`e2e/22-ui.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `A-UI-01.R1` | `#lead-panel [data-box]`, `[data-f]` | open a follow-up lead | every field inside exactly one box, no field outside except name, chips and «سجّل» |
| `A-UI-02.R1` | `#lead-panel [data-box]` | open a follow-up lead and a meeting lead | the same order of titles in both; الاهتمام above الملاحظة in both |
| `A-UI-03.R1` | `[data-box="result"]`, `[data-f="result"]` | a new lead, then switch to follow-up, then open a self-added lead | `new` shows بيانات الليد, النتيجة, الملاحظة; follow-up adds الاهتمام, CIL, المتابعة in place; the picker present on the self-added lead |
| `A-UI-04.R1` | `[data-box="when"]`, `[data-act="save-result"]` | open a follow-up lead and a meeting lead at 390x844 | both inside the first viewport, no scroll |
| `A-UI-05.R1` | `[data-box="meeting"] [data-row]` | open a held meeting | three labelled rows in order who, what, the outcome, feedback last |
| `A-UI-06.R1` | `[data-box]` on the manager view and `#cal-day` | compare titles and labels across the three surfaces | identical strings in both languages |
| `A-UI-07.R1` | `[data-box="interest"]` | open a follow-up lead with no budget | box present with a dash per empty field, panel height unchanged |
| `A-UI-08.R1` | `tr[data-lead] [data-chip]` | open a lead with a result, DND and two labels | four chips in one cell, one line of text on the row |

### 7.4 S-PIPE (`e2e/23-pipe.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-PIPE-01.R1` | `[data-act="pull"]` | click as a seller | `db.batches` one open row for that seller, `db.batch_leads` count = size, `db.leads.owner_id` = the seller, `pull_count` +1 each; no blocked, cooling or over-cap lead among them |
| `S-PIPE-01.R2` | `#toast`, `table#lead-table` | force a refused pull | `data-code` shown, row count unchanged |
| `S-PIPE-01.R3` | `[data-t="batch-count"]` | pool of 6, size 10, pull | batch of 6, `db.batches.size = 6` |
| `S-PIPE-01.R4` | `[data-act="pull"]` | pull with a batch open | control reads «اقفل السحبة»; a forced `pull_batch` raises `err.pull_open_batch` |
| `S-PIPE-02.R1` | `[data-t="batch-count"]`, `[data-act="close-batch"]` | open a batch | «سحبة N ليد» and the close control visible |
| `S-PIPE-03.R1` | `[data-act="close-batch"]` | confirm | empty state, released leads unowned, `db.batches.status = 'closed'`, a new pull possible |
| `S-PIPE-03.R3` | none | force a failure inside the close (a trigger that raises on the third lead) | `db.batches.status` still `open`, `db.batch_leads` count unchanged |
| `S-PIPE-04.R1` | `[data-act="load-more"]` | a seller with 320 owned leads | 300 rows, then the rest; a follow-up lead absent from the batch tab and present in its own |
| `S-PIPE-04.R2` | `[data-t="batch-count"]`, `[data-t="owned-count"]` | batch of 10, 40 owned | 10 and 40 as two figures with their own labels |
| `S-PIPE-05.R1` | `[data-chip="dnd"]` | open a DND lead | chip with its reason in the row |
| `S-PIPE-05.R2` | `[data-chip="cil"]` | before and after «CIL اتبعت» | unmarked then marked |
| `S-PIPE-05.R3` | `tr[data-lead]` | open the batch | name, phone, project, last call, attempt count, pull count on the row |
| `S-PIPE-05.R4` | `tr[data-lead] [data-chip="dnd"]` | a manager sets DND, the seller reloads the tab | chip present after the reload only |
| `S-PIPE-06.R1` | `[data-act="no-answer"]`, `[data-act="undo"]` | tick then undo within 8 s | `db.attempts.voided = true`, `attempt_count` back, tick cleared |
| `S-PIPE-06.R2` | `[data-act="no-answer"]` | twice in one batch, then a new batch | second refused `err.second_no_answer`; the new batch accepts one |
| `S-PIPE-06.R3` | none | `as(sellerB)` void sellerA's attempt, then one older than 2 min | both `err.undo_window` or `err.not_yours`, `db.attempts.voided` unchanged |
| `S-PIPE-07.R1` | `[data-t="row-filter"]` | type a phone fragment in mixed case | only matching rows, count matches |
| `S-PIPE-08.R1` | `[data-t="label-filter"]` | with labels and without | picker absent with no labels; picking one filters, «كل الليبلز» restores |
| `S-PIPE-09.R1` | `[data-sub="campaign"]` | a lead with a campaign label and no open batch | listed with its campaign name |
| `S-PIPE-10.R1` | `[data-sub="future"]` | open with and without future leads | rows or the empty message, never an error card |
| `S-PIPE-10.R2` | `[data-f="future_note"]` | type, save, reopen | `db.leads.future_note` holds it |
| `S-PIPE-11.R1` | `[data-sub="follow"] tr[data-lead]` | two leads, one overdue | overdue first, then by `callback_at` |
| `S-PIPE-11.R2` | `[data-sub="follow"]` | open with none | empty message, no error card |
| `S-PIPE-11.R3` | `[data-t="due-today"]`, `[data-t="late"]`, `[data-t="coming"]` | open the tab | the three counts equal the rows behind them and change with the clock |
| `S-PIPE-12.R1` | `[data-sub="meeting"]` | two meetings, one with no time | ordered by time, unknown last, one row per lead |
| `S-PIPE-13.R1` | `[data-sub="held"]` | mark a meeting held | one row with its details and result, newest first |
| `S-PIPE-14.R1` | `#dlg-add-lead` | add with name, phone, source text and a follow-up result | row present at once, in the follow-up tab, `db.leads.source_text` as typed, `owner_id` = the seller |
| `S-PIPE-14.R2` | `#dlg-add-lead [data-t="err"]` | add an existing phone | `data-code="err.dup_phone"`, dialog open, `db.leads` count unchanged |
| `S-PIPE-14.R3` | `[data-box="lead_info"] [data-f="logged_by"]` | add by hand, then import | the adder's name, then the importer's name; no input on the field; changing the source leaves it |
| `S-PIPE-15.R1` | `[data-sub]`, `db.leads.owner_id` | save each of the eight results | keep results stay in their tab; the other five release at the save |
| `S-PIPE-15.R2` | `db.leads`, `db.suppression` | save «مش مهتم» | unowned, `is_dnc`, one suppression row, not pullable until lifted |
| `S-PIPE-15.R3` | `[data-chip="result"]`, unit card | release a lead with a unit | result «جديد», unit card still lists the lead with its new holder |
| `S-PIPE-16.R1` | `[data-act="pull"]` | a fresh install | batch of 10; a seller and a team lead have no control that changes the size |
| `S-PIPE-16.R2` | settings batch size | set 8, then pull from two sellers | both pull 8; a batch opened before keeps its size; a team lead's write refused; `db.audit_log` one `settings` row |
| `S-PIPE-17.R1` | `[data-act="close-batch"]`, `[data-t="blocking"]` | one untouched lead | refused `err.close_open_leads` with that lead named; all worked, no-answers included, closes |
| `S-PIPE-17.R2` | `[data-box="history"]` | pull a lead twice | two groups, the first batch's attempts readable, neither overwritten; `db.batch_leads.result` per batch |
| `S-PIPE-18.R1` | `[data-act="no-answer"]` | record a no-answer | `owner_id` null, result «جديد», `db.attempts` one row, `cooling_until` in the future, absent from the pool count |
| `S-PIPE-18.R2` | `[data-act="pull"]` | pull after cooling ends, as another seller and as the same one | the lead appears in either batch |
| `S-PIPE-19.R1` | none | pull, distribute, reassign | `db.leads.pull_count` +1 for each of the three |
| `S-PIPE-19.R2` | `[data-t="pull-count"]` in each list | open the six tabs, the data table, distribution and the export | the same number in all of them |
| `S-PIPE-20.R1` | none | three attempts in 3 days, then a fourth | fourth refused `err.attempt_cap`, `cooling_until` set |
| `S-PIPE-20.R4` | `db.leads`, distribution screen | a lead whose cooling passed overnight | in the pool, marked ready, no job run |
| `S-PIPE-20.R5` | `[data-t="pool-count"]` | 6 ready and 4 cooling, pull 10 | batch of 6, pool count 6 |
| `S-PIPE-21.R1` | none | the five paths that assign | one owner, one more pull, flag cleared, `source_*` unchanged, no lead with two owners |
| `S-PIPE-21.R2` | `[data-sub="batch"]` | hand a lead to a seller with an open batch | lead in the seller's own list, takes a result, batch count unchanged |
| `S-PIPE-21.R3` | `[data-t="load-warning"]` | hand to a seller at twice the team load | warning shown, confirmed, handover runs |
| `S-PIPE-22.R1` | `db.leads` | a follow-up lead idle 14 days, and one with a callback 3 weeks out | first released and flagged, second still owned until the callback passes; previous seller in `lead_events`, source unchanged |
| `S-PIPE-22.R2` | `[data-sub="follow"]` | seller adds a lead with follow-up | in the tab at once, `private_pool_until` set, `source_text` as typed including empty |
| `S-PIPE-22.R3` | `[data-act="pull"]` | pull a flagged lead | owner is the puller, flag cleared, previous seller in `lead_events`, source unchanged |

### 7.5 S-LEAD (`e2e/24-lead.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-LEAD-01.R1` | `#lead-panel[data-lead]` | open two leads | the first closed, the second with its own boxes |
| `S-LEAD-02.R1` | `[data-box]` | result «جديد» | only note and the DND tick visible, النتيجة present |
| `S-LEAD-03.R1` | `[data-box="note"]`, `db.suppression` | save «مش مهتم» | one suppression row with the status as its reason, lead on the DND list |
| `S-LEAD-04.R1` | `[data-box]` | result follow-up | budget, payment, type, area, CIL, note, المتابعة visible; no meeting, no resale |
| `S-LEAD-04.R2` | `[data-act="save-result"]` | save follow-up with no time | `data-code="err.callback_required"`, `db.lead_state` unchanged |
| `S-LEAD-05.R1` | `[data-f="meeting_at"]`, `#screen-calendar` | save meeting commitment | one `db.meetings` row at that time, lead in the meeting tab, event on the calendar |
| `S-LEAD-05.R2` | `[data-box="meeting"]` | tick «الميتنج تم» | box stays, fields editable |
| `S-LEAD-05.R3` | `db.meetings` | change the time twice | one row carrying the last time |
| `S-LEAD-06.R1` | `[data-box="note"]` | result future interest with no open batch | only the note box, lead reachable in «اهتمام مستقبلي» |
| `S-LEAD-07.R1` | `[data-act="new-unit"]`, `#dlg-unit` | click on a resale result | the same form, saved with no review step, unit in the list with a code |
| `S-LEAD-08.R1` | `[data-box]` | result «رقم غلط» | only the note box |
| `S-LEAD-09.R1` | `[data-f="result"]` | pick «بروكر» | option present, chip shown, lead unowned, on the blocked list |
| `S-LEAD-10.R1` | none | force a failure inside the save | `db.lead_state`, `db.attempts`, `db.meetings` all unchanged |
| `S-LEAD-10.R2` | `#toast`, `tr[data-lead]` | save | panel closed, toast «اتسجل», row repainted |
| `S-LEAD-11.R1` | `[data-f="payment_type"]`, `[data-f="down_payment_code"]` | cash then تقسيط then «أخرى» | picker hidden and cleared on cash; free-text only on «أخرى» |
| `S-LEAD-11.R2` | `[data-f="budget_band"]` | save, reopen | same values |
| `S-LEAD-12.R1` | `[data-f="needs_cil"]` | answer yes, reopen | same answer selected, `db.lead_cil.needs_cil` |
| `S-LEAD-12.R2` | `[data-act="cil-sent"]`, `[data-chip="cil"]` | tick yes, upload a photo, send | mail text offered, photo in the `cil` bucket, chip marked |
| `S-LEAD-13.R1` | `[data-box="history"]` | two attempts, void one | voided absent from the list and from the count |
| `S-LEAD-13.R2` | `[data-t="last-call"]`, `[data-t="last-result"]`, `[data-t="last-update"]` | a save after a call | three different times, the update the newest |
| `S-LEAD-13.R3` | `[data-box="history"] [data-group]` | a lead pulled twice | two groups, newest first, the current group holding only its own attempts |
| `S-LEAD-14.R1` | `[data-f="is_dnc"]` | tick, then force the write to fail | «اتسجل: DND» and the chip; on failure the tick reverts |
| `S-LEAD-14.R2` | `[data-act="pull"]` | a blocked lead in the pool | never handed out |
| `S-LEAD-15.R1` | `[data-act="call"]` | click | `tel:` link with the `+20` number |
| `S-LEAD-15.R3` | `db.attempts` | call then save; whatsapp then save; call without save | channel `call`, then `whatsapp`, then no row at all |
| `S-LEAD-16.R1` | `[data-act="whatsapp"]` | click | `wa.me` opened in a new tab |
| `S-LEAD-17.R1` | `[data-box="meeting"] [data-f]` | before the tick | fields locked with the message |
| `S-LEAD-17.R2` | `[data-f="feedback"]`, `#cal-day` | tick held, save the feedback | `db.meetings.feedback` set, the line under the event |
| `S-LEAD-18.R1` | `[data-act="roleplay-add"]` | save a developer roleplay and a shared one | two rows; the other agent sees it under «رول بلاي مشترك معاك» |
| `S-LEAD-18.R2` | `[data-act="roleplay-del"]` | delete as the author, then as a manager | gone for both sides, the lead and the other roleplays unchanged |
| `S-LEAD-19.R1` | `[data-act="label-add"]` | a manager adds and removes a label | chips repaint without a reload |
| `S-LEAD-19.R2` | `[data-act="label-add"]`, `#toast` | as a seller, then forced | no control; forced write `data-code="err.label_edit"` |
| `S-LEAD-20.R1` | `db.suppression` | save «رقم غلط» | row present, lead never handed out again |
| `S-LEAD-21.R1` | none | save each of the eight results | the state `D4` names for each, and a blocked lead not handed out until lifted |

### 7.6 S-DEAL (`e2e/25-deal.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-DEAL-01.R1` | `#dlg-sale`, `[data-act="save-sale"]` | save a sale, then a second on the same lead | one `db.sales` row; second refused `err.second_sale`; the closed-deals tab shows the same row |
| `S-DEAL-01.R2` | `[data-t="commission-closing"]`, `[data-t="split"]` | set a split as the owner alone, change it as the head of sales | both take effect; two `db.sale_split_history` rows; `db.audit_log`/`lead_events` per change; a team lead and a seller refused `err.split_not_yours` |
| `S-DEAL-02.R1` | `[data-sub="closed"]` | correct the closing seller | the same row changes, `source_seller_id` unchanged and not an input |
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
| `S-NOTIF-03.R1` | `#notif-settings [data-event]` | open as each role | seller and team lead 8 events, the head of sales the manager set, the owner that set plus the owner events, no repeat |
| `S-NOTIF-03.R2` | `[data-event] input` | a switch whose write fails | error shown, switch back to its old state |
| `S-NOTIF-03.R3` | `[data-event]` | open the list | each row carries recipient, priority and whether it needs an action |
| `S-NOTIF-03.R5` | `[data-event] input` | turn one off, sign in on another device | still off; a new account starts on its role default |
| `S-NOTIF-04.R1` | `[data-t="push-state"]` | subscribe | `db.push_subscriptions` one row for the user, screen reports subscribed |
| `S-NOTIF-04.R2` | `[data-t="push-state"]` | unsupported, denied, no key | three different messages, never a silent failure |
| `S-NOTIF-05.R1` | `#reminder` | an event due, snooze, dismiss | pops once, returns at the snooze time, a dismissed one does not |
| `S-NOTIF-05.R2` | `#reminder` | a window that passed while closed | no reminder on reopen; the reminded mark on the device |

### 7.9 S-RESALE and S-REQ and S-BCAST (`e2e/28-resale`, `29-req`, `30-bcast`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-RESALE-01.R1` | `#screen-resale [data-t="count"]`, `.unit-card` | open the list | the count equals the rows, newest first |
| `S-RESALE-01.R2` | `[data-t="status-filter"]` | choose «متاح» | only available units, the count unchanged in meaning |
| `S-RESALE-02.R1` | `#dlg-unit` | save from the lead and from the screen | the same form and code both ways, no approval step |
| `S-RESALE-02.R2` | `[data-t="unit-photos"]` | upload two photos | both on the card in the order added |
| `S-RESALE-02.R3` | `[data-t="unit-code"]` | two saves in the same second | `RS-0008` and `RS-0009` |
| `S-RESALE-03.R1` | unit card | save a unit from a lead | the lead listed as an interested client, link survives a change of owner |
| `S-RESALE-04.R1` | `#screen-requests [data-list="waiting"]` | a pending request, then decide | leaves the pending list, carries author and time, the requester sees the answer |
| `S-RESALE-05.R1` | `[data-t="status-filter"]` | set a unit «متباع» | absent from «متاح» |
| `S-RESALE-06.R1` | `[data-t="remaining"]` | change the price | remaining recomputed, never typed |
| `S-REQ-01.R1` | `[data-list]` | three lists with and without items | each count its own, each empty state its own, a raised request in the right list per viewer |
| `S-REQ-02.R1` | `[data-act="decide"]` | the lister, a manager, and an unrelated seller | first two see and decide; the third does not; the number appears only after a yes |
| `S-REQ-02.R2` | `[data-act="decide"]` | decide twice | second refused `err.second_decision`, the first answer and author kept |
| `S-REQ-03.R1` | `[data-tab="requests"] .badge`, `#req-popup` | two pending, then dismiss | badge 2; the popup shows once per session |
| `S-BCAST-01.R1` | `#screen-bcast [data-act="send"]` | empty body, empty pick, then a valid send | `err.bcast_empty`, `err.bcast_no_pick`, then the recipient list equals the sender's scope |
| `S-BCAST-01.R2` | `db.broadcast_recipients` | send to a team | one row per person |
| `S-BCAST-02.R1` | `[data-list="sent"]` | a recipient opens it | marked read for the sender |
| `S-BCAST-03.R1` | `[data-tab="broadcasts"] .badge` | read the message | badge drops |

### 7.10 S-TOOLS, S-KNOW, S-LABEL (`e2e/31-tools`, `32-know`, `33-label`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `S-TOOLS-01.R1` | `[data-t="roi-end"]`, `[data-t="roi-cum"]` | 3 years, 10%, 10,000,000 | 13,310,000 and 33.1% |
| `S-TOOLS-01.R2` | `[data-f="year-rate"]` | change year 2's rate, reload | only that year and the total move; the sheet restored |
| `S-KNOW-01.R1` | `.pin`, `[data-t="pin-count"]` | open the map | pins inside Egypt, the caption equals the count |
| `S-KNOW-01.R2` | `[data-t="pin-list"] button` | press a name | the map centres on that pin |
| `S-KNOW-02.R1` | `[data-node]` | open each node and its nested level | a list or an honest empty state, never an error card |
| `S-KNOW-03.R1` | `[data-act="pin-add"]` | a manager adds a point; a seller looks | the point appears; a seller has no control |
| `S-LABEL-01.R1` | `[data-act="label-create"]` | create, rename, delete | in every picker, then renamed, then gone from leads |
| `S-LABEL-01.R2` | `[data-t="label-count"]` | open the list | the count equals the leads carrying it |
| `S-LABEL-01.R3` | none | force a failure inside the delete | the label, its links and its routing rows all still there |
| `S-LABEL-02.R1` | `[data-act="label-apply"]` | apply to three leads | the count rises by three, chips repaint |
| `S-LABEL-03.R1` | `[data-f="share"]` | 60/40 over ten leads | six and four; a seller at their cap and an inactive one skipped; nobody eligible leaves the lead in the pool with the reason on screen and in the exception list |
| `S-LABEL-03.R2` | `[data-f="share"]` | shares summing to 90% | refused, nothing saved; an inactive seller out of the split |

### 7.11 O-PIPE (`e2e/34-opipe.spec.ts`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-PIPE-01.R1` | `[data-sub="batches"] tr` | a new pull, as a team lead and as the head of sales | the batch with its size, seller and state; scope team then company |
| `O-PIPE-02.R1` | `[data-sub="follow"] tr[data-lead]`, `[data-t="late-count"]` | a callback two hours past | late flag with the delay, per-seller late count equal to the rows |
| `O-PIPE-03.R1` | `[data-sub="meeting"] tr` | a held meeting and a past unheld one | held marked with its result, the other late |
| `O-PIPE-04.R1` | `[data-sub="held"] tr` | mark one held | newest first with seller and details |
| `O-PIPE-05.R1` | `#screen-import` under a campaign | paste a list with a duplicate and a blocked number | leads created under the campaign, the report says what was dropped |
| `O-PIPE-05.R2` | `[data-f="route-mode"]` | set round robin, then route | next lead to the next seller in priority order up to the cap; a team lead has no control and a forced write is refused `err.split_not_yours` |
| `O-PIPE-05.R3` | `[data-act="distribute"]` | a team lead hands campaign leads to the team | each lead +1 pull, routing settings unchanged |
| `O-PIPE-05.R4` | `[data-t="campaign-report"]` | open a campaign | leads, handed out, left, attempts, answers, interested, meetings |
| `O-PIPE-06.R1` | `[data-sub="future"] [data-f="status"]` | the head of sales edits status, date and note; a team lead tries | saved and visible to the seller; the team lead refused |
| `O-PIPE-07.R1` | `[data-sub]` on the team pipeline | a team lead opens each sub-tab | the team's leads with phone, result, note, attempts and dates |
| `O-PIPE-07.R2` | `[data-sub]` | a team lead's lists | no seller from another team appears |
| `O-PIPE-07.R3` | none | force each right and each refusal of the list | matches the permission matrix cell for cell |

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
| `O-AUDIT-01.R1` | `db.lead_events` | change the result, DND, owner, phone, note, callback, meeting details, labels and the split | one row per change with actor, time, field, old and new; rows survive until the lead is purged |
| `O-AUDIT-01.R2` | `[data-t="trail"]` | open a lead's trail, filter by person and date | newest first with the three facts, the filter narrowing |
| `O-AUDIT-02.R1` | `[data-kind="account"]` | change a role and a manager | one row naming the person, the old and the new; visible to the owner only |
| `O-AUDIT-03.R1` | `[data-kind="export"]` | export | a row with the date and the filter summary, visible to the head of sales and the owner |
| `O-AUDIT-04.R1` | `[data-kind="distribution"]` | hand over 15 leads | one row with both names, the count and the reason |
| `O-AUDIT-05.R1` | `[data-kind="settings"]` | batch size 10 to 8 | one row holding both numbers |

### 7.14 O-OPS and O-PERF (`e2e/38-ops`, `46-stress`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-OPS-01.R1` | none | read the runbook and the plan | a daily backup for each of the last 7 days recorded; the runbook names who restores and how long |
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
| `O-DATA-04.R4` | the downloaded file | a team lead's filtered export | their team's rows only, the row count equal to the screen count, not the page |
| `O-DATA-05.R1` | `[data-act="label-apply"]` on a row | apply | the chip appears without a reload |
| `O-DATA-06.R1` | `#screen-data` as a team lead | open with every control | team rows only, the seller filter listing only that team |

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
| `O-DIST-03.R1` | `[data-act="reassign"]` | a team lead outside the team, then inside | refused `err.not_my_team`; inside, each lead +1 pull, source kept |
| `O-DIST-03.R2` | `[data-t="move-count"]` | a move of five | count shown first, reason recorded, no lead with two owners |
| `O-DIST-04.R1` | `#screen-dist` as a team lead | open, then pick another team's seller | their team's sellers listed, the other refused |
| `O-DIST-05.R1` | `[data-t="load"]` | a seller with 40 owned and 2 open batches | three figures apart, never one number |
| `O-DIST-06.R1` | `[data-act="assign"]` | a seller at 50, then raised to 60 | nothing from pull, handover, routing or reassignment at 50; the next handover goes through at 60; a campaign cap change moves nothing |
| `O-DND-01.R1` | `[data-sub="blocked"]` | find a mistaken block and lift it | reason, who and when shown; the lead pullable afterwards |
| `O-DND-01.R2` | `[data-act="lift"]` | as a seller, then forced | no control; forced write `err.seller_cannot_lift`; the block stands |
| `O-FREE-01.R1` | `[data-sub="freelancers"]` | add one with a percentage, one with a fixed amount | both saved; a team lead and a seller refused; one `db.audit_log` row each |
| `O-FREE-02.R1` | `[data-box="lead_info"] [data-f="freelancer"]` | add a lead with a freelancer, then sell it | name in بيانات الليد read only; after the sale the field cannot change; a name not in the register cannot be typed |
| `O-FREE-03.R1` | `[data-t="freelancer-commission"]`, `[data-t="net-company"]` | a 2% freelancer on a sale | the amount beside the seller's commission, the seller's share unchanged, net lower by exactly that amount |
| `O-FREE-04.R1` | `db.sales` | change the register from 2% to a fixed amount | the earlier sale's amount unchanged, `freelancer_commission` not editable |
| `O-FREE-05.R1` | `[data-t="statement"]` | two sales, one payout marked | owed, paid, remaining; a team lead and a seller cannot open it |
| `O-FREE-06.R1` | `[data-sub="freelancers"]` | add with an existing account's phone | refused `err.freelancer_is_user`; no role or login can be given to a freelancer |

### 7.18 O-USERS, O-ATT, S-ATT (`e2e/44-users`, `45-att`)

| Code | Selector | Call | Read back |
| --- | --- | --- | --- |
| `O-USERS-01.R1` | `#screen-users [data-act="new"]` | create with a unique username, 6+ password and a role | the new user signs in and sees the role's screens |
| `O-USERS-01.R2` | `[data-t="err"]` | an existing username | refused with the name |
| `O-USERS-02.R1` | `[data-f="phone"]` | change a phone | one `db.profile_phone_history` row with the old number, the caller and the time; the profile carries the new one |
| `O-USERS-02.R2` | `[data-act="reset"]` | set a new password and a taken phone | the new password signs in; the phone refused by name |
| `O-USERS-03.R1` | `[data-act="delete"]` | delete a seller, then self, then an owner | the first: blocked sign-in, row kept, leads in the pool, attempts and meetings still named, periods still in the reports, username held; the other two refused |
| `O-USERS-03.R2` | `db.leads` | delete an account | every lead unowned and pullable, `source_*` unchanged, batches readable |
| `O-USERS-04.R1` | `[data-t="org-chart"]` | drag a user under a new manager | under the new manager after a reload |
| `O-USERS-05.R1` | `[data-act="pull"]`, `[data-case]` | an inactive seller | pulls nothing, keeps their leads, late follow-ups in the exception list, past numbers still shown |
| `O-ATT-01.R1` | `[data-t="late"]` | 09:15 against 09:00, then move the start to 10:00 | 15 minutes late, unchanged by the later setting |
| `O-ATT-01.R2` | `[data-t="last-movement"]` | open the list | each seller's latest punch |
| `O-ATT-02.R1` | `[data-act="point-pause"]` | create, edit, pause, delete a point | a paused point accepts no punch |
| `O-ATT-02.R2` | `[data-act="punch"]` | 2 km away | refused `err.outside_radius` with the distance and the radius |
| `O-ATT-03.R1` | `[data-f="work_start"]` | set 10:00 | the next 09:15 check-in is on time |
| `S-ATT-01.R1` | `[data-act="punch"]` | check in, then out | «تسجيل حضور», then «تسجيل انصراف», then the time and disabled |
| `S-ATT-01.R2` | `[data-act="punch"]` | a second check-in, an out without an in, an unreadable location | each refused, nothing written, the location message `err.location_unreadable` |

Counting the rows above gives 272 requirements, which is the whole set. A case is one flow: sign in as the role the requirement names, reach the selector, act, read the row back. No case drives a helper that owns the element, because that is what lost the element in the current suite.

---

## 8. The staged build plan

Three stages, in this order. Each is shippable on its own: its own migrations, its own cases, its own deploy, and a live app that works while the next stage is being built. A stage is done when its migrations are applied in order, its cases pass, the matrix-forcing case (`A-AUTH-08.R2`) passes, and the previous build's snapshot still rolls back cleanly.

### 8.1 Stage 1: the foundations

**What is in it**

| Item | Detail | Codes |
| --- | --- | --- |
| The fourth role | `head_of_sales` in `profiles.role_code`, the helpers of 3.1, every policy rewritten to call a helper, the head-of-sales rail of 10 tabs and its sub-tabs | `A-AUTH-06.R1`, `A-AUTH-06.R2`, `A-AUTH-08.R1`, `A-AUTH-08.R2` |
| One assignment operation | `crm_claim_leads` and `crm_assign_lead`, `pull_batch` and `crm_route_leads` rewired onto them, every direct owner write removed from `app.js` | `D5`, `S-PIPE-19.R1`, `S-PIPE-21.R1`, `O-PERF-02.R1` |
| Attribution | `source_text` becomes what the adder types, `source_seller_id`, `source_campaign_id`, `logged_by`, `list_id`, the add-client form, the import writing `logged_by` and the campaign, بيانات الليد showing all of it read only | `D3`, `S-PIPE-14.R1`, `S-PIPE-14.R3`, `O-IMPORT-01.R1` |
| Freelancers | the register, `leads.freelancer_id`, the picker on the lead, `crm_freelancer_save` and its refusals | `O-FREE-01.R1`, `O-FREE-02.R1`, `O-FREE-06.R1` |
| The sale | `sales`, `sale_split_history`, `crm_create_sale`, `crm_update_sale`, `crm_set_sale_split`, the sale form with its five figures, the closed-deals tab | `S-DEAL-01.R1`, `S-DEAL-01.R2`, `S-DEAL-02.R1`, `S-DEAL-02.R2`, `O-FREE-03.R1`, `O-FREE-04.R1`, `M8` |

Migrations: 66, 67, 68, 69, 70, 74.

**What it depends on**

Nothing. It is the first stage, and every later stage calls what it creates.

**What it changes in the live app**

A fourth role exists and the owner can create one; the rail for each role is the list in 5.1. بيانات الليد shows the source, who logged the lead and the freelancer, all read only, and the add-client form collects them. A sale can be recorded from a held meeting, corrected in the closed-deals tab, and its split set by the owner or the head of sales. A pull produces the same row state as today plus one pull count and a cleared pool flag, because it now goes through `crm_assign_lead` (`D5`).

**How it is verified**

`20-auth` (06.R1, 06.R2, 08.R1, 08.R2), `23-pipe` (01.R1, 19.R1, 21.R1), `24-lead` (14.R1, 14.R3), `25-deal` (all four), `43-free` (01, 02, 03, 04, 06), `41-dist` (06.R1 in its first form: the cap check in the assignment), and the matrix-forcing case on all 14 kinds and 8 operations. The migration is rehearsed on the restore project against a copy of production, and the gate is three counts: zero leads with a null `logged_by`, zero rows where `case_owner_id` disagrees with `logged_by`, and zero policies naming a role code.

**What it deliberately leaves out**

The eight boxes, so the panel is still the current long form; the result behaviour table, so routing still carries the literal status list; the cooling period, the attempt cap and the pool clock; the void and the no-answer rewrite; distribution and reassignment; the reports and the KPIs; the four audit logs; the notification settings; the retention and the fault log. The sale is recorded, corrected and split, and no report reads it yet.

### 8.2 Stage 2: the panel and the result behaviour

**What is in it**

| Item | Detail | Codes |
| --- | --- | --- |
| The box declaration | `js/panel.js` with the eight boxes, `renderPanel` in `edit` and `read` modes, the seller panel, the manager lead view and the calendar day list all built from it | `A-UI-01.R1` to `A-UI-08.R1`, `D8`, `S-CAL-06.R1` |
| The result behaviour | `lead_status.behaviour` seeded from `D4`, the routing function reading it, the tab filters and the box visibility reading it, «رقم غلط» blocking | `D4`, `S-LEAD-21.R1`, `S-LEAD-20.R1`, `S-PIPE-15.R1` |
| The clock and the cap | `cooling_until`, the rolling attempt cap, `crm_mark_no_answer`, `crm_void_attempt` with its two-minute window, the pool clock columns written by the save, `crm_pool_sweep` scheduled | `D1`, `D2`, `S-PIPE-06`, `S-PIPE-18`, `S-PIPE-20`, `S-PIPE-22` |
| The save | `crm_save_result` rewritten: expected `updated_at`, channel, cap, cooling, meeting upsert, per-batch result, pool clock | `S-LEAD-10.R1`, `S-LEAD-15.R3`, `O-PERF-03.R1`, `O-PERF-04.R1` |
| The list behaviour | 300 at a time with `load-more`, the batch count and the owned count as two figures, the follow-up counts above the list, the history grouped by batch, the three times on a lead | `S-PIPE-04.R1`, `S-PIPE-04.R2`, `S-PIPE-11.R3`, `S-LEAD-13.R2`, `S-LEAD-13.R3` |
| The meeting | detail columns, the JSON backfill, the three labelled rows, the held flow, the day-list line | `S-LEAD-05.R3`, `S-LEAD-17.R1`, `S-LEAD-17.R2`, `A-UI-05.R1` |

Migrations: 71, 72, 73, 75.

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
| Distribution and reassignment | the buckets, the three load figures, the handover, the return, the reason and the count, the cap per seller, the team lead's scope, the distribution log | `O-DIST-01` to `O-DIST-06`, `S-PIPE-21.R2`, `S-PIPE-21.R3`, `O-PIPE-05.R3`, `O-AUDIT-04.R1` |
| Reports and KPIs | `crm_kpi_seller`, `crm_kpi_company`, `crm_kpi_funnel`, `crm_kpi_mix`, `crm_overview`, `crm_exceptions`, the campaign report, the list report, the source report, the team screen, targets and the comparison | `O-OVER-01`, `O-OVER-03`, `O-KPI-01` to `O-KPI-06`, `O-PIPE-05.R4`, `O-IMPORT-05`, `O-KPI-05` |
| The data table | `crm_data_page`, keyset paging, every filter combined, the team lead's table, the export with its log, the blocked-numbers sub-tab and its lift | `O-DATA-01` to `O-DATA-06`, `O-DND-01.R1`, `O-DND-01.R2` |
| The four logs | `audit_log`, the field triggers on the lead, the account, the export, the distribution and the settings writers, the four read surfaces, the lead trail with old and new | `O-AUDIT-01` to `O-AUDIT-05` |
| Notification settings | `notification_events`, the per-role defaults in `settings`, the owner's set built by adding, the push sender | `S-NOTIF-03.R1`, `S-NOTIF-03.R3`, `S-NOTIF-03.R5`, `S-NOTIF-04`, `O-OPS-03.R1` |
| Ops | the retention policy and the purge, the anonymise path, the fault log and its routing, the attendance columns, the freelancer statement and payout | `O-OPS-02`, `O-OPS-04`, `O-ATT-01`, `O-FREE-05.R1`, `D7` |
| The drop | `81_drop_retired_columns.sql`, deployed alone at least one release later | `S-PIPE-20.R4`, decision 17 |

Migrations: 76, 77, 78, 79, 80, then 81 on its own.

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

### 9.1 One-way doors

| Door | Why it cannot be undone | The pre-check before it is run |
| --- | --- | --- |
| `68` backfill of `logged_by` and the source columns | It rewrites a column on every existing lead from three different sources; the original values of `case_owner_id` survive, but the decision about which source won does not | Run on the restore project first and diff the three candidate counts; keep a `pg_dump` of `leads` before it |
| `71` backfill of the meeting details from `meetings.result` | A jsonb blob is read once into six columns; the blob is kept, so the door is only half closed, and it closes fully in 81 | Count the meetings with a non-empty `result` and assert the backfilled rows equal it; keep `result` until 81 |
| `67` policy rewrite | Replacing 60-odd policies by generated text is the one migration that can open a hole silently | `policy_backup` is written first, the matrix-forcing case runs against the new policies before the deploy is promoted, and the reverse is one `insert` loop from the backup |
| `81` dropping `case_owner_id`, `locked_until` and `meetings.result` | A dropped column and its data are gone | No code reads any of the three for one full release; `locked_until` has been null on every row for 14 consecutive days; `meetings.result` has been read-only for one release |
| `crm_save_result` replaced in 75 | The old definition is the live behaviour; replacing it changes what every save does | The old body is kept under `-- reverse` in the same file, and the save cases run on the restore project before the deploy |

### 9.2 Data that must be backfilled

| Data | Where it is now | What the backfill does | The risk if it is wrong |
| --- | --- | --- | --- |
| Existing leads with no source | `leads.source_text` holds a system string: «إدخال يدوي» for a hand add, the list name for an import, the label name for a campaign add (`app.js` writes all three) | A campaign or list string moves into `source_campaign_id` / `list_id`; a hand add keeps «إدخال يدوي» as its text; the column then accepts only what a person types | A wrong move credits a campaign that did not bring the lead, and the source report (`O-IMPORT-05.R1`) reports the wrong thing |
| Existing leads with no `logged_by` | `leads.case_owner_id` holds the adder on the hand-add path and is null on the import path; `lists.imported_by` holds the importer | `coalesce(case_owner_id, lists.imported_by, owner_id)` | A wrong fallback makes the wrong person the logger, which `S-PIPE-14.R3` makes uneditable afterwards |
| Meetings stored as JSON | `meetings.result` holds the details; the real columns are written only when they happen to exist (`app.js`, the `update(body)` fallback) | Six columns filled from the blob, the blob kept read-only | A lost detail is a lost history line in the day list (`S-CAL-06.R1`) |
| `leads.locked_until` written outside this repository | Nothing in the repo writes it; the HLD records that whatever does is outside | Nothing. It is read by nothing after stage 2 and dropped in 81 | Dropping it could break a job nobody in the repository can see, which is why the 14-day null check is a gate and not a formality |
| `lead_state.status_code = 'no_answer'` on existing rows | The live no-answer path writes it | Kept as an inactive `lead_status` row so the foreign key holds | Removing it would break the existing rows, so it stays and the picker hides it |

### 9.3 The live app's data at each stage

| Stage | What the existing rows look like after it | What could look different to a seller |
| --- | --- | --- |
| 1 | Every lead has a `logged_by` and its source resolved; every lead keeps its owner, its attempts and its meetings; `pull_count` is already backfilled from `batch_leads` by migration 63 | Nothing in the pipeline changes shape. A pull adds a pull count and clears a flag nobody displays yet. The panel shows three new read-only facts |
| 2 | Leads gain a pool clock at their next save; a lead with no activity for 14 days starts returning to the pool; a fourth attempt on one lead is refused; `no_answer` results written before the stage are left as they are | A seller can lose a lead to the pool that today they would keep, and a lead can refuse a fourth call. Both are the requirements, and both are visible |
| 3 | Leads older than 36 months are deleted with their dependants; `case_owner_id`, `locked_until` and `meetings.result` are dropped in 81 | The numbers screens may change a figure that was previously computed differently. The blocked-numbers list and the audit screens appear |

### 9.4 The risks worth naming

| Risk | Why it is real here | The mitigation |
| --- | --- | --- |
| The assignment rewrite strands leads | `pull_batch` is the operation every seller runs several times a day, and it now goes through two new functions | 74 keeps the signature and the row state, is rehearsed on a 25,000-lead copy, and the gate compares `count(leads where owner_id is not null)` before and after a 50-pull run |
| A policy rewrite opens a read | 67 regenerates every policy in `public` | `policy_backup`, the matrix-forcing case, and a query that fails the deploy when any policy mentions a role code |
| The pool sweep releases leads too early | `private_pool_until` is computed at write from a period that can be set per seller and per team | The first run is manual with `p_limit = 1`, the returned row is read before the schedule is enabled, and the sweep writes nothing a `crm_release_lead` call could not produce by hand |
| The module split breaks the update loop | `A-SHELL-07.R1` depends on three stamps agreeing, and the split adds a fourth place where a version can be stale | `tools/bump-build.mjs` writes all of them, and a case asserts the three stamps and every import `?v=` are equal |
| The reports disagree with the old screens | The old KPI computed some figures its own way | Each figure comes from one function, and `O-KPI-05.R1` asserts the team screen and the company screen read the same seller row identically |
| RLS at 25,000 leads is slow | A policy that calls `can_view_lead` per row is a function call per row | The list and report functions are `security definer` with the scope checked once, the policies on the hot tables are written with `(select ...)` initplans so Postgres hoists them, and `46-stress` measures the four targets on the Q4 profile |
| The export holds the page instead of the filter | The current export already reads every row, and the new paging makes the mistake easy | `O-DATA-04.R4` asserts the file's row count equals the screen count, not the page size |
| A late sale lands in a closed freelancer month | The statement is per month and a sale can be recorded afterwards | `seq` gives the month a supplementary payout and the line is claimed once, so the month's total still adds up (`O-FREE-05.R1`) |

---

## 10. The short list that needs the owner

Four items, and nothing else in this document waits on him. The design above is buildable as written; these four change a cost or a period, not the shape of the build.

1. **The database plan's cost.** `O-OPS-01.R1` requires a paid plan so the project does not pause and so the daily backup exists: 7 days of backup on Pro, 14 on Team. The change note records this as the one pending cost decision, at about 25 dollars a month for Pro. Stages 1 to 3 run on whatever plan the project is on today; this decision only fixes which backup window the runbook promises.
2. **The restore-test project.** `O-OPS-01.R2` requires a separate Supabase project for the quarterly restore test, and decision 13 reuses it as the migration rehearsal target. If that project does not exist yet, it is a second bill. Every stage is better for having it, and no stage is blocked without it.
3. **The notification log's period.** `D7` states no period for it. This document proposes 12 months, purged monthly (decision 12). It is a policy call, and the number lives in one settings column.
4. **What writes `leads.locked_until` today.** Nothing in the repository writes it and the HLD records that whatever does is outside. It is read by nothing after stage 2 and dropped in migration 81, so the question is only whether something outside the repository still depends on it. If the answer is that a job he runs elsewhere writes it, 81 waits.

Everything else is decided in section 1, and the build agent should treat those decisions as final until a case proves one wrong.

---

## 11. What the build agent reads first

1. Section 1, all 27 decisions. They are the contract behind every later section.
2. Section 2.5, the migration list, and within it the stage column. Build in stage order, and inside a stage in number order.
3. Section 4, the function signatures. Write the functions before the screens, because every screen action names one.
4. Section 5.9, the box declaration, before touching the panel.
5. Section 7, the case for the requirement being built, before the code that satisfies it. A case is one flow: sign in, reach the selector, act, read the row back.

The one rule that overrides a shortcut: no screen assembles a multi-table change out of direct writes, and no path writes `leads.owner_id` outside the one assignment operation (`D5`, HLD 4.3).
