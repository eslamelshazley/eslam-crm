-- ============================================================================
-- 0206_close_the_test_delete_paths.sql
--
-- Status: applied to the live project on 2026-12-31.
--
-- Owner's rule, 2026-12-31: nothing may permanently delete a lead, and a signed-in user
-- must not be able to call a function that does. Three functions on the database delete
-- leads, all of them test harnesses. This file closes both halves of the gap:
--   1. test_cleanup_freelancer selected leads by name prefix and owner alone, so a real lead
--      whose full_name began with 'QA seed' and belonged to the caller would have gone. The
--      selection now also requires coalesce(is_test, false). Body otherwise verbatim from
--      the live catalogue.
--   2. crm_sweep_test_leads, public.test_cleanup_freelancer and test.test_reset lose execute
--      for authenticated. They keep it for postgres and service_role. app.js:364 calls
--      crm_sweep_test_leads as the signed-in user and that call now answers permission
--      denied; the call site already ignores an error and only logs on success.
--
-- What still deletes leads afterwards: nothing except those three, all scoped to rows marked
-- is_test or named «QA seed%», and reachable only by postgres and service_role.
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.test_cleanup_freelancer()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'test'
AS $function$
declare
  v_uid uuid := test._guard();
  v_leads uuid[];
  v_fls uuid[];
  v_sales int := 0;
  v_pay int := 0;
  v_freelancers int := 0;
begin
  select array_agg(id) into v_leads from public.leads
   where owner_id = v_uid and coalesce(is_test, false) and coalesce(full_name, '') like 'QA seed%';
  select array_agg(id) into v_fls from public.freelancers
   where coalesce(name, '') like 'QA seed%';

  if v_fls is not null then
    delete from public.freelancer_payouts where freelancer_id = any(v_fls);
    get diagnostics v_pay = row_count;
  end if;

  if v_leads is not null then
    delete from public.sales where lead_id = any(v_leads);
    get diagnostics v_sales = row_count;
    delete from public.attempts where lead_id = any(v_leads);
    delete from public.meetings where lead_id = any(v_leads);
    delete from public.lead_labels where lead_id = any(v_leads);
    delete from public.lead_events where lead_id = any(v_leads);
    delete from public.batch_leads where lead_id = any(v_leads);
    delete from public.lead_state where lead_id = any(v_leads);
    delete from public.leads where id = any(v_leads);
  end if;

  if v_fls is not null then
    delete from public.freelancers where id = any(v_fls);
    get diagnostics v_freelancers = row_count;
  end if;

  return jsonb_build_object('sales', v_sales, 'payouts', v_pay, 'freelancers', v_freelancers);
end $function$;
revoke execute on function public.crm_sweep_test_leads() from authenticated;
revoke execute on function public.test_cleanup_freelancer() from authenticated;
revoke execute on function test.test_reset(text) from authenticated;

commit;
