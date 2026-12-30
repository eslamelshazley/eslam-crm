-- ============================================================================
-- 0139_batch_leads_result.sql
-- Status: applied on live, 2026-12-31.
-- What it does: adds `batch_leads.result`, the column the close writes each lead's
-- result into, with its foreign key to `lead_status(code)`.
--   LLD-048  `batch_leads.result` — the column the close and the worked check read
--   LLD-137  the same column, typed text and nullable, fk `lead_status(code)`
-- Why it is missing: 0081:151-156 and 0120:151-156 create `batch_leads` with
-- batch_id, lead_id, added_at and closed_at only, and no migration since adds a
-- column. `close_batch` (0125) therefore records a lead's result on `lead_state`
-- only, and the per-batch history the close is meant to keep is not kept.
-- Depends on: `lead_status.code`, the primary key 0081 creates (lead_status_pkey).
-- Nothing reads the column yet: the close that writes it is a later item, so this
-- file adds the column and its key and changes no behaviour on its own.
-- ============================================================================

begin;

alter table public.batch_leads add column if not exists result text;

-- LLD-137: fk lead_status(code). on update cascade, the same way lead_state.status_code
-- carries its key, so a renamed result code moves with the rows that use it.
do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'batch_leads_result_fkey'
       and conrelid = 'public.batch_leads'::regclass
  ) then
    alter table public.batch_leads
      add constraint batch_leads_result_fkey
      foreign key (result) references public.lead_status (code) on update cascade;
  end if;
end $$;

commit;

-- reverse
-- begin;
--   alter table public.batch_leads drop constraint if exists batch_leads_result_fkey;
--   alter table public.batch_leads drop column if exists result;
-- commit;
