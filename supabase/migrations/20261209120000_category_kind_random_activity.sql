-- Two more checklist category kinds for open-world games: 'random' (random
-- events and encounters) and 'activity' (repeatable open-world activities).
-- Additive: widens the allowed values only; existing rows are unchanged.
-- Older app builds read an unknown kind as 'story'.
--
-- Idempotent so `supabase db push` can re-run it harmlessly.
alter table public.checklist_categories
  drop constraint if exists checklist_categories_kind_check;

alter table public.checklist_categories
  add constraint checklist_categories_kind_check
  check (kind in ('story', 'side', 'random', 'activity', 'collectible'));
