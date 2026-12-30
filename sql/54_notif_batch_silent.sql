-- 0595: الليدز اللي بتنزل من سحبة باتش مش بتبعت إشعارات
-- (لا إشعار في التطبيق ولا دفع، لأن الدفع بيقرا من نفس جدول الإشعارات)
-- الليد اللي بيتضاف بإيد، والريكوست، والبرودكاست، والليد اللي بينزل البول العام: زي ما هو
create or replace function public.trg_notif_lead() returns trigger
language plpgsql security definer set search_path = public as $$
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
$$;

drop trigger if exists notif_lead on public.leads;
create trigger notif_lead after insert or update of owner_id on public.leads
  for each row execute function public.trg_notif_lead();
