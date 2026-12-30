-- ============================================================================
-- 0205_retire_the_retention_pass.sql
--
-- Status: applied to the live project on 2026-12-31.
--
-- Owner's rule, 2026-12-31: nothing may permanently delete a lead.
--
-- What it does: replaces the body of public.crm_purge_retention with one that raises. The
-- function was the only routine on the database that deletes leads in bulk: it read
-- retention_policy, deleted the rows hanging off each expired lead and then the lead itself
-- (0161 and 0179 put that path in place). 0182, which scheduled it monthly, is not applied
-- and will not be. The function stays, with the same signature and return type, so every
-- reference to it still resolves; a call now fails loudly instead of deleting anything.
-- Grants are untouched.
--
-- Reversal: the previous body is in 0179 and in the dump taken on 2026-12-31 at 01:31.
-- The default on p_dry_run is kept as it was; dropping it makes create or replace fail with
-- 'cannot remove parameter defaults from existing function'.
-- ============================================================================

begin;

create or replace function public.crm_purge_retention(p_dry_run boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
begin
  raise exception 'crm_purge_retention is retired: the owner''s rule is that nothing may delete a lead'
    using errcode = 'raise_exception',
          hint = 'no retention pass runs on this database';
end;
$fn$;

commit;
