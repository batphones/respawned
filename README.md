# Respawned

A Letterboxd-style social catalog for video games — log what you play, rate
it with pixel floppy disks, shelve a Top 4, and get genre/mood-based
recommendations. Retro/Y2K skeuomorphic UI (beveled buttons, title-bar
windows, CRT grain) over Next.js 14.

## Stack

- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- Supabase Auth (email/password now, GitHub OAuth via dashboard toggle)
- Supabase-hosted Postgres, with Prisma for the non-auth tables
- IGDB / RAWG as the game-catalog source of truth

## Getting started (mock mode — no DB or credentials needed)

Node 20+ required (this machine: installed at `~/.local/node`; add
`export PATH="$HOME/.local/node/bin:$PATH"` to your `~/.zshrc` to make it
permanent).

```sh
npm install
npm run dev        # http://localhost:3000
```

All pages run from the bundled fixture catalog in `src/data/games.ts` and
mock users/reviews in `src/data/mock.ts`. `/dev-components` previews the
retro component library.

## Going live with Supabase

1. Create a project at https://supabase.com. From Project Settings copy the
   URL + anon key (→ `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`),
   the service-role key (`SUPABASE_SERVICE_ROLE_KEY`, server-only), and the
   Postgres connection string (`DATABASE_URL`) into `.env.local` (see `.env.example`).
2. Create the app tables, then wire auth + RLS:

   ```sh
   npm run db:migrate   # Prisma creates games/profiles/reviews/forum tables
   npm run db:sync:rawg # seed the Game table (or db:sync for IGDB)
   ```

   Then apply the two SQL files in `supabase/migrations/` via the Supabase
   SQL editor (or `supabase db push`):
   - `0001_profiles_and_trigger.sql` — links `profiles.id` → `auth.users.id`
     and auto-creates a profile row on signup.
   - `0002_rls_policies.sql` — enables Row Level Security (public read;
     write only your own rows via `auth.uid()`).

Leave the Supabase vars empty to keep running in mock mode.

## Game catalog sources

Two interchangeable sources sync into the same `Game` table (pages never
call external APIs directly):

### RAWG (simplest — just an API key)

1. Get a key at https://rawg.io/apidocs and set `RAWG_API_KEY` in `.env.local`.
2. `npm run db:sync:rawg` — pulls the most-added games (3 pages of 40 by
   default, `-- --pages N` for more), including real cover art, summaries,
   and developers; upserts by `rawg_id`.

RAWG's free tier (~20k requests/month) requires visible attribution — the
site footer links back to RAWG. Client: `src/lib/rawg.ts`.

### IGDB credentials

1. Create a Twitch Developer app: https://dev.twitch.tv/console/apps
2. Put `IGDB_CLIENT_ID` / `IGDB_CLIENT_SECRET` in `.env.local`
   (see `.env.example`; never commit env files).
3. `npm run db:sync` — now pulls the top-logged games from IGDB and
   upserts them by `igdb_id`, including real cover URLs.

The client (`src/lib/igdb.ts`) exchanges the id/secret for a Twitch app
access token, caches it until expiry, throttles to stay inside IGDB's
4 req/s limit, and memoizes identical queries for 10 minutes.

## Auth

Supabase Auth owns accounts and hashed passwords (`auth.users`); we keep a
1:1 `public.profiles` row per user for app fields (username, avatar, skin,
bio). The `/login` page (`src/app/login/page.tsx`) is a retro Sign In / Sign
Up RetroWindow using the browser client; GitHub OAuth is a dashboard toggle
away (the button + `/auth/callback` route are already there).

- `src/lib/supabase/{server,client,config}.ts` — cookie-bound server client,
  browser client, and `supabaseConfigured()` (all null/no-op in mock mode).
- `src/middleware.ts` — refreshes the session cookie every request (@supabase/ssr).
- Server Actions (`src/app/actions/`) enforce `auth.uid()` **server-side**
  before writing a review or forum post; RLS is the database-level backstop.
  Logged-out visitors see a "Log in to write a review" panel, not the composer.

Without Supabase keys the app runs logged-out everywhere (mock mode), same
as the IGDB/RAWG fixture pattern.

## Layout of interesting bits

| Path | What |
| --- | --- |
| `src/components/retro/` | RetroWindow, RetroButton, RetroCheckbox/Radio, RatingControl (pixel floppies), GenreChip |
| `src/components/ShatterHero.tsx` | GTA:SA-style shattered-glass landing hero (clip-path shards + mouse parallax) |
| `src/app/globals.css` | palette CSS vars, profile UI skins (`[data-skin]`), CRT/grain overlay, retro scrollbars |
| `src/lib/recommend.ts` | genre/mood affinity scoring for recommendations |
| `src/lib/igdb.ts` | server-side IGDB client + Twitch token flow |
| `scripts/sync-igdb.ts` | seed/sync the Game table (IGDB or fixture) |
| `src/data/` | fixture catalog + mock users/reviews (mock mode) |

## Roadmap

- Wire favorites/follows/likes reads through Prisma (models + RLS exist;
  reviews and forum posts already persist via Server Actions once Supabase
  is configured)
- Build the forum UI (models `ForumPost`/`ForumComment` and the gated
  `createForumPost` action are ready)
- Deploy target: Vercel + Supabase (schema and env are compatible)
