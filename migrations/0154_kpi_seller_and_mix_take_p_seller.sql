-- ============================================================================
-- 0154_kpi_seller_and_mix_take_p_seller.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the two KPI readers accept the argument the screen actually sends,
-- so the figures come from the function instead of the fallback arithmetic.
--   LLD-573  each figure a screen paints comes from one function, and each is the
--            only place its own arithmetic exists (O-KPI-05.R1, M7)
-- What is wrong today: crm-admin.js:342 and :345 call crm_kpi_seller and crm_kpi_mix
-- with `p_seller`, and 0119:1699 and :2159 declare `p_scope` and `p_id` instead. The
-- RPC layer finds no function with that argument name, the call fails, and figure()
-- (crm-admin.js:340-374) falls back to LOCAL.overview and LOCAL.kpi — a second copy of
-- the arithmetic in the same file. That is the disagreement this row forbids.
--
-- Two thin overloads rather than two rewritten functions: a three-argument
-- crm_kpi_seller(date, date, uuid) and crm_kpi_mix(date, date, uuid) that pass the
-- seller through as the scope's id. The four-argument versions stay exactly as 0119
-- wrote them and keep serving p_scope/p_id callers such as crm_kpi_funnel's shape, so
-- nothing that works today changes.
--   p_seller null      -> the whole company, which is what both call sites send
--   p_seller a profile -> that seller's figures, scope 'company' with the id set
-- No ambiguity between the two shapes: the three-argument ones declare p_seller and
-- the four-argument ones do not, so a call naming p_seller can only match one of them.
-- Depends on 0119 for both four-argument functions.
-- ============================================================================

begin;

create or replace function public.crm_kpi_seller(
  p_from date,
  p_to date,
  p_seller uuid default null)
returns jsonb
language sql
security definer
set search_path = public
as $fn$
  select public.crm_kpi_seller(p_from, p_to, 'company', p_seller)
$fn$;

grant execute on function public.crm_kpi_seller(date, date, uuid) to authenticated;
revoke execute on function public.crm_kpi_seller(date, date, uuid) from public, anon;

create or replace function public.crm_kpi_mix(
  p_from date,
  p_to date,
  p_seller uuid default null)
returns jsonb
language sql
security definer
set search_path = public
as $fn$
  select public.crm_kpi_mix(p_from, p_to, 'company', p_seller)
$fn$;

grant execute on function public.crm_kpi_mix(date, date, uuid) to authenticated;
revoke execute on function public.crm_kpi_mix(date, date, uuid) from public, anon;

commit;

-- reverse
-- begin;
--   drop function if exists public.crm_kpi_seller(date, date, uuid);
--   drop function if exists public.crm_kpi_mix(date, date, uuid);
-- commit;
