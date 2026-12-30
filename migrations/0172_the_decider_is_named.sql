-- ============================================================================
-- 0172_the_decider_is_named.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   crm_decide_request records the decider's id and now records their name with it,
--   in the same statement. Both request lists display decided_by_name; the column was
--   left empty and the app reads the name from profiles for decided rows instead.
--
-- Closes
--   LLD-945  the decision records the author and the time (the name was the missing half)
--
-- Design references
--   S-REQ-02.R2, S-REQ-02.R3, S-REQ-02.R4, S-REQ-02.R5, 3.2.3 (contact_requests)
--
-- Dependencies
--   0119 (the function as it stands), 0121 (contact_requests.decided_by_name)
--
-- Behaviour changes to check before deploy
--   1. A request decided before this migration keeps an empty decided_by_name. The
--      app's join still covers those rows, so nothing reads blank; the column fills
--      from the next decision on.
--   2. The return body carries decided_by_name too.
-- ============================================================================

create or replace function public.crm_decide_request(
  p_request_id uuid,
  p_approve boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_req record;
  v_lister uuid;
  v_status text := case when p_approve then 'approved' else 'declined' end;
  v_at timestamptz := now();
begin
  if v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select cr.id, cr.status, cr.decided_at, cr.requester_id, cr.requester_name,
         cr.lister_id, cr.unit_id
    into v_req
    from public.contact_requests cr
   where cr.id = p_request_id
     for update;

  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  v_lister := v_req.lister_id;
  if v_lister is null and v_req.unit_id is not null then
    select ru.created_by into v_lister from public.resale_units ru where ru.id = v_req.unit_id;
  end if;

  if v_lister is distinct from v_me then
    if not public.is_staff() then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
    if not public.is_company_wide() and not public.same_team(v_lister) then
      raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
    end if;
  end if;

  if coalesce(v_req.status, 'pending') <> 'pending' or v_req.decided_at is not null then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  -- LLD-945: the decider is named where the decision is made, in the same statement.
  -- Both request lists display decided_by_name, and reading it from profiles per row
  -- was the app's workaround for this column being left empty.
  update public.contact_requests
     set status = v_status,
         decided_by = v_me,
         decided_by_name = (select p.full_name from public.profiles p where p.id = v_me),
         decided_at = v_at
   where id = p_request_id;

  if v_req.requester_id is not null then
    insert into public.notifications (user_id, event, title, body)
    values (v_req.requester_id, 'request_reply',
            case when p_approve then 'طلبك اتوافق عليه' else 'طلبك اترفض' end,
            coalesce(v_req.requester_name, ''));
  end if;

  return jsonb_build_object('ok', true, 'status', v_status,
                            'decided_by', v_me,
                            'decided_by_name', (select p.full_name from public.profiles p where p.id = v_me),
                            'decided_at', v_at);
end $fn$;

-- ============================================================================
-- reverse
--
--   re-apply 0119:640-710, whose update sets decided_by and decided_at only.
-- ============================================================================
