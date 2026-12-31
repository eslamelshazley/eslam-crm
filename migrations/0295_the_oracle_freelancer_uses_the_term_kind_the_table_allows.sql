-- ============================================================================
-- 0295_the_oracle_freelancer_uses_the_term_kind_the_table_allows.sql
--
-- 0288's seed writes the freelancer with term_kind 'percent'; the table's own constraint
-- (freelancers_term_kind, 0093) allows 'pct' or 'fixed'. So the seed raised 23514 and the whole
-- global setup died on it - the run could not start at all, and the error names the row rather
-- than the typo, which is why it read as a data problem.
--
-- What this does: takes the function's own definition from the catalogue, changes the one literal,
-- and puts it back. Nothing else in the body is touched, so this cannot drift from 0288 the way a
-- hand-copied body would.
--
-- Dependencies: 0288 (the function), 0093 (the constraint).
-- Reverse: the same statement with 'pct' -> 'percent', which would restore the bug.
-- ============================================================================

begin;
set local search_path = public, test;

do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'test' and p.proname = 'test_seed_oracle_rows';
  if d is null then
    raise exception 'test.test_seed_oracle_rows is not there; 0288 has not run';
  end if;
  if position('''percent''' in d) = 0 then
    raise notice 'no percent literal left in the seed; nothing to change';
    return;
  end if;
  d := replace(d, '''percent''', '''pct''');
  execute d;
end $$;

commit;
