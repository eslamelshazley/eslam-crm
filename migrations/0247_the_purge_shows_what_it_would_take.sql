-- ============================================================================
-- 0247_the_purge_shows_what_it_would_take.sql
-- Status: new, not applied
-- What it does: adds crm_purge_candidates - a read-only list of the leads a safe retention pass
-- would take, with the reason each one qualifies - and nothing else. It deletes nothing.
--
-- THE OWNER'S RULE, recorded in 0205 today: nothing may permanently delete a lead. 0205 replaced
-- crm_purge_retention's body with a raise and left the function in place so every reference still
-- resolves. This file does not touch it: the refusal stays exactly as 0205 wrote it. The reason
-- this file exists is not to prepare a delete - it is so that the predicate the design asked for
-- can be seen, argued with and measured while deleting nothing. A pass nobody can inspect is how
-- a wrong predicate gets deployed.
--
-- The predicate, and the reason for each clause:
--   age          coalesce(last_attempt_at, updated_at, entered_at) older than the policy period
--                for leads in retention_policy - the period is data, so it is read, not written here
--   unowned      l.owner_id is null - a lead somebody holds is not history
--   no sale      not exists sales: a sale is money, and its split history and payout line hang off it
--   no deal      not exists client_deals, resale_interests: a deal outlives the lead and must not
--                be left pointing at nothing
--   no open CIL  not exists cil_requests not in (closed, refused)
--   no batch     not exists an open batch_leads row in an open batch
--   no callback  not exists lead_state.callback_at ahead of now
--   no meeting   not exists a meeting not held and ahead of now
-- SUPPRESSION IS NOT A CONDITION. A suppressed number must survive a purge - it is how we do not
-- call again - so this predicate neither reads it nor requires it to be absent. The next person
-- to read this will see "and not exists suppression" as an obvious improvement; it is the
-- opposite, and it would make the purge the thing that forgets a do-not-call.
--
-- Closes: LLD-947's sibling - the retention predicate the design describes, visible without a delete.
-- Design references: D7, O-OPS-04.R1, X12, LLD 4.25
-- Dependencies: 0205 (the refusal, untouched), 0161/0179 (the walk this replaces as the only way
--   to see the predicate), retention_policy
-- Behaviour changes to check before deploy: none on any row. The function reads and returns; its
-- only write is one ops_faults row at kind 'job' recording that it ran and what it found.
-- Reverse:
--   drop function if exists public.crm_purge_candidates(integer);
-- Selects that would block it: none - it is new.
--   select * from public.retention_policy where table_name = 'leads';
-- ============================================================================

begin;

create or replace function public.crm_purge_candidates(p_limit integer default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_months integer;
  v_rows jsonb;
  v_n integer := 0;
begin
  /* a job has no caller; a signed-in caller has to be company-wide */
  if v_me is not null and not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select rp.keep_months into v_months
    from public.retention_policy rp
   where rp.table_name = 'leads' and rp.enabled;

  if v_months is null then
    return jsonb_build_object('ok', true, 'policy', null, 'rows', '[]'::jsonb, 'count', 0,
                              'note', 'no enabled retention_policy row for leads');
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
           'lead_id', t.id, 'entered_at', t.entered_at, 'last_activity', t.last_activity,
           'status_code', t.status_code, 'owner_id', t.owner_id) order by t.last_activity), '[]'::jsonb)
    into v_rows
    from (
      select l.id, l.entered_at, l.owner_id,
             coalesce(l.last_attempt_at, l.updated_at, l.entered_at) as last_activity,
             (select s.status_code from public.lead_state s where s.lead_id = l.id) as status_code
        from public.leads l
       where coalesce(l.last_attempt_at, l.updated_at, l.entered_at)
               < now() - make_interval(months => v_months)
         and l.owner_id is null
         and not coalesce(l.is_test, false)
         and not exists (select 1 from public.sales s             where s.lead_id = l.id)
         and not exists (select 1 from public.client_deals d      where d.lead_id = l.id)
         and not exists (select 1 from public.resale_interests ri  where ri.lead_id = l.id)
         and not exists (select 1 from public.cil_requests cr      where cr.lead_id = l.id
                                                                    and coalesce(cr.status,'') not in ('closed','refused'))
         and not exists (select 1 from public.batch_leads bl
                           join public.batches b on b.id = bl.batch_id
                          where bl.lead_id = l.id and bl.closed_at is null and b.status = 'open')
         and not exists (select 1 from public.lead_state st       where st.lead_id = l.id and st.callback_at > now())
         and not exists (select 1 from public.meetings m           where m.lead_id = l.id and not m.held and m.scheduled_at > now())
       order by coalesce(l.last_attempt_at, l.updated_at, l.entered_at)
       limit greatest(1, coalesce(p_limit, 500))) t;

  v_n := coalesce(jsonb_array_length(v_rows), 0);

  /* the only write: the record that it ran. Without it nobody ever finds out that the rule was
     about to matter - the same gap the purge itself had. */
  perform public.crm_fault(
    'job',
    'retention candidates: ' || v_n || ' lead(s) match the safe predicate at ' || v_months || ' months',
    jsonb_build_object('policy_months', v_months, 'count', v_n, 'limit', p_limit),
    null, 'info');

  return jsonb_build_object('ok', true, 'policy_months', v_months,
                            'count', v_n, 'rows', v_rows,
                            'deletes_nothing', true);
end $fn$;

revoke execute on function public.crm_purge_candidates(integer) from public, anon;
grant execute on function public.crm_purge_candidates(integer) to authenticated;

commit;
