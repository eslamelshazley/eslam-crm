-- ============================================================================
-- 0242_an_attempt_belongs_to_the_batch_the_lead_is_in.sql
-- Status: new, not applied
-- What it does: crm_mark_no_answer stops filing an attempt under a batch the lead is not in.
--   - a batch the caller names is used only when the lead has an open row in it; otherwise the
--     name is dropped
--   - the substitution then looks for the lead's own open row in the caller's open batch, not
--     for the caller's open batch on its own
--   - a lead in no open batch row records batch_id null. The column is nullable (0120:122) and
--     its foreign key is ON DELETE SET NULL (0081:888), so null is a state the schema already
--     carries; app.js:3311 already sends null when the seller has no open batch at all.
--   - the duplicate guard moves from "once per batch" to "once per arrival": a second non-voided
--     no-answer on the lead after its last hand-over is refused. THE RULING'S TWO CLAUSES ARE NOT
--     IN IT, because on this schema neither can hold, and building them as written would have
--     left the guard dead:
--       * "while its state is no_answer" - crm_mark_no_answer ends by calling crm_release_lead,
--         and crm_release_lead sets lead_state.status_code back to 'new' (its own line 40-44).
--         Measured on the chain: after a no-answer the lead's state is 'new', never 'no_answer',
--         so that clause is false at the moment the guard runs and the refusal would never fire.
--       * "after the lead's current entered_at" - entered_at is written once at insert and never
--         updated by anything in the tree, so that reads "after the lead was created": one
--         non-voided no-answer would block every later one for the lead's whole life, including
--         by a seller who pulls it months later.
--     So the anchor is the lead's last arrival - the newest distribution row naming it, else
--     entered_at - which is what "per arrival" needs and what a re-pull moves. If the design means
--     something else by the arrival, this is the line to change.
-- The rolling attempt cap is untouched: it counts attempts for the lead in a window and never
-- looked at a batch.
--
-- Why: the defect exists today. crm_mark_no_answer substituted the seller's open batch whenever
-- the caller did not name one (0175:126-133), and the guard then keyed on it (0175:135-142), so
-- any lead worked from the data list outside the open batch already files its attempt under the
-- wrong batch - and app.js:3311 names the open batch anyway, so the substitution was not even
-- the only path in. With 0240 a handed-over lead has no batch at all, which makes the wrong
-- filing the normal case rather than the edge.
--
-- Closes: LLD-761 (the attempt half).
-- Design references: LLD-761, LLD-1015 (the rule this keeps), LLD-1047 (the cap, untouched),
--   LLD-301 (the attempts_batch index, which is partial on batch_id is not null)
-- Dependencies: 0175 (this body), 0240 (handovers that leave a lead batchless)
-- Behaviour changes to check before deploy
--   1. An attempt on a lead that is not in the seller's open batch now records batch_id null
--      instead of the open batch's id. app.js:3956 groups the batch history by attempts.batch_id,
--      so those attempts stop being counted in a batch's history - which is the correction.
--   2. The once-per-batch refusal becomes once per arrival. A second no-answer on the same
--      arrival is refused with second_no_answer whether or not the lead is in a batch, and a
--      re-pull (a new distribution row) reopens it. A lead that was marked no-answer and then
--      pulled again by the same seller is no longer refused, which is the correction.
--   3. Voiding the first attempt (crm_void_attempt) still reopens the path, because the guard
--      only counts non-voided rows.
-- Reverse: 0175's definition of the same function, applied again.
-- Selects that would block it: none - a function body is replaced. To size the change:
--   select count(*) from public.attempts a
--    where a.batch_id is not null
--      and not exists (select 1 from public.batch_leads bl
--                       where bl.batch_id = a.batch_id and bl.lead_id = a.lead_id);
-- ============================================================================

begin;

