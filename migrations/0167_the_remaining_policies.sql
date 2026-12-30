-- ============================================================================
-- 0167_the_remaining_policies.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   The policies 3.2.5 and 3.2.3 still state and the live database does not: the
--   fourth audit audience, settings closed to anonymous callers, profiles written
--   only by the service key, roleplays read by whoever can see the lead, resale unit
--   owners read by staff, knowledge read by any signed-in user, the retention policy
--   written by nobody, and a contact request that can only arrive pending.
--
-- Closes
--   LLD-414  the distribution audit rows are readable by staff in scope
--   LLD-242  a row's audience is a policy on action, not a column
--   LLD-006  the four logs, one table, one policy per kind
--   LLD-319  audit_log and crm_audit_write live in the action/detail shape
--   LLD-408  settings select is auth.uid() is not null
--   LLD-400  profiles insert and delete are false
--   LLD-349  roleplays select is can_view_lead or with_id = auth.uid()
--   LLD-381  resale_unit_owner is staff or the unit's lister
--   LLD-424  knowledge pages, files and map points are written by staff, read by anyone signed in
--   LLD-420  retention_policy is written by nobody
--   LLD-385  a contact request arrives pending, and its lister can read it
--
-- Design references
--   LLD.md 3.2.5 (people, attendance, settings), 3.2.3 (resale, requests), 3.2.1
--   (roleplays), decision 6 (four audiences on audit_log)
--
-- Dependencies
--   0124 (the three audit_log policies this adds the fourth beside), 0164 (the
--   policies rewritten there), 0121 (contact_requests.lister_id)
--
-- Behaviour changes to check before deploy
--   1. settings is no longer readable by an anonymous caller. Every screen is behind
--      a sign-in, so nothing should notice; a public page that read settings would.
--   2. profiles can no longer be inserted or deleted through the API by the owner.
--      The admin-users edge function holds the service key and bypasses RLS, which is
--      what the design says; a client that wrote profiles directly will now fail.
--   3. roleplays is narrower: a seller reads the roleplays on leads they can see and
--      the ones they took part in, not every roleplay in their team.
--   4. resale_unit_owner is wider for the head of sales (is_staff() in place of
--      is_owner() or is_team_lead()).
--   5. contact_requests can only be inserted pending now. A client that inserted an
--      approved request directly will fail; crm_decide_request is the only path that
--      decides.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-414, LLD-242, LLD-006, LLD-319 — the fourth audit audience
--
-- 0124 added account, export and settings. The distribution rows had no policy at
-- all, so a team lead could not read who moved a lead on their team. The predicate
-- is the design's, with crm_scope_ok guarded the way 0123 and 0164 guard it: it is
-- live and has no definition in this repository, so a database without it falls back
-- to is_staff() rather than losing the audience.
-- ----------------------------------------------------------------------------

do $$
begin
  if to_regprocedure('public.crm_scope_ok(uuid)') is not null then
    execute $p$create policy audit_read_distribution on public.audit_log for select to authenticated
      using (action = 'distribution'
             and public.is_staff()
             and public.crm_scope_ok(
                   coalesce((detail -> 'meta') ->> 'to',
                            (detail -> 'meta') ->> 'to_seller')::uuid))$p$;
  else
    raise notice 'crm_scope_ok(uuid) is not on this database: audit_read_distribution carries is_staff() only';
    execute $p$create policy audit_read_distribution on public.audit_log for select to authenticated
      using (action = 'distribution' and public.is_staff())$p$;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- LLD-408 — settings is for signed-in callers
-- ----------------------------------------------------------------------------

drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select to authenticated
  using (auth.uid() is not null);

-- ----------------------------------------------------------------------------
-- LLD-400 — profiles is written by the service key, not by the API
-- ----------------------------------------------------------------------------

drop policy if exists profiles_write_owner on public.profiles;
drop policy if exists profiles_delete_owner on public.profiles;

-- ----------------------------------------------------------------------------
-- LLD-349 — roleplays is read by whoever can see the lead
-- ----------------------------------------------------------------------------

