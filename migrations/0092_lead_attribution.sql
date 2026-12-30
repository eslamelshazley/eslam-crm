-- ============================================================================
-- 0092_lead_attribution.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Stage 1 step 3: adds lead attribution and pool clock columns (source_seller_id, source_campaign_id, logged_by, list_id, pool_flag, pool_entered_at, pool_clock_at, private_pool_until) and backfills logged_by, giving the 30 «ديمي» demo leads the owner account as their logger.
-- Source file: 92_lead_attribution-409be28f.sql (md5 6ee5073326d2997f37e576fe13ec7fc9)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 92_lead_attribution.sql   (LLD 8.1, migration 68 of the plan)
--
-- Stage 1, step 3: who logged a lead, where it came from, and the pool clock
-- columns the assignment operation will use from stage 1 onwards.
--
-- THIS ONE REWRITES EXISTING ROWS. Run the dry run at the bottom first and send
-- me the three counts before it goes anywhere near the live database.
--
-- Columns: source_seller_id, source_campaign_id, logged_by, list_id,
--          pool_flag, pool_entered_at, pool_clock_at, private_pool_until.
-- Backfill: logged_by <- case_owner_id, then lists.imported_by for imported
--           leads, then owner_id. Anything still null stops the migration
--           instead of being invented.
-- ============================================================================

begin;

-- ---- 1. the columns --------------------------------------------------------
alter table public.leads
  add column if not exists source_seller_id   uuid references public.profiles(id) on delete set null,
  add column if not exists source_campaign_id uuid references public.labels(id) on delete set null,
  add column if not exists logged_by          uuid references public.profiles(id) on delete restrict,
  add column if not exists list_id            uuid references public.lists(id) on delete set null,
  add column if not exists pool_flag          boolean not null default false,
  add column if not exists pool_entered_at    timestamptz,
  add column if not exists pool_clock_at      timestamptz,
  add column if not exists private_pool_until timestamptz;

comment on column public.leads.logged_by is
  'الحساب اللي دخّل الليد. بيتكتب مرة واحدة وقت الإنشاء، ومفيش مسار تعديل ليه.';
comment on column public.leads.source_campaign_id is
  'الكامبين اللي جه منه الليد، من ليبل. بيتكتب مرة واحدة.';
comment on column public.leads.source_seller_id is
  'البائع اللي جاب الليد، لو حد غير اللي دخّله. بيتكتب مرة واحدة.';
comment on column public.leads.pool_flag is
  'الليد في البول ومتاح للسحب. بيتظبط من عملية التعيين.';

-- ---- 2. the backfill -------------------------------------------------------
-- 2a. the account that added it, where the old column still knows
update public.leads
   set logged_by = case_owner_id
 where logged_by is null and case_owner_id is not null;

-- 2b. imported leads: the account that imported the list
update public.leads l
   set logged_by = li.imported_by
  from public.lists li
 where l.logged_by is null and l.list_id = li.id and li.imported_by is not null;

-- 2c. the current owner is the last honest answer
update public.leads
   set logged_by = owner_id
 where logged_by is null and owner_id is not null;

-- 2d. the last fallback, on the owner's decision: the 30 demo leads from the
-- distribution test (named «ديمي NN», source_text 'dummy') have no case owner and
-- no owner, so they get the owner account as their logger. Nothing is deleted here;
-- the question of wiping the demo leads is a separate action he decides.
do $$
declare
  v_owner constant uuid := '50aa53de-bf9e-4dc7-ad08-ee0bc85bafec';
begin
  if not exists (select 1 from public.profiles where id = v_owner and role_code = 'owner') then
    raise exception 'حساب صاحب الشركة % مش موجود أو مش owner — وقفت قبل ما أكتب حاجة', v_owner;
  end if;

  update public.leads
     set logged_by = v_owner
   where logged_by is null
     and case_owner_id is null
     and owner_id is null
     and coalesce(btrim(source_text), '') = 'dummy';
end $$;

-- 2e. nothing invented: stop rather than fail on the not-null below
do $$
declare v_n int;
begin
  select count(*) into v_n from public.leads where logged_by is null;
  if v_n > 0 then
    raise exception 'لسه % ليد من غير logged_by — الوقفة دي مقصودة، محتاج قرار', v_n;
  end if;
end $$;

alter table public.leads alter column logged_by set not null;

