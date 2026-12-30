-- ============================================================================
-- 0128_policy_hardening.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: fixes the five policies the reverse map found wrong as written, adds
-- the two storage policies the cil bucket never had (update and delete) and makes the
-- two existing ones deny a malformed path instead of raising on it, and stops a team
-- lead being given a manager, which silently re-points every team-scoped read.
-- Schema change: five policies replaced, two added, two storage policies replaced, two
-- immutability triggers, one constraint added NOT VALID, one helper replaced.
-- No data is touched. No row is deleted. No grant changes.
-- Design link: O-DND-01.R1, O-IMPORT-05.R1, S-RESALE-03.R1, S-LEAD-12.R2, S-KNOW-01.R1,
-- O-PIPE-07.R2, O-PIPE-07.R3. The rule rows for the five policies are the design's job;
-- this file makes the code agree with what the neighbouring rules already say.
-- ============================================================================
--
-- ONE THING TO CHECK BEFORE RELYING ON THE STORAGE POLICIES:
--   whether the `cil` bucket is private. Nothing in this repository creates or
--   documents the bucket, so its public flag is unknown here. If it is public, the
--   public URL bypasses storage.objects and none of these policies protect a photo's
--   read path; the update and delete policies would still hold, because those verbs
--   have no public URL. Check it in the dashboard (Storage > cil > public) before
--   treating the read policy as the rule.
--   `can_view_lead` itself has no definition in this repository (only calls to it), so
--   the rule behind a photo stays live-only and this file does not restate it.
--
-- THE THREE SUPERSEDED FILES, AND WHY THEY ARE RENAMED RATHER THAN MOVED:
--   a file that cannot be globbed is safe today; one waiting on a correct apply order
--   is safe only while everyone remembers the order. Rename each to *.sql.superseded:
--     git mv migrations/0092_lead_attribution.superseded-draft.sql migrations/0092_lead_attribution.sql.superseded
--     git mv migrations/0098_suite_status_cases.superseded.sql      migrations/0098_suite_status_cases.sql.superseded
--     git mv migrations/0099_freelancer_and_closed_deals.superseded.sql migrations/0099_freelancer_and_closed_deals.sql.superseded
--   What each still holds, and where its live replacement is:
--     0092 draft: crm_add_lead, and the triggers leads_logged_by, leads_pool_flag,
--       leads_source_campaign, leads_source_seller. Live: 0092_lead_attribution.sql for
--       the triggers, 0119_lld_functions.sql:202 for crm_add_lead.
--     0098: crm_suite_status_write and the view suite_status_public. Live:
--       0098b_suite_status_cases.sql:57 and :153.
--     0099: audit_log, audit_log_at, audit_log_target, audit_read, audit_write,
--       crm_audit_write, crm_create_sale, crm_freelancer_payout,
--       crm_freelancer_payout_paid, crm_freelancer_save, crm_freelancer_statement,
--       crm_lead_set_freelancer, crm_update_sale, sales_fl_period. Live: 0099b for the
--       functions and sales_fl_period, 0113/0114 for the sale functions, and 0123 for
--       audit_log, its two indexes and the read policy (audit_read_distribution).
-- ============================================================================

begin;

-- 1. lists_read — a seller must not read what the company paid per lead.
drop policy if exists lists_read on public.lists;
create policy lists_read on public.lists for select to authenticated
  using (public.is_company_wide());

-- 2. resale_interests_read — a seller must not read another team's client phones.
-- The row follows its unit: the unit's owner record, that record's team, company-wide,
-- and whoever added the interest. resale_unit_owner has no owner_id column - live carries
-- unit_id, owner_name, owner_phone, owner_note, added_by and updated_at - so the only
-- profile on the row is added_by, and that is what the subquery reads. A unit with no owner row is company-wide only, which is
-- deliberate: an unassigned unit has no team to show it to.
drop policy if exists resale_interests_read on public.resale_interests;
create policy resale_interests_read on public.resale_interests for select to authenticated
  using (
    public.is_company_wide()
    or added_by = auth.uid()
    or exists (
      select 1
        from public.resale_unit_owner o
       where o.unit_id = resale_interests.unit_id
         and (o.added_by = auth.uid() or public.same_team(o.added_by))
    )
  );

-- 3. cil_read — the head of sales reads like the owner does, as in client_deals and
-- freelancer_adjustments.
drop policy if exists cil_read on public.cil_requests;
create policy cil_read on public.cil_requests for select to authenticated
  using (seller_id = auth.uid() or public.is_company_wide() or public.same_team(seller_id));

