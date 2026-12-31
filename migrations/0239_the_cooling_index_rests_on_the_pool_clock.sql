-- ============================================================================
-- Renumbered 0234 -> 0239 on 31 December 2026: it was written in the lld-db-open bundle
-- (72f22d8), where its number collided with a file on main. The SQL below is byte-identical to
-- the bundle's file (md5 279cb2908f0ca60a2f3d19d1b0be9e02); only this note and the closing ledger block are new. The block
-- frees the old number from the ledger, and only if the row it finds is these exact bytes.
-- 0239_the_cooling_index_rests_on_the_pool_clock.sql
-- Status: new, not applied
-- What it does: adds the index the design calls leads_cooling. LLD 471 defines it as
-- (cooling_until) where cooling_until is not null, and that column does not exist: the pool
-- clock replaced it (leads.pool_clock_at, written when a lead enters the pool and restarted by
-- an attempt), and the cooling end is that clock plus the cooling period, computed at read.
-- This file restates the design's column, not its intent: the index is on leads(pool_clock_at)
-- where it is not null, the same partial shape, and it serves the two reads the design names -
-- the distribution screen's cooling bucket and the ready count (S-PIPE-20.R4, O-DIST-01.R1).
-- Closes: LLD-289, with the column restated.
-- Design references: LLD-289, LLD 471, S-PIPE-20.R4, O-DIST-01.R1
-- Dependencies: 0104b (the pool clock), 0156 (the other indexes)
-- Behaviour changes to check before deploy: none - an index changes no answer, only the cost.
-- Reverse: drop index if exists public.leads_cooling;
-- Selects that would block it: none.
--   select indexname from pg_indexes where tablename = 'leads' and indexname = 'leads_cooling';
-- ============================================================================

begin;

create index if not exists leads_cooling on public.leads (pool_clock_at)
  where pool_clock_at is not null;

comment on index public.leads_cooling is
  'LLD-289 restated: the design indexes cooling_until, which the pool clock replaced; this is the same partial shape on leads.pool_clock_at, where it is not null.';

commit;

-- ============================================================================
-- Free the old number, and only if this file is what holds it.
-- ============================================================================
do $ledger$
declare v_freed int := 0;
begin
  if to_regclass('public.migration_ledger') is null then
    raise notice 'no migration_ledger table here; nothing to free';
    return;
  end if;
  delete from public.migration_ledger
   where number = '0234' and md5 = '279cb2908f0ca60a2f3d19d1b0be9e02' and filename = '0234_the_cooling_index_rests_on_the_pool_clock.sql';
  get diagnostics v_freed = row_count;
  if v_freed = 1 then
    raise notice 'ledger: freed 0234, which held these exact bytes; 0239 will be recorded by the applier';
  else
    raise notice 'ledger: nothing freed at 0234 - it does not hold md5 279cb2908f0ca60a2f3d19d1b0be9e02. If it holds a different file, that file owns the number';
  end if;
end
$ledger$;
