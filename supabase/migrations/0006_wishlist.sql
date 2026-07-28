-- Supabase migration 0006 — profile wishlist (to-be-played queue)
--
-- Stored as a JSON array on the profile, mirroring favorite_games:
--   [{ "slug": "...", "title": "...", "coverUrl": "..." | null }]
-- Applied via raw SQL because Prisma `db push` trips on the auth.users FK.

alter table public.profiles
  add column if not exists wishlist_games jsonb;
