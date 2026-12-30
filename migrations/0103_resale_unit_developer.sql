-- ============================================================================
-- 0103_resale_unit_developer.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Adds public.resale_units.developer so a deal the CRM records shows the same four facts as a manual row, instead of a blank developer.
-- Source file: 103_resale_unit_developer-f7dc4516.sql (md5 212f1744eec56fab0e19d63331cb05fb)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 103_resale_unit_developer.sql
--
-- Decision on the developer field: a sale the CRM records is a deal like any other, so
-- the flag has to show the same four facts for it. Right now the CRM path can carry the
-- unit and the project (through resale_units) but not the developer, because no column
-- anywhere holds it. So this migration adds public.resale_units.developer and the
-- history view reads it. I did not accept "developer only on manual rows": that would
-- show a blank developer on every deal recorded today, which is the case the owner
-- actually cares about, and it would make the same client's history look inconsistent
-- between an old deal and a new one.
--
-- The app gets the matching input on the resale unit form in the same build, so the
-- column can be filled. Until a unit carries a developer, its sales show an empty
-- developer rather than a guessed one.
-- ============================================================================

begin;

alter table public.resale_units add column if not exists developer text;

create or replace view public.client_deal_history as
  select cd.id, cd.client_phone, cd.unit_no, cd.project, cd.developer, cd.price,
         cd.closed_by, cd.closed_on, cd.note, 'manual'::text as source, cd.lead_id, cd.created_at
    from public.client_deals cd
   where cd.deleted_at is null
  union all
  select s.id, l.phone_e164,
         coalesce(ru.code, ru.title), coalesce(ru.project, l.project), ru.developer,
         s.amount, s.closing_seller_id, s.sale_date, null::text, 'crm'::text,
         s.lead_id, s.created_at
    from public.sales s
    join public.leads l on l.id = s.lead_id
    left join public.resale_units ru on ru.id = s.unit_id
   where s.voided_at is null;

grant select on public.client_deal_history to authenticated;

commit;

-- ============================================================================
-- After applying:
--   select column_name from information_schema.columns
--    where table_name = 'resale_units' and column_name = 'developer';   -- one row
--   update public.resale_units set developer = 'Palm Hills' where id = '<unit>';
--   select * from public.client_deal_history where client_phone = '<phone>';
-- ============================================================================

-- reverse
-- begin;
--   alter table public.resale_units drop column if exists developer;
--   -- then re-apply the view from 102 as patched
-- commit;
