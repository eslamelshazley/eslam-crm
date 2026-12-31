-- ============================================================================
-- Renumbered 0233 -> 0238 on 31 December 2026: it was written in the lld-db-open bundle
-- (72f22d8), where its number collided with a file on main. The SQL below is byte-identical to
-- the bundle's file (md5 491ebfb3f62a06626de2b4bccb670d38); only this note and the closing ledger block are new. The block
-- frees the old number from the ledger, and only if the row it finds is these exact bytes.
-- 0238_a_seller_reads_their_team_lead.sql
-- Status: new, not applied
-- What it does: adds the one read policy profiles was missing. profiles_read admits the caller's
-- own row, the owner, and a team lead reading their team; profiles_read_hos admits the head of
-- sales. A seller reading their own team lead's row - the name behind "under X" on their own
-- profile and in the header - matched none of them.
-- The predicate is id = my_team_lead_id(), which is already a definer function and answers the
-- caller's team lead, or the caller themselves when they have none. A definer function rather
-- than a subquery over profiles: a policy that reads its own table would recurse.
-- Closes: LLD-398.
-- Design references: LLD-398, A-AUTH-08.R1, O-USERS-04.R1
-- Dependencies: 0134 (the policies), 0133 (my_team_lead_id)
-- Behaviour changes to check before deploy: a seller can now select their team lead's profile
-- row. Nothing else opens: the row is still not writable by them (profiles_update_self and the
-- column grant from 0225 decide that), and no other seller's row becomes readable.
-- Reverse: drop policy if exists profiles_read_team_lead on public.profiles;
-- Selects that would block it: none.
-- ============================================================================

begin;

drop policy if exists profiles_read_team_lead on public.profiles;
create policy profiles_read_team_lead on public.profiles as permissive for select to authenticated
  using (id = public.my_team_lead_id());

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
   where number = '0233' and md5 = '491ebfb3f62a06626de2b4bccb670d38' and filename = '0233_a_seller_reads_their_team_lead.sql';
  get diagnostics v_freed = row_count;
  if v_freed = 1 then
    raise notice 'ledger: freed 0233, which held these exact bytes; 0238 will be recorded by the applier';
  else
    raise notice 'ledger: nothing freed at 0233 - it does not hold md5 491ebfb3f62a06626de2b4bccb670d38. If it holds a different file, that file owns the number';
  end if;
end
$ledger$;
