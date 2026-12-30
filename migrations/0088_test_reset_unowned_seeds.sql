-- ============================================================================
-- 0088_test_reset_unowned_seeds.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: test_reset clears every is_test lead named «QA seed%» whether or not it has an owner, so a lead returned to the pool no longer survives the run.
-- Source file: 88_test_reset_unowned_seeds-28a81fda.sql (md5 8d6f3e25d27bd73f89de84d7c2deabf9)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- ============================================================================
-- 88_test_reset_unowned_seeds.sql
-- test_reset كان بيدوّر على ليدز السيد بشرط owner_id = qa، و«مردش» بيرجّع الليد
-- للبول فبيبقى owner_id فاضي، فالسيد يفضل ورا الاختبار. بقى بيمسح كل ليد is_test
-- اسمه «QA seed%» سواء عليه مالك أو لأ. مفيش ليد حقيقي is_test.
-- ============================================================================

begin;

create or replace function test.test_reset(p_scenario text)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid;
  v_ids uuid[];
begin
  v_uid := test._guard();
  /* a seed lead stops being owned by qa the moment a case ticks «مردش» on it (the routing
     releases it), so the sweep cannot key on owner_id alone: it takes every test lead the
     seed named, owned or not. Real leads are never is_test. */
  select array_agg(id) into v_ids from public.leads
   where coalesce(is_test, false) and coalesce(full_name, '') like 'QA seed%';
  if v_ids is not null then
    delete from public.attempts where lead_id = any(v_ids);
    delete from public.meetings where lead_id = any(v_ids);
    delete from public.lead_labels where lead_id = any(v_ids);
    delete from public.lead_events where lead_id = any(v_ids);
    delete from public.batch_leads where lead_id = any(v_ids);
    delete from public.lead_state where lead_id = any(v_ids);
    delete from public.leads where id = any(v_ids);
  end if;
  if p_scenario = 'batch_open' then
    update public.batches set status = 'closed', closed_at = now()
     where seller_id = v_uid and status = 'open';
  end if;
end $fn$;

commit;

-- ============================================================================
-- After applying, as qa: seed lead_private_pool, let the case release it, then
--   select public.test_reset('lead_private_pool');   -- the lead is gone
-- ============================================================================