-- 4. cil_update — a team lead writes inside their team only, and the check validates
-- instead of accepting everything. seller_id itself is frozen below by a trigger,
-- because a policy cannot compare the new row to the old one.
drop policy if exists cil_update on public.cil_requests;
create policy cil_update on public.cil_requests for update to authenticated
  using (public.is_company_wide() or public.same_team(seller_id))
  with check (public.is_company_wide() or public.same_team(seller_id));

-- 5. kp_update — the check now says what the using clause says, and created_by is frozen
-- below.
drop policy if exists kp_update on public.knowledge_pages;
create policy kp_update on public.knowledge_pages for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- 6. seller_id is unchangeable by anyone who is not company-wide, and created_by is
-- unchangeable by anyone at all. A policy cannot see the old row, so both are triggers.
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'cil_requests'
                and column_name = 'seller_id') then
    execute $f$
      create or replace function public.cil_requests_keep_seller()
      returns trigger language plpgsql security definer set search_path = public
      as $b$
      begin
        if not public.is_company_wide() and new.seller_id is distinct from old.seller_id then
          raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
        end if;
        return new;
      end $b$
    $f$;
    execute 'drop trigger if exists cil_requests_keep_seller on public.cil_requests';
    execute 'create trigger cil_requests_keep_seller before update on public.cil_requests
               for each row execute function public.cil_requests_keep_seller()';
  else
    raise notice 'cil_requests.seller_id is not on this database: seller_id immutability skipped';
  end if;

  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'knowledge_pages'
                and column_name = 'created_by') then
    execute $f$
      create or replace function public.knowledge_pages_keep_author()
      returns trigger language plpgsql security definer set search_path = public
      as $b$
      begin
        if new.created_by is distinct from old.created_by then
          raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
        end if;
        return new;
      end $b$
    $f$;
    execute 'drop trigger if exists knowledge_pages_keep_author on public.knowledge_pages';
    execute 'create trigger knowledge_pages_keep_author before update on public.knowledge_pages
               for each row execute function public.knowledge_pages_keep_author()';
  else
    raise notice 'knowledge_pages.created_by is not on this database: created_by immutability skipped';
  end if;
end $$;

