-- ============================================================================
-- 0143_attempts_batch.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the index the design names on `attempts` and neither the live database
-- nor 0138 carries.
--   LLD-301  attempts_batch  attempts (batch_id) where batch_id is not null
--            the per-batch history and the close's worked check (S-PIPE-17.R1,
--            S-PIPE-17.R2)
-- `attempts.batch_id` carries only its foreign key (0081:888), and a foreign key is not
-- an index on the referencing side. 0138 records the same gap and does not create it.
-- The predicate matches the design's own `where batch_id is not null`, so the index
-- carries the rows the per-batch read asks for and nothing else.
-- ============================================================================

begin;

create index if not exists attempts_batch on public.attempts (batch_id)
  where batch_id is not null;

commit;

-- reverse
-- begin;
--   drop index if exists public.attempts_batch;
-- commit;
