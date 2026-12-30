-- ============================================================================
-- 0192_the_sale_field_trail.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   Adds the fourth field-audit trigger. 0129:158 put the trail on leads, lead_state
--   and meetings; a sale had none, so a change to an amount or a rate was recorded
--   nowhere. It uses the same function with the sale's own money columns as its
--   arguments, so a change lands in lead_events with the field, the old value and the
--   new one, exactly as the other three do.
--
-- Closes
--   LLD-701  the field trail has its fourth trigger: sales
--
-- Design references
--   O-AUDIT-01.R1, S-DEAL-01.R3, S-DEAL-01.R4
--
-- Dependencies
--   0129 (crm_lead_field_audit and the other three triggers), 0081 (sales)
--
-- Behaviour changes to check before deploy
--   1. Every insert or update on sales now writes one lead_events row per changed
--      column in its argument list. A bulk sale edit writes more rows than before; that
--      is the point of a field trail, but it is a volume change.
--   2. The trigger is AFTER, so it does not change what a write does — only what it
--      records.
-- ============================================================================

drop trigger if exists sales_field_audit on public.sales;
create trigger sales_field_audit
  after insert or update on public.sales
  for each row execute function public.crm_lead_field_audit('amount', 'sale_date',
                                                            'closing_seller_id', 'source_seller_id',
                                                            'split_pct_closing', 'split_pct_source',
                                                            'split_pct_tl', 'freelancer_id');

-- ============================================================================
-- reverse
--
--   drop trigger if exists sales_field_audit on public.sales;
-- ============================================================================
