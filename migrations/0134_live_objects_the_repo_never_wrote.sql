-- ============================================================================
-- 0134_live_objects_the_repo_never_wrote.sql
-- Status: not applied to live, 2026-12-31: every trigger and policy it creates already exists there. It is a rebuild file.
-- What it does: the three things a rebuilt database was still missing after 0133,
-- all of them records of what runs live rather than decisions:
--   1. the twenty triggers that exist on the live database and in no file in this
--      repository, and the one function they call that was also missing, trg_notif_lead()
--   2. live's crm_update_sale, which takes six arguments; 0094 in this repository has
--      the five-argument version, so live has been changed outside the repository since
--      0094 ran. The five-argument one is dropped, because live does not have it.
--   3. the thirty-eight policies on the seventeen tables no migration in this repository
--      writes a policy for. Row level security is on for those tables (0081 enables it),
--      so without a policy a rebuilt database denies every read and write there.
-- What it deliberately does not contain: any policy that 0090, 0091 or 0128 supersedes,
-- including the loose ones still sitting on live. The tightened set is the intended
-- state; copying live's loose version here would undo work waiting on a deploy.
-- Every body, trigger and policy below is verbatim from the live catalogue, 2026-12-30.
-- ============================================================================

begin;

-- ---- 1. the two functions ----------------------------------------------------
-- live's crm_update_sale: six arguments. The five-argument version 0094 created is not
-- on live, so it goes.
drop function if exists public.crm_update_sale(uuid, numeric, uuid, uuid, date);

CREATE OR REPLACE FUNCTION public.crm_update_sale(p_sale_id uuid, p_amount numeric DEFAULT NULL::numeric, p_unit_id uuid DEFAULT NULL::uuid, p_sale_date date DEFAULT NULL::date, p_closing_seller uuid DEFAULT NULL::uuid, p_client_name text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_me uuid := auth.uid();
  v_s public.sales;
  v_lead public.leads;
  v_p public.freelancer_payouts;
  v_amount numeric;
  v_cc numeric; v_ct numeric;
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
  v_ct := public.crm_sale_commission(v_amount, v_s.split_pct_tl);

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
         commission_tl = v_ct,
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
                            'split_pct_closing', v_s.split_pct_closing, 'commission_closing', v_cc,
                            'split_pct_tl', v_s.split_pct_tl, 'commission_tl', v_ct,
                            'split_pct_source', v_s.split_pct_source, 'commission_source', v_s.commission_source,
                            'freelancer_id', v_s.freelancer_id,
                            'freelancer_commission', v_s.freelancer_commission,
                            'net_to_company', round(v_amount - v_cc - v_ct - coalesce(v_s.freelancer_commission, 0), 2));
end $function$;
CREATE OR REPLACE FUNCTION public.trg_notif_lead()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_in_batch boolean := false;
begin
  if tg_op = 'UPDATE' then
    select exists (
      select 1
        from public.batch_leads bl
        join public.batches b on b.id = bl.batch_id
       where bl.lead_id = new.id
         and b.status = 'open'
    ) into v_in_batch;
  end if;

  if new.owner_id is not null
     and (tg_op = 'INSERT' or new.owner_id is distinct from old.owner_id)
     and not v_in_batch then
    perform public.notif_write(new.owner_id, 'lead_new', 'ليد جديد نزل عليك', 'افتح البايبلاين تشوفه', 'lead', new.id::text);
  end if;

  if tg_op = 'UPDATE' and old.owner_id is not null and new.owner_id is distinct from old.owner_id then
    perform public.notif_write(old.owner_id, 'lead_moved', 'ليد اتسحب منك', 'اتحوّل لسيلز تاني أو رجع للبول', 'lead', null);
  end if;

  return new;
end;
$function$;
revoke execute on function public.crm_update_sale(p_sale_id uuid, p_amount numeric, p_unit_id uuid, p_sale_date date, p_closing_seller uuid, p_client_name text) from public;
grant execute on function public.crm_update_sale(p_sale_id uuid, p_amount numeric, p_unit_id uuid, p_sale_date date, p_closing_seller uuid, p_client_name text) to service_role;
grant execute on function public.crm_update_sale(p_sale_id uuid, p_amount numeric, p_unit_id uuid, p_sale_date date, p_closing_seller uuid, p_client_name text) to authenticated;
revoke execute on function public.trg_notif_lead() from public;
grant execute on function public.trg_notif_lead() to service_role;

