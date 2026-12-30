-- ============================================================================
-- 0200_result_routing_takes_the_flag.sql
-- Status: applied on live, 2026-12-31.
-- What it does: gives crm_lead_result_routing the crm.internal flag its own leads writes
-- need. guard_lead_update refuses any change to leads.owner_id unless public.internal()
-- is on, and the routing is called by a seller, so on the chain as it stands every
-- return result and every block result raised refused:lead_fields_locked from inside the
-- function: the lead was not released, is_dnc was not set, and the suppression insert was
-- rolled back with the statement. keep results were unaffected because they return before
-- the first write.
-- Why it broke: 0106 wrote this function with `perform set_config('crm.internal','on')`
-- at the top and `off` before each return. 0122 rebuilt the body on lead_status.behaviour
-- and dropped both lines; 0188 rebuilt it again for the refusal tokens and kept the
-- omission. This file is 0188's body, unchanged except for the four lines of flag.
-- Closes: LLD-1095 (the block half and the release), LLD-1283 (the «رقم غلط» blocking the
-- rule names, which read behaviour and then died), LLD-1094 (the routing's suppression
-- insert, which could never commit).
-- Design references: D4, S-LEAD-20.R1, S-LEAD-21.R1, S-PIPE-15.R5, S-PIPE-15.R6
-- Dependencies: 0188 (this body), 0133 (guard_lead_update), 0196 (internal())
-- Reverse: 0188's definition of the same function, applied again.
-- Selects that would block it: none - the body is unchanged apart from the flag, and the
-- flag is transaction-local and reset before every return.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_lead_result_routing(p_lead_id uuid, p_new_status text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  -- The leads writes below are this function's own. guard_lead_update refuses an owner
  -- change unless internal() is on, and the caller here is a seller, so without the flag
  -- every return and every block raised refused:lead_fields_locked: the lead was never
  -- released, the number was never suppressed and «رقم غلط» blocked nothing. 0106 carried
  -- the flag; 0122's rewrite of this body dropped it and 0188 kept the omission.
  perform set_config('crm.internal', 'on', true);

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
    perform set_config('crm.internal', 'off', true);
    return true;
  end if;

  select coalesce(ls.behaviour, 'return') into v_beh
    from public.lead_status ls where ls.code = v_new;

  /* نتيجة بتفضل مع البياع */
  if v_beh = 'keep' then
    perform set_config('crm.internal', 'off', true);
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
  perform set_config('crm.internal', 'off', true);
  return true;
end $function$;

grant execute on function public.crm_lead_result_routing(uuid, text) to authenticated;
revoke execute on function public.crm_lead_result_routing(uuid, text) from public, anon;

commit;
