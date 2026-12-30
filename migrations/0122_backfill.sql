-- ============================================================================
-- 0122_backfill.sql
-- Applied: not applied — written 2026-12-30, waiting on the owner.
-- Status: applied on live, 2026-12-31.
-- What it does: makes two new columns say the truth about rows that already exist (attempts.voided from voided_at, the six meeting details from the meetings.result blob), and switches crm_lead_result_routing from a literal list of statuses onto lead_status.behaviour.
-- Schema change: two columns on attempts (additive), then data. No delete, no drop, no rename, no type change.
-- Design link: LLD-046 (attempts.voided), LLD-036 (the meeting detail backfill), LLD-898 and LLD-046's routing rule, D4.
-- ============================================================================
--
-- Every statement here is idempotent. Run the whole file twice and the second run
-- updates zero rows: the attempts update is guarded by `voided is distinct from true`,
-- the meetings update by "every detail column is still null" plus "the blob carries
-- something to read", and the function replacement is a create or replace.
--
-- Order matters and is the order the owner gave: the flag first, the details second,
-- the routing last, because the routing reads the behaviour column 0121 seeded.
-- ============================================================================

begin;

-- ---- 1. attempts.voided, told the truth about the rows that already exist -------
-- 0119 reads `voided_at is null` everywhere because this column did not exist. From
-- here the flag and the timestamp agree on the rows that predate it.
alter table public.attempts
  add column if not exists voided    boolean not null default false,
  add column if not exists voided_by uuid references public.profiles(id);

comment on column public.attempts.voided is
  'S-PIPE-06.R1: المحاولة الملغية. قبل العمود ده كان voided_at هو العلامة، و0122 بيخلي الاتنين متفقين على الصفوف القديمة.';

update public.attempts
   set voided = true
 where voided_at is not null
   and voided is distinct from true;

-- ---- 2. the six meeting details, read once out of the jsonb --------------------
-- `meetings.result` is TEXT on the live database, not jsonb: the app writes
-- JSON.stringify into it. The cast therefore happens inside a guarded loop, so a row
-- whose text is not JSON is left alone instead of failing the whole statement.
do $$
declare
  r record;
  v_a text; v_dev text; v_proj text; v_pl text; v_ds text; v_fb text;
  v_done integer := 0;
begin
  for r in
    select m.id, m.result
      from public.meetings m
     where m.result is not null
       and btrim(m.result) <> ''
       and m.approach_code is null
       and m.developer_name is null
       and m.project_name is null
       and m.place_code is null
       and m.direct_sales_name is null
       and m.feedback is null
  loop
    begin
      v_a    := nullif(btrim(coalesce((r.result::jsonb) ->> 'a',    '')), '');
      v_dev  := nullif(btrim(coalesce((r.result::jsonb) ->> 'dev',  '')), '');
      v_proj := nullif(btrim(coalesce((r.result::jsonb) ->> 'proj', '')), '');
      v_pl   := nullif(btrim(coalesce((r.result::jsonb) ->> 'pl',   '')), '');
      v_ds   := nullif(btrim(coalesce((r.result::jsonb) ->> 'ds',   '')), '');
      v_fb   := nullif(btrim(coalesce((r.result::jsonb) ->> 'fb',   '')), '');
    exception when others then
      continue;   -- a blob that is not JSON keeps its nulls
    end;

    if v_a is null and v_dev is null and v_proj is null
       and v_pl is null and v_ds is null and v_fb is null then
      continue;     -- nothing to read, so nothing to write and nothing to re-run
    end if;

    update public.meetings
       set approach_code = v_a,
           developer_name = v_dev,
           project_name = v_proj,
           place_code = v_pl,
           direct_sales_name = v_ds,
           feedback = v_fb
     where id = r.id
       and approach_code is null
       and developer_name is null
       and project_name is null
       and place_code is null
       and direct_sales_name is null
       and feedback is null;

    v_done := v_done + 1;
  end loop;

  raise notice 'meeting details filled: %', v_done;
end $$;

-- ---- 3. the routing reads lead_status.behaviour --------------------------------
-- The body is 0104b's, unchanged in its two guards and in the no-answer branch, which
-- is the one status whose behaviour is not enough on its own: it also sets the cooling
-- clock. What changes is the keep test: it was a literal list of four statuses, and a
-- ninth result could not exist without editing the function. Now it is the behaviour
-- column, so a ninth result is a row (D4, S-LEAD-21.R1).
--
-- A blocked result also writes the suppression row, which 4.9 says the routing owns
-- when the behaviour is block and which 898 asks for: «رقم غلط» blocks the number the
-- way «مش مهتم» and «بروكر» do. The insert is on conflict do nothing, so a save path
-- that already wrote the block does not double it.
--
-- The refusal keeps its live text, 'not_allowed', rather than becoming
-- refused:not_yours: the app matches the sentence today, and changing it is a separate
-- decision for the owner.
create or replace function public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_owner uuid;
  v_role text;
  v_phone text;
  v_hours int;
  v_beh text;
  v_new text := coalesce(p_new_status, '');
begin
  select l.owner_id, l.phone_e164 into v_owner, v_phone
    from public.leads l where l.id = p_lead_id;
  if v_owner is null then
    return false;
  end if;

  select p.role_code into v_role from public.profiles p where p.id = auth.uid();
  if v_owner <> auth.uid() and coalesce(v_role, '') not in ('owner', 'team_lead', 'head_of_sales') then
    raise exception 'not_allowed';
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

  select coalesce(ls.behaviour, 'return') into v_beh
    from public.lead_status ls where ls.code = v_new;

  /* نتيجة بتفضل مع البياع */
  if v_beh = 'keep' then
    return false;
  end if;

  /* نتيجة بتحظر الرقم */
  if v_beh = 'block' and v_phone is not null then
    insert into public.suppression (phone_e164, reason, blocked_by, blocked_at)
    values (v_phone, v_new, auth.uid(), now())
    on conflict (phone_e164) do nothing;

    update public.leads
       set is_dnc = true,
           dnc_reason = coalesce(dnc_reason, v_new)
     where id = p_lead_id;
  end if;

  update public.leads
     set owner_id = null, locked_until = null, updated_at = now()
   where id = p_lead_id;
  return true;
end $fn$;

grant execute on function public.crm_lead_result_routing(uuid, text) to authenticated;
revoke execute on function public.crm_lead_result_routing(uuid, text) from public, anon;

commit;

-- ============================================================================
-- What the owner asked to see before it runs: the counts, read only.
--   select count(*) from public.attempts where voided_at is not null;                       -- rows statement 1 touches
--   select count(*) from public.meetings
--    where result is not null and btrim(result) <> '';                                     -- rows with a blob at all
--   select count(*) from public.meetings
--    where result is not null and btrim(result) <> ''
--      and result ~ '"a"|"dev"|"proj"|"pl"|"ds"|"fb"';                                     -- rows the loop will read
-- ============================================================================

-- reverse
-- begin;
--   -- the routing goes back to 0104b's body (a literal list of four statuses) by
--   -- re-running that migration's function block; the two backfills have no reverse,
--   -- because the data they write was already true before they wrote it.
--   alter table public.attempts
--     drop column if exists voided_by,
--     drop column if exists voided;
-- commit;
