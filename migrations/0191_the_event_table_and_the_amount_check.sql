-- ============================================================================
-- 0191_the_event_table_and_the_amount_check.sql
--
-- Status: applied on the scratch chain only. Not deployed, not pushed.
--
-- What it does
--   1. Creates notification_events, the table 3.2.4 and LLD-950/953 describe: one row
--      per event naming who receives it, its priority and whether it needs an action.
--      It exists nowhere in the tree or the database — the app keeps the same three
--      facts in a JavaScript constant (app.js:11010, NOTIF_CAT), which is why the
--      switches cannot be filtered in the database.
--   2. Gives sales.amount the `> 0` check the design names. The column is
--      numeric(14,2) not null already and nothing refuses a zero or a negative sale.
--
-- Closes
--   LLD-950  each role's switch list is a filter over notification_events
--   LLD-953  every event names its recipients, its priority and whether it needs an action
--   LLD-152  sales.amount is numeric(14,2) and greater than zero
--
-- Design references
--   S-NOTIF-03.R1, S-NOTIF-03.R2, S-DEAL-01.R3, S-DEAL-01.R4, 3.2.4
--
-- Dependencies
--   0081 (sales), 0089 (the role helpers)
--
-- Behaviour changes to check before deploy
--   1. A sale of zero or a negative amount is refused by the table now. crm_create_sale
--      already refuses it at the function; a direct write did not.
--   2. notification_events is empty on creation. The app's constant is the source today;
--      seeding it is a separate step and the design's own list, not mine to invent.
--      Until it is seeded, a screen that reads the table sees no rows.
--   3. The table is readable by any signed-in caller and writable by the owner only,
--      which is the design's 3.2.4 row.
-- ============================================================================

create table if not exists public.notification_events (
  event        text primary key,
  title_ar     text,
  audiences    text[] not null default '{}',
  priority     text not null default 'normal'
               check (priority in ('low', 'normal', 'high')),
  needs_action boolean not null default false,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  updated_by   uuid references public.profiles(id)
);

comment on table public.notification_events is
  'S-NOTIF-03.R1: one row per event — who receives it, its priority, whether it needs an action. The app keeps the same three facts in a constant today (LLD-950, LLD-953).';

alter table public.notification_events enable row level security;

drop policy if exists notification_events_read on public.notification_events;
create policy notification_events_read on public.notification_events for select to authenticated
  using (auth.uid() is not null);

drop policy if exists notification_events_write on public.notification_events;
create policy notification_events_write on public.notification_events for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

grant select on public.notification_events to authenticated;
grant insert, update, delete on public.notification_events to authenticated;

-- ----------------------------------------------------------------------------
-- LLD-152 — a sale is more than nothing
-- ----------------------------------------------------------------------------

alter table public.sales drop constraint if exists sales_amount_positive;
alter table public.sales add constraint sales_amount_positive check (amount > 0);

-- ============================================================================
-- reverse
--
--   alter table public.sales drop constraint if exists sales_amount_positive;
--   drop table if exists public.notification_events;
-- ============================================================================
