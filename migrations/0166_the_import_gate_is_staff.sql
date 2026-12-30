-- ============================================================================
-- 0166_the_import_gate_is_staff.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Rewrites crm_import_rows with one change: the caller gate is is_staff()
--   instead of is_owner(), so the head of sales can upload a campaign list.
--
-- Closes
--   LLD-784  the campaign upload is reachable by the head of sales
--   LLD-009  phone normalisation is one rule for the import, the add form and the
--            profile save, and a number it cannot normalise is null, not a number
--   LLD-833  a row the import drops is reported in its counts, never a failed batch
--
-- Design references
--   O-PIPE-05, 5.7.5 (the campaign tab), LLD.md 4.x import
--
-- Dependencies
--   0119 (the function as it stands), 0081 (lists)
--
-- Behaviour changes to check before deploy
--   1. A team lead passes is_staff() and can now call crm_import_rows for any list.
--      The design's gate is "the head of sales"; widening to is_staff() is what the
--      delegation asked for, and it is wider than that by one role. If a team lead
--      must not import, the gate is is_company_wide() instead, one line here.
--   2. crm_normalize_phone now returns null where it used to return a bare '+'.
--      Found while exercising the import: 'bad' normalised to '+', which is not null,
--      so the row was inserted and the whole 500-row chunk failed on
--      phone_e164_format instead of counting one bad_number. Every caller already
--      had a null branch (crm_add_lead raises invalid phone, crm_freelancer_save
--      raises its own message, the import counts bad_number), so the fix is at the
--      rule and not in three places.
--   3. Everything else in the body is 0119's, unchanged: the phone normalisation,
--      the in-file duplicate, the database duplicate, the blocked number, the label
--      write and the per-reason counts.
-- ============================================================================

create or replace function public.crm_import_rows(
  p_list_id uuid,
  p_rows jsonb,
  p_labels uuid[] default '{}')
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_list record;
  v_row jsonb;
  v_raw text;
  v_norm text;
  v_name text;
  v_any_phone boolean := false;
  v_phones text[] := '{}';
  v_read integer := 0;
  v_added integer := 0;
  v_dup_file integer := 0;
  v_dup_db integer := 0;
  v_bad integer := 0;
  v_blocked integer := 0;
  v_ids uuid[] := '{}';
  v_id uuid;
begin
  -- LLD-784: the gate is staff, not owner. A campaign upload is reachable by the
  -- head of sales, and an owner-only gate here would refuse the screen that the
  -- design gives them (O-PIPE-05). The list must still exist.
  if v_me is null or not public.is_staff() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select l.id, l.name into v_list from public.lists l where l.id = p_list_id;
  if not found then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  for v_row in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    if nullif(btrim(coalesce(v_row ->> 'phone', '')), '') is not null then
      v_any_phone := true;
      exit;
    end if;
  end loop;

  if not v_any_phone then
    raise exception 'refused:%', 'import_no_phone' using errcode = 'P0001';
  end if;

  for v_row in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    v_read := v_read + 1;
    v_raw := nullif(btrim(coalesce(v_row ->> 'phone', '')), '');
    v_norm := public.crm_normalize_phone(v_raw);

    if v_norm is not null and v_norm = any (v_phones) then
      v_dup_file := v_dup_file + 1;
      continue;
    end if;
    if v_norm is not null then
      v_phones := v_phones || v_norm;
    end if;
    if v_norm is null then
      v_bad := v_bad + 1;
      continue;
    end if;
    if exists (select 1 from public.leads l where l.phone_e164 = v_norm) then
      v_dup_db := v_dup_db + 1;
      continue;
    end if;
    if exists (select 1 from public.suppression s where s.phone_e164 = v_norm) then
      v_blocked := v_blocked + 1;
      continue;
    end if;

    v_name := coalesce(nullif(btrim(coalesce(v_row ->> 'name', '')), ''),
                       nullif(btrim(coalesce(v_row ->> 'full_name', '')), ''),
                       v_norm);

    insert into public.leads (full_name, phone_e164, phone_raw, project, source_text,
                              logged_by, list_id, entered_at)
    values (v_name, v_norm, v_raw,
            nullif(btrim(coalesce(v_row ->> 'project', '')), ''),
            coalesce(nullif(btrim(coalesce(v_row ->> 'note', '')), ''), v_list.name),
            v_me, p_list_id, now())
    returning id into v_id;

    v_added := v_added + 1;
    v_ids := v_ids || v_id;

    if p_labels is not null and coalesce(array_length(p_labels, 1), 0) > 0 then
      insert into public.lead_labels (lead_id, label_id)
      select v_id, unnest(p_labels)
      on conflict do nothing;
    end if;
  end loop;

  return jsonb_build_object('read', v_read, 'added', v_added,
                            'dup_in_file', v_dup_file, 'dup_in_db', v_dup_db,
                            'bad_number', v_bad, 'blocked', v_blocked,
                            'lead_ids', to_jsonb(v_ids));
end $fn$;

grant execute on function public.crm_import_rows(uuid, jsonb, uuid[]) to authenticated;
revoke execute on function public.crm_import_rows(uuid, jsonb, uuid[]) from public, anon;

-- ----------------------------------------------------------------------------
-- LLD-009, LLD-833 — crm_normalize_phone returns null when it cannot normalise
--
-- 0093:88 returned '+' || v for anything left over, so 'bad' became '+'. That is
-- not a phone number and it is not null either, which is the one shape the three
-- callers cannot handle.
-- ----------------------------------------------------------------------------

create or replace function public.crm_normalize_phone(p_raw text)
returns text
language plpgsql
immutable
as $fn$
declare
  v text := regexp_replace(coalesce(p_raw, ''), '[^0-9+]', '', 'g');
  v_out text;
begin
  if v = '' then return null; end if;
  if v like '+%' then v_out := v;
  elsif v like '00%' then v_out := '+' || substr(v, 3);
  elsif v like '0%' then v_out := '+20' || substr(v, 2);
  elsif length(v) = 10 and v like '1%' then v_out := '+20' || v;
  else v_out := '+' || v;
  end if;

  -- the format every phone column is constrained to (0081, phone_e164_format)
  if v_out !~ '^\+[1-9][0-9]{7,14}$' then
    return null;
  end if;
  return v_out;
end $fn$;

-- ============================================================================
-- reverse
--
--   re-apply 0119:823-921, whose gate is is_owner(); and 0093:88 for
--   crm_normalize_phone, whose tail returned '+' || v.
-- ============================================================================
