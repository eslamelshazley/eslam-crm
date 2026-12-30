-- ============================================================================
-- 0105_pull_open_batch_link.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Closes the open batch_leads row when a lead leaves a batch, and makes the pull skip leads that still have one, so a pull stops failing with duplicate key on one_open_batch_per_lead.
-- Source file: 105_pull_open_batch_link-46d47498.sql (md5 d62d0dce39932925bd500f10f36f96fb)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 105_pull_open_batch_link.sql
-- 0636: ليد بيرجع البول ولسه عليه صف مفتوح في batch_leads بيوقّع السحب كله:
-- خطأ duplicate key على القيد one_open_batch_per_lead، والسيلز بيفضل من غير
-- سحبة. الصف المفتوح بيتقفل وقت ما الليد يسيب السحبة، والسحب بيتخطى أي ليد
-- لسه عليه صف مفتوح (حماية للصفوف القديمة اللي في الداتابيز).
--
-- القاعدة: ليد اترد عليه «مردش» بيرجع البول جديد ومن غير صاحب، ومينفعش يتسحب
-- تاني قبل ما ساعة التبريد تخلص. الساعة بتتخزن في pool_clock_at، والمدة
-- coalesce(profiles.cooling_hours, settings.lock_hours, 48) ساعة.
--
-- ملاحظة مهمة: LLD كان مرسوم بـ leads.cooling_until و crm_cooling_until —
-- دول ما اتعملوش على المشروع ده ولا مرة. اللي موجود فعلاً هو أعمدة ساعة البول
-- (pool_flag, pool_entered_at, pool_clock_at) اللي جت مع 92، وهي اللي السلوك
-- بقى بيستخدمها. مفيش عمود جديد هنا.
--
-- السحب (pull_batch) بقى بيستبعد الليد اللي ساعته لسه ما خلصتش.
-- العدّاد والباكِتس في التطبيق بيستبعدوه بنفس الشرط.
-- ============================================================================

begin;

create or replace function public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_owner uuid;
  v_role text;
  v_hours int;
  v_keep constant text[] := array['interested', 'meeting_set', 'showing', 'future_potential'];
  v_new text := coalesce(p_new_status, '');
begin
  select l.owner_id into v_owner from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    return false;
  end if;

  select p.role_code into v_role from public.profiles p where p.id = auth.uid();
  if v_owner <> auth.uid() and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'not_allowed';
  end if;

  /* فولو / ميتنج / اهتمام مستقبلي بس هما اللي بيفضلوا مع البياع */
  if v_new = any (v_keep) then
    return false;
  end if;

  /* الليد بيسيب السحبة: صف السحبة المفتوح بيتقفل هنا، وإلا السحب الجاي
     بيقع على قيد one_open_batch_per_lead */
  update public.batch_leads
     set closed_at = now()
   where lead_id = p_lead_id and closed_at is null;

  /* مردش: يرجع البول جديد، من غير صاحب، وبساعة تبريد */
  if v_new = 'no_answer' then
    update public.lead_state
       set status_code = 'new', updated_at = now()
     where lead_id = p_lead_id;
    /* 0636: ليد لسه مالوش صف حالة مايفضلش من غير صف — النسخة الحية كان فيها الشرط ده
       و104 الأولانية سقطته، فرجعناه */
    if not found then
      insert into public.lead_state (lead_id, status_code, updated_by)
      values (p_lead_id, 'new', auth.uid());
    end if;

    select coalesce(pr.cooling_hours, st.lock_hours, 48) into v_hours
      from public.profiles pr
      left join public.settings st on st.id = 1
     where pr.id = v_owner;

    update public.leads
       set owner_id = null,
           locked_until = null,
           pool_flag = true,
           pool_entered_at = coalesce(pool_entered_at, now()),
           pool_clock_at = now() + make_interval(hours => greatest(0, coalesce(v_hours, 48))),
           updated_at = now()
     where id = p_lead_id;
    return true;
  end if;

  update public.leads
     set owner_id = null, locked_until = null, updated_at = now()
   where id = p_lead_id;
  return true;
end $fn$;

grant execute on function public.crm_lead_result_routing(uuid, text) to authenticated;
revoke execute on function public.crm_lead_result_routing(uuid, text) from public, anon;

create or replace function public.pull_batch()
returns table(lead_id uuid, full_name text, phone_e164 text, project text, status_code text)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_open uuid;
  v_batch uuid;
  v_ids uuid[];
  v_size int;
begin
  if v_me is null then
    raise exception 'لازم تسجل دخول الأول';
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'السحب للسيلز بس';
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'فيه سحبة مفتوحة، اقفلها الأول';
  end if;

  select coalesce(batch_size, 10) into v_size from public.settings where id = 1;
  v_size := greatest(1, least(coalesce(v_size, 10), 50));

  /* 0636: الليد اللي في تبريد (pool_clock_at لسه في المستقبل) مش بيتسحب */
  select array_agg(id) into v_ids from (
    select p.id
      from public.lead_pool p
      join public.leads l on l.id = p.id
     where not coalesce(l.is_test, false)
       and (l.pool_clock_at is null or l.pool_clock_at <= now())
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'البول فاضي، مفيش ليدز متاحة';
  end if;

  insert into public.batches (seller_id, status, size, opened_at)
  values (v_me, 'open', array_length(v_ids, 1), now())
  returning id into v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, unnest(v_ids), now();

  perform set_config('crm.internal', 'on', true);
  update public.leads
     set owner_id = v_me,
         locked_until = now() + interval '48 hours',
         updated_at = now(),
         pull_count = coalesce(pull_count, 0) + 1
   where id = any(v_ids);
  perform set_config('crm.internal', 'off', true);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

grant execute on function public.pull_batch() to authenticated;

commit;
