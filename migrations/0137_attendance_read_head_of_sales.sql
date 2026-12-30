-- ============================================================================
-- 0137_attendance_read_head_of_sales.sql
-- Status: applied on live, 2026-12-31.
-- What it does: adds the head-of-sales clause to attendance_read. The policy live
-- carries - and 0134 reproduced - admits the person themself, the owner, and the team
-- lead of that person, and nobody else. The permission matrix (requirements.json,
-- permissionMatrix, row "Attendance punch", Read column: own / team / company / all)
-- gives the head of sales the company's punches, so today a head of sales cannot read
-- attendance anywhere. Same shape as the leads hole 0136 fixed: a policy that never
-- covered a role the matrix gives the row to.
-- The three existing clauses are kept exactly as live has them; one OR is added.
-- ============================================================================

begin;

drop policy if exists attendance_read on public.attendance;
create policy attendance_read on public.attendance for select to authenticated
  using (
    profile_id = auth.uid()
    or public.is_owner()
    or public.is_head_of_sales()
    or exists (
      select 1 from public.profiles p
       where p.id = attendance.profile_id
         and p.team_lead_id = auth.uid()
    )
  );

commit;
