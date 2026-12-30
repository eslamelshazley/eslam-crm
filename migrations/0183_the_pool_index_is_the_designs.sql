-- ============================================================================
-- 0183_the_pool_index_is_the_designs.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Replaces the pool index with the one the design names: entered_at desc, id desc,
--   on the same partial predicate. The keyset pager orders by that pair and the
--   existing index carries entered_at only, so the tie-break sorts in memory.
--
-- Closes
--   LLD-287  leads_pool is (entered_at desc, id desc) where owner_id is null and
--            is_dnc = false
--
-- Design references
--   S-PIPE-01.R4, O-PERF-02.R1
--
-- Dependencies
--   0081 (leads), 0092 (the existing leads_pool_idx)
--
-- Behaviour changes to check before deploy
--   1. A wider index on the same predicate. The build locks writes to leads while it
--      builds; on a table this size that is a short wait, not a long one.
--   2. No query changes meaning: the predicate is identical and the extra column is
--      only the tie-break.
-- ============================================================================

create index if not exists leads_pool_keyset_idx
  on public.leads (entered_at desc, id desc)
  where owner_id is null and is_dnc = false;

drop index if exists public.leads_pool_idx;

-- ============================================================================
-- reverse
--
--   create index if not exists leads_pool_idx on public.leads (entered_at)
--     where owner_id is null and is_dnc = false;
--   drop index if exists public.leads_pool_keyset_idx;
-- ============================================================================
