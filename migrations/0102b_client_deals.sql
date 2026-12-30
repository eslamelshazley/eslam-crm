-- ============================================================================
-- 0102b_client_deals.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Flags a client with past deals on the lead card, carrying unit, project, developer, price, who closed it and when, for deals before the CRM as well as in it. The earlier draft joined public.units, which does not exist; this one joins public.resale_units.
-- Source file: 102b_client_deals-13ef7e86.sql (md5 0ccf14900738e1c72350f7af046e8d23)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 102_client_deals.sql
--
-- A client who has done a deal before is flagged on the lead card and at the top of
-- the open lead, carrying the past deals: unit number, project, developer, price, who
-- closed it and when. It has to work for deals that happened before the CRM existed,
-- so the history is written by hand as well as by the CRM itself.
--
-- Shape
--   public.client_deals     one row per past deal, keyed to the client's phone, not to a
--                           lead: the same client can arrive as several leads and the
--                           history belongs to the person. lead_id is kept only as the
--                           lead the row was entered from, for traceability.
--   public.client_deal_history  a view: the hand-entered rows unioned with the sales the
--                           CRM itself recorded (a sale is a deal), so the flag never
--                           depends on which of the two wrote it.
--   crm_client_deal_flags(phones)  the flag for a batch of phones, one call for a list
--   crm_client_deals(phones)       the past deals themselves for a batch of phones
--   crm_add_client_deal(...)       write a past deal, company-wide or a team lead
--   crm_delete_client_deal(id)     remove a wrong one, company-wide, soft delete, audited
--
-- Reading is scoped: a seller sees the history of a client whose lead they can see.
-- Writing is never direct: there is no insert or update policy, only the functions.
-- ============================================================================

begin;

create table if not exists public.client_deals (
  id          uuid primary key default gen_random_uuid(),
  client_phone text not null,
  unit_no     text,
  project     text,
  developer   text,
  price       numeric(14,2),
  closed_by   uuid references public.profiles(id),
  closed_on   date,
  note        text,
  lead_id     uuid references public.leads(id) on delete set null,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz,
  deleted_by  uuid references public.profiles(id),
  constraint client_deals_phone_ok check (client_phone ~ '^\+?[0-9]{6,15}$'),
  constraint client_deals_price_ok check (price is null or price >= 0)
);

create index if not exists client_deals_phone_idx
  on public.client_deals (client_phone) where deleted_at is null;

alter table public.client_deals enable row level security;
alter table public.client_deals force  row level security;

drop policy if exists client_deals_read on public.client_deals;
create policy client_deals_read on public.client_deals for select to authenticated
  using (
    deleted_at is null and (
      public.is_company_wide()
      or exists (select 1 from public.leads l
                  where l.phone_e164 = client_deals.client_phone
                    and public.can_view_lead(l.id))
    )
  );
/* no insert, update or delete policy: the functions below are the only writers */

grant select on public.client_deals to authenticated;
revoke insert, update, delete on public.client_deals from authenticated, anon;

-- ---- the history: hand-entered rows plus the CRM's own sales ----------------
create or replace view public.client_deal_history as
  select cd.id, cd.client_phone, cd.unit_no, cd.project, cd.developer, cd.price,
         cd.closed_by, cd.closed_on, cd.note, 'manual'::text as source, cd.lead_id, cd.created_at
    from public.client_deals cd
   where cd.deleted_at is null
  union all
  select s.id, l.phone_e164,
         coalesce(ru.code, ru.title) as unit_no,
         coalesce(ru.project, l.project) as project,
         null::text as developer,
         s.amount,
         s.closing_seller_id, s.sale_date, null::text, 'crm'::text, s.lead_id, s.created_at
    from public.sales s
    join public.leads l on l.id = s.lead_id
    left join public.resale_units ru on ru.id = s.unit_id
   where s.voided_at is null;

grant select on public.client_deal_history to authenticated;

-- ---- the flag for a batch of phones ---------------------------------------
create or replace function public.crm_client_deal_flags(p_phones text[])
returns table (phone text, has_deal boolean, deal_count integer, last_on date)
language sql security definer set search_path = public
as $fn$
  with norm as (
    select distinct regexp_replace(coalesce(p, ''), '[^0-9+]', '', 'g') as phone
      from unnest(coalesce(p_phones, '{}'::text[])) as p
  )
  select n.phone,
         count(h.id) > 0 as has_deal,
         count(h.id)::int as deal_count,
         max(h.closed_on) as last_on
    from norm n
    left join public.client_deal_history h
      on regexp_replace(h.client_phone, '[^0-9+]', '', 'g') = n.phone
   where n.phone <> ''
   group by n.phone;
$fn$;

-- ---- the past deals themselves for a batch of phones ----------------------
create or replace function public.crm_client_deals(p_phones text[])
returns table (phone text, id uuid, unit_no text, project text, developer text,
               price numeric, closed_by uuid, closed_by_name text, closed_on date,
               source text, note text)
