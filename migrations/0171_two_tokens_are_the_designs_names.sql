-- ============================================================================
-- 0171_two_tokens_are_the_designs_names.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Two refusals carried tokens that are not the design's and that the app maps
--   nowhere: 'too_late' for the two-minute undo window, and 'batch_open' for a pull
--   while a batch is open. Both take the design's own code name.
--
-- Closes
--   LLD-468  the undo window refuses refused:undo_window
--   LLD-479  a pull with a batch open refuses refused:batch_not_open
--
-- Design references
--   S-PIPE-06.R3, S-PIPE-03.R1, the 0125 and 0153 headers
--
-- Dependencies
--   0125 (crm_void_attempt), 0153 (pull_batch)
--
-- Behaviour changes to check before deploy
--   1. Both tokens changed. i18n.js at 38e8c6d carries neither 'too_late' nor
--      'batch_open' as an err.* key, and app.js greps neither as an error, so nothing
--      that exists today reads these two tokens. A screen showing the raw message will
--      show the new token instead of the old one until the keys land.
--   2. Everything else in both bodies is unchanged.
--
-- Not here: LLD-463 close_open_leads. close_batch raises the sentence «لسه فيه N ليد
-- من غير نتيجة» and app.js:3886 decides whether to pass err.close_open_leads by
-- matching «لسه فيه» in that message, then paints the blocking list from it. A code
-- would break that test, and the fix is in app.js, which is outside this slice.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-468 — the undo window
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.crm_void_attempt(p_attempt_id bigint, p_prev_status text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_row record;
  v_owner uuid;
  v_status text;
  v_restored boolean := false;
  v_conflict boolean := false;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select a.id, a.seller_id, a.attempted_at, a.voided_at, a.lead_id
    into v_row
    from public.attempts a
   where a.id = p_attempt_id;

  if v_row.id is null then
    raise exception 'attempt_not_found';
  end if;
  if v_row.seller_id <> v_uid then
    raise exception 'not_yours';
  end if;
  if v_row.voided_at is null
     and v_row.attempted_at < now() - interval '2 minutes' then
    raise exception 'refused:%', 'undo_window' using errcode = 'P0001';
  end if;

  if v_row.voided_at is null then
    update public.attempts set voided_at = now() where id = p_attempt_id;
    update public.leads
       set attempt_count = greatest(0, coalesce(attempt_count, 0) - 1)
     where id = v_row.lead_id;
  end if;

  v_status := nullif(btrim(coalesce(p_prev_status, '')), '');

  if v_status is not null then
    select l.owner_id into v_owner from public.leads l where l.id = v_row.lead_id;

    /* لو الليد رجع للبول بسبب الطلب اللي بنلغيه، أو لسه مع اللي بيتراجع،
       بنرجّع حالته زي ما كانت. لو بقى مع سيلز تاني، بنلغي المحاولة بس
       ومانلمسش ليد حد تاني. */
    if v_owner is null or v_owner = v_uid then
      update public.lead_state
         set status_code = v_status, updated_by = v_uid, updated_at = now()
       where lead_id = v_row.lead_id;
      if not found then
        insert into public.lead_state (lead_id, status_code, updated_by, updated_at)
        values (v_row.lead_id, v_status, v_uid, now());
      end if;
      v_restored := true;
    else
      v_conflict := true;
    end if;
  end if;

  return jsonb_build_object(
    'ok', true,
    'voided', true,
    'restored', v_restored,
    'owner_conflict', v_conflict,
    'status', v_status
  );
end $function$;

-- ----------------------------------------------------------------------------
-- LLD-479 — a pull with a batch open
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.pull_batch()
 RETURNS TABLE(lead_id uuid, full_name text, phone_e164 text, project text, status_code text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_open uuid;
  v_batch uuid;
  v_ids uuid[];
  v_size int;
begin
  if v_me is null then
    raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001';   -- LLD-1001
  end if;

  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') <> 'seller' then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';            -- LLD-1001
  end if;

  select id into v_open from public.batches where seller_id = v_me and status = 'open' limit 1;
  if v_open is not null then
    raise exception 'refused:%', 'batch_not_open';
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
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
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

  /* LLD-506, LLD-890: the owner write is crm_claim_leads, not an inline update.
     One statement moves the set or none of it, it clears pool_flag, and it sets the
     pool clock the design reads (pool_clock_at, private_pool_until) instead of
     locked_until, which the design retires (0150). */
  perform public.crm_claim_leads(v_ids, v_me, 'pull', null);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

-- ============================================================================
-- reverse
--
--   re-apply 0125:191-250 (raise 'too_late') and 0153:110-200 ('refused:batch_open').
-- ============================================================================
