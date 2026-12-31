-- ============================================================================
-- 0297_the_oracle_fault_uses_a_kind_the_table_allows.sql
--
-- The third and last of the seed's literals that the tables refuse, found by running the global
-- setup: ops_faults.kind is constrained to ('save','pull','close','export','import','job','screen')
-- on live, and 0288 writes 'QA oracle fault'. The marker moves to the message, which has no
-- constraint, and the reset follows it there - the row it makes stays the row it removes.
--
-- With 0295 and 0296 this is what stood between the suite and its first case: three literals in a
-- fixture that nothing had ever run.
--
-- Dependencies: 0288 (the functions), the live ops_faults_kind_check.
-- Reverse: the same replacement backwards.
-- ============================================================================

begin;
set local search_path = public, test;

do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'test' and p.proname = 'test_seed_oracle_rows';
  if d is null then raise exception 'test.test_seed_oracle_rows is not there'; end if;
  d := replace(d, '''QA oracle fault''', '''job''');
  execute d;
end $$;

do $$
declare d text;
begin
  select pg_get_functiondef(p.oid) into d
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'test' and p.proname = 'test_reset_oracle_rows';
  if d is null then raise exception 'test.test_reset_oracle_rows is not there'; end if;
  d := replace(d, 'delete from public.ops_faults      where kind = ''QA oracle fault'';',
                  'delete from public.ops_faults      where kind = ''job'' and message = ''a fault the oracle can read'';');
  execute d;
end $$;

commit;
