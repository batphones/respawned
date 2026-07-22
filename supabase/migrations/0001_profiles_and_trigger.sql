-- Supabase migration 0001 — profiles ↔ auth.users wiring
--
-- Run AFTER `prisma migrate` has created the app tables (profiles,
-- reviews, forum_posts, …). Prisma can't express a foreign key into the
-- `auth` schema or a trigger on auth.users, so those live here.
--
-- Apply with the Supabase CLI (`supabase db push`) or by pasting into the
-- SQL editor in the Supabase dashboard.

-- 1. Tie profiles.id to auth.users.id (1:1, deleted with the account).
alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.profiles
  add constraint profiles_id_fkey
  foreign key (id) references auth.users (id) on delete cascade;

-- 2. Auto-create a profile row whenever a new auth user signs up.
--    Username defaults to the email local-part, de-duplicated with a short
--    suffix if taken. SECURITY DEFINER so it can write past RLS.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
  suffix int := 0;
begin
  base_username := split_part(new.email, '@', 1);
  base_username := regexp_replace(lower(base_username), '[^a-z0-9_]', '', 'g');
  if base_username = '' then
    base_username := 'player';
  end if;

  final_username := base_username;
  while exists (select 1 from public.profiles where username = final_username) loop
    suffix := suffix + 1;
    final_username := base_username || suffix::text;
  end loop;

  -- NB: Prisma names these columns camelCase (no @map), so they must be quoted.
  insert into public.profiles (id, username, "updatedAt")
  values (new.id, final_username, now());

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
