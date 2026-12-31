-- ============================================================================
-- 0211_a_share_is_never_a_campaign_route.sql
-- Status: applied on live, 2026-12-31.
-- What it does: makes routing.is_campaign a fact about the label instead of something the
-- client sends. The design's labels screen says shares save to `routing` with
-- `is_campaign = false` (design 6.4, labels row), and a campaign label's routing rows are
-- the automatic ones. Nothing enforced that: is_campaign is a plain boolean with a default
-- of false, so a share sent with is_campaign = true became a campaign route, and the split
-- guard let it through for anyone company-wide because a campaign row is theirs to write.
-- A before insert or update trigger now derives the column from labels.kind
-- (campaign -> true, list / project / segment -> false), so the two can never disagree.
-- The trigger is named to fire before trg_routing_split: triggers of the same kind run in
-- name order, so the split guard sees the derived value, not the client's.
-- Closes: LLD-782 (the shares half; the before-delete trigger that removes the links and
-- the routing rows is already on labels, labels_before_delete).
-- Design references: 6.4 labels, S-LABEL-03.R1, S-LABEL-03.R2
-- Dependencies: 0133/0134 (routing and its split guard), 0124 (the labels kind check)
-- Behaviour changes to check before deploy: a write that sends is_campaign contrary to its
-- label's kind is silently corrected rather than refused, and the row that lands is the one
-- the label's kind implies. A campaign label keeps its true; a share keeps its false.
-- Reverse:
--   drop trigger if exists trg_routing_campaign_from_label on public.routing;
--   drop function if exists public.crm_routing_campaign_from_label();
-- Selects that would block it: none - no constraint is added. To see rows the rule would
-- change today:
--   select r.id, r.label_id, l.kind, r.is_campaign
--     from public.routing r join public.labels l on l.id = r.label_id
--    where r.is_campaign is distinct from (l.kind = 'campaign');
-- ============================================================================

begin;

create or replace function public.crm_routing_campaign_from_label()
returns trigger
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_kind text;
begin
  select l.kind into v_kind from public.labels l where l.id = new.label_id;
  if v_kind is not null then
    new.is_campaign := (v_kind = 'campaign');
  end if;
  return new;
end $fn$;

revoke execute on function public.crm_routing_campaign_from_label() from public, anon;

drop trigger if exists trg_routing_campaign_from_label on public.routing;
create trigger trg_routing_campaign_from_label
  before insert or update on public.routing
  for each row execute function public.crm_routing_campaign_from_label();

commit;
