# Respawned

A Letterboxd-style social catalog for video games — log what you play, rate
it with pixel floppy disks, shelve a Top 4, and get genre/mood-based
recommendations. Retro/Y2K skeuomorphic UI (beveled buttons, title-bar
windows, CRT grain) over Next.js 14.

## Stack

- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- Prisma + Postgres (docker-compose for dev)
- NextAuth (credentials + GitHub OAuth when keys are present)
- IGDB (via Twitch OAuth) as the game-catalog source of truth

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

## Going live with the database

```sh
npm run db:up        # start Postgres via docker compose (needs Docker)
npm run db:migrate   # create tables from prisma/schema.prisma
npm run db:sync      # seed Game table (fixture mode without IGDB creds)
```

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

NextAuth is wired at `/api/auth/*` (`src/lib/auth.ts`): email/password via
the Credentials provider (bcrypt against `User.passwordHash`), plus GitHub
OAuth that activates automatically when `GITHUB_ID`/`GITHUB_SECRET` exist.
Set `NEXTAUTH_SECRET` (`openssl rand -base64 32`). Requires the database.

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

## Roadmap (already scaffolded, not yet wired)

- Persist reviews/favorites/follows through Prisma (models exist in
  `prisma/schema.prisma`; forms currently run in mock mode)
- RetroWindow sign-in page for NextAuth
- Deploy target: Vercel + Neon/hosted Postgres (schema is compatible)
