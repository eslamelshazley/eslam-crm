# Migrations

Every migration applied to the Supabase project, in the order it ran, one file each.
Each file carries a header with the date it was applied, one line of what it does, and whether it is live or was superseded. The SQL below the header is byte-for-byte what was applied; only the header block was added.

Numbering: 82 starts the second run. 68 to 81 and 86 never existed as files, so there are no placeholders for them. Where a migration was rewritten in the same session, both versions are kept and the earlier one is marked superseded; nothing is deleted, because the record of what was tried is worth keeping.

| # | File | Status | What it does |
|---|------|--------|--------------|
| 0082 | `0082_test_hooks.sql` | live | Creates the six test-only functions in schema test (seed, row, rows, scalar, force, reset, advance_clock), open to the qa account only, so the suite drives the real tables. |
| 0083 | `0083_test_hooks_public.sql` | live | Exposes the test hooks in public under the documented names, because PostgREST does not serve the test schema; the qa guard stays inside the originals. |
| 0084 | `0084_test_seed_batch_open_fix.sql` | live | Fixes test_seed('batch_open') failing with duplicate key on batch_leads: the insert becomes on conflict do nothing and the batch size is counted after it. |
| 0085 | `0085_test_seed_lead_state_fix.sql` | live | Fixes the same class of failure on lead_state: the seed insert becomes on conflict (lead_id) do update, covering batch_open, private_pool, cooling and meeting_held. |
| 0087 | `0087_test_hooks_key_lookup.sql` | live | test_row reads the primary key from the catalogue instead of assuming id, so lead_state works, and test_rows rejects an invalid order instead of passing it to SQL. |
| 0088 | `0088_test_reset_unowned_seeds.sql` | live | test_reset clears every is_test lead named «QA seed%» whether or not it has an owner, so a lead returned to the pool no longer survives the run. |
| 0089 | `0089_stage1_roles_helpers.sql` | live | Stage 1 step 1: adds the profile columns stage 1 reads (deleted_at, load_cap, pool_days, cooling_hours) and the role helper predicates. Additive only. |
| 0090 | `0090_policy_rewrite.sql` | live | Stage 1 step 2: no policy names a role code any more; every role test becomes a helper call, and every previous definition is copied into policy_backup first. |
| 0091 | `0091_policy_rewrite_rest.sql` | live | The rest of the policy rewrite: the policies that still wrote a role code in their own body now call the helpers, and head_of_sales joins is_staff(). |
| 0092 | `0092_lead_attribution.sql` | live | Stage 1 step 3: adds lead attribution and pool clock columns (source_seller_id, source_campaign_id, logged_by, list_id, pool_flag, pool_entered_at, pool_clock_at, private_pool_until) and backfills logged_by, giving the 30 «ديمي» demo leads the owner account as their logger. |
| 0092 | `0092_lead_attribution.superseded-draft.sql` | superseded by 0092_lead_attribution.sql | The same migration before the last fallback: it carried no backfill for the ownerless demo leads, so 2d said stop rather than fail. Never applied. |
| 0093 | `0093_freelancers.sql` | live | Stage 1 step 4: the freelancer register, the lead's link to it, the payouts table the statement reads, and the two functions the app calls. Additive. |
| 0094 | `0094_sales.sql` | live | Stage 1 step 5: the sale, its split, the history of every split change, and the three functions that are the only writers; the arithmetic is held by constraints. |
| 0095 | `0095_grants_new_tables.sql` | live | Grants the table privileges 93 and 94 created; without them every read answered 42501 even though the policies were right. |
| 0096 | `0096_test_seed_logged_by.sql` | live | The seeder now sets leads.logged_by to the test account, which 92 made not null, so every scenario stops failing with 23502. |
| 0097 | `0097_suite_status.sql` | live | One row holding the three numbers the owner watches, written by the suite at the end of a full run and read by a public page with no login. |
| 0098 | `0098_suite_status_cases.superseded.sql` | superseded by 0098b_suite_status_cases.sql | Adds the test-case columns and the two-block public view. Failed on the view. |
| 0098b | `0098b_suite_status_cases.sql` | live | The same migration with the view dropped and recreated in one transaction: requirement figures first, the three original columns kept last so an older reader keeps working. |
| 0099 | `0099_freelancer_and_closed_deals.superseded.sql` | superseded by 0099b_freelancer_and_closed_deals.sql | The freelancer module and closed-deals tab as requirements, with its own audit_log. |
| 0099b | `0099b_freelancer_and_closed_deals.sql` | live | The same migration writing into the audit_log that is already live, as definer, with no new columns, no new policy and no wider read. |
| 0099c | `0099c_freelancer_cases_support.sql` | live | Three things the freelancer cases need: crm_freelancer_payout_paid accepts the head of sales, a fixture builder and its cleanup, and the support cases. |
| 0100 | `0100_sale_closes_lead.sql` | live | A sale closes the lead in the same transaction as the sale, so a lead with a sale can no longer be released, pulled again or distributed. |
| 0101 | `0101_void_sale_audit.sql` | live | Follow-up to 100: the sale reversal now writes audit_log as well as lead_events; only crm_void_sale changes. |
| 0102b | `0102b_client_deals.sql` | live | Flags a client with past deals on the lead card, carrying unit, project, developer, price, who closed it and when, for deals before the CRM as well as in it. The earlier draft joined public.units, which does not exist; this one joins public.resale_units. |
| 0103 | `0103_resale_unit_developer.sql` | live | Adds public.resale_units.developer so a deal the CRM records shows the same four facts as a manual row, instead of a blank developer. |
| 0104b | `0104b_pool_clock_cooling.sql` | live | Real cooling for a lead returned to the pool: pool_clock_at plus coalesce(profiles.cooling_hours, settings.lock_hours, 48) hours. The earlier draft dropped an insert-if-missing the live function had; this one keeps it. |
| 0105 | `0105_pull_open_batch_link.sql` | live | Closes the open batch_leads row when a lead leaves a batch, and makes the pull skip leads that still have one, so a pull stops failing with duplicate key on one_open_batch_per_lead. |
| 0106 | `0106_save_internal_flag.sql` | live | Gives the app's legacy save path the crm.internal flag guard_lead_update expects, and repairs crm_lead_result_routing, which 104 had built from the older version. |
| 0107 | `0107_set_dnc.sql` | live | DND saves on its own through crm_set_dnc, without touching status or ownership, so a save that worked no longer comes back lead_not_found. |
| 0108 | `0108_test_scalar_branches.sql` | live | Replaces test.test_scalar with the same eight branches plus nine read-back branches the runner calls, each reading the same source the app reads. |
| 0110 | `0110_settings_log.sql` | live | A trigger on settings and office_points writes one audit_log row per changed field, and crm_settings_log() reads it for the settings-log screen (owner and head of sales). Renumbered from 100, which was already taken. |
| 0111 | `0111_backup_jobs.sql` | live | The backup_jobs table behind the O-OPS screen (kind, tables, rows, checksum, file, status), with RLS and the owner read policy. Reconstructed from the live catalogue, not the original script; the header says so. |
| 0112 | `0112_freelancer_money_fixes.sql` | live | Five freelancer money fixes, functions only: the lead's own freelancer as the crm_create_sale fallback, voided sales out of the statement and payout, void inside an unpaid payout detaches and shrinks it and is refused once paid, and a sale cannot move out of its payout's month. |
| 0113 | `0113_freelancer_payout_reversal.sql` | live | Schema change: adds voided_at/void_reason to freelancer_payouts and a new freelancer_adjustments table. Unpaid payouts can be reversed and their sales released, voiding a sale inside a paid payout records a next-month clawback, and the statement reports overpaid separately. |
| 0114 | `0114_sale_commission_lines.sql` | live | Schema change: two columns on sales (split_pct_tl, commission_tl), three rate columns on settings, sales_pct_sum dropped and replaced by a total-under-100 rule plus a TL commission check. Commission is now a rate off the price in three lines (seller 0.5%, TL 0.2%, freelancer 1%) and «مصدر الليد» is cancelled. |
| 0115 | `0115_reporting_tables.sql` | live | Schema change, three new tables: targets (a number per scope, month and metric), ops_faults (one row per failure worth seeing) and retention_policy (how long each table keeps its rows), plus the retention seed rows. Makes O-KPI-06 and O-OPS-02 real. |
| 0116 | `0116_attendance_late_minutes.sql` | live | Schema change: attendance.late_minutes and early_minutes plus a trigger that stamps them on every punch from the hours in force at that moment, and a backfill of the existing rows. Serves O-ATT-01.R1. |
| 0117 | `0117_settings_alert_thresholds.sql` | live | Schema change: settings.batch_age_alert_hours and settings.pool_alert_days, so the exception screens read the owner's threshold instead of a fallback and crm-report.js stops logging a 400. Serves O-OVER-03.R1 and O-KPI-05.R1. |
| 0118 | `0118_request_decision_note.sql` | live | Schema change: decision_note, decided_by and decided_at on contact_requests, so a decline reason lives in its own column and the requester's note stays theirs. Serves S-REQ-02.R2. |
| 0121 | `0121_missing_columns.sql` | pending deploy | Schema change, additive only: the columns 2.3 specifies and the live database lacks, one alter table add column each. The seven codes the design does not name get active = false and a null behaviour, which is why behaviour is nullable. Superseded once by a corrected seed; not applied yet. |
| 0122 | `0122_backfill.sql` | pending deploy | Data, not schema: attempts.voided from voided_at, the six meeting details from the meetings.result blob, and crm_lead_result_routing moved onto lead_status.behaviour. Not applied yet. |
| 0123 | `0123_audit_log.sql` | pending deploy | Schema change: creates audit_log in the shape the live writer and every live reader already use. No file in the repo created it before; the only DDL was in the superseded 0099 draft, with a different column shape. Not applied yet. |

All dates are 2026-12-30 (Africa/Cairo). Source md5s are in each file's header.