-- ---- 2. the twenty triggers -------------------------------------------------
-- Verbatim from pg_get_triggerdef. Every function they call is created by 0133 or above.
CREATE TRIGGER trg_log_attempt AFTER INSERT ON public.attempts FOR EACH ROW EXECUTE FUNCTION log_attempt();
CREATE TRIGGER trg_set_attempt_no BEFORE INSERT ON public.attempts FOR EACH ROW EXECUTE FUNCTION set_attempt_no();
CREATE TRIGGER trg_release_batch_leads AFTER UPDATE ON public.batches FOR EACH ROW EXECUTE FUNCTION crm_release_batch_leads();
CREATE TRIGGER notif_broadcast AFTER INSERT ON public.broadcasts FOR EACH ROW EXECUTE FUNCTION trg_notif_broadcast();
CREATE TRIGGER notif_request AFTER INSERT OR UPDATE OF status ON public.contact_requests FOR EACH ROW EXECUTE FUNCTION trg_notif_request();
CREATE TRIGGER notif_label AFTER INSERT ON public.lead_labels FOR EACH ROW EXECUTE FUNCTION trg_notif_label();
CREATE TRIGGER trg_log_lead_state_change AFTER INSERT OR UPDATE ON public.lead_state FOR EACH ROW EXECUTE FUNCTION log_lead_state_change();
CREATE TRIGGER trg_touch_lead_state BEFORE UPDATE ON public.lead_state FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER notif_lead AFTER INSERT OR UPDATE OF owner_id ON public.leads FOR EACH ROW EXECUTE FUNCTION trg_notif_lead();
CREATE TRIGGER trg_guard_lead_update BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION guard_lead_update();
CREATE TRIGGER trg_leads_init_state AFTER INSERT ON public.leads FOR EACH ROW EXECUTE FUNCTION leads_init_state();
CREATE TRIGGER trg_log_lead_owner_change AFTER UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION log_lead_owner_change();
CREATE TRIGGER trg_touch_leads BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_touch_meetings BEFORE UPDATE ON public.meetings FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_guard_profile_update BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION guard_profile_update();
CREATE TRIGGER trg_touch_profiles BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER resale_units_set_code BEFORE INSERT ON public.resale_units FOR EACH ROW EXECUTE FUNCTION resale_unit_set_code();
CREATE TRIGGER trg_touch_resale BEFORE UPDATE ON public.resale_units FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_touch_routing BEFORE UPDATE ON public.routing FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER trg_touch_settings BEFORE UPDATE ON public.settings FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

-- ---- 3. the thirty-eight policies on tables no migration covers -------------
-- Verbatim from pg_policies. The tables: attempts, batch_leads, lead_events,
-- lead_labels, lead_state, lead_status, meetings, notification_settings, notifications,
-- office_points, profile_phone_history, profiles, push_subscriptions, resale_unit_owner,
-- roles, saved_filters, settings.
CREATE POLICY attempts_insert ON public.attempts AS permissive FOR insert TO authenticated WITH CHECK (((seller_can_work(lead_id) AND (seller_id = auth.uid())) OR is_owner() OR in_my_team(lead_id)));
CREATE POLICY attempts_read ON public.attempts AS permissive FOR select TO authenticated USING (can_view_lead(lead_id));
CREATE POLICY batch_leads_read ON public.batch_leads AS permissive FOR select TO authenticated USING ((EXISTS ( SELECT 1
   FROM batches b
  WHERE (b.id = batch_leads.batch_id))));
