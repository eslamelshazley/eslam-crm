-- ============================================================================
-- 0081b_live_helper_functions.sql
-- Status: not applied to live, 2026-12-31: the baseline that live already is. Applying it to a populated database stops at the first create table, so it defines the starting point rather than changing it.
-- What it does: the ten role and scope helper functions the repository's own
-- migrations call before 0133 creates them. Bodies are verbatim from the live
-- catalogue, the same text 0133 carries, so 0133's create or replace re-creates
-- them identically and nothing changes when it runs.
-- Why it is separate from 0081: 0081 is structure; these are behaviour, and they
-- are needed from 0089 onward, which is why they cannot wait for 0133.
-- Order matters: a SQL-language body is validated at creation, so each function
-- comes after the helpers it calls.
-- ============================================================================

begin;

-- ---- 1/10 my_role -----------------------------------------------------
CREATE OR REPLACE FUNCTION public.my_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select coalesce((select role_code from public.profiles where id = auth.uid() and active), 'anon');
$function$;

-- ---- 2/10 is_owner ----------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$; select public.my_role() = 'owner'; $function$;

-- ---- 3/10 is_head_of_sales --------------------------------------------
CREATE OR REPLACE FUNCTION public.is_head_of_sales()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$; select public.my_role() = 'head_of_sales'; $function$;

-- ---- 4/10 is_team_lead ------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_team_lead()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$; select public.my_role() = 'team_lead'; $function$;

-- ---- 5/10 in_my_team --------------------------------------------------
CREATE OR REPLACE FUNCTION public.in_my_team(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select public.is_head_of_sales() or exists (
    select 1 from public.leads l
    join public.profiles p on p.id = l.owner_id
    where l.id = p_lead and p.team_lead_id = auth.uid()
  );
$function$;

-- ---- 6/10 seller_can_work ---------------------------------------------
CREATE OR REPLACE FUNCTION public.seller_can_work(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select exists (
    select 1 from public.leads l
    where l.id = p_lead and l.owner_id = auth.uid()
  );
$function$;

-- ---- 7/10 can_view_lead -----------------------------------------------
CREATE OR REPLACE FUNCTION public.can_view_lead(p_lead uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select case
    when public.is_owner() then true
    when public.is_head_of_sales() then true
    when public.is_team_lead() then public.in_my_team(p_lead)
    when public.my_role() = 'seller' then public.seller_can_work(p_lead)
    else false
  end;
$function$;

-- ---- 8/10 crm_is_bcast_recipient --------------------------------------
CREATE OR REPLACE FUNCTION public.crm_is_bcast_recipient(b_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select exists (
    select 1 from public.broadcast_recipients r
    where r.broadcast_id = b_id and r.user_id = auth.uid()
  );
$function$;

-- ---- 9/10 crm_is_owner ------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_is_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role_code = 'owner');
$function$;

-- ---- 10/10 crm_scope_ok ------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$;
  select p_role in ('owner', 'head_of_sales')
      or exists (
        select 1 from public.leads l
        where l.id = p_lead
          and (l.owner_id is null
               or l.owner_id = p_me
               or exists (select 1 from public.profiles pr
                           where pr.id = l.owner_id and pr.team_lead_id = p_me))
      );
$function$;

-- ---- grants ------------------------------------------------------------------
-- the live ACLs: public revoked except is_head_of_sales, authenticated and service_role granted.
revoke execute on function public.my_role() from public;
grant execute on function public.my_role() to service_role;
grant execute on function public.my_role() to authenticated;
revoke execute on function public.is_owner() from public;
grant execute on function public.is_owner() to service_role;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.is_head_of_sales() to public;
grant execute on function public.is_head_of_sales() to service_role;
revoke execute on function public.is_team_lead() from public;
grant execute on function public.is_team_lead() to service_role;
grant execute on function public.is_team_lead() to authenticated;
revoke execute on function public.in_my_team(p_lead uuid) from public;
grant execute on function public.in_my_team(p_lead uuid) to service_role;
grant execute on function public.in_my_team(p_lead uuid) to authenticated;
revoke execute on function public.seller_can_work(p_lead uuid) from public;
grant execute on function public.seller_can_work(p_lead uuid) to service_role;
grant execute on function public.seller_can_work(p_lead uuid) to authenticated;
revoke execute on function public.can_view_lead(p_lead uuid) from public;
grant execute on function public.can_view_lead(p_lead uuid) to service_role;
grant execute on function public.can_view_lead(p_lead uuid) to authenticated;
revoke execute on function public.crm_is_bcast_recipient(b_id uuid) from public;
grant execute on function public.crm_is_bcast_recipient(b_id uuid) to service_role;
grant execute on function public.crm_is_bcast_recipient(b_id uuid) to authenticated;
revoke execute on function public.crm_is_owner() from public;
grant execute on function public.crm_is_owner() to service_role;
grant execute on function public.crm_is_owner() to authenticated;
revoke execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) from public;
grant execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) to service_role;
grant execute on function public.crm_scope_ok(p_lead uuid, p_role text, p_me uuid) to authenticated;

commit;
