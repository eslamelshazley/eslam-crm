-- ============================================================================
-- 0180_two_more_closed_sets.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   The read LLD-038 asks for: the tree against 0156's nineteen checks. Every
--   closed-set column the functions themselves enumerate now has a check, except the
--   two here, which did not.
--
--   Read and already covered: attempts.channel, attempts.outcome (a lead_status code),
--   batches.status, contact_requests.status, resale_units.status, lead_status.kind,
--   labels.kind and labels.dist_mode, meetings.kind, roleplays.kind, ops_faults.severity,
--   backup_jobs.kind and status, targets.scope and metric, settings.*, lead_state.*,
--   leads.*, profiles.*.
--
--   Read and deliberately left open: notifications.event (the vocabulary grows with
--   every feature, and a check would make each new event a migration),
--   lead_events.event_type (the same), freelancer_adjustments.reason (free text),
--   lists.kind and map_points.kind (no enumerated set in the design).
--
-- Closes
--   LLD-038  the closed sets are enforced, with the two gaps below filled
--
-- Design references
--   S-BCAST-01.R1, O-OPS-02.R1, 0119 (the vocabularies the functions already enforce)
--
-- Dependencies
--   0156 (the other checks), 0119 (crm_send_broadcast, crm_fault)
--
-- Behaviour changes to check before deploy
--   1. A broadcast audience outside all/team/pick and a fault kind outside the seven
--      are refused by the table now, not only by the function. Both functions already
--      refused them, so a caller sees no difference; a direct write does.
--   2. An existing row outside either set makes its constraint fail to apply; the
--      reverse block carries the selects.
-- ============================================================================

alter table public.broadcasts drop constraint if exists broadcasts_audience_check;
alter table public.broadcasts
  add constraint broadcasts_audience_check
  check (audience is null or audience in ('all', 'team', 'pick'));

alter table public.ops_faults drop constraint if exists ops_faults_kind_check;
alter table public.ops_faults
  add constraint ops_faults_kind_check
  check (kind in ('save', 'pull', 'close', 'export', 'import', 'job', 'screen'));

-- ============================================================================
-- reverse
--
--   alter table public.broadcasts drop constraint if exists broadcasts_audience_check;
--   alter table public.ops_faults drop constraint if exists ops_faults_kind_check;
--   -- before applying, check the data:
--   -- select distinct audience from public.broadcasts;
--   -- select distinct kind from public.ops_faults;
-- ============================================================================
