-- ============================================================================
-- 0233_a_seller_reads_their_team_lead.sql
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
