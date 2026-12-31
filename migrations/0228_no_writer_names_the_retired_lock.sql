-- ============================================================================
-- 0228_no_writer_names_the_retired_lock.sql
-- Status: new, not applied
--
-- What it does
--   Replaces the eight functions whose bodies still write or read leads.locked_until, so
--   that the column has no writer left and 0150's guard stops refusing. No table, column,
--   policy, view or grant changes, and nothing is dropped here: the drop is 0150 and it
--   stays a one-way file that a person runs on purpose.
--
-- Closes
--   LLD-095  `locked_until` is "written by something outside this repository today; read
--            by nothing after stage 2; dropped in stage 3" (S-PIPE-20.R4). After this file
--            nothing in the tree writes it, so stage 3's precondition is met.
--   and it is what LLD-324 and LLD-1294 were waiting for: 0150_drop_retired_columns.sql
--   already exists, guarded, and this is the guard's precondition.
--
-- Design references
--   S-PIPE-20.R4, decision 17 (case_owner_id), decision 10 (meetings.result), LLD.md 2.5
--   (migration 81), 9 (the one-way doors), 0150's own header.
--
-- Which body each function gets, and why it is that one
--   Every function below has been defined more than once in the tree. The body taken is
--   the LAST create-or-replace for that name in chain order (migration number, then file
--   name), which is the definition the database is running, and every file that defines
--   the name is listed so a reader can check that nothing later overrides it. No file in
--   the tree alters, renames or drops any of these names after its last definition; the
--   only drop anywhere is 0114's of crm_create_sale's older six-argument signature.
--
--     close_batch              0189_the_not_yours_family_is_split.sql:37
--                              (also in 0125, 0129, 0174, 0187)
--     crm_create_sale          0188_every_token_is_a_refusal.sql:352
--                              (also in 0094, 0099b, 0100, 0112, 0114, 0151, 0187)
--     crm_lead_result_routing  0200_result_routing_takes_the_flag.sql:27
--                              (also in 0104b, 0105, 0106, 0122, 0188)
--     crm_release_batch_leads  0133_live_helpers_and_triggers.sql:525 (the only one)
--     crm_return_to_pool       0189_the_not_yours_family_is_split.sql:497
--                              (also in 0125, 0187)
--     guard_lead_update        0212_a_staff_write_cannot_change_the_contact_data.sql:32
--                              (also in 0133, 0187, 0196, 0197)
--     pull_batch               0187_no_refusal_speaks_arabic.sql:1179
--                              (also in 0104b, 0105, 0125, 0131, 0153, 0171, 0174, 0179)
--     release_stale_leads      0133_live_helpers_and_triggers.sql:688 (the only one)
--
-- What changed in each body, and nothing else
--   The bodies are the originals byte for byte except for the lines below; each was
--   replaced by an exact match asserted to occur once, and the result was checked to
--   contain no occurrence of the column's name at all (a comment counts: 0150's guard
--   reads pg_proc.prosrc, which carries comments).
--
--     close_batch              "set owner_id = null, locked_until = null" -> "set owner_id = null"
--     crm_create_sale          the "locked_until = null," line removed from the sale's close
--     crm_lead_result_routing  the "locked_until = null," line removed from the no-answer
--                              release, and "set owner_id = null, locked_until = null,
--                              updated_at = now()" -> "set owner_id = null, updated_at = now()"
--     crm_release_batch_leads  the "locked_until = null," line removed
--     crm_return_to_pool       "set owner_id = null, locked_until = null, updated_at = now()"
--                              -> "set owner_id = null, updated_at = now()"
--     guard_lead_update        the "or new.locked_until is distinct from old.locked_until"
--                              condition removed from the staff-write guard
--     pull_batch               one comment reworded: it explained that the claim sets the
--                              pool clock "instead of locked_until", and the guard counts
--                              that word too. The sentence says the same thing without it.
--     release_stale_leads      the body is rewritten, not edited: its whole predicate WAS
--                              the lock. See below.
--
-- release_stale_leads is the one that could not be reconstructed
--   Its body was `update leads set owner_id = null, locked_until = null where owner_id is
--   not null and locked_until < now() and attempt_count = 0`. With the column gone the
--   predicate has no meaning, and inventing a second sweep would put a second definition of
--   "stale" beside the design's. HLD 5.2 already records it as "exists in the database; the
--   app never calls it", and the design's sweep is crm_pool_sweep (0160, scheduled by 0163).
--   So the old entry point now runs the design's sweep and answers with the number it
--   released, which is what its integer return always meant. It is not dropped, because it
--   is granted to service_role and a job outside the repository may be calling it: a
--   delegation keeps that job working and moves it onto the sweep the design names, where a
--   drop would break it silently.
--
-- What is deliberately not here
--   1. The drop. 0150 is one-way and runs alone, by hand, once the guard passes.
--   2. meetings.result is not dropped here either, and this file does not touch the table.
--      The app half of LLD-095 (writing and reading that column) is in the same commit; see
--      the note in the report about rows whose details live only in the blob.
--
-- Dependencies
--   0160 (crm_pool_sweep), 0158 (lead_pool without the column), 0133 (internal()),
--   0212 (the guard this file's guard_lead_update is taken from).
--
-- Behaviour changes to check before deploy
--   1. No behaviour is meant to change. A lead released by close_batch, crm_return_to_pool,
--      crm_create_sale, crm_lead_result_routing or crm_release_batch_leads no longer gets a
--      lock value written; that value was read by nothing in the design and nothing in the
--      app after this commit.
--   2. guard_lead_update stops refusing a write that changes the lock, because there is no
--      lock. Its other three conditions are untouched.
--   3. release_stale_leads now releases what crm_pool_sweep releases (private pool window
--      passed), not what the old lock said. It returns the count, as before.
--   4. A database where 0158 has not run still has the old lead_pool view, which names the
--      column; 0150's guard will name it and refuse. That is the guard doing its job.
--
-- Reverse
--   Re-apply the eight definitions from the files named above, in this order:
--     0133 (crm_release_batch_leads, release_stale_leads), 0187 (pull_batch),
--     0188 (crm_create_sale), 0189 (close_batch, crm_return_to_pool),
--     0200 (crm_lead_result_routing), 0212 (guard_lead_update).
--
-- Selects that would block it: none — eight function replacements, no DDL on a table.
--   select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and p.prosrc ilike '%locked_until%';   -- 8 before, 0 after
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- close_batch  ·  from migrations/0189_the_not_yours_family_is_split.sql:37, the last definition in chain order
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.close_batch(p_batch uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_caller uuid := auth.uid();
  v_seller uuid;
  v_cfg public.settings;
  v_open int;
  v_names text;
  v_returned int := 0;
begin
  perform set_config('crm.internal', 'on', true);
  select seller_id into v_seller from public.batches where id = p_batch and status = 'open';
  if v_seller is null then
    -- LLD-479: the design's code for a batch that is not open; nothing in app.js reads
    -- this sentence, so it can become the code outright.
    raise exception 'refused:%', 'batch_not_open' using errcode = 'P0001';
  end if;
  if not (v_seller = v_caller or public.is_owner()
          or (public.is_team_lead() and exists (select 1 from public.profiles where id = v_seller and team_lead_id = v_caller))
          or exists (select 1 from public.profiles where id = v_caller and role_code = 'head_of_sales')) then
    raise exception 'refused:%', 'batch_not_yours' using errcode = 'P0001';
  end if;

  select * into v_cfg from public.settings where id = 1;

  select count(*) into v_open
  from public.batch_leads bl
  join public.lead_state ls on ls.lead_id = bl.lead_id
  where bl.batch_id = p_batch
    and ls.status_code = 'new'
    and (select attempt_count from public.leads l where l.id = bl.lead_id) < v_cfg.max_attempts;

  if v_open > 0 then
    select string_agg(coalesce(nullif(btrim(l.full_name), ''), l.phone_e164), ' · ')
      into v_names
      from (
        select bl.lead_id
          from public.batch_leads bl
          join public.lead_state ls on ls.lead_id = bl.lead_id
         where bl.batch_id = p_batch
           and ls.status_code = 'new'
           and (select attempt_count from public.leads l2 where l2.id = bl.lead_id) < v_cfg.max_attempts
         order by bl.added_at
         limit 12
      ) o
      join public.leads l on l.id = o.lead_id;

    -- LLD-463: the sentence stays exactly as it is, because app.js:3886 tests it for
    -- «لسه فيه» and paints the blocking list from it. The code and the names ride in
    -- the detail instead, so the app can match a code and read the names when it is
    -- ready to stop parsing Arabic out of a message.
    raise exception 'refused:%', 'close_open_leads'
      using errcode = 'P0001',
            detail = format('open=%s; leads=%s', v_open, coalesce(v_names, ''));
  end if;

  update public.batches set status = 'closed', closed_at = now() where id = p_batch;
  update public.batch_leads set closed_at = now() where batch_id = p_batch and closed_at is null;

  update public.leads l
     set owner_id = null
   where l.id in (
     select bl.lead_id from public.batch_leads bl
     join public.lead_state ls on ls.lead_id = bl.lead_id
     where bl.batch_id = p_batch
       and ls.status_code not in ('interested','qualified','meeting_set','meeting_held','won','lost','future_potential')
   );
  get diagnostics v_returned = row_count;

  insert into public.lead_events (lead_id, event_type, actor_id, batch_id)
  select bl.lead_id, 'batch_closed', v_caller, p_batch
  from public.batch_leads bl where bl.batch_id = p_batch;

  perform set_config('crm.internal', 'off', true);
  return v_returned;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_create_sale  ·  from migrations/0188_every_token_is_a_refusal.sql:352, the last definition in chain order
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_create_sale(p_lead_id uuid, p_amount numeric, p_split_pct_closing numeric DEFAULT NULL::numeric, p_unit_id uuid DEFAULT NULL::uuid, p_freelancer_id uuid DEFAULT NULL::uuid, p_sale_date date DEFAULT NULL::date, p_split_pct_tl numeric DEFAULT NULL::numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_lead public.leads;
  v_fl public.freelancers;
  v_fl_id uuid;
  v_id uuid;
  v_set public.settings;
  v_close numeric;
  v_tl numeric;
  v_cc numeric; v_ct numeric; v_flc numeric := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select * into v_lead from public.leads where id = p_lead_id;
  if v_lead.id is null then raise exception 'refused:%', 'lead_not_found' using errcode = 'P0001'; end if;
  if not public.can_view_lead(p_lead_id) then raise exception 'refused:%', 'not_yours' using errcode = 'P0001'; end if;
  if v_lead.closed_at is not null then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
  end if;
  if coalesce(p_amount,0) <= 0 then raise exception 'refused:%', 'amount_not_positive' using errcode = 'P0001'; end if;
  if exists (select 1 from public.sales where lead_id = p_lead_id and voided_at is null) then
    raise exception 'refused:%', 'second_sale' using errcode = 'P0001';
  end if;

  select * into v_set from public.settings where id = 1;
  v_close := coalesce(p_split_pct_closing, v_set.sale_rate_closing, 0.5);
  v_tl    := coalesce(p_split_pct_tl,      v_set.sale_rate_tl, 0.2);
  if v_close < 0 or v_close > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;
  if v_tl    < 0 or v_tl    > 100 then raise exception 'refused:%', 'rate_out_of_range' using errcode = 'P0001'; end if;

  v_fl_id := p_freelancer_id;
  if v_fl_id is null then v_fl_id := v_lead.freelancer_id; end if;

  v_cc := public.crm_sale_commission(p_amount, v_close);
  v_ct := public.crm_sale_commission(p_amount, v_tl);

  if v_fl_id is not null then
    select * into v_fl from public.freelancers where id = v_fl_id and active;
    if v_fl.id is null then raise exception 'refused:%', 'freelancer_not_active' using errcode = 'P0001'; end if;
    v_flc := case when v_fl.term_kind = 'pct'
                  then public.crm_sale_commission(p_amount, v_fl.term_value)
                  else round(v_fl.term_value, 2) end;
  end if;

  insert into public.sales (
    lead_id, unit_id, amount, sale_date, closing_seller_id, source_seller_id,
    split_pct_closing, split_pct_source, commission_closing, commission_source,
    split_pct_tl, commission_tl,
    freelancer_id, freelancer_term_kind, freelancer_term_value, freelancer_commission, created_by)
  values (p_lead_id, p_unit_id, p_amount, coalesce(p_sale_date, (now() at time zone 'Africa/Cairo')::date),
          coalesce(v_lead.owner_id, v_me), v_lead.source_seller_id,
          v_close, 0, v_cc, 0,
          v_tl, v_ct,
          v_fl_id, v_fl.term_kind, v_fl.term_value, v_flc, v_me)
  returning id into v_id;

  update public.leads
     set closed_at = now(),
         closed_by = v_me,
         closed_sale_id = v_id,
         freelancer_id = coalesce(freelancer_id, v_fl_id),
         pool_flag = false,
         private_pool_until = null,
         updated_at = now()
   where id = p_lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (p_lead_id, 'sale_recorded', v_me, null,
          jsonb_build_object('sale_id', v_id, 'amount', p_amount, 'closed', true,
                             'freelancer_id', v_fl_id, 'pct_closing', v_close, 'pct_tl', v_tl), now());

  return jsonb_build_object('sale_id', v_id, 'amount', p_amount,
                            'split_pct_closing', v_close, 'commission_closing', v_cc,
                            'split_pct_tl', v_tl, 'commission_tl', v_ct,
                            'split_pct_source', 0, 'commission_source', 0,
                            'freelancer_id', v_fl_id, 'freelancer_commission', v_flc,
                            'net_to_company', round(p_amount - v_cc - v_ct - v_flc, 2),
                            'lead_closed', true);
end $function$;

-- ----------------------------------------------------------------------------
-- crm_lead_result_routing  ·  from migrations/0200_result_routing_takes_the_flag.sql:27, the last definition in chain order
-- ----------------------------------------------------------------------------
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
     set owner_id = null, updated_at = now()
   where id = p_lead_id;
  perform set_config('crm.internal', 'off', true);
  return true;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_release_batch_leads  ·  from migrations/0133_live_helpers_and_triggers.sql:525, the last definition in chain order
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_release_batch_leads()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'closed' and coalesce(old.status, '') <> 'closed' then
    perform set_config('crm.internal', 'on', true);
    update public.leads l
       set owner_id = null,
           updated_at = now()
      from public.batch_leads bl
      left join public.lead_state s on s.lead_id = bl.lead_id
     where bl.batch_id = new.id
       and bl.lead_id = l.id
       and coalesce(l.is_dnc, false) = false
       and coalesce(s.status_code, 'new') in ('new', 'no_answer');
    perform set_config('crm.internal', 'off', true);
  end if;
  return new;
end $function$;

-- ----------------------------------------------------------------------------
-- crm_return_to_pool  ·  from migrations/0189_the_not_yours_family_is_split.sql:497, the last definition in chain order
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crm_return_to_pool(p_leads uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_role text;
  v_ok uuid[];
  v_n int := 0;
  v_ready int := 0;
begin
  if v_me is null then raise exception 'refused:%', 'not_authenticated' using errcode = 'P0001'; end if;
  select role_code into v_role from public.profiles where id = v_me;
  if coalesce(v_role, '') not in ('owner', 'head_of_sales', 'team_lead') then
    raise exception 'refused:%', 'owner_or_tl_only' using errcode = 'P0001';
  end if;

  select array_agg(x) into v_ok from unnest(p_leads) x where public.crm_scope_ok(x, v_role, v_me);
  if v_ok is null then return jsonb_build_object('returned', 0, 'pool_ready', 0); end if;

  update public.batch_leads bl set closed_at = now()
   where bl.lead_id = any(v_ok) and bl.closed_at is null;

  update public.leads l set owner_id = null, updated_at = now()
   where l.id = any(v_ok);
  get diagnostics v_n = row_count;

  select count(*) into v_ready from public.lead_pool p where p.id = any(v_ok);
  return jsonb_build_object('returned', v_n, 'pool_ready', v_ready);
end $function$;

-- ----------------------------------------------------------------------------
-- guard_lead_update  ·  from migrations/0212_a_staff_write_cannot_change_the_contact_data.sql:32, the last definition in chain order
-- ----------------------------------------------------------------------------
create or replace function public.guard_lead_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  -- LLD-331 and LLD-857: a lead's owner, its phone and its name move through the
  -- functions and nowhere else. Until now the first check covered the owner only and the
  -- second one let every staff role through before it looked at a field, so a team lead,
  -- the head of sales or the owner could rewrite a phone or a name straight from a screen.
  if (new.owner_id     is distinct from old.owner_id
      or new.phone_e164 is distinct from old.phone_e164
      or new.full_name  is distinct from old.full_name) and not public.internal() then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;

  if auth.uid() is null or public.is_owner() or public.is_head_of_sales() or public.is_team_lead()
     or public.internal() then
    return new;
  end if;

  if new.owner_id is distinct from old.owner_id
     or new.list_id is distinct from old.list_id
     or new.entered_at is distinct from old.entered_at then
    raise exception 'refused:%', 'lead_fields_locked' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

-- ----------------------------------------------------------------------------
-- pull_batch  ·  from migrations/0187_no_refusal_speaks_arabic.sql:1179, the last definition in chain order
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
    raise exception 'refused:%', 'pull_open_batch';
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
       -- LLD-889: a lead that has used its rolling attempt allowance is not a
       -- candidate. Without this the pull hands out a lead the save would refuse.
       and (select count(*) from public.attempts a
             where a.lead_id = l.id
               and a.voided_at is null
               and a.attempted_at > now() - make_interval(days =>
                     coalesce((select coalesce(s.attempt_window_days, s.attempts_window_days, 3)
                                 from public.settings s where s.id = 1), 3)))
           < coalesce((select coalesce(s.attempt_cap, s.max_attempts, 3)
                         from public.settings s where s.id = 1), 3)
       and not exists (select 1 from public.batch_leads bl
                        where bl.lead_id = l.id and bl.closed_at is null)
     order by p.entered_at asc
     limit v_size
  ) t;

  if v_ids is null or array_length(v_ids, 1) = 0 then
    raise exception 'refused:%', 'pool_empty' using errcode = 'P0001';
  end if;

  insert into public.batches (seller_id, status, size, opened_at)
  values (v_me, 'open', array_length(v_ids, 1), now())
  returning id into v_batch;

  insert into public.batch_leads (batch_id, lead_id, added_at)
  select v_batch, unnest(v_ids), now();

  /* LLD-506, LLD-890: the owner write is crm_claim_leads, not an inline update.
     One statement moves the set or none of it, it clears pool_flag, and it sets the
     pool clock the design reads (pool_clock_at, private_pool_until) instead of
     the lock column the design retires (0150). */
  perform public.crm_claim_leads(v_ids, v_me, 'pull', null);

  return query
    select l.id, l.full_name, l.phone_e164, l.project, coalesce(s.status_code, 'new')
      from public.leads l
      left join public.lead_state s on s.lead_id = l.id
     where l.id = any(v_ids);
end $function$;

-- ----------------------------------------------------------------------------
-- release_stale_leads  ·  from migrations/0133_live_helpers_and_triggers.sql:688
-- The old sweep's predicate was the retired lock, so the body is a delegation to the
-- design's sweep rather than an edit. See the header.
-- ----------------------------------------------------------------------------
create or replace function public.release_stale_leads()
returns integer
language plpgsql
security definer
set search_path = public
as $function$
declare v_res jsonb;
begin
  /* LLD-095: the design's sweep, reached through the name the old job knows. */
  v_res := public.crm_pool_sweep(500);
  return coalesce((v_res ->> 'released')::int, 0);
end;
$function$;

commit;