-- ---- 3. a campaign or a list name in source_text becomes the real link -----
-- Only an exact name match, only where the column is still empty, and only if the
-- name column is really there: a missing column must not fail the whole migration.
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema='public' and table_name='labels' and column_name='name_ar') then
    execute $q$
      update public.leads l set source_campaign_id = lb.id
        from public.labels lb
       where l.source_campaign_id is null and l.source_text is not null
         and btrim(l.source_text) = btrim(lb.name_ar)
    $q$;
  end if;

  if exists (select 1 from information_schema.columns
              where table_schema='public' and table_name='lists' and column_name='name') then
    execute $q$
      update public.leads l set list_id = li.id
        from public.lists li
       where l.list_id is null and l.source_text is not null
         and btrim(l.source_text) = btrim(li.name)
    $q$;
  elsif exists (select 1 from information_schema.columns
                 where table_schema='public' and table_name='lists' and column_name='name_ar') then
    execute $q$
      update public.leads l set list_id = li.id
        from public.lists li
       where l.list_id is null and l.source_text is not null
         and btrim(l.source_text) = btrim(li.name_ar)
    $q$;
  end if;
end $$;

-- ---- 4. the indexes the reports will read ----------------------------------
create index if not exists leads_logged_by          on public.leads (logged_by);
create index if not exists leads_source_campaign    on public.leads (source_campaign_id) where source_campaign_id is not null;
create index if not exists leads_source_seller      on public.leads (source_seller_id) where source_seller_id is not null;
create index if not exists leads_pool_flag          on public.leads (pool_flag) where pool_flag;

-- ---- 5. the one way a lead is created -------------------------------------
create or replace function public.crm_add_lead(
  p_full_name text,
  p_phone_e164 text,
  p_project text default null,
  p_source_text text default null,
  p_source_seller uuid default null,
  p_source_campaign uuid default null,
  p_list_id uuid default null,
  p_owner uuid default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if coalesce(btrim(p_full_name), '') = '' then raise exception 'الاسم مطلوب'; end if;
  if p_phone_e164 !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'رقم التليفون مش مظبوط'; end if;

  insert into public.leads (full_name, phone_e164, phone_raw, project, owner_id, logged_by,
                            source_text, source_seller_id, source_campaign_id, list_id, pool_flag)
  values (btrim(p_full_name), p_phone_e164, p_phone_e164, p_project,
          coalesce(p_owner, v_me), v_me, p_source_text, p_source_seller, p_source_campaign, p_list_id, false)
  returning id into v_id;

  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_id, 'new', v_me)
  on conflict (lead_id) do update set status_code = excluded.status_code, updated_by = excluded.updated_by;

  return jsonb_build_object('lead_id', v_id, 'logged_by', v_me);
end $fn$;

grant execute on function public.crm_add_lead(text,text,text,text,uuid,uuid,uuid,uuid) to authenticated;
revoke execute on function public.crm_add_lead(text,text,text,text,uuid,uuid,uuid,uuid) from public, anon;

commit;

-- ============================================================================
-- DRY RUN — run these three BEFORE the migration and send me the numbers:
--
--   select count(*) as leads,
--          count(*) filter (where logged_by is null) as no_logged_by_yet,
--          count(*) filter (where case_owner_id is not null) as from_case_owner,
--          count(*) filter (where case_owner_id is null and owner_id is not null) as from_owner,
--          count(*) filter (where case_owner_id is null and owner_id is null) as orphans
--     from public.leads;
--
--   select count(*) from public.leads l join public.lists li on li.id = l.list_id
--    where l.case_owner_id is null and l.owner_id is null and li.imported_by is not null;
--
--   select count(*) from public.leads where logged_by is null
--      and case_owner_id is null and owner_id is null;
--
-- If the last one is not 0, the migration will stop on purpose and I will need
-- your decision on those rows rather than a guess.
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_add_lead(text,text,text,text,uuid,uuid,uuid,uuid);
--   drop index if exists public.leads_pool_flag;
--   drop index if exists public.leads_source_seller;
--   drop index if exists public.leads_source_campaign;
--   drop index if exists public.leads_logged_by;
--   alter table public.leads
--     drop column if exists private_pool_until, drop column if exists pool_clock_at,
--     drop column if exists pool_entered_at, drop column if exists pool_flag,
--     drop column if exists list_id, drop column if exists logged_by,
--     drop column if exists source_campaign_id, drop column if exists source_seller_id;
-- commit;
