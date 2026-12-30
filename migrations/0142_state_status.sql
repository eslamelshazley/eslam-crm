-- ============================================================================
-- 0142_state_status.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the index the design names on `lead_state` and neither the live
-- database nor 0138 carries.
--   LLD-298  state_status  lead_state (status_code, updated_at)
--            the result mix per seller and the qualified metric (O-KPI-03.R2, M4)
-- 0138 creates the fifteen index definitions of LLD-286 to LLD-311 and leaves this one
-- out, recording that it does not exist live. `lead_state` carries no index beyond its
-- primary key today, so every read that filters on a status is a sequential scan.
-- ============================================================================

begin;

create index if not exists state_status on public.lead_state (status_code, updated_at);

commit;

-- reverse
-- begin;
--   drop index if exists public.state_status;
-- commit;