CREATE POLICY lead_events_read ON public.lead_events AS permissive FOR select TO authenticated USING (can_view_lead(lead_id));
CREATE POLICY lead_labels_delete_boss ON public.lead_labels AS permissive FOR delete TO authenticated USING (can_edit_lead_labels());
CREATE POLICY lead_labels_insert_boss ON public.lead_labels AS permissive FOR insert TO authenticated WITH CHECK (can_edit_lead_labels());
CREATE POLICY lead_labels_read ON public.lead_labels AS permissive FOR select TO authenticated USING (can_view_lead(lead_id));
CREATE POLICY lead_labels_update_boss ON public.lead_labels AS permissive FOR update TO authenticated USING (can_edit_lead_labels()) WITH CHECK (can_edit_lead_labels());
CREATE POLICY lead_state_read ON public.lead_state AS permissive FOR select TO authenticated USING (can_view_lead(lead_id));
CREATE POLICY lead_state_update ON public.lead_state AS permissive FOR update TO authenticated USING ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) WITH CHECK ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id)));
CREATE POLICY status_read ON public.lead_status AS permissive FOR select TO authenticated USING (true);
CREATE POLICY status_write ON public.lead_status AS permissive FOR all TO authenticated USING (is_owner()) WITH CHECK (is_owner());
CREATE POLICY meetings_read ON public.meetings AS permissive FOR select TO authenticated USING (can_view_lead(lead_id));
CREATE POLICY meetings_write ON public.meetings AS permissive FOR all TO authenticated USING ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id))) WITH CHECK ((is_owner() OR in_my_team(lead_id) OR seller_can_work(lead_id)));
CREATE POLICY notif_set_own ON public.notification_settings AS permissive FOR all TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));
CREATE POLICY notif_select_own ON public.notifications AS permissive FOR select TO authenticated USING ((user_id = auth.uid()));
CREATE POLICY notif_update_own ON public.notifications AS permissive FOR update TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));
CREATE POLICY office_points_read ON public.office_points AS permissive FOR select TO authenticated USING (true);
CREATE POLICY office_points_write ON public.office_points AS permissive FOR all TO authenticated USING (is_owner()) WITH CHECK (is_owner());
CREATE POLICY profile_phone_history_insert ON public.profile_phone_history AS permissive FOR insert TO authenticated WITH CHECK ((is_owner() OR (profile_id = auth.uid())));
CREATE POLICY profile_phone_history_read ON public.profile_phone_history AS permissive FOR select TO authenticated USING (((profile_id = auth.uid()) OR is_owner() OR (is_team_lead() AND (EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = profile_phone_history.profile_id) AND (p.team_lead_id = auth.uid())))))));
CREATE POLICY profiles_delete_owner ON public.profiles AS permissive FOR delete TO authenticated USING (is_owner());
CREATE POLICY profiles_read ON public.profiles AS permissive FOR select TO authenticated USING (((id = auth.uid()) OR is_owner() OR (is_team_lead() AND (team_lead_id = auth.uid()))));
CREATE POLICY profiles_read_hos ON public.profiles AS permissive FOR select TO authenticated USING (is_head_of_sales());
CREATE POLICY profiles_update_self ON public.profiles AS permissive FOR update TO authenticated USING (((id = auth.uid()) OR is_owner())) WITH CHECK (((id = auth.uid()) OR is_owner()));
CREATE POLICY profiles_write_owner ON public.profiles AS permissive FOR insert TO authenticated WITH CHECK (is_owner());
CREATE POLICY push_sub_own ON public.push_subscriptions AS permissive FOR all TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));
CREATE POLICY resale_unit_owner_insert ON public.resale_unit_owner AS permissive FOR insert TO authenticated WITH CHECK ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1
   FROM resale_units u
  WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid()))))));
CREATE POLICY resale_unit_owner_read ON public.resale_unit_owner AS permissive FOR select TO authenticated USING ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1
   FROM resale_units u
  WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid())))) OR (EXISTS ( SELECT 1
   FROM contact_requests r
  WHERE ((r.unit_id = resale_unit_owner.unit_id) AND (r.requester_id = auth.uid()) AND (r.status = 'approved'::text))))));
CREATE POLICY resale_unit_owner_update ON public.resale_unit_owner AS permissive FOR update TO authenticated USING ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1
   FROM resale_units u
  WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid())))))) WITH CHECK ((is_owner() OR is_team_lead() OR (EXISTS ( SELECT 1
   FROM resale_units u
  WHERE ((u.id = resale_unit_owner.unit_id) AND (u.created_by = auth.uid()))))));
CREATE POLICY roles_read ON public.roles AS permissive FOR select TO authenticated USING (true);
CREATE POLICY roles_write ON public.roles AS permissive FOR all TO authenticated USING (is_owner()) WITH CHECK (is_owner());
CREATE POLICY saved_filters_delete ON public.saved_filters AS permissive FOR delete TO authenticated USING ((user_id = auth.uid()));
CREATE POLICY saved_filters_insert ON public.saved_filters AS permissive FOR insert TO authenticated WITH CHECK ((user_id = auth.uid()));
CREATE POLICY saved_filters_select ON public.saved_filters AS permissive FOR select TO authenticated USING ((user_id = auth.uid()));
CREATE POLICY saved_filters_update ON public.saved_filters AS permissive FOR update TO authenticated USING ((user_id = auth.uid())) WITH CHECK ((user_id = auth.uid()));
CREATE POLICY settings_read ON public.settings AS permissive FOR select TO authenticated USING (true);
CREATE POLICY settings_write ON public.settings AS permissive FOR update TO authenticated USING (is_owner()) WITH CHECK (is_owner());

commit;
