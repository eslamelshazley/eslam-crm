-- ============================================================================
-- 0140_leads_full_name_length.sql
-- Status: applied on live, 2026-12-31.
-- What it does: adds the length check the design puts on `leads.full_name`.
--   LLD-078  `length(btrim(full_name)) between 1 and 120`
-- Live today: `leads.full_name` is text with no check at all (0081:74), so a lead
-- can be stored with an empty name or with 4,000 characters. 0119:818 records the
-- same finding in its own words.
-- The constraint is added NOT VALID: it is enforced on every insert and update from
-- the moment it is created, and existing rows are not re-scanned. That is deliberate.
-- A validated constraint would make the file fail on any live row that already holds
-- an empty name, and the design's own backfill order puts the data clean-up before
-- the validation, not inside it. `alter table public.leads validate constraint
-- leads_full_name_length;` is the one line that finishes the job once the rows are
-- clean, and it is not run here.
-- A null full_name still passes the check: the design says the column is not null,
-- which is a different row and is not this file's item.
-- ============================================================================

begin;

do $$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'leads_full_name_length'
       and conrelid = 'public.leads'::regclass
  ) then
    alter table public.leads
      add constraint leads_full_name_length
      check (length(btrim(full_name)) between 1 and 120) not valid;
  end if;
end $$;

commit;

-- reverse
-- begin;
--   alter table public.leads drop constraint if exists leads_full_name_length;
-- commit;
