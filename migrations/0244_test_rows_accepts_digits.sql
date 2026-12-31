-- ============================================================================
-- 0244_test_rows_accepts_digits.sql
-- Status: not applied (prepared on branch unskip-cases, 31 December 2026)
-- What it does: test.test_rows accepts a column name that carries a digit. Its guard was
--   '^[a-z_]+$', so a filter on leads.phone_e164 - a real column, and the one several cases
--   filter on - was refused with "bad column phone_e164" and the case died before it asserted
--   anything. The order-clause guard had the same shape and is widened the same way.
--   Nothing else changes: the identifier is still interpolated with %I and the value with %L,
--   so the guard was never what made the statement safe.
-- Numbering: 0225-0243 are in flight on live (0233-0240 from the bundle, 0243 the ledger), so
--   this takes the next number clear of them rather than colliding with a file already spent.
-- Dependencies: 0087 (the body this replaces)
-- Reverse: re-apply 0087_test_hooks_key_lookup.sql
-- ============================================================================

begin;

create or replace function test.test_rows(p_tbl text, p_where jsonb default '{}'::jsonb, p_order text default null, p_limit int default 100)
returns setof jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_tbl text := test._tbl(p_tbl);
  v_sql text;
  v_where text := '';
  k text;
  v_n int := 0;
begin
  perform test._guard();
  if p_where is not null and p_where <> '{}'::jsonb then
    for k in select jsonb_object_keys(p_where) loop
      /* a column name may carry digits: leads.phone_e164 is the one that caught this, and a
         filter on it was refused as "bad column" for a name that is perfectly legal */
      if k !~ '^[a-z_][a-z0-9_]*$' then
        raise exception 'bad column %', k;
      end if;
      v_n := v_n + 1;
      v_where := v_where || case when v_n = 1 then ' where ' else ' and ' end
        || format('%I = %L', k, p_where ->> k);
    end loop;
  end if;
  if p_order is not null and p_order !~ '^[a-z_][a-z0-9_]*( (asc|desc))?(, ?[a-z_][a-z0-9_]*( (asc|desc))?)*$' then
    raise exception 'bad order clause %', p_order;
  end if;
  v_sql := format('select to_jsonb(t) from public.%I t %s %s limit %s',
                  v_tbl, v_where,
                  case when p_order is null then '' else 'order by ' || p_order end,
                  greatest(1, least(coalesce(p_limit, 100), 1000)));
  return query execute v_sql;
end $fn$;

commit;
