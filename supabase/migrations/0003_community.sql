-- Supabase migration 0003 — community engagement RLS + count views
--
-- Apply after 0001/0002 and after `prisma db push` has created the
-- community tables (polls, poll_options, poll_votes, games_of_week,
-- soundtrack_recs, soundtrack_rec_votes).

-- ---------- public-read content ----------
alter table public.polls enable row level security;
create policy "polls viewable by everyone" on public.polls for select using (true);

alter table public.poll_options enable row level security;
create policy "poll options viewable by everyone" on public.poll_options for select using (true);

alter table public.games_of_week enable row level security;
create policy "game of the week viewable by everyone" on public.games_of_week for select using (true);

alter table public.soundtrack_recs enable row level security;
create policy "soundtrack recs viewable by everyone" on public.soundtrack_recs for select using (true);
-- submitting a track: only as yourself
create policy "users insert their own soundtrack recs"
  on public.soundtrack_recs for insert with check (auth.uid() = user_id);
create policy "users delete their own soundtrack recs"
  on public.soundtrack_recs for delete using (auth.uid() = user_id);

-- ---------- votes: insert-your-own, no update, no raw-row reads ----------
-- Votes are FINAL once cast (no UPDATE policy). We intentionally do NOT add
-- a permissive SELECT policy exposing who-voted-for-what; aggregate counts
-- are read via the SECURITY DEFINER views below (and server-side by Prisma,
-- which connects as the table owner and bypasses RLS entirely).

alter table public.poll_votes enable row level security;
create policy "users insert their own poll votes"
  on public.poll_votes for insert with check (auth.uid() = user_id);
-- allow a user to see (only) their own vote so the UI can highlight it
create policy "users read their own poll vote"
  on public.poll_votes for select using (auth.uid() = user_id);

alter table public.soundtrack_rec_votes enable row level security;
create policy "users insert their own soundtrack upvotes"
  on public.soundtrack_rec_votes for insert with check (auth.uid() = user_id);
create policy "users read their own soundtrack upvote"
  on public.soundtrack_rec_votes for select using (auth.uid() = user_id);

-- ---------- aggregate-count views (no per-voter identity leaked) ----------
create or replace view public.poll_option_counts
with (security_invoker = false) as
  select o.id as option_id, o.poll_id, count(v.id)::int as votes
  from public.poll_options o
  left join public.poll_votes v on v.option_id = o.id
  group by o.id, o.poll_id;

create or replace view public.soundtrack_rec_counts
with (security_invoker = false) as
  select r.id as rec_id, count(v.id)::int as upvotes
  from public.soundtrack_recs r
  left join public.soundtrack_rec_votes v on v.rec_id = r.id
  group by r.id;

grant select on public.poll_option_counts to anon, authenticated;
grant select on public.soundtrack_rec_counts to anon, authenticated;
