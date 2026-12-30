-- ============================================================================
-- 0148_resale_bucket_policies.sql
-- Status: applied on live, 2026-12-31.
-- What it does: the three policies the design gives the `resale` bucket.
--   LLD-448   the bucket row itself: public read, an authenticated insert, and a
--             delete for the lister or staff (S-RESALE-02.R2)
--   LLD-1363  storage.objects select, bucket `resale`: public read
--   LLD-1364  storage.objects insert, bucket `resale`: auth.uid() is not null
--   LLD-1365  storage.objects delete, bucket `resale`: created_by = auth.uid() or
--             is_staff()
-- Live today the only policies on storage.objects are the four `cil` ones
-- (0128:143-195 and sql/57:37-45). Nothing names `resale`, so the public link the
-- resale screen hands out points at objects no policy admits.
--
-- One deviation, named rather than hidden: `storage.objects` has no `created_by`
-- column. The lister is the row's `owner` in the storage schema this project runs
-- (text, the uploader's uid); newer storage versions spell the same thing
-- `owner_id`. The delete policy reads whichever of the two this database has, and
-- says so in the file rather than assuming one.
-- The select policy carries no `to` clause on purpose: a public link is read by
-- people who are not signed in, which is what "public read" in the design's row
-- means. `cil` stays private and untouched.
-- ============================================================================

begin;

drop policy if exists resale_objects_read on storage.objects;
create policy resale_objects_read on storage.objects for select
  using (bucket_id = 'resale');

drop policy if exists resale_objects_insert on storage.objects;
create policy resale_objects_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'resale' and auth.uid() is not null);

do $$
declare
  v_col text;
begin
  select c.column_name into v_col
    from information_schema.columns c
   where c.table_schema = 'storage' and c.table_name = 'objects'
     and c.column_name in ('owner_id', 'owner')
   order by (c.column_name = 'owner_id') desc
   limit 1;

  if v_col is null then
    raise notice 'storage.objects has neither owner_id nor owner: the resale delete policy is not created';
    return;
  end if;

  execute format('drop policy if exists resale_objects_delete on storage.objects');
  execute format($p$create policy resale_objects_delete on storage.objects for delete to authenticated
    using (bucket_id = 'resale' and (%I = auth.uid()::text or public.is_staff()))$p$, v_col);
end $$;

commit;

-- reverse
-- begin;
--   drop policy if exists resale_objects_read on storage.objects;
--   drop policy if exists resale_objects_insert on storage.objects;
--   drop policy if exists resale_objects_delete on storage.objects;
-- commit;
