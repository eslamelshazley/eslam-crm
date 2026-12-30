-- ============================================================================
-- 0121_missing_columns.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: adds the columns the design specifies and the live database does not have, one `alter table ... add column if not exists` each, with the rule that needs it and what the table carries today instead.
-- Schema change: additive only. No drop, no rename, no type change, no backfill except where a comment says so, and nothing here reads or rewrites an existing column.
-- Design link: LLD-007 to LLD-021 (2.3, tables column by column) and the rule ids each comment names.
-- ============================================================================
--
-- The two the design also specifies and this file deliberately does NOT add are at the
-- bottom, with the reason. They are the case the owner named: a column that would have
-- to be filled from existing data to be true, and an empty one would be worse than the
-- gap.
-- ============================================================================

begin;

-- ---- settings: the seven the design gives a default and the live row lacks ------
-- D1, D2, O-DIST-06.R1, S-PIPE-22.R1, O-OPS-03.R1, S-PIPE-16.R2.
-- Today the live row carries only lock_hours, batch_size, the three sale rates and the
-- two alert thresholds, so 0119 reads profiles.load_cap then the document's own 50, and
-- settings.lock_hours in the cooling chain. The defaults below are the document's, so a
-- row that takes them behaves exactly as 0119 already does.
alter table public.settings
  add column if not exists attempt_cap             integer not null default 3,
  add column if not exists attempt_window_days     integer not null default 3,
  add column if not exists cooling_hours           integer not null default 48,
  add column if not exists pool_days               integer not null default 14,
  add column if not exists load_cap                integer not null default 50,
  add column if not exists holidays                date[]  not null default '{}',
  add column if not exists notification_defaults   jsonb   not null default '{}'::jsonb,
  add column if not exists notification_log_months integer not null default 12;

comment on column public.settings.attempt_cap is
  'D2: أقصى عدد محاولات في النافذة. القيمة الافتراضية هي اللي 0119 بيستخدمها كرقم.';
comment on column public.settings.cooling_hours is
  'D1: ساعات التبريد. settings.lock_hours كان البيان المؤقت قبل العمود ده (0104b).';
comment on column public.settings.pool_days is
  'S-PIPE-22.R1: مدة البول. قبل العمود ده كان 0119 بيرجع 14.';

-- ---- lead_status: the two D4 needs to route a result ---------------------------
-- D4, S-LEAD-21.R1. The live table has code, name_ar and sort only, so the routing
-- result of a status is a literal list inside the live crm_lead_result_routing.
alter table public.lead_status
  add column if not exists behaviour text default 'return',
  add column if not exists active    boolean not null default true;

-- behaviour is nullable on purpose: a code the design names no behaviour for carries
-- null rather than a guess, and the routing coalesces it to 'return' if one is ever
-- reached. D4's nine codes all carry a value from the seed below.
alter table public.lead_status alter column behaviour drop not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'lead_status_behaviour_check') then
    alter table public.lead_status
      add constraint lead_status_behaviour_check
      check (behaviour in ('keep', 'return', 'block'));
  end if;
end $$;

-- The seed is the design's own table (2.3.3), not a value invented here: without it the
-- column would say 'return' for «رقم غلط» and «مش مهتم» and the routing would keep a
-- lead it must block, which is exactly the empty-column trap. Only the new column is
-- written. The four statements immediately below are the document's table, unchanged.
-- A live code the document does not name keeps the default 'return' and is handled by
-- the block after them.
update public.lead_status set behaviour = 'block'  where code in ('wrong_number', 'not_interested', 'broker');
update public.lead_status set behaviour = 'keep'   where code in ('interested', 'meeting_set', 'future_potential');
update public.lead_status set behaviour = 'return' where code in ('new', 'has_resale', 'no_answer');
update public.lead_status set active = false       where code = 'no_answer';

-- The seven live codes the design does not name. The owner ruled on 2026-12-30 that
-- these results are not wanted and that nothing is remapped: they stay as rows, because
-- history may reference them and a deleted row would leave a dangling reference, but
-- they are switched off and carry no behaviour, so nothing can be routed onto a result
-- the design does not define. No lead sits on any of the seven today.
update public.lead_status
   set active = false, behaviour = null
 where code in ('busy', 'not_now', 'callback', 'qualified', 'meeting_held', 'won', 'lost');

-- ---- meetings: the six details the design reads off the jsonb ------------------
-- D8, S-LEAD-17.R2, S-CAL-06.R1. Today the details are a jsonb blob in meetings.result,
-- which is retired by the design. The columns are added empty: the backfill that reads
-- the blob once is the design's 0117 and is NOT run here (owner's rule: no backfill).
alter table public.meetings
  add column if not exists approach_code     text,
  add column if not exists developer_name    text,
  add column if not exists project_name      text,
  add column if not exists place_code        text,
  add column if not exists direct_sales_name text,
  add column if not exists feedback          text;

