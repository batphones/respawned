-- Supabase migration 0002 — Row Level Security
--
-- Public read for profiles/reviews/forum; writes restricted to the row's
-- owner (auth.uid()). Apply after 0001. Server Actions still check
-- auth.uid() in application code, but these policies are the real gate:
-- even with the anon key, a client can only mutate its own rows.

-- ---------- profiles ----------
alter table public.profiles enable row level security;

create policy "profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "users insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "users delete their own profile"
  on public.profiles for delete using (auth.uid() = id);

-- ---------- reviews ----------
alter table public.reviews enable row level security;

create policy "reviews are viewable by everyone"
  on public.reviews for select using (true);

create policy "users insert their own reviews"
  on public.reviews for insert with check (auth.uid() = user_id);

create policy "users update their own reviews"
  on public.reviews for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users delete their own reviews"
  on public.reviews for delete using (auth.uid() = user_id);

-- ---------- comments (on reviews) ----------
alter table public.comments enable row level security;

create policy "comments are viewable by everyone"
  on public.comments for select using (true);

create policy "users insert their own comments"
  on public.comments for insert with check (auth.uid() = user_id);

create policy "users update their own comments"
  on public.comments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users delete their own comments"
  on public.comments for delete using (auth.uid() = user_id);

-- ---------- forum posts ----------
alter table public.forum_posts enable row level security;

create policy "forum posts are viewable by everyone"
  on public.forum_posts for select using (true);

create policy "users insert their own forum posts"
  on public.forum_posts for insert with check (auth.uid() = user_id);

create policy "users update their own forum posts"
  on public.forum_posts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users delete their own forum posts"
  on public.forum_posts for delete using (auth.uid() = user_id);

-- ---------- forum comments ----------
alter table public.forum_comments enable row level security;

create policy "forum comments are viewable by everyone"
  on public.forum_comments for select using (true);

create policy "users insert their own forum comments"
  on public.forum_comments for insert with check (auth.uid() = user_id);

create policy "users update their own forum comments"
  on public.forum_comments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users delete their own forum comments"
  on public.forum_comments for delete using (auth.uid() = user_id);

-- ---------- likes / follows / favorites ----------
alter table public.likes enable row level security;
create policy "likes viewable by everyone" on public.likes for select using (true);
create policy "users manage their own likes"
  on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table public.follows enable row level security;
create policy "follows viewable by everyone" on public.follows for select using (true);
create policy "users manage their own follows"
  on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

alter table public.favorite_lists enable row level security;
create policy "favorite lists viewable by everyone" on public.favorite_lists for select using (true);
create policy "users manage their own favorite lists"
  on public.favorite_lists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
