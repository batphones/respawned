-- Supabase migration 0005 — resolve database-linter (security advisor) errors
--
-- Clears four findings:
--   security_definer_view   → drop two unused aggregate-count views
--   rls_disabled_in_public  → enable RLS on games and favorite_items
--
-- Safe for the live app: all server-side reads/writes go through Prisma,
-- which connects as the table owner and bypasses RLS entirely. The
-- supabase-js client is only used for auth. So enabling RLS here only
-- closes the anon-key hole; it does not change what the app can do.
--
-- Apply in the Supabase SQL editor, or `supabase db push`. Idempotent.

-- ---------- 1 & 2. Drop the SECURITY DEFINER count views ----------
-- Early approach to reading vote totals without leaking per-voter identity.
-- Unused: counts are read via Prisma `_count` (owner role, RLS-exempt).
drop view if exists public.poll_option_counts;
drop view if exists public.soundtrack_rec_counts;

-- ---------- 3. games: public read-only catalog ----------
-- Anyone may read the catalog. No client write policies — games are
-- upserted through Prisma (owner), which bypasses RLS.
alter table public.games enable row level security;

drop policy if exists "games are viewable by everyone" on public.games;
create policy "games are viewable by everyone"
  on public.games for select using (true);

-- ---------- 4. favorite_items: public read, owned via parent list ----------
-- favorite_lists already has RLS (0002). Items inherit ownership through
-- list_id → favorite_lists.user_id.
alter table public.favorite_items enable row level security;

drop policy if exists "favorite items viewable by everyone" on public.favorite_items;
create policy "favorite items viewable by everyone"
  on public.favorite_items for select using (true);

drop policy if exists "users manage items in their own favorite lists" on public.favorite_items;
create policy "users manage items in their own favorite lists"
  on public.favorite_items for all
  using (
    exists (
      select 1 from public.favorite_lists l
      where l.id = favorite_items.list_id and l.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.favorite_lists l
      where l.id = favorite_items.list_id and l.user_id = auth.uid()
    )
  );
