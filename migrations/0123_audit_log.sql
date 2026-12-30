-- ============================================================================
-- 0123_audit_log.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: writes the distribution log's table down. O-AUDIT-04.R1 is answered by
-- `public.audit_log` with `action = 'distribution'`, not by a table of its own, and the
-- design names that table in five places (LLD-006, LLD-236/240, LLD-308, LLD-414,
-- LLD-697). The table is live and the writer that fills it is live, but no current file
-- in this repository creates it: the only DDL is in 0099, a superseded draft, and it is
-- in a different column shape (kind/target_table/target_id) from the one the live writer
-- and every live reader use (action/entity/entity_id/detail). 0120's baseline did not
-- carry it either, so on a fresh chain there is no audit_log at all and the first audit
-- write fails at run time. This file is that gap closed.
-- Schema change: create table if not exists, two indexes, comments, and execute revoked
-- from anon. Additive; on the live database the create is a no-op.
-- Design link: LLD-006, LLD-236, LLD-240, LLD-308, LLD-414, LLD-697, LLD-1192;
-- O-AUDIT-01.R1 to O-AUDIT-05.R1.
-- ============================================================================
--
-- Where the distribution row comes from, and why there is no writer in this file:
-- `crm_audit_write` (live since 0099b) is the one writer for all four logs, and the
-- four client paths the design names for this log are `crm_assign_lead`,
-- `crm_claim_leads`, `crm_distribute` and `crm_reassign`, all four written in 0119.
-- `crm_claim_leads` writes exactly one row per move with
-- `detail.meta = {from, to, count, reason, path, leads}` (LLD-697), and the app calls
-- `crm_distribute` and `crm_reassign` first on every handover (crm-intake.js). A second
-- writer here would give the same move two rows in two places.
-- ============================================================================

begin;

-- ---- the table ----------------------------------------------------------------
-- The shape is the live one, read off the live writer and the live readers rather than
-- guessed: `crm_audit_write` (0099b) inserts actor_id, action, entity, entity_id and
-- detail, and casts entity_id to text; `crm_settings_log` (0110) reads action, at,
-- detail and actor_id; the KPI and page functions in 0119 join `leads.id::text` to
-- `audit_log.entity_id` and read `detail ->> 'to'`. `id` and `at` carry defaults, so a
-- writer that omits them still lands a row.
create table if not exists public.audit_log (
  id        bigint generated always as identity primary key,
  actor_id  uuid not null references public.profiles(id) on delete restrict,
  action    text not null check (action in ('account', 'export', 'distribution', 'settings')),
  entity    text,
  entity_id text,
  detail    jsonb not null default '{}'::jsonb,
  at        timestamptz not null default now()
);

comment on table public.audit_log is
  'الأربع سجلات في جدول واحد، و action هو نوع السجل (LLD-006). سجل التوزيع هو action = ''distribution''.';
comment on column public.audit_log.action is
  'O-AUDIT-02.R1 إلى O-AUDIT-05.R1: account, export, distribution, settings.';
comment on column public.audit_log.detail is
  'O-AUDIT-04.R1: لسطر التوزيع {from, to, count, reason, path, leads} في meta (LLD-697).';

-- ---- the two indexes ----------------------------------------------------------
-- LLD-308 names `audit_entity (action, entity, entity_id)` for a lead's distribution
-- history: it is the lookup behind «سجل التوزيع» on one lead. The second is the page
-- order every reader uses (`order by at desc`), the same index 0099 created.
create index if not exists audit_entity   on public.audit_log (action, entity, entity_id);
create index if not exists audit_log_at   on public.audit_log (at desc);

-- A distribution row written by crm_claim_leads is one row per move, so its entity_id
-- is null and the lead ids sit in detail.meta.leads (0119; verified on the chain: one
-- handover of one lead lands `entity_id = null`, `meta = {to, from, path, count, leads,
-- reason}`). This index is what answers "this lead's distribution history" against that
-- shape. It is not in the design, which expects the lead in entity_id (LLD-308,
-- LLD-639); the two cannot both be true, and that disagreement is reported, not settled
-- here.
create index if not exists audit_dist_leads on public.audit_log
  using gin ((detail -> 'meta' -> 'leads'))
  where action = 'distribution';

-- ---- who may read the distribution rows ---------------------------------------
-- LLD-414 writes this policy as
--   is_staff() and crm_scope_ok(((detail -> 'meta') ->> 'to_seller')::uuid)
-- but the writer contract in LLD-697, and 0119, put the receiver in `meta.to`. A policy
-- reading `meta.to_seller` would match no row that will ever exist, so the design's
-- wording and its own writer disagree. The owner ruled on 2026-12-30 that the writer
-- wins and the policy follows the data: it reads `meta.to`.
--
-- The policy is permissive and additive. The live `audit_read` policy (company-wide)
-- stays exactly as it is; this one only widens a team lead's view to the distribution
-- rows whose receiver is inside their scope. It is created only where the scope helper
-- exists, because that helper is live and has no definition in this repository.
alter table public.audit_log enable row level security;

do $$
begin
  if to_regprocedure('public.crm_scope_ok(uuid)') is not null then
    execute $p$drop policy if exists audit_read_distribution on public.audit_log$p$;
    execute $p$create policy audit_read_distribution on public.audit_log for select to authenticated
      using (action = 'distribution'
             and public.is_staff()
             and public.crm_scope_ok(nullif(detail -> 'meta' ->> 'to', '')::uuid))$p$;
  else
    raise notice 'crm_scope_ok(uuid) is not on this database: distribution read policy skipped';
  end if;
end $$;

-- ---- who may touch the table directly -----------------------------------------
-- The app reads this table itself as the signed-in user (crm-admin.js, crm-people.js
-- select id, at, actor_id, action, entity, entity_id, detail), so the grant to
-- authenticated and the row-level policy on it stay exactly as the live database has
-- them. anon gets nothing: it never had access, and a fresh chain should not start with
-- it.
revoke all on public.audit_log from anon;

commit;

-- ============================================================================
-- What this file deliberately does not do
--
-- 1. No second distribution table. The rule is answered by audit_log, and a table of
--    its own would duplicate every move, diverge from the log the app reads, and make
--    `crm_audit_page` and the KPI "pulled" counts (which read audit_log) miss it.
--
-- 2. No closed set of reasons. `p_reason` is plain text in the design (4.24, LLD-063)
--    and the distribution screen takes it from a free-text input, so a check constraint
--    or an enum here would invent a list the design does not give and reject what the
--    screen sends today. The owner ruled on 2026-12-30 that it stays free text.
--
-- 3. No change to how a distribution row is keyed. One log row per move (LLD-001), the
--    lead ids in detail.meta.leads, the receiver in detail.meta.to. The 0119 readers
--    that joined on entity_id now expand meta.leads instead (crm_kpi_seller,
--    crm_kpi_company, crm_overview), which is the owner's ruling of the same date.
-- ============================================================================

-- reverse
-- begin;
--   drop policy if exists audit_read_distribution on public.audit_log;
--   drop index if exists public.audit_dist_leads;
--   drop index if exists public.audit_entity;
-- commit;
-- The table is never dropped by a reverse: it exists on the live database and carries
-- rows. The revoke from anon is not reversed either: anon never had access to it.