comment on column public.meetings.feedback is
  'S-LEAD-17.R2: التفاصيل كانت في meetings.result (jsonb). الأعمدة فاضية لحد ما الـ backfill يتشغل.';

-- ---- lists: the kind and the campaign label the import writes ------------------
-- O-IMPORT-01.R1, O-IMPORT-05.R1. lists today carries name, vendor, price, row_count and
-- purchased_at. 0119's crm_import_rows writes source_campaign_id null because there was
-- no campaign label on the list to copy it from.
alter table public.lists
  add column if not exists kind              text,
  add column if not exists campaign_label_id uuid;

-- ---- routing: the mode and the campaign flag ----------------------------------
-- S-LABEL-03.R1, O-PIPE-05.R2. Today the mode lives on labels.dist_mode / dist_seller_id
-- and routing carries label_id, seller_id, priority, share_pct, daily_cap and active.
alter table public.routing
  add column if not exists mode        text    not null default 'shares',
  add column if not exists is_campaign boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'routing_mode_check') then
    alter table public.routing
      add constraint routing_mode_check check (mode in ('fixed', 'round_robin', 'shares'));
  end if;
end $$;

-- ---- suppression: who blocked and when ----------------------------------------
-- O-DND-01.R1. reason is already live; blocked_by and blocked_at are not. Rows blocked
-- before this migration carry neither, and nothing can recover them, so the rule is
-- true from here on and the old rows stay unknown (reported, not hidden).
alter table public.suppression
  add column if not exists blocked_by uuid,
  add column if not exists blocked_at timestamptz;

-- ---- lead_events: the field detail the trail needs ----------------------------
-- O-AUDIT-01.R1. The live table carries lead_id, event_type, actor_id, at, note and
-- meta; the per-field rows come from the four triggers the design puts in 0124, which
-- are not written yet, so these stay empty until then.
alter table public.lead_events
  add column if not exists field     text,
  add column if not exists old_value text,
  add column if not exists new_value text,
  add column if not exists reason    text;

-- ---- ops_faults: how bad it was, and whether it was announced ------------------
-- O-OPS-02.R2. Today the table carries kind, message, context, build, actor_id and the
-- timestamps. 0119's crm_fault gates the notification on the severity it is given and
-- cannot store it yet; with the column it can.
do $$
begin
  if to_regclass('public.ops_faults') is not null then
    execute 'alter table public.ops_faults
               add column if not exists severity    text not null default ''info'',
               add column if not exists notified_at timestamptz';
    if not exists (select 1 from pg_constraint where conname = 'ops_faults_severity_check') then
      execute 'alter table public.ops_faults
                 add constraint ops_faults_severity_check check (severity in (''info'', ''warn'', ''fault''))';
    end if;
  end if;
end $$;

-- ---- attendance: how far from the office the punch was ------------------------
-- O-ATT-01.R1, O-ATT-03.R1. late_minutes and early_minutes are live since 0116; distance
-- was never added, and crm_attendance_punch does not compute it yet.
-- attendance is not in 0120: its shape was never read, so writing it down would be
-- inventing rather than recording. The column is added only where the table exists.
do $$
begin
  if to_regclass('public.attendance') is not null then
    execute 'alter table public.attendance add column if not exists distance_m integer';
  end if;
end $$;

commit;

-- ============================================================================
-- The two the design also specifies, and where they are instead
--
-- attempts.voided and attempts.voided_by. The live table has voided_at and voided_by is
-- absent; every count in 0119 reads `voided_at is null` for that reason. Adding
-- `voided boolean not null default false` here would say false on every attempt that
-- already carries voided_at, so a count that read the flag would count voided attempts
-- again — an empty column a rule depends on, which is the one thing worse than the gap.
-- The owner authorised the backfill on 2026-12-30, so the column and the statement that
-- fills it from voided_at are both in 0122_backfill.sql, which runs after this file.
-- ============================================================================

-- reverse
-- begin;
--   alter table public.attendance   drop column if exists distance_m;
--   alter table public.ops_faults   drop column if exists severity, drop column if exists notified_at;
--   alter table public.lead_events  drop column if exists field, drop column if exists old_value,
--                                   drop column if exists new_value, drop column if exists reason;
--   alter table public.suppression  drop column if exists blocked_by, drop column if exists blocked_at;
--   alter table public.routing      drop column if exists mode, drop column if exists is_campaign;
--   alter table public.lists        drop column if exists kind, drop column if exists campaign_label_id;
--   alter table public.meetings     drop column if exists approach_code, drop column if exists developer_name,
--                                   drop column if exists project_name, drop column if exists place_code,
--                                   drop column if exists direct_sales_name, drop column if exists feedback;
--   alter table public.lead_status  drop column if exists behaviour, drop column if exists active;
--   alter table public.settings     drop column if exists attempt_cap, drop column if exists attempt_window_days,
--                                   drop column if exists cooling_hours, drop column if exists pool_days,
--                                   drop column if exists load_cap, drop column if exists holidays,
--                                   drop column if exists notification_defaults, drop column if exists notification_log_months;
-- commit;
