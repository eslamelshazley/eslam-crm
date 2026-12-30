-- ============================================================================
-- 0164_the_policies_the_design_states.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the row-level policies where the live predicate and the design's 3.2
-- table disagree. Each block names the row it closes and quotes the predicate it
-- replaces. Permissive policies are OR-ed, so where the design's predicate is narrower
-- than a live one the live policy is dropped, not shadowed.
--
--   LLD-339  attempts insert      seller_can_work(lead_id) and seller_id = auth.uid()
--                                 (live also admits is_owner() and in_my_team())
--   LLD-335  lead_state update    seller_can_work(lead_id) or (is_staff() and
--                                 can_view_lead(lead_id))
--   LLD-348  meetings delete      false — the live meetings_write is FOR ALL, so delete
--                                 is granted to owner, team lead and head of sales
--   LLD-351  roleplays delete     author_id = auth.uid() or is_staff()
--   LLD-352  lead_cil select      can_view_lead(lead_id)
--   LLD-353  lead_cil insert, update  seller_can_work(lead_id) or is_company_wide()
--   LLD-363  suppression insert   is_staff()
--   LLD-364  suppression delete   is_owner()
--   LLD-369  routing select       is_staff() and (is_campaign = false or is_company_wide())
--   LLD-370  routing write, share rows  is_staff() and is_campaign = false
--   LLD-375  freelancer_payouts delete  false — fp_write is FOR ALL
--   LLD-378  resale_units insert  auth.uid() is not null
--   LLD-379  resale_units update  created_by = auth.uid() or is_staff()
--   LLD-383  resale_interests insert, delete  can_view_lead(lead_id)
--   LLD-388  broadcasts insert    sender_id = auth.uid() and is_staff()
--   LLD-392  notifications update user_id = auth.uid(), and a trigger that only lets
--                                 read_at change
--   LLD-409  settings update      false — only crm_settings_update writes
--   LLD-410  targets              is_staff() and (seller_id is null or crm_scope_ok(seller_id))
--
-- Not here, and reported: LLD-327 (force row level security on all 46 tables). Every
-- function in this chain is `security definer` owned by the migration role, and forcing
-- RLS subjects the owner to the policies too, so the save, the pull and the close would
-- start being filtered by the caller's own policies. That is a decision about the
-- definer role, not a policy edit.
-- Not here either: LLD-331 (a leads update policy for staff) and LLD-329 (the insert
-- predicate), because both need the design's `internal()` predicate, which has no
-- definition in this repository — crm.internal is a setting, not a function, and a
-- policy that called it would have to invent one.
-- ============================================================================

begin;

-- ---- LLD-339 ---------------------------------------------------------------
drop policy if exists attempts_insert on public.attempts;
create policy attempts_insert on public.attempts for insert to authenticated
  with check (public.seller_can_work(lead_id) and seller_id = auth.uid());

-- ---- LLD-335 ---------------------------------------------------------------
drop policy if exists lead_state_update on public.lead_state;
create policy lead_state_update on public.lead_state for update to authenticated
  using (public.seller_can_work(lead_id)
         or (public.is_staff() and public.can_view_lead(lead_id)))
  with check (public.seller_can_work(lead_id)
              or (public.is_staff() and public.can_view_lead(lead_id)));

-- ---- LLD-348 ---------------------------------------------------------------
drop policy if exists meetings_write on public.meetings;
create policy meetings_insert on public.meetings for insert to authenticated
  with check ((public.seller_can_work(lead_id) and seller_id = auth.uid())
              or public.is_company_wide());
create policy meetings_update on public.meetings for update to authenticated
  using ((public.seller_can_work(lead_id) and seller_id = auth.uid())
         or public.is_company_wide())
  with check ((public.seller_can_work(lead_id) and seller_id = auth.uid())
              or public.is_company_wide());
-- and no delete policy: a meeting is not deleted by anybody (S-LEAD-05.R3)

-- ---- LLD-351 ---------------------------------------------------------------
drop policy if exists roleplays_delete on public.roleplays;
create policy roleplays_delete on public.roleplays for delete to authenticated
  using (author_id = auth.uid() or public.is_staff());

-- ---- LLD-352 and LLD-353 ---------------------------------------------------
drop policy if exists lead_cil_read on public.lead_cil;
create policy lead_cil_read on public.lead_cil for select to authenticated
  using (public.can_view_lead(lead_id));

drop policy if exists lead_cil_write on public.lead_cil;
create policy lead_cil_write on public.lead_cil for insert to authenticated
  with check (public.seller_can_work(lead_id) or public.is_company_wide());

