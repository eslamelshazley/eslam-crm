-- ============================================================================
-- 0177_the_callback_check_waits_and_one_more_code.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. LLD-103's check on lead_state becomes a deferred constraint trigger instead of
--      a CHECK, so the refusal the save raises arrives before the table's own error.
--      A seller who saves «interested» with no callback now sees the refusal the
--      design names, not a constraint violation.
--   2. The last Arabic refusal in the payout family becomes a code.
--
-- Closes
--   LLD-103  a save to «interested» with no callback is refused, and the person sees
--            the refusal rather than a constraint error
--   LLD-547  the not_yours half of crm_freelancer_payout_paid
--
-- Design references
--   S-LEAD-01.R1, O-FREE-05.R1, 0156 (the check this replaces)
--
-- Dependencies
--   0156 (the CHECK constraint), 0169 (crm_freelancer_payout_paid)
--
-- Behaviour changes to check before deploy
--   1. A CHECK cannot be deferred in PostgreSQL: it is evaluated per row, at the
--      statement, before any function-level refusal can be raised. A constraint
--      trigger can be declared DEFERRABLE INITIALLY DEFERRED, which moves the test to
--      commit time — after the save's own refusal, and skipped entirely when the save
--      raises and the transaction rolls back. That is the only way to keep the rule at
--      the table and still let the refusal speak first.
--   2. A direct write that sets «interested» without a callback is still refused, at
--      commit, with the same code the save uses.
--   3. The trigger costs one check per row at commit; it does no I/O.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- LLD-103 — the check waits for the refusal
-- ----------------------------------------------------------------------------

alter table public.lead_state drop constraint if exists lead_state_callback_required;

create or replace function public.lead_state_callback_required()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if new.status_code = 'interested' and new.callback_at is null then
    raise exception 'refused:%', 'callback_required' using errcode = 'P0001';
  end if;
  return new;
end $fn$;

drop trigger if exists trg_lead_state_callback_required on public.lead_state;
create constraint trigger trg_lead_state_callback_required
  after insert or update on public.lead_state
  deferrable initially deferred
  for each row execute function public.lead_state_callback_required();

-- ----------------------------------------------------------------------------
-- LLD-547 — the last sentence in the payout family
-- ----------------------------------------------------------------------------

create or replace function public.crm_freelancer_payout_paid(
  p_payout_id uuid
) returns jsonb
language plpgsql security definer set search_path = public
as $fn$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'refused:%', 'not_yours' using errcode = 'P0001';
  end if;

  select * into v_p from public.freelancer_payouts where id = p_payout_id for update;
  if v_p.id is null then raise exception 'المستخلص مش موجود'; end if;
  if v_p.voided_at is not null then
    raise exception 'refused:%', 'payout_voided' using errcode = 'P0001';
  end if;
  if v_p.paid_at is not null then
    raise exception 'refused:%', 'second_decision' using errcode = 'P0001';
  end if;

  update public.freelancer_payouts set paid_at = now(), paid_by = v_me where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'paid_at',
    null, now()::text, jsonb_build_object('amount', v_p.amount));

  return jsonb_build_object('payout_id', p_payout_id, 'paid_at', now(), 'paid_by', v_me);
end $fn$;

-- ============================================================================
-- reverse
--
--   drop trigger if exists trg_lead_state_callback_required on public.lead_state;
--   drop function if exists public.lead_state_callback_required();
--   alter table public.lead_state add constraint lead_state_callback_required
--     check (status_code <> 'interested' or callback_at is not null) not valid;
--   and re-apply 0169 for crm_freelancer_payout_paid.
-- ============================================================================
