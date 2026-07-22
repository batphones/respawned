-- Supabase migration 0004 — featured screenshots (home carousel)
--
-- Created via SQL rather than `prisma db push` because the profiles →
-- auth.users cross-schema FK trips up db push's introspection. The
-- Prisma model in schema.prisma stays the source of truth for the client.

create table if not exists public.featured_screenshots (
  id          text primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  game_id     text not null,
  game_title  text not null,
  image_url   text not null,
  caption     text,
  "createdAt" timestamp(3) not null default current_timestamp
);

create index if not exists featured_screenshots_createdat_idx
  on public.featured_screenshots ("createdAt");

-- RLS: public read; insert/delete only your own rows.
alter table public.featured_screenshots enable row level security;

create policy "featured screenshots viewable by everyone"
  on public.featured_screenshots for select using (true);

create policy "users insert their own featured screenshots"
  on public.featured_screenshots for insert with check (auth.uid() = user_id);

create policy "users delete their own featured screenshots"
  on public.featured_screenshots for delete using (auth.uid() = user_id);