CREATE OR REPLACE FUNCTION public.crm_mark_no_answer(p_lead_id uuid, p_batch_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_attempt bigint;
  v_cool timestamptz;
  v_cap integer;
  v_window integer;
  v_tries integer;
  v_arrival timestamptz;
begin
  select l.owner_id into v_owner
    from public.leads l
   where l.id = p_lead_id
     for update;

  if not found or v_me is null then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  if v_owner is distinct from v_me and not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  /* LLD-761: an attempt belongs to the batch the lead actually sits in.
     A batch the caller names is used only when the lead has an open row in it. app.js:3311
     sends the seller's open batch id for every lead it marks, including the ones worked from
     the data list, so trusting the named batch is how an attempt on a lead outside the batch
     was filed under a batch that does not contain it.
     And a lead with no open batch row records null. A handed-over lead has no batch (0240); a
     batch made up for it here would put it into a size and a "left" figure it never entered. */
  if p_batch_id is not null and not exists (
       select 1 from public.batch_leads bl
        where bl.batch_id = p_batch_id
          and bl.lead_id = p_lead_id
          and bl.closed_at is null) then
    p_batch_id := null;
  end if;

  /* what is left is the lead's own open row, in the caller's open batch. LLD-1015's rule stands:
     the once-per-arrival guard below holds whoever calls, and a caller that does not name the
     batch still gets the one the lead is in rather than "once per call that remembered to say
     which". */
  if p_batch_id is null then
    select b.id into p_batch_id
      from public.batches b
      join public.batch_leads bl on bl.batch_id = b.id
     where b.seller_id = v_me
       and b.status = 'open'
       and bl.lead_id = p_lead_id
       and bl.closed_at is null
     order by b.opened_at desc
     limit 1;
  end if;

  /* LLD-761: the duplicate guard is per arrival, not per batch. "Once per batch" was only ever
     a proxy for "not twice on the same call list", and keyed on a batch it refused a second
     no-answer on a lead in no batch at all, and let one through the moment the attempt landed
     in a different batch from the first.
     The arrival is the last time the lead was handed to anyone: the newest distribution row that
     names it, or its entered_at when it was never handed over. entered_at alone will not do -
     it is written once at insert and never moved (0120:73, default now()), so "after entered_at"
     would refuse every no-answer for the rest of the lead's life, including one by a seller who
     pulled it months later. A re-pull is a distribution row, so a re-pull reopens the path. */
  v_arrival := greatest(
    (select l.entered_at from public.leads l where l.id = p_lead_id),
    coalesce((select max(al.at)
                from public.audit_log al
               where al.action = 'distribution'
                 and al.detail -> 'meta' -> 'leads' @> to_jsonb(p_lead_id::text)), '-infinity'::timestamptz));

  if exists (
       select 1 from public.attempts a
        where a.lead_id = p_lead_id
          and a.outcome = 'no_answer'
          and a.voided_at is null
          and a.attempted_at >= v_arrival) then
    raise exception 'refused:%', 'second_no_answer' using errcode = 'P0001';
  end if;

  -- LLD-1047: the rolling attempt cap. Every attempt counts, voided ones do not, and
  -- the window is settings.attempt_window_days over the company cap settings.attempt_cap
  -- (max_attempts is the live column of the same meaning, kept as the fallback).
  -- scalar subqueries, not a join on the settings row: a database with no settings row
  -- must still get the documented 3, and a join would leave both values null.
  select coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                     from public.settings s where s.id = 1), 3),
         coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                     from public.settings s where s.id = 1), 3)
    into v_cap, v_window;

  select count(*) into v_tries
    from public.attempts a
   where a.lead_id = p_lead_id
     and a.voided_at is null
     and a.attempted_at > now() - make_interval(days => v_window);

  if v_tries >= v_cap then
    -- The refusal raises, and a raise rolls back everything this function wrote in
    -- the same block, so the cooling is not written here: it was already written by
    -- the last recorded no-answer, which released the lead through crm_release_lead
    -- and set its pool clock. Writing it again here would vanish with the rollback.
    raise exception 'refused:%', 'attempt_cap'
      using errcode = 'P0001',
            detail = format('cap=%s window_days=%s tries=%s cooling=%s',
                            v_cap, v_window, v_tries,
                            (select l.pool_clock_at from public.leads l where l.id = p_lead_id));
  end if;

  insert into public.attempts (lead_id, seller_id, batch_id, channel, outcome, attempted_at)
  values (p_lead_id, v_me, p_batch_id, 'call', 'no_answer', now())
  returning id into v_attempt;

  -- 0219: 0214's trigger on lead_state refuses a team lead's write unless it is internal, and
  -- marking «مردش» on a team member's lead is exactly that write.
  perform set_config('crm.internal', 'on', true);
  insert into public.lead_state (lead_id, status_code, updated_at, updated_by)
  values (p_lead_id, 'no_answer', now(), v_me)
  on conflict (lead_id) do update
    set status_code = 'no_answer', updated_at = now(), updated_by = v_me;
  perform set_config('crm.internal', 'off', true);

  perform public.crm_release_lead(p_lead_id, 'no_answer', null);

  v_cool := public.crm_cooling_until(v_owner);
  update public.leads
     set pool_clock_at = v_cool,
         attempt_count = coalesce(attempt_count, 0) + 1,
         last_attempt_at = now(),
         updated_at = now()
   where id = p_lead_id;

  return jsonb_build_object('ok', true, 'attempt_id', v_attempt,
                            'cooling_until', v_cool, 'returned', true);
end $function$;

commit;