drop policy if exists roleplays_read on public.roleplays;
create policy roleplays_read on public.roleplays for select to authenticated
  using (public.can_view_lead(lead_id) or with_id = auth.uid());

-- ----------------------------------------------------------------------------
-- LLD-381 — resale unit owners are staff or the unit's lister
-- ----------------------------------------------------------------------------

drop policy if exists resale_unit_owner_read on public.resale_unit_owner;
drop policy if exists resale_unit_owner_insert on public.resale_unit_owner;
drop policy if exists resale_unit_owner_update on public.resale_unit_owner;

create policy resale_unit_owner_read on public.resale_unit_owner for select to authenticated
  using (public.is_staff()
         or exists (select 1 from public.contact_requests r
                     where r.unit_id = resale_unit_owner.unit_id
                       and r.requester_id = auth.uid()
                       and r.status = 'approved')
         or exists (select 1 from public.resale_units u
                     where u.id = resale_unit_owner.unit_id
                       and u.created_by = auth.uid()));

create policy resale_unit_owner_insert on public.resale_unit_owner for insert to authenticated
  with check (public.is_staff()
              or exists (select 1 from public.resale_units u
                          where u.id = resale_unit_owner.unit_id
                            and u.created_by = auth.uid()));

create policy resale_unit_owner_update on public.resale_unit_owner for update to authenticated
  using (public.is_staff()
         or exists (select 1 from public.resale_units u
                     where u.id = resale_unit_owner.unit_id
                       and u.created_by = auth.uid()))
  with check (public.is_staff()
              or exists (select 1 from public.resale_units u
                          where u.id = resale_unit_owner.unit_id
                            and u.created_by = auth.uid()));

-- ----------------------------------------------------------------------------
-- LLD-424 — knowledge is read by anyone signed in and written by staff
-- ----------------------------------------------------------------------------

drop policy if exists kp_read on public.knowledge_pages;
create policy kp_read on public.knowledge_pages for select to authenticated
  using (auth.uid() is not null);

drop policy if exists kf_read on public.knowledge_files;
create policy kf_read on public.knowledge_files for select to authenticated
  using (auth.uid() is not null);

drop policy if exists map_points_read on public.map_points;
create policy map_points_read on public.map_points for select to authenticated
  using (auth.uid() is not null);

drop policy if exists map_points_write on public.map_points;
drop policy if exists map_points_update on public.map_points;
drop policy if exists map_points_delete on public.map_points;

create policy map_points_insert on public.map_points for insert to authenticated
  with check (public.is_staff());
create policy map_points_update on public.map_points for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy map_points_delete on public.map_points for delete to authenticated
  using (public.is_staff());

-- ----------------------------------------------------------------------------
-- LLD-420 — the retention policy is read by the company and written by nobody
-- ----------------------------------------------------------------------------

drop policy if exists retention_company_all on public.retention_policy;
create policy retention_policy_read on public.retention_policy for select to authenticated
  using (public.is_company_wide());

-- ----------------------------------------------------------------------------
-- LLD-385 — a request arrives pending, and its lister can read it
-- ----------------------------------------------------------------------------

drop policy if exists contact_requests_insert on public.contact_requests;
create policy contact_requests_insert on public.contact_requests for insert to authenticated
  with check (requester_id = auth.uid() and status = 'pending');

drop policy if exists contact_requests_read on public.contact_requests;
create policy contact_requests_read on public.contact_requests for select to authenticated
  using (requester_id = auth.uid() or lister_id = auth.uid() or public.is_staff());

-- ============================================================================
-- reverse
--
--   drop policy if exists audit_read_distribution on public.audit_log;
--   drop policy if exists retention_policy_read on public.retention_policy;
--   create policy retention_company_all on public.retention_policy for all
--     using (public.is_company_wide()) with check (public.is_company_wide());
--   and re-apply 0124:30-120 for the rest (settings_read true, profiles_write_owner,
--   profiles_delete_owner, roleplays_read, resale_unit_owner_*, kp_read, kf_read,
--   map_points_*, contact_requests_*).
-- ============================================================================