language sql security definer set search_path = public
as $fn$
  with norm as (
    select distinct regexp_replace(coalesce(p, ''), '[^0-9+]', '', 'g') as phone
      from unnest(coalesce(p_phones, '{}'::text[])) as p
  )
  select n.phone, h.id, h.unit_no, h.project, h.developer, h.price,
         h.closed_by, p.full_name, h.closed_on, h.source, h.note
    from norm n
    join public.client_deal_history h
      on regexp_replace(h.client_phone, '[^0-9+]', '', 'g') = n.phone
    left join public.profiles p on p.id = h.closed_by
   where n.phone <> ''
   order by n.phone, h.closed_on desc nulls last, h.created_at desc;
$fn$;

-- ---- write a past deal ----------------------------------------------------
create or replace function public.crm_add_client_deal(
  p_phone text,
  p_unit_no text default null,
  p_project text default null,
  p_developer text default null,
  p_price numeric default null,
  p_closed_by uuid default null,
  p_closed_on date default null,
  p_note text default null,
  p_lead_id uuid default null
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9+]', '', 'g');
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not (public.is_company_wide() or public.is_team_lead()) then
    raise exception 'تسجيل ديل قديم لصاحب الشركة أو الهيد أوف سيلز أو التيم ليدر';
  end if;
  if v_phone = '' then raise exception 'رقم العميل مطلوب'; end if;
  if coalesce(p_price, 0) < 0 then raise exception 'السعر مينفعش يكون بالسالب'; end if;
  if coalesce(btrim(p_unit_no), '') = '' and coalesce(btrim(p_project), '') = ''
     and coalesce(btrim(p_developer), '') = '' then
    raise exception 'اكتب على الأقل رقم الوحدة أو المشروع أو المطور';
  end if;

  insert into public.client_deals (client_phone, unit_no, project, developer, price,
                                   closed_by, closed_on, note, lead_id, created_by)
  values (v_phone, nullif(btrim(p_unit_no), ''), nullif(btrim(p_project), ''),
          nullif(btrim(p_developer), ''), p_price, coalesce(p_closed_by, v_me),
          coalesce(p_closed_on, (now() at time zone 'Africa/Cairo')::date),
          nullif(btrim(p_note), ''), p_lead_id, v_me)
  returning id into v_id;

  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'client_deals',
    p_target_id    => v_id,
    p_field        => 'insert',
    p_old          => null,
    p_new          => v_phone,
    p_meta         => jsonb_build_object('unit_no', p_unit_no, 'project', p_project,
                                         'developer', p_developer, 'price', p_price));

  return jsonb_build_object('id', v_id, 'phone', v_phone);
end $fn$;

-- ---- remove a wrong one ---------------------------------------------------
create or replace function public.crm_delete_client_deal(p_id uuid)
returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_row public.client_deals;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'شيل ديل قديم لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_row from public.client_deals where id = p_id and deleted_at is null;
  if v_row.id is null then raise exception 'الديل مش موجود'; end if;

  update public.client_deals
     set deleted_at = now(), deleted_by = v_me
   where id = p_id;

  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'client_deals',
    p_target_id    => p_id,
    p_field        => 'delete',
    p_old          => v_row.client_phone,
    p_new          => null,
    p_meta         => jsonb_build_object('unit_no', v_row.unit_no, 'project', v_row.project,
                                         'price', v_row.price));

  return jsonb_build_object('id', p_id, 'deleted', true);
end $fn$;

revoke execute on function public.crm_client_deal_flags(text[]) from public, anon;
revoke execute on function public.crm_client_deals(text[]) from public, anon;
revoke execute on function public.crm_add_client_deal(text, text, text, text, numeric, uuid, date, text, uuid) from public, anon;
revoke execute on function public.crm_delete_client_deal(uuid) from public, anon;
grant execute on function public.crm_client_deal_flags(text[]) to authenticated;
grant execute on function public.crm_client_deals(text[]) to authenticated;
grant execute on function public.crm_add_client_deal(text, text, text, text, numeric, uuid, date, text, uuid) to authenticated;
grant execute on function public.crm_delete_client_deal(uuid) to authenticated;

commit;

-- ============================================================================
-- After applying:
--   as hos: select public.crm_add_client_deal('+201000000001','A-12','Palm Hills','Palm Hills Dev',6500000);
--   as any: select * from public.crm_client_deal_flags(array['+201000000001']);
--   as any: select * from public.crm_client_deals(array['+201000000001']);
--   as qa:  select public.crm_add_client_deal('+201000000001','A-13');   -- refused
--   as hos: select public.crm_delete_client_deal('<id>');                -- soft delete + audit
-- ============================================================================

-- reverse
-- begin;
--   drop function if exists public.crm_delete_client_deal(uuid);
--   drop function if exists public.crm_add_client_deal(text, text, text, text, numeric, uuid, date, text, uuid);
--   drop function if exists public.crm_client_deals(text[]);
--   drop function if exists public.crm_client_deal_flags(text[]);
--   drop view  if exists public.client_deal_history;
--   drop table if exists public.client_deals;
-- commit;
