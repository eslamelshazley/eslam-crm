-- ============================================================================
-- 0087_test_hooks_key_lookup.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: test_row reads the primary key from the catalogue instead of assuming id, so lead_state works, and test_rows rejects an invalid order instead of passing it to SQL.
-- Source file: 87_test_hooks_key_lookup-e714391e.sql (md5 df469f46dcbbe8a81aa8ec88f1632931)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 87_test_hooks_key_lookup.sql
-- test_row كان بيدوّر على عمود id في كل جدول، فـ lead_state (مفتاحه lead_id)
-- كان بيرجّع «column t.id does not exist». بقى بيقرا المفتاح الأساسي من الكتالوج،
-- فمش محتاج نضيف جدول جديد كل مرة، وبيقارن نص-بنص فبيشتغل مع uuid وtext.
-- test_rows كمان بقى بيرفض ترتيب مش سليم بدل ما يمرّره للـ SQL زي ما هو.
-- باقي الدوال زي ما هي.
-- ============================================================================

begin;

create or replace function test.test_row(p_tbl text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_tbl text := test._tbl(p_tbl);
  v_key text;
  v_out jsonb;
begin
  perform test._guard();

  /* the table's own primary key, whatever it is called: id, lead_id, user_id ... */
  select a.attname into v_key
    from pg_index i
    join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
   where i.indrelid = format('public.%I', v_tbl)::regclass
     and i.indisprimary
   order by array_position(i.indkey, a.attnum)
   limit 1;

  if v_key is null then
    raise exception 'table % has no primary key to look a row up by', v_tbl;
  end if;

  execute format('select to_jsonb(t) from public.%I t where t.%I::text = $1 limit 1', v_tbl, v_key)
    into v_out using p_id::text;
  return v_out;
end $fn$;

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
      if k !~ '^[a-z_]+$' then
        raise exception 'bad column %', k;
      end if;
      v_n := v_n + 1;
      v_where := v_where || case when v_n = 1 then ' where ' else ' and ' end
        || format('%I = %L', k, p_where ->> k);
    end loop;
  end if;
  if p_order is not null and p_order !~ '^[a-z_]+( (asc|desc))?(, ?[a-z_]+( (asc|desc))?)*$' then
    raise exception 'bad order clause %', p_order;
  end if;
  v_sql := format('select to_jsonb(t) from public.%I t %s %s limit %s',
                  v_tbl, v_where,
                  case when p_order is null then '' else 'order by ' || p_order end,
                  greatest(1, least(coalesce(p_limit, 100), 1000)));
  return query execute v_sql;
end $fn$;

commit;

-- ============================================================================
-- After applying, as qa:
--   select public.test_row('lead_state', '<a lead id>');   -- now returns the row
--   select public.test_rows('batch_leads', '{"batch_id":"<id>"}');
-- ============================================================================
