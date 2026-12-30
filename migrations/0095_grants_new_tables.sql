-- ============================================================================
-- 0095_grants_new_tables.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Grants the table privileges 93 and 94 created; without them every read answered 42501 even though the policies were right.
-- Source file: 95_grants_new_tables-3c84c234.sql (md5 d4544bff1bb1869ebeeb16e14a592da4)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 95_grants_new_tables.sql
--
-- 93 and 94 created four tables and enabled row level security on them, but
-- never granted the table privileges. RLS decides which rows a role may see;
-- the grant decides whether the role may touch the table at all. Without it
-- every read answers 42501 "permission denied" even though the policy is right.
--
-- Found by probe: freelancers, freelancer_payouts, sales and sale_split_history
-- all refused a select as the seller with the hint "GRANT SELECT ON ... TO
-- authenticated".
--
-- Least privilege: a signed-in user may read all four; writes stay where the
-- policies put them (the sale tables answer false to every write, so their
-- insert/update grants would be dead letters and are not given).
-- ============================================================================

begin;

grant select on public.freelancers        to authenticated;
grant insert, update, delete on public.freelancers to authenticated;

grant select on public.freelancer_payouts to authenticated;
grant insert, update, delete on public.freelancer_payouts to authenticated;

grant select on public.sales              to authenticated;
grant select on public.sale_split_history to authenticated;

revoke all on public.freelancers         from anon;
revoke all on public.freelancer_payouts  from anon;
revoke all on public.sales               from anon;
revoke all on public.sale_split_history  from anon;

commit;

-- ============================================================================
-- After applying, as the seller:
--   select * from public.freelancers limit 1;        -- 200, rows visible
--   select * from public.sales limit 1;              -- 200, only leads he can see
--   insert into public.sales (lead_id, amount, closing_seller_id, commission_closing, commission_source, created_by)
--     values (...);                                  -- still refused: the write policy is false
-- ============================================================================

-- reverse
-- begin;
--   revoke all on public.sale_split_history from authenticated;
--   revoke all on public.sales from authenticated;
--   revoke all on public.freelancer_payouts from authenticated;
--   revoke all on public.freelancers from authenticated;
-- commit;