-- 7. the cil bucket: a malformed path is denied, not raised. The case expression is what
-- makes that true: `and` does not promise an order, a case does.
drop policy if exists cil_photos_read on storage.objects;
create policy cil_photos_read on storage.objects for select to authenticated
  using (
    bucket_id = 'cil'
    and case
          when (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then public.can_view_lead(((storage.foldername(name))[1])::uuid)
          else false
        end
  );

drop policy if exists cil_photos_write on storage.objects;
create policy cil_photos_write on storage.objects for insert to authenticated
  with check (
    bucket_id = 'cil'
    and case
          when (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then public.can_view_lead(((storage.foldername(name))[1])::uuid)
          else false
        end
  );

-- the two verbs that never existed: a photo could be added and read but never replaced
-- or removed by anyone but service_role.
drop policy if exists cil_photos_update on storage.objects;
create policy cil_photos_update on storage.objects for update to authenticated
  using (
    bucket_id = 'cil'
    and case
          when (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then public.can_view_lead(((storage.foldername(name))[1])::uuid)
          else false
        end
  )
  with check (
    bucket_id = 'cil'
    and case
          when (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then public.can_view_lead(((storage.foldername(name))[1])::uuid)
          else false
        end
  );

drop policy if exists cil_photos_delete on storage.objects;
create policy cil_photos_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'cil'
    and case
          when (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
          then public.can_view_lead(((storage.foldername(name))[1])::uuid)
          else false
        end
  );

-- 8. a team lead leads their own team. The helper stops reading team_lead_id for a team
-- lead, so a lead who was given a manager stops seeing their manager's team.
create or replace function public.my_team_lead_id()
returns uuid language sql stable security definer set search_path = public
as $$
  select case
           when p.role_code = 'team_lead' then p.id
           else coalesce(p.team_lead_id, p.id)
         end
    from public.profiles p
   where p.id = auth.uid()
$$;

-- and the same thing as a constraint, so it cannot happen again. NOT VALID: it applies
-- from now on and does not fail on a row that already breaks it.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_team_lead_has_no_manager') then
    alter table public.profiles
      add constraint profiles_team_lead_has_no_manager
      check (role_code <> 'team_lead' or team_lead_id is null) not valid;
  end if;
end $$;

-- 9. broadcasts: the head of sales reads the company's broadcasts, as the design says
-- (LLD-387, S-BCAST-02.R1). The live pair gives that to the owner only, through
-- crm_is_owner(). This is a widening, not a tightening: a seller and a team lead keep
-- exactly what they had.
-- Why the recipient test is a helper call and not the subquery the design writes: a
-- policy on broadcasts that reads broadcast_recipients, whose own policy reads
-- broadcasts, is the recursion Postgres refuses at query time (42P17). The live database
-- already solved that with crm_is_bcast_recipient(uuid), a security definer function that
-- bypasses row level security, so this file keeps it and changes only the owner test.
-- crm_is_bcast_recipient has no definition in this repository; the live policy calls it
-- and so does this one. It must be security definer for the pair to terminate: the live
-- policy's own use of it implies it is, and if it is not, the fix is to make the helper
-- security definer rather than to drop the recipient test.
drop policy if exists bcast_select on public.broadcasts;
create policy bcast_select on public.broadcasts for select to authenticated
  using (
    sender_id = auth.uid()
    or public.is_company_wide()
    or public.crm_is_bcast_recipient(id)
  );

drop policy if exists brec_select on public.broadcast_recipients;
create policy brec_select on public.broadcast_recipients for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_company_wide()
    or exists (
      select 1
        from public.broadcasts b
       where b.id = broadcast_recipients.broadcast_id
         and b.sender_id = auth.uid()
    )
  );

commit;

-- ============================================================================
-- What a user sees differently after this is applied.
--
-- A seller: the import and list screens stop showing the vendor price on a list they do
-- not own, because lists_read no longer answers for them. On resale they see the
-- interests they added and the interests on units they own, and another team's client
-- phone numbers are gone from their view.
--
-- The head of sales: cil_requests becomes readable. Before this file is_owner() meant
-- the owner only, so the head of sales could not read a single CIL request.
--
-- A team lead: a CIL request whose seller is outside their team is no longer visible to
-- update, and seller_id cannot be changed at all by a team lead: the update form must
-- not offer a seller picker, or the save comes back refused:not_yours. A knowledge page
-- can still be edited, and its created_by can no longer be changed by anyone.
--
-- A team lead who has a manager set today: after the helper change their team screens
-- show their own reports instead of their manager's team. If they lead nobody, those
-- screens are empty rather than showing their peers. That is the intended meaning, and
-- it is the one visible loss in this file. The constraint is NOT VALID so the row that
-- is already wrong does not block the deploy; the owner sets that team_lead_id to null
-- when convenient.
--
-- Anyone with a photo: a lead's photo can now be replaced and deleted by whoever can
-- view the lead, and an object stored outside the <lead-uuid>/... convention is hidden
-- from a listing instead of failing it.
--
-- A head of sales: after this, they see every broadcast in the company, including ones
-- they neither sent nor received.
-- ============================================================================

-- reverse
-- begin;
--   drop policy if exists lists_read on public.lists;
--   create policy lists_read on public.lists for select to authenticated
--     using (auth.uid() is not null);
--   drop policy if exists resale_interests_read on public.resale_interests;
--   create policy resale_interests_read on public.resale_interests for select to authenticated
--     using (auth.uid() is not null);
--   drop policy if exists cil_read on public.cil_requests;
--   create policy cil_read on public.cil_requests for select to authenticated
--     using ((seller_id = auth.uid()) OR public.is_owner() OR public.same_team(cil_requests.seller_id));
--   drop policy if exists cil_update on public.cil_requests;
--   create policy cil_update on public.cil_requests for update to authenticated
--     using ((public.is_staff())) with check (true);
--   drop policy if exists kp_update on public.knowledge_pages;
--   create policy kp_update on public.knowledge_pages for update to authenticated
--     using ((public.is_staff())) with check (true);
--   drop trigger if exists cil_requests_keep_seller on public.cil_requests;
--   drop function if exists public.cil_requests_keep_seller();
--   drop trigger if exists knowledge_pages_keep_author on public.knowledge_pages;
--   drop function if exists public.knowledge_pages_keep_author();
--   drop policy if exists cil_photos_update on storage.objects;
--   drop policy if exists cil_photos_delete on storage.objects;
--   alter table public.profiles drop constraint if exists profiles_team_lead_has_no_manager;
--   drop policy if exists bcast_select on public.broadcasts;
--   create policy bcast_select on public.broadcasts for select to authenticated
--     using ((sender_id = auth.uid()) OR public.crm_is_owner() OR public.crm_is_bcast_recipient(id));
--   drop policy if exists brec_select on public.broadcast_recipients;
--   create policy brec_select on public.broadcast_recipients for select to authenticated
--     using ((user_id = auth.uid()) OR public.crm_is_owner());
--   -- my_team_lead_id: re-run 0089_stage1_roles_helpers.sql
-- commit;
-- ============================================================================
