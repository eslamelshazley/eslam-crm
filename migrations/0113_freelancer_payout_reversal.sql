-- ============================================================================
-- 0113_freelancer_payout_reversal.sql
-- Applied: 2026-12-30
-- Status: live
-- What it does: the follow-up to 0112. freelancer_payouts gains voided_at and void_reason so an emptied payout is voided instead of deleted and the month keeps its trace; crm_freelancer_payout_reverse voids an unpaid payout and releases its sales; freelancer_adjustments holds signed corrections that the next payout absorbs; voiding a sale inside a paid payout records the clawback for next month instead of stranding the sale; and the statement reports overpaid separately so a negative remaining is never read as a debt the freelancer owes.
-- Schema change: yes, unlike 0112. One new column pair on public.freelancer_payouts and one new table, public.freelancer_adjustments.
-- Smoke-tested on live inside rolled-back transactions: reverse released the sale and put owed back to 500 with the payout gone from paid; void after paid produced a -500 clawback dated next month with this month reading overpaid 500; a payout whose only line is a clawback is refused with «صافي الشهر -500.00 مش موجب»; reversing a paid payout is refused with the sentence that sends them to a clawback instead.
-- Source file: 0113_freelancer_payout_reversal-0960f511.sql (md5 d373b02a46f5db8bb127aaea76468597)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0113_freelancer_payout_reversal.sql
-- Applied 2026-12-30. Live.
-- 0112 closed the money holes but left two states with no way out:
--   a sale sitting in an UNPAID payout could not be corrected (the message told the
--   owner to "take it out of the payout first" and there was no such function), and
--   a PAID payout could never be reversed, so its sales were frozen for good.
-- This migration gives both a real path, and stops deleting payout rows so the
-- history of a month survives.
--   1. freelancer_payouts gains voided_at / void_reason: an emptied payout is voided,
--      never deleted, so the month keeps its trace and seq stays honest.
--   2. crm_freelancer_payout_reverse: voids an UNPAID payout and detaches its sales
--      back to due. A paid payout is refused — money that left is settled with a
--      clawback adjustment, not by rewriting history.
--   3. freelancer_adjustments: signed corrections (a clawback is negative) that the
--      next payout of that freelancer absorbs, so a void after payment is recovered
--      instead of lost.
--   4. crm_void_sale: voiding a sale inside a PAID payout now records the clawback
--      automatically instead of refusing and stranding the sale.
--   5. statement and payout exclude voided payouts, show adjustments, and report
--      overpaid separately so a negative remaining never reads as a debt the
--      freelancer owes on screen by accident.

begin;

alter table public.freelancer_payouts
  add column if not exists voided_at timestamptz,
  add column if not exists void_reason text;

create table if not exists public.freelancer_adjustments (
  id            uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references public.freelancers(id),
  sale_id       uuid references public.sales(id),
  payout_id     uuid references public.freelancer_payouts(id),
  period_month  date not null,
  amount        numeric not null,
  reason        text,
  applied_payout_id uuid references public.freelancer_payouts(id),
  created_by    uuid references public.profiles(id),
  created_at    timestamptz not null default now()
);

create index if not exists freelancer_adjustments_lookup_idx
  on public.freelancer_adjustments (freelancer_id, period_month);

alter table public.freelancer_adjustments enable row level security;

drop policy if exists freelancer_adjustments_company_all on public.freelancer_adjustments;
create policy freelancer_adjustments_company_all on public.freelancer_adjustments
  for all using (public.is_company_wide()) with check (public.is_company_wide());

revoke all on public.freelancer_adjustments from anon;
grant select, insert, update, delete on public.freelancer_adjustments to authenticated;
grant select, insert, update, delete on public.freelancer_adjustments to service_role;

