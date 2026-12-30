-- ============================================================================
-- 0118_request_decision_note.sql
-- Applied: 2026-12-30
-- Status: live
-- Requirements: S-REQ-02.R2
-- What it does: gives a request decision its own columns, decision_note, decided_by and decided_at, so a decline reason has an honest home instead of being written into the requester's own note behind a prefix.
-- Schema change: yes, three columns on contact_requests.
-- Design link: the LLD section this serves is not yet confirmed against traceability.json, which has not been published. The requirement ids above are the ones the migration itself names.
-- Source file: 0118_request_decision_note-f448a68a.sql (md5 c5daf8e334b8f8fbec78e9fdaf01ab71)
-- Committed verbatim below this header; only this block was added.
-- ============================================================================

-- 0118_request_decision_note.sql
-- Applied 2026-12-30. Live.
-- S-REQ-02.R2 says a decision records its reason. contact_requests had only `note`,
-- which is the requester's own text, so a decline reason had nowhere honest to live
-- and the module was writing it into note behind a prefix. This gives the decision
-- its own column and leaves note alone.
-- Serves S-REQ-02.R1 and S-REQ-02.R2.

begin;

alter table public.contact_requests
  add column if not exists decision_note text,
  add column if not exists decided_by   uuid references public.profiles(id),
  add column if not exists decided_at   timestamptz;

-- carry over anything the module already wrote with its prefix, so no reason is lost
update public.contact_requests
   set decision_note = btrim(regexp_replace(note, '^(سبب الرفض|ملاحظة الموافقة):\s*', ''))
 where decision_note is null
   and note ~ '^(سبب الرفض|ملاحظة الموافقة):';

commit;
