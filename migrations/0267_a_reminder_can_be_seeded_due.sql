-- ============================================================================
-- 0267_a_reminder_can_be_seeded_due.sql
-- Status: not applied to live by this branch. Written as 0263 on 31 December 2026 on the belief
--   that the ledger's 0262 was the highest number in play; renumbered to 0267 before applying,
--   because 0263, 0265 and 0266 are already in this tree and 0263 is applied to live (the figures
--   file of that number). The ledger itself still ends at 0259 - the figures files went in through
--   the dashboard editor, which does not write to it - so the next free number is the highest of
--   the two chains, not the highest in the ledger alone.
-- What it does: adds two test-only functions so the reminder cases have a fixture at all.
--   test.test_seed_reminder(p_minutes) puts a meeting on the caller at now() + p_minutes
--   minutes, with its lead and its lead_state, and returns the ids. test.test_reset_reminder
--   takes them away again - and refuses any lead it did not seed, because the id it is handed is
--   whatever a case passed and a buggy case can pass a real one.
--   No product table, policy, trigger or grant changes: the fixture writes the rows a seller
--   writes through the meeting panel, and the reminder is still the app's own timer reading
--   meetings and lead_state. The window the app uses (fifteen minutes before to sixty after)
--   is not encoded here, because it is the app's rule and the case is what proves it.
-- Dependencies: 0082 (the guard, the schema and the grants), 0156 (lead_state_callback_required)
-- Reverse: drop function test.test_seed_reminder(integer), test.test_reset_reminder(uuid);
--
-- Amended before it was applied anywhere, on the owner's instruction of 31 December 2026:
--   test_reset_reminder used to delete whatever lead id it was handed. It now checks that the
--   lead is the one test_seed_reminder made (full_name 'QA reminder seed') and raises if it is
--   not, so a test helper can never remove a real lead. Nothing else in the file changed.
-- ============================================================================

begin;

create or replace function test.test_seed_reminder(p_minutes integer default 5)
returns jsonb
language plpgsql
security definer
set search_path = public, test
as $fn$
declare
  v_uid uuid;
  v_lead uuid;
  v_meet uuid;
  v_at timestamptz;
begin
  v_uid := test._guard();
  v_at := now() + make_interval(mins => coalesce(p_minutes, 5));
  insert into public.leads (full_name, phone_e164, phone_raw, owner_id, project)
  values ('QA reminder seed', '+20105' || lpad((random() * 9999999)::int::text, 7, '0'),
          '+20105', v_uid, 'QA seed')
  returning id into v_lead;
  insert into public.lead_state (lead_id, status_code, updated_by)
  values (v_lead, 'meeting_set', v_uid);
  insert into public.meetings (lead_id, seller_id, scheduled_at, kind, held)
  values (v_lead, v_uid, v_at, 'visit', false)
  returning id into v_meet;
  return jsonb_build_object('lead_id', v_lead, 'meeting_id', v_meet, 'seller_id', v_uid,
                            'scheduled_at', v_at);
end $fn$;

create or replace function test.test_reset_reminder(p_lead uuid)
returns void
language plpgsql
security definer
set search_path = public, test
as $fn$
begin
  perform test._guard();
  /* It refuses anything it did not seed, and it refuses loudly rather than deleting nothing
     quietly: the id it is handed is whatever a case passed, and a case with a bug can pass a
     real lead. Nothing in this product is ever deleted by a test helper - not a lead, not its
     meetings, not its state - so the marker written by test_seed_reminder is the whole
     permission. */
  if not exists (select 1 from public.leads l
                  where l.id = p_lead and l.full_name = 'QA reminder seed') then
    raise exception 'not a seeded reminder lead, refusing to delete: %', p_lead;
  end if;
  delete from public.meetings   where lead_id = p_lead;
  delete from public.lead_state where lead_id = p_lead;
  delete from public.leads      where id      = p_lead;
end $fn$;

-- 0082 revoked execute from public and anon for the functions that existed then; a function
-- created later starts open, so the same two lines are needed here.
revoke execute on function test.test_seed_reminder(integer) from public, anon;
revoke execute on function test.test_reset_reminder(uuid) from public, anon;
grant execute on function test.test_seed_reminder(integer) to authenticated;
grant execute on function test.test_reset_reminder(uuid) to authenticated;

commit;