drop policy if exists lead_cil_update on public.lead_cil;
create policy lead_cil_update on public.lead_cil for update to authenticated
  using (public.seller_can_work(lead_id) or public.is_company_wide())
  with check (public.seller_can_work(lead_id) or public.is_company_wide());

-- ---- LLD-363 and LLD-364 ---------------------------------------------------
drop policy if exists suppression_insert on public.suppression;
create policy suppression_insert on public.suppression for insert to authenticated
  with check (public.is_staff());

drop policy if exists suppression_delete on public.suppression;
create policy suppression_delete on public.suppression for delete to authenticated
  using (public.is_owner());

-- ---- LLD-369 and LLD-370 ---------------------------------------------------
drop policy if exists routing_read on public.routing;
create policy routing_read on public.routing for select to authenticated
  using (public.is_staff() and (is_campaign = false or public.is_company_wide()));

drop policy if exists routing_share_write on public.routing;
create policy routing_share_write on public.routing for all to authenticated
  using (is_campaign = false and public.is_staff())
  with check (is_campaign = false and public.is_staff());

-- ---- LLD-375 ---------------------------------------------------------------
drop policy if exists fp_write on public.freelancer_payouts;
create policy fp_insert on public.freelancer_payouts for insert to authenticated
  with check (public.is_company_wide());
create policy fp_update on public.freelancer_payouts for update to authenticated
  using (public.is_company_wide()) with check (public.is_company_wide());
-- and no delete policy: a payout is reversed, never deleted (O-FREE-05.R1)

-- ---- LLD-378 and LLD-379 ---------------------------------------------------
drop policy if exists resale_units_insert on public.resale_units;
create policy resale_units_insert on public.resale_units for insert to authenticated
  with check (auth.uid() is not null);

drop policy if exists resale_units_update on public.resale_units;
create policy resale_units_update on public.resale_units for update to authenticated
  using (created_by = auth.uid() or public.is_staff())
  with check (created_by = auth.uid() or public.is_staff());

-- ---- LLD-383 ---------------------------------------------------------------
drop policy if exists resale_interests_insert on public.resale_interests;
create policy resale_interests_insert on public.resale_interests for insert to authenticated
  with check (public.can_view_lead(lead_id));

drop policy if exists resale_interests_delete on public.resale_interests;
create policy resale_interests_delete on public.resale_interests for delete to authenticated
  using (public.can_view_lead(lead_id));

-- ---- LLD-388 ---------------------------------------------------------------
drop policy if exists bcast_insert on public.broadcasts;
create policy bcast_insert on public.broadcasts for insert to authenticated
  with check (sender_id = auth.uid() and public.is_staff());

-- ---- LLD-392 ---------------------------------------------------------------
drop policy if exists notif_update_own on public.notifications;
create policy notif_update_own on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.crm_notif_read_at_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if new.user_id is distinct from old.user_id
     or new.event is distinct from old.event
     or new.title is distinct from old.title
     or new.body is distinct from old.body
     or new.created_at is distinct from old.created_at then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;
  return new;
end $fn$;

drop trigger if exists trg_notif_read_at_guard on public.notifications;
create trigger trg_notif_read_at_guard
  before update on public.notifications
  for each row execute function public.crm_notif_read_at_guard();

-- ---- LLD-409 ---------------------------------------------------------------
drop policy if exists settings_write on public.settings;
-- no replacement: crm_settings_update is the only writer, and it is security definer

-- ---- LLD-410 ---------------------------------------------------------------
drop policy if exists targets_company_all on public.targets;
-- crm_scope_ok(uuid) is live and has no definition in this repository (0123:92 says the
-- same about the distribution policy), so the scope clause is added only where it
-- exists; a database without it gets is_staff() alone, which is wider than the design
-- but never narrower.
do $$
begin
  if to_regprocedure('public.crm_scope_ok(uuid)') is not null then
    execute $p$create policy targets_read on public.targets for select to authenticated
      using (public.is_staff() and (seller_id is null or public.crm_scope_ok(seller_id)))$p$;
    execute $p$create policy targets_write on public.targets for all to authenticated
      using (public.is_staff() and (seller_id is null or public.crm_scope_ok(seller_id)))
      with check (public.is_staff() and (seller_id is null or public.crm_scope_ok(seller_id)))$p$;
  else
    raise notice 'crm_scope_ok(uuid) is not on this database: the targets policies carry is_staff() only';
    execute $p$create policy targets_read on public.targets for select to authenticated
      using (public.is_staff())$p$;
    execute $p$create policy targets_write on public.targets for all to authenticated
      using (public.is_staff()) with check (public.is_staff())$p$;
  end if;
end $$;

commit;

-- reverse
-- begin;
--   -- re-apply the policies from 0090, 0091, 0134, 0115 and 0128 for the tables above
-- commit;
