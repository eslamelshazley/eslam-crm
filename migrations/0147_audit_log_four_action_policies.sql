-- ============================================================================
-- 0147_audit_log_four_action_policies.sql
-- Status: applied on live, 2026-12-31.
-- What it does: replaces the one owner-wide read policy on `audit_log` with the four
-- the design names, one per `action`.
--   LLD-426  0124 replaces it with the four below, one per `action`; the settings log's
--            crm_settings_log already reads through the same table
--   LLD-427  the four are permissive policies on one table and are OR-ed, each
--            restricted by `action`, so a row of one action is reachable only through
--            its own policy
--   LLD-413  `action = 'export'`      -> is_company_wide()   (O-AUDIT-03.R1)
--   LLD-415  `action = 'settings'`    -> is_company_wide()   (O-AUDIT-05.R1)
--            the other two are the same four: account -> is_owner() (O-AUDIT-02.R1)
--            and distribution -> is_staff() and crm_scope_ok(to) (O-AUDIT-04.R1)
-- Live today: `audit_read`, owner-only, created by 0136:33 as the live database has
-- it, plus `audit_read_distribution`, which 0123:88-99 creates only where the scope
-- helper exists. Both are dropped here so one file owns the whole read rule.
--
-- The distribution predicate reads `detail -> 'meta' ->> 'to'`, not the design's
-- `to_seller`. 0123:74-81 records the owner's ruling of 2026-12-30: the writer in
-- 0119 puts the receiver in `meta.to`, so a policy reading `to_seller` would match no
-- row that will ever exist. That ruling is followed here rather than re-litigated.
--
-- The consequence of LLD-427, stated so it is not a surprise: a row whose `action` is
-- none of the four is now readable by nobody, the owner included, because the
-- catch-all policy is gone. The writer in use today produces only these four
-- ('account' from 0099b and 0113, 'settings' from 0110, 'distribution' from 0119,
-- 'export' from the export path), so no row in the table falls outside them.
-- `crm_scope_ok(uuid)` is live and has no definition in this repository (0123:92 says
-- the same), so the distribution policy is created only where it exists, and a
-- database without it gets a notice and the other three policies.
-- ============================================================================

begin;

alter table public.audit_log enable row level security;

drop policy if exists audit_read on public.audit_log;
drop policy if exists audit_read_distribution on public.audit_log;

-- LLD-426 + LLD-427: four permissive policies, each pinned to its own action.
drop policy if exists audit_read_account on public.audit_log;
create policy audit_read_account on public.audit_log for select to authenticated
  using (action = 'account' and public.is_owner());

drop policy if exists audit_read_export on public.audit_log;
create policy audit_read_export on public.audit_log for select to authenticated
  using (action = 'export' and public.is_company_wide());

drop policy if exists audit_read_settings on public.audit_log;
create policy audit_read_settings on public.audit_log for select to authenticated
  using (action = 'settings' and public.is_company_wide());

do $$
begin
  if to_regprocedure('public.crm_scope_ok(uuid)') is not null then
    execute $p$drop policy if exists audit_read_distribution on public.audit_log$p$;
    execute $p$create policy audit_read_distribution on public.audit_log for select to authenticated
      using (action = 'distribution'
             and public.is_staff()
             and public.crm_scope_ok(nullif(detail -> 'meta' ->> 'to', '')::uuid))$p$;
  else
    raise notice 'crm_scope_ok(uuid) is not on this database: the distribution read policy is not created';
  end if;
end $$;

commit;

-- reverse
-- begin;
--   drop policy if exists audit_read_account on public.audit_log;
--   drop policy if exists audit_read_export on public.audit_log;
--   drop policy if exists audit_read_settings on public.audit_log;
--   drop policy if exists audit_read_distribution on public.audit_log;
--   create policy audit_read on public.audit_log for select to authenticated
--     using (public.is_owner());
-- commit;
