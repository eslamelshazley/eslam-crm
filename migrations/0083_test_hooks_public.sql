-- ============================================================================
-- 0083_test_hooks_public.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Exposes the test hooks in public under the documented names, because PostgREST does not serve the test schema; the qa guard stays inside the originals.
-- Source file: 83_test_hooks_public-6229b6b9.sql (md5 1da5a70e4d02b764bee632de5cdf4444)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 83_test_hooks_public.sql
-- الدوال الستة اتعملت في سكيما test، و PostgREST مش بيعرض غير public، فالاختبار
-- مش شايفها. هنا بتربط في public بنفس الأسماء اللي وثيقة الهوكس بتسميها:
-- test_seed · test_row · test_rows · test_scalar · test_force · test_reset ·
-- test_advance_clock. الحارس بتاع حساب qa جوه الدوال الأصلية زي ما هو.
-- ============================================================================

begin;

create or replace function public.test_seed(p_scenario text, p_args jsonb default '{}'::jsonb)
returns jsonb language sql security definer set search_path = public, test
as $$ select test.test_seed(p_scenario, p_args) $$;

create or replace function public.test_row(p_tbl text, p_id uuid)
returns jsonb language sql security definer set search_path = public, test
as $$ select test.test_row(p_tbl, p_id) $$;

create or replace function public.test_rows(p_tbl text, p_where jsonb default '{}'::jsonb, p_order text default null, p_limit int default 100)
returns setof jsonb language sql security definer set search_path = public, test
as $$ select * from test.test_rows(p_tbl, p_where, p_order, p_limit) $$;

create or replace function public.test_scalar(p_key text, p_args jsonb default '{}'::jsonb)
returns jsonb language sql security definer set search_path = public, test
as $$ select test.test_scalar(p_key, p_args) $$;

create or replace function public.test_force(p_data text, p_op text, p_role text, p_id uuid)
returns jsonb language sql security definer set search_path = public, test
as $$ select test.test_force(p_data, p_op, p_role, p_id) $$;

create or replace function public.test_reset(p_scenario text)
returns void language sql security definer set search_path = public, test
as $$ select test.test_reset(p_scenario) $$;

create or replace function public.test_advance_clock(p_seconds int)
returns void language sql security definer set search_path = public, test
as $$ select test.test_advance_clock(p_seconds) $$;

grant execute on function public.test_seed(text, jsonb) to authenticated;
grant execute on function public.test_row(text, uuid) to authenticated;
grant execute on function public.test_rows(text, jsonb, text, int) to authenticated;
grant execute on function public.test_scalar(text, jsonb) to authenticated;
grant execute on function public.test_force(text, text, text, uuid) to authenticated;
grant execute on function public.test_reset(text) to authenticated;
grant execute on function public.test_advance_clock(int) to authenticated;

revoke execute on function public.test_seed(text, jsonb) from public, anon;
revoke execute on function public.test_row(text, uuid) from public, anon;
revoke execute on function public.test_rows(text, jsonb, text, int) from public, anon;
revoke execute on function public.test_scalar(text, jsonb) from public, anon;
revoke execute on function public.test_force(text, text, text, uuid) from public, anon;
revoke execute on function public.test_reset(text) from public, anon;
revoke execute on function public.test_advance_clock(int) from public, anon;

commit;

-- ============================================================================
-- After applying, as qa:
--   select public.test_scalar('owned_count');
--   select public.test_seed('lead_private_pool');
--   select public.test_reset('lead_private_pool');
-- Any other account gets «test hooks are for the test account only».
-- ============================================================================
