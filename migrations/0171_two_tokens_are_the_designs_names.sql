-- ============================================================================
-- 0171_two_tokens_are_the_designs_names.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   pull_batch's refusal for a pull while a batch is open carried the token
--   'batch_open', which is not the design's name and which the app maps nowhere.
--
--   LLD-468 was here in the first cut of this file and is not any more: 0157 already
--   gave crm_void_attempt refused:undo_window and refused:not_yours, and rebuilding
--   the function from 0125 took the not_yours code back to a plain string. That was a
--   regression in this file's first cut, caught in review. This file no longer
--   touches crm_void_attempt at all, so 0157's version stands.
--
-- Closes
--   LLD-479  a pull with a batch open refuses refused:batch_not_open (the token moves
--            again in 0174, where the pull's own name is pull_open_batch)
--
-- Design references
--   S-PIPE-06.R3, S-PIPE-03.R1, the 0125 and 0153 headers
--
-- Dependencies
--   0125 (crm_void_attempt), 0153 (pull_batch)
--
-- Behaviour changes to check before deploy
--   1. One token changed. i18n.js at 38e8c6d carries no 'batch_open' err.* key and
--      app.js greps it only as an event name, so nothing that exists today reads it as
--      a refusal. A screen showing the raw message shows the new token until the key
--      lands.
--   2. crm_void_attempt is untouched by this file.
--
-- Not here: LLD-463 close_open_leads. close_batch raises the sentence «لسه فيه N ليد
-- من غير نتيجة» and app.js:3886 decides whether to pass err.close_open_leads by
-- matching «لسه فيه» in that message, then paints the blocking list from it. A code
-- would break that test, and the fix is in app.js, which is outside this slice.
-- ============================================================================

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
--   re-apply 0153:110-200, whose pull refusal is 'refused:batch_open'.
-- ============================================================================
