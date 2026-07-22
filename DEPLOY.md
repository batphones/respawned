# Deploying respawned. to Vercel

The repo is deploy-ready (Prisma regenerates on Vercel's build; the
serverless binary target is set). The steps below need **your** Vercel
account — they involve login, secrets, and (optionally) a paid domain,
which can't be done for you.

## 1. Import the repo

1. Go to https://vercel.com and sign in **with GitHub**.
2. **Add New… → Project** → import `batphones/respawned`.
3. Framework preset auto-detects **Next.js**. Leave build/output settings
   at their defaults (the `build` script already runs `prisma generate`).
4. **Don't deploy yet** — add the environment variables first (next step),
   or the first build will succeed but the app runs in logged-out/mock
   mode with no database.

## 2. Environment variables

In the import screen (or Project → **Settings → Environment Variables**),
add these for the **Production** (and Preview) environment. Copy the
values from your local `.env.local`:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon/publishable key |
| `DATABASE_URL` | your Supabase **Session pooler** connection string (port 5432) |
| `RAWG_API_KEY` | your RAWG key |

Optional / not needed yet: `SUPABASE_SERVICE_ROLE_KEY`.

> The database is already migrated + seeded (you ran `npm run db:setup`
> locally), and Vercel talks to the same Supabase database — so there's
> nothing to run on Vercel's side.

Then click **Deploy**. You'll get a live URL like `respawned.vercel.app`.

## 3. Point Supabase Auth at the deployed URL

So sign-up confirmation emails and OAuth redirect back correctly:

- Supabase dashboard → **Authentication → URL Configuration**
- Set **Site URL** to your Vercel URL (e.g. `https://respawned.vercel.app`).
- Add it (and any custom domain) under **Redirect URLs**.

The `/auth/callback` route derives its origin from the request, so it
adapts to whatever domain the app is served from.

## 4. A custom domain (optional, paid)

You're already live on the free `*.vercel.app` URL. To use your own domain:

1. Buy one (~$10–15/yr) from a registrar — Cloudflare, Namecheap, or
   Porkbun are all solid — or buy it directly in Vercel
   (**Project → Settings → Domains → Buy**), which auto-configures it.
2. If bought elsewhere: Vercel → **Settings → Domains → Add**, then paste
   the DNS records Vercel shows into your registrar. Propagation is
   usually minutes.
3. After the domain is live, update the Supabase **Site URL / Redirect
   URLs** (step 3) to the custom domain too.

## Notes

- Every push to `main` auto-deploys. Pull requests get preview URLs.
- `.env` / `.env.local` are gitignored and never leave your machine —
  Vercel gets the values from its own env settings.
