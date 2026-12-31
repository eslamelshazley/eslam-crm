-- ============================================================================
-- 0225_the_eight_english_status_labels.sql
-- Status: new, not applied
--
-- What it does
--   Writes the English half of the eight result labels into public.lead_status.name_en,
--   the column 0158 added and left empty. Nothing else: no column, no policy, no
--   function, no row of any other table.
--
-- Closes
--   LLD-112  the eight status labels the picker shows, in both languages: new جديد /
--            New, interested مهتم / Interested, has_resale عنده ريسيل / Has resale,
--            meeting_set ميتنج / Meeting set, future_potential اهتمام مستقبلي / Future
--            interest, broker بروكر / Broker, not_interested مش مهتم / Not interested,
--            wrong_number رقم غلط / Wrong number.
--
-- Design references
--   A-SHELL-04.R1 (no Arabic string left on a seller screen in EN), decision 20 (the
--   result set), LLD.md 2.3.3.
--
-- Why this is a seed and not an invention
--   0158 added name_en and wrote no value, on the reading that the design's 2.3.3 table
--   gives no English name. The row's own text does give all eight, and says what they are
--   for in as many words: "`name_en` is written here so the database can seed it". This
--   file is that seed. The eight Arabic names are already live and are not touched.
--
-- The screen already reads it
--   No app change is needed and none is made. app.js:177 statusName() returns name_en
--   when the interface language is en and falls back to name_ar otherwise, and the two
--   pickers that paint a result (app.js:2168 the result picker, app.js:6235 the future
--   note picker) both go through it. js/panel.js:322 reads the same pair. Until now the
--   fallback was the only branch that ever ran, so an English interface showed «جديد»
--   where it should show "New" — that is the half this file closes.
--
-- Dependencies
--   0158 (the column), 0121 (the eight codes and their behaviour).
--
-- Behaviour changes to check before deploy
--   1. In an English interface the result picker now reads New / Interested / Has resale /
--      Meeting set / Future interest / Broker / Not interested / Wrong number instead of
--      the Arabic names. The Arabic interface is unchanged.
--   2. A value is written only where name_en is null, so an owner who edits a label in
--      the database keeps their wording and a second run of this file changes nothing.
--   3. The seven retired codes 0121 switched off (busy, not_now, callback, qualified,
--      meeting_held, won, lost) get no English name: the design does not name them.
--
-- Reverse
--   update public.lead_status set name_en = null
--    where code in ('new','interested','has_resale','meeting_set','future_potential',
--                   'broker','not_interested','wrong_number');
--
-- Selects that would block it: none — a nullable text column, no constraint, no reader
-- that requires a value. To see what it changes:
--   select code, name_ar, name_en from public.lead_status order by sort;
-- ============================================================================

begin;

update public.lead_status s
   set name_en = v.name_en
  from (values
          ('new',              'New'),
          ('interested',       'Interested'),
          ('has_resale',       'Has resale'),
          ('meeting_set',      'Meeting set'),
          ('future_potential', 'Future interest'),
          ('broker',           'Broker'),
          ('not_interested',   'Not interested'),
          ('wrong_number',     'Wrong number')
       ) as v(code, name_en)
 where s.code = v.code
   and s.name_en is null;

comment on column public.lead_status.name_en is
  'LLD-112: the English half of the pair. Added by 0158, seeded for the eight design codes by 0225. A null keeps the Arabic name on screen, which is the fallback app.js statusName() uses.';

commit;
