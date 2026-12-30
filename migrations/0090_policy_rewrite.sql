-- ============================================================================
-- 0090_policy_rewrite.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Stage 1 step 2: no policy names a role code any more; every role test becomes a helper call, and every previous definition is copied into policy_backup first.
-- Source file: 90_policy_rewrite-255c9763.sql (md5 1791f8e77094998c946f5808cd2f4d3d)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 90_policy_rewrite.sql   (LLD 8.1, migration 67 of the plan)
--
-- Stage 1, step 2: no policy names a role code any more; every role test is a
-- helper call. The seven tables that borrowed is_staff() get a policy that says
-- what it means, and is_staff() narrows to the three managers, which costs
-- nothing once nothing depends on the loose version.
--
-- Every previous definition is copied into public.policy_backup first, which is
-- the reverse. Nothing here touches a row of data.
-- ============================================================================

begin;

-- ---- 0. the reverse, captured before anything changes ----------------------
create table if not exists public.policy_backup (
  captured_at timestamptz not null default now(),
  schemaname  text not null,
  tablename   text not null,
  policyname  text not null,
  permissive  text,
  roles       text[],
  cmd         text,
  qual        text,
  with_check  text,
  primary key (tablename, policyname)
);

insert into public.policy_backup (schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check)
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
  from pg_policies
 where schemaname = 'public'
on conflict (tablename, policyname) do update
  set captured_at = now(), permissive = excluded.permissive, roles = excluded.roles,
      cmd = excluded.cmd, qual = excluded.qual, with_check = excluded.with_check;

revoke all on public.policy_backup from authenticated, anon;

-- ---- 1. is_staff() narrows to the managers ---------------------------------
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public
as $$ select public.my_role() in ('team_lead','head_of_sales','owner') $$;

-- ---- 2. labels: everybody reads the label list, only the owner writes it ---
drop policy if exists labels_read on public.labels;
create policy labels_read on public.labels for select to authenticated
  using (auth.uid() is not null);

drop policy if exists labels_write on public.labels;
create policy labels_write on public.labels for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- ---- 3. lists: same shape ---------------------------------------------------
drop policy if exists lists_read on public.lists;
create policy lists_read on public.lists for select to authenticated
  using (auth.uid() is not null);

drop policy if exists lists_write on public.lists;
create policy lists_write on public.lists for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- ---- 4. resale_units: everybody reads the inventory, managers write it ------
drop policy if exists resale_units_read on public.resale_units;
create policy resale_units_read on public.resale_units for select to authenticated
  using (auth.uid() is not null);

drop policy if exists resale_units_insert on public.resale_units;
create policy resale_units_insert on public.resale_units for insert to authenticated
  with check (public.is_staff() and created_by = auth.uid());

drop policy if exists resale_units_update on public.resale_units;
create policy resale_units_update on public.resale_units for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---- 5. resale_interests: the fact is visible, the client is not -----------
drop policy if exists resale_interests_read on public.resale_interests;
create policy resale_interests_read on public.resale_interests for select to authenticated
  using (auth.uid() is not null);

drop policy if exists resale_interests_insert on public.resale_interests;
create policy resale_interests_insert on public.resale_interests for insert to authenticated
  with check (added_by = auth.uid() and (lead_id is null or public.can_view_lead(lead_id)));

drop policy if exists resale_interests_delete on public.resale_interests;
create policy resale_interests_delete on public.resale_interests for delete to authenticated
  using (added_by = auth.uid() or public.is_staff());

-- ---- 6. routing: managers read the routing table, the owner writes it ------
drop policy if exists routing_read on public.routing;
create policy routing_read on public.routing for select to authenticated
  using (public.is_staff());

drop policy if exists routing_write on public.routing;
create policy routing_write on public.routing for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- ---- 7. suppression: everybody reads the blocklist, a seller adds his own --
drop policy if exists suppression_read on public.suppression;
create policy suppression_read on public.suppression for select to authenticated
  using (auth.uid() is not null);

drop policy if exists suppression_insert on public.suppression;
create policy suppression_insert on public.suppression for insert to authenticated
  with check (created_by = auth.uid() or public.is_staff());

drop policy if exists suppression_delete on public.suppression;
create policy suppression_delete on public.suppression for delete to authenticated
  using (public.is_staff());

-- ---- 8. contact_requests: a seller asks for his own, a manager sees them ---
drop policy if exists contact_requests_insert on public.contact_requests;
create policy contact_requests_insert on public.contact_requests for insert to authenticated
  with check (requester_id = auth.uid());

drop policy if exists contact_requests_read on public.contact_requests;
create policy contact_requests_read on public.contact_requests for select to authenticated
  using (requester_id = auth.uid() or public.is_staff());

-- ---- 9. the masked reader for the resale card ------------------------------
-- A seller sees that a unit has interested clients, whoever raised them, because
-- nobody should sell the same unit twice. He sees the client's name and phone
-- only on the interests he raised himself; a manager sees all of it.
create or replace function public.crm_resale_interests(p_unit uuid default null)
returns table (
  id uuid, unit_id uuid, lead_id uuid, added_by uuid, added_by_name text,
  created_at timestamptz,
  client_name text, client_phone text, note text, mine boolean
)
language sql stable security definer set search_path = public
as $$
  select i.id, i.unit_id, i.lead_id, i.added_by,
         (select p.full_name from public.profiles p where p.id = i.added_by) as added_by_name,
         i.created_at,
         case when i.added_by = auth.uid() or public.is_company_wide() then i.client_name end as client_name,
         case when i.added_by = auth.uid() or public.is_company_wide() then i.client_phone end as client_phone,
         i.note,
         (i.added_by = auth.uid()) as mine
    from public.resale_interests i
   where p_unit is null or i.unit_id = p_unit
   order by i.created_at desc
$$;

grant execute on function public.crm_resale_interests(uuid) to authenticated;
revoke execute on function public.crm_resale_interests(uuid) from public, anon;

commit;

-- ============================================================================
-- The gate before stage 2 (LLD 8.1): run this and the answer must be 0.
--   select count(*) from pg_policies
--    where schemaname = 'public'
--      and (coalesce(qual,'') || coalesce(with_check,'')) ~ '(seller|team_lead|head_of_sales|owner)';
-- As qa, after applying:
--   select * from public.crm_resale_interests();       -- the other account's row shows, client columns null
--   insert into public.suppression (phone_e164, reason) values ('+201000000999','probe');  -- allowed
--   insert into public.resale_units (title) values ('probe');                              -- refused
-- ============================================================================

-- reverse: restore every policy from public.policy_backup, then
--   create or replace function public.is_staff() ... in ('owner','head_of_sales','team_lead','seller')