-- 2 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_freelancer_payout_reverse(p_payout_id uuid, p_reason text default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_p public.freelancer_payouts;
  v_n integer;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'عكس المستخلص لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_p from public.freelancer_payouts where id = p_payout_id;
  if v_p.id is null then raise exception 'المستخلص مش موجود'; end if;
  if v_p.voided_at is not null then raise exception 'المستخلص ده ملغي بالفعل'; end if;
  if v_p.paid_at is not null then
    raise exception 'المستخلص ده مدفوع للفريلانسر. الفلوس اللى خرجت بتتسجل تسوية على الشهر الجاي، مش بيتلغي';
  end if;

  update public.sales
     set freelancer_payout_id = null, updated_at = now(), updated_by = v_me
   where freelancer_payout_id = p_payout_id
     and voided_at is null;
  get diagnostics v_n = row_count;

  update public.freelancer_payouts
     set voided_at = now(), void_reason = p_reason
   where id = p_payout_id;

  perform public.crm_audit_write('account', 'freelancer_payouts', p_payout_id, 'voided_at', null, now()::text,
    jsonb_build_object('freelancer_id', v_p.freelancer_id, 'period_month', v_p.period_month,
                       'seq', v_p.seq, 'amount', v_p.amount, 'released_sales', v_n, 'reason', p_reason));

  return jsonb_build_object('payout_id', p_payout_id, 'voided', true, 'released_sales', v_n);
end $fn$;

-- 3 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_freelancer_adjustment_add(
  p_freelancer_id uuid,
  p_amount numeric,
  p_reason text default null,
  p_period date default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'تسوية الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  if coalesce(p_amount, 0) = 0 then raise exception 'قيمة التسوية مش ينفع تكون صفر'; end if;
  if not exists (select 1 from public.freelancers where id = p_freelancer_id) then
    raise exception 'الفريلانسر مش موجود';
  end if;

  insert into public.freelancer_adjustments (freelancer_id, period_month, amount, reason, created_by)
  values (p_freelancer_id, v_month, round(p_amount, 2), p_reason, v_me)
  returning id into v_id;

  perform public.crm_audit_write('account', 'freelancer_adjustments', v_id, 'created', null, round(p_amount,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'reason', p_reason));

  return jsonb_build_object('adjustment_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'amount', round(p_amount, 2));
end $fn$;

-- 4 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_freelancer_payout(p_freelancer_id uuid, p_period date default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_sum numeric;
  v_n integer;
  v_adj numeric;
  v_nadj integer;
  v_seq integer;
  v_id uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'مستخلص الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'الفريلانسر مش موجود'; end if;
  v_next := (v_month + interval '1 month')::date;

  select coalesce(sum(s.freelancer_commission), 0), count(*) into v_sum, v_n
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.voided_at is null
     and s.sale_date >= v_month and s.sale_date < v_next
     and s.freelancer_payout_id is null;

  select coalesce(sum(a.amount), 0), count(*) into v_adj, v_nadj
    from public.freelancer_adjustments a
   where a.freelancer_id = p_freelancer_id
     and a.applied_payout_id is null
     and a.period_month <= v_month;

  if v_n = 0 and v_nadj = 0 then raise exception 'مفيش مستحقات جديدة في الشهر ده'; end if;
  if round(v_sum + v_adj, 2) <= 0 then
    raise exception 'صافي الشهر % مش موجب، فيه تسويات أكبر من المستحقات', round(v_sum + v_adj, 2);
  end if;

  select coalesce(max(p.seq), 0) + 1 into v_seq
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month;

  insert into public.freelancer_payouts (freelancer_id, period_month, seq, amount, created_by)
  values (p_freelancer_id, v_month, v_seq, round(v_sum + v_adj, 2), v_me)
  returning id into v_id;

  update public.sales
     set freelancer_payout_id = v_id, updated_at = now(), updated_by = v_me
   where freelancer_id = p_freelancer_id
     and voided_at is null
     and sale_date >= v_month and sale_date < v_next
     and freelancer_payout_id is null;

  update public.freelancer_adjustments
     set applied_payout_id = v_id
   where freelancer_id = p_freelancer_id
     and applied_payout_id is null
     and period_month <= v_month;

  perform public.crm_audit_write('account', 'freelancer_payouts', v_id, 'created', null, round(v_sum + v_adj,2)::text,
    jsonb_build_object('freelancer_id', p_freelancer_id, 'period_month', v_month, 'seq', v_seq,
                       'lines', v_n, 'sales_total', round(v_sum,2), 'adjustments', round(v_adj,2), 'adjustment_lines', v_nadj));

  return jsonb_build_object('payout_id', v_id, 'freelancer_id', p_freelancer_id,
                            'period_month', v_month, 'seq', v_seq,
                            'amount', round(v_sum + v_adj, 2), 'lines', v_n,
                            'sales_total', round(v_sum, 2), 'adjustments', round(v_adj, 2),
                            'adjustment_lines', v_nadj);
end $fn$;

-- 5 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_freelancer_statement(p_freelancer_id uuid, p_period date default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_f public.freelancers;
  v_month date := date_trunc('month', coalesce(p_period, (now() at time zone 'Africa/Cairo')::date))::date;
  v_next date;
  v_lines jsonb;
  v_owed numeric;
  v_adj numeric;
  v_adjs jsonb;
  v_paid numeric;
  v_payouts jsonb;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'مستخلص الفريلانسر لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_f from public.freelancers where id = p_freelancer_id;
  if v_f.id is null then raise exception 'الفريلانسر مش موجود'; end if;

  v_next := (v_month + interval '1 month')::date;

  select coalesce(jsonb_agg(x order by x->>'sale_date' desc), '[]'::jsonb) into v_lines
    from (
      select jsonb_build_object(
               'sale_id', s.id,
               'lead_id', s.lead_id,
               'lead_name', l.full_name,
               'sale_date', s.sale_date,
               'amount', s.amount,
               'freelancer_commission', s.freelancer_commission,
               'payout_id', s.freelancer_payout_id) as x
        from public.sales s
        join public.leads l on l.id = s.lead_id
       where s.freelancer_id = p_freelancer_id
         and s.voided_at is null
         and s.sale_date >= v_month and s.sale_date < v_next
    ) t;

  select coalesce(sum(s.freelancer_commission), 0) into v_owed
    from public.sales s
   where s.freelancer_id = p_freelancer_id
     and s.voided_at is null
     and s.sale_date >= v_month and s.sale_date < v_next;

  select coalesce(sum(a.amount), 0),
         coalesce(jsonb_agg(jsonb_build_object(
           'adjustment_id', a.id, 'amount', a.amount, 'reason', a.reason,
           'sale_id', a.sale_id, 'applied_payout_id', a.applied_payout_id,
           'created_at', a.created_at) order by a.created_at), '[]'::jsonb)
    into v_adj, v_adjs
    from public.freelancer_adjustments a
   where a.freelancer_id = p_freelancer_id and a.period_month = v_month;

  select coalesce(sum(p.amount), 0), coalesce(jsonb_agg(jsonb_build_object(
           'payout_id', p.id, 'seq', p.seq, 'amount', p.amount,
           'paid_at', p.paid_at, 'paid_by', p.paid_by,
           'voided_at', p.voided_at, 'void_reason', p.void_reason) order by p.seq), '[]'::jsonb)
    into v_paid, v_payouts
    from public.freelancer_payouts p
   where p.freelancer_id = p_freelancer_id and p.period_month = v_month
     and p.voided_at is null;

  return jsonb_build_object(
    'freelancer_id', v_f.id, 'name', v_f.name, 'phone_e164', v_f.phone_e164,
    'term_kind', v_f.term_kind, 'term_value', v_f.term_value, 'active', v_f.active,
    'period_month', v_month,
    'leads_brought', (select count(*) from public.leads l where l.freelancer_id = p_freelancer_id),
    'leads_brought_period', (select count(*) from public.leads l
                              where l.freelancer_id = p_freelancer_id
                                and l.entered_at >= v_month and l.entered_at < v_next),
    'sales', v_lines,
    'adjustments', v_adjs,
    'adjustments_total', round(v_adj, 2),
    'payouts', v_payouts,
    'owed', round(v_owed + v_adj, 2), 'paid', v_paid,
    'remaining', round(v_owed + v_adj - v_paid, 2),
    'overpaid', greatest(round(v_paid - v_owed - v_adj, 2), 0));
end $fn$;

-- 6 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_void_sale(p_sale_id uuid, p_reason text default null)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_p public.freelancer_payouts;
  v_rest numeric;
  /* the clawback belongs to the NEXT month: this month's statement already shows
     the overpayment, and next month's payout is what absorbs it */
  v_month date := (date_trunc('month', (now() at time zone 'Africa/Cairo')::date) + interval '1 month')::date;
  v_adj uuid;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  if not public.is_company_wide() then
    raise exception 'فتح ليد مقفول لصاحب الشركة أو الهيد أوف سيلز';
  end if;
  select * into v_s from public.sales where id = p_sale_id and voided_at is null;
  if v_s.id is null then raise exception 'البيعة مش موجودة أو ملغية بالفعل'; end if;

  if v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null and v_p.paid_at is not null then
      /* the money already left: recover it in the next payout instead of
         stranding the sale or rewriting a paid month */
      insert into public.freelancer_adjustments (freelancer_id, sale_id, payout_id, period_month, amount, reason, created_by)
      values (v_p.freelancer_id, v_s.id, v_p.id, v_month,
              -1 * coalesce(v_s.freelancer_commission, 0),
              coalesce(nullif(btrim(p_reason), ''), 'بيعة ملغية بعد ما المستخلص اتدفع'), v_me)
      returning id into v_adj;
    elsif v_p.id is not null then
      v_rest := round(v_p.amount - coalesce(v_s.freelancer_commission, 0), 2);
      if v_rest <= 0 then
        update public.freelancer_payouts
           set voided_at = now(), void_reason = 'كل بنود المستخلص اتلغت'
         where id = v_p.id;
      else
        update public.freelancer_payouts set amount = v_rest where id = v_p.id;
      end if;
    end if;
  end if;

  update public.sales
     set voided_at = now(), voided_by = v_me, void_reason = p_reason,
         freelancer_payout_id = null, updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  update public.leads
     set closed_at = null, closed_by = null, closed_sale_id = null, updated_at = now()
   where id = v_s.lead_id;

  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'sale_voided', v_me, p_reason,
          jsonb_build_object('sale_id', v_s.id, 'amount', v_s.amount), now());
  insert into public.lead_events (lead_id, event_type, actor_id, note, meta, at)
  values (v_s.lead_id, 'lead_reopened', v_me, 'sale voided',
          jsonb_build_object('sale_id', v_s.id), now());

  perform public.crm_audit_write(
    p_kind         => 'account',
    p_target_table => 'sales',
    p_target_id    => v_s.id,
    p_field        => 'voided_at',
    p_old          => null,
    p_new          => now()::text,
    p_meta         => jsonb_build_object(
                        'sale_id', v_s.id, 'lead_id', v_s.lead_id,
                        'amount', v_s.amount, 'reason', p_reason, 'voided_by', v_me,
                        'payout_detached', v_s.freelancer_payout_id,
                        'clawback_adjustment_id', v_adj));

  return jsonb_build_object('sale_id', v_s.id, 'lead_id', v_s.lead_id, 'reopened', true,
                            'clawback_adjustment_id', v_adj);
end $fn$;

-- 7 ─────────────────────────────────────────────────────────────────────────
create or replace function public.crm_update_sale(
  p_sale_id uuid,
  p_amount numeric default null,
  p_unit_id uuid default null,
  p_sale_date date default null,
  p_closing_seller uuid default null,
  p_client_name text default null
) returns jsonb
language plpgsql security definer set search_path to 'public'
as $fn$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_p public.freelancer_payouts;
  v_amount numeric;
  v_cc numeric; v_cs numeric;
begin
  if v_me is null then raise exception 'not_authenticated'; end if;
  select * into v_s from public.sales where id = p_sale_id;
  if v_s.id is null then raise exception 'البيعة مش موجودة'; end if;
  select * into v_lead from public.leads where id = v_s.lead_id;

  if not (public.is_company_wide() or v_s.closing_seller_id = v_me or v_lead.owner_id = v_me) then
    raise exception 'not_allowed';
  end if;

  if p_sale_date is not null and p_sale_date <> v_s.sale_date and v_s.freelancer_payout_id is not null then
    select * into v_p from public.freelancer_payouts where id = v_s.freelancer_payout_id;
    if v_p.id is not null then
      if v_p.paid_at is not null then
        raise exception 'البيعة دي في مستخلص مدفوع. سجل تسوية على الشهر الجاي بدل ما تغير تاريخها';
      end if;
      if date_trunc('month', p_sale_date)::date <> v_p.period_month then
        raise exception 'البيعة دي متضمنة في مستخلص شهر %. اعكس المستخلص الأول وبعدين انقلها', v_p.period_month;
      end if;
    end if;
  end if;

  v_amount := coalesce(p_amount, v_s.amount);
  if v_amount <= 0 then raise exception 'قيمة البيع لازم تكون أكبر من صفر'; end if;
  v_cc := public.crm_sale_commission(v_amount, v_s.split_pct_closing);
  v_cs := public.crm_sale_commission(v_amount, v_s.split_pct_source);

  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    if not exists (select 1 from public.profiles p where p.id = p_closing_seller) then
      raise exception 'البائع مش موجود';
    end if;
  end if;

  update public.sales
     set amount = v_amount,
         unit_id = coalesce(p_unit_id, unit_id),
         sale_date = coalesce(p_sale_date, sale_date),
         closing_seller_id = coalesce(p_closing_seller, closing_seller_id),
         commission_closing = v_cc,
         commission_source = v_cs,
         updated_at = now(), updated_by = v_me
   where id = p_sale_id;

  if v_amount <> v_s.amount then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'amount',
      v_s.amount::text, v_amount::text, '{}'::jsonb);
  end if;
  if p_unit_id is not null and p_unit_id is distinct from v_s.unit_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'unit_id',
      v_s.unit_id::text, p_unit_id::text, '{}'::jsonb);
  end if;
  if p_sale_date is not null and p_sale_date <> v_s.sale_date then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'sale_date',
      v_s.sale_date::text, p_sale_date::text, '{}'::jsonb);
  end if;
  if p_closing_seller is not null and p_closing_seller <> v_s.closing_seller_id then
    perform public.crm_audit_write('account', 'sales', p_sale_id, 'closing_seller_id',
      v_s.closing_seller_id::text, p_closing_seller::text, '{}'::jsonb);
  end if;
  if coalesce(btrim(p_client_name), '') <> '' and btrim(p_client_name) <> coalesce(v_lead.full_name, '') then
    update public.leads set full_name = btrim(p_client_name) where id = v_s.lead_id;
    perform public.crm_audit_write('account', 'leads', v_s.lead_id, 'full_name',
      v_lead.full_name, btrim(p_client_name), jsonb_build_object('via', 'sale_correction'));
  end if;

  return jsonb_build_object('sale_id', p_sale_id, 'amount', v_amount,
                            'split_pct_closing', v_s.split_pct_closing,
                            'split_pct_source', v_s.split_pct_source,
                            'commission_closing', v_cc, 'commission_source', v_cs,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_s.freelancer_commission,
                            'net_to_company', round(v_amount - v_cc - v_cs - coalesce(v_s.freelancer_commission, 0), 2));
end $fn$;

commit;
