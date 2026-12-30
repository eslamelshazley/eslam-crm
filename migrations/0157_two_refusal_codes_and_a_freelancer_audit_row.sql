-- ============================================================================
-- 0157_two_refusal_codes_and_a_freelancer_audit_row.sql
-- Status: applied on live, 2026-12-31.
-- What it does: two small bodies, one change each.
--   LLD-1017  crm_void_attempt refuses another seller's attempt and one older than two
--             minutes with plain codes ('not_yours', 'too_late'). The design's 4.11 and
--             the screen's vocabulary are `refused:not_yours` and `refused:undo_window`
--             (i18n.js carries err.split_not_yours beside it). Both become
--             `refused:<code>` with SQLSTATE P0001, which is the shape LLD-037 fixes and
--             the shape every other function in 0119 already raises.
--   LLD-1253  crm_freelancer_save writes the freelancer row and the rate and leaves no
--             account-log entry. 0113 calls crm_audit_write for the payouts and 0099b
--             for the sale side; the freelancer's own row and rate were the gap.
--
-- Both bodies are the current definitions verbatim apart from the marked lines:
-- crm_void_attempt from 0125:191-260, crm_freelancer_save from 0093:100-147.
-- Checked against the merged branch before writing: neither code existed, and
-- crm_freelancer_save had no crm_audit_write call.
-- Depends on: crm_audit_write (0099b:49) and the account action, which the audit policy
-- 0147 gives to the owner. A head of sales may record a freelancer (0093:110) and their
-- write will land in the log; reading it back is the owner's, as O-AUDIT-02 says.
-- ============================================================================

begin;

-- ---- LLD-1017 ---------------------------------------------------------------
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
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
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

-- ---- LLD-1253 ---------------------------------------------------------------
create or replace function public.crm_freelancer_save(
  p_id uuid default null,
  p_name text default null,
  p_phone text default null,
  p_term_kind text default null,
  p_term_value numeric default null,
  p_active boolean default true
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_phone text;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'تسجيل الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;

  if coalesce(btrim(p_name), '') = '' then raise exception 'اسم الفريلانسر مطلوب'; end if;
  v_phone := public.crm_normalize_phone(p_phone);
  if v_phone !~ '^\+[1-9][0-9]{7,14}$' then raise exception 'رقم تليفون الفريلانسر مش مظبوط'; end if;
  if p_term_kind not in ('pct','fixed') then raise exception 'نوع النسبة لازم يكون pct أو fixed'; end if;
  if coalesce(p_term_value, 0) <= 0 then raise exception 'قيمة النسبة لازم تكون أكبر من صفر'; end if;
  if p_term_kind = 'pct' and p_term_value > 100 then raise exception 'النسبة المئوية مش أكتر من 100'; end if;

  if exists (select 1 from public.freelancers f
              where f.phone_e164 = v_phone and (p_id is null or f.id <> p_id)) then
    raise exception 'رقم التليفون ده مسجل لفريلانسر تاني';
  end if;

  if p_id is null then
    insert into public.freelancers (name, phone_e164, term_kind, term_value, active, created_by)
    values (btrim(p_name), v_phone, p_term_kind, p_term_value, coalesce(p_active, true), v_me)
    returning id into v_id;
  else
    update public.freelancers
       set name = btrim(p_name), phone_e164 = v_phone, term_kind = p_term_kind,
           term_value = p_term_value, active = coalesce(p_active, true),
           updated_by = v_me, updated_at = now()
     where id = p_id
     returning id into v_id;
    if v_id is null then raise exception 'الفريلانسر مش موجود'; end if;
  end if;

  /* LLD-1253: the money table and the rate table are both read by the reports, and a
     change to either is an account-log entry like every other one (0113 calls the same
     writer for the payouts). The row records which of the two writes happened. */
  perform public.crm_audit_write(
    'account', 'freelancers', v_id,
    case when coalesce(p_id, null) is null then 'created' else 'record' end,
    null, btrim(p_name),
    jsonb_build_object('phone_e164', v_phone, 'term_kind', p_term_kind,
                       'term_value', p_term_value, 'active', p_active));

  return jsonb_build_object('freelancer_id', v_id, 'phone_e164', v_phone);
end $fn$;

commit;

-- reverse
-- begin;
--   -- re-apply 0125:191-260 and 0093:100-147, which raise the plain codes and write no
--   -- audit row
-- commit;
