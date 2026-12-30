-- ============================================================================
-- 0104b_pool_clock_cooling.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: Real cooling for a lead returned to the pool: pool_clock_at plus coalesce(profiles.cooling_hours, settings.lock_hours, 48) hours. The earlier draft dropped an insert-if-missing the live function had; this one keeps it.
-- Source file: 104b_pool_clock_cooling-1d1aafb5.sql (md5 c6040112e97d1694a210f16e39c82b3b)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 104_pool_clock_cooling.sql
-- 0636: التبريد الفعلي لليد اللي بيرجع البول.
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

  /* مردش: يرجع البول جديد، من غير صاحب، وبساعة تبريد */
  if v_new = 'no_answer' then
    update public.lead_state
       set status_code = 'new', updated_at = now()
     where lead_id = p_lead_id;
    if not found then
      insert into public.lead_state (lead_id, status_code, updated_at)
      values (p_lead_id, 'new', now());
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
