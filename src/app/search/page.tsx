import type { Metadata } from "next";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { searchGames, rawgConfigured } from "@/lib/rawg";
import { GAMES } from "@/data/games";
import { coverArtFor } from "@/lib/covers";
import { USERS, REVIEWS } from "@/data/mock";
import { prisma } from "@/lib/prisma";
import type { GameRecord, Genre } from "@/lib/types";

export const metadata: Metadata = { title: "Search" };

function toRecord(r: {
  slug: string;
  title: string;
  year: number | null;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
}): GameRecord {
  return {
    id: r.slug,
    igdbId: 0,
    title: r.title,
    year: r.year ?? 0,
    developer: "",
    genres: r.genres as Genre[],
    platforms: r.platforms,
    summary: "",
    moods: [],
    aggregateRating: 0,
    ratingCount: 0,
    cover: { from: "#310f10", to: "#74070d", ink: "#f3e3b2" },
    coverUrl: r.coverUrl,
  };
}

async function findGames(q: string): Promise<GameRecord[]> {
  // Full RAWG catalog first
  if (rawgConfigured()) {
    try {
      const hits = await searchGames(q, 18);
      if (hits.length > 0) {
        return hits.map((g) =>
          toRecord({
            slug: g.slug,
            title: g.name,
            year: g.released ? Number(g.released.slice(0, 4)) : null,
            coverUrl: g.background_image,
            genres: g.genres?.map((x) => x.name) ?? [],
            platforms: g.platforms?.map((p) => p.platform.name) ?? [],
          }),
        );
      }
    } catch {
      /* fall through to fixture */
    }
  }
  const ql = q.toLowerCase();
  return GAMES.filter(
    (g) =>
      g.title.toLowerCase().includes(ql) ||
      g.developer.toLowerCase().includes(ql) ||
      g.genres.some((x) => x.toLowerCase().includes(ql)),
  ).map((g) => ({ ...g, coverUrl: coverArtFor(g.id) }));
}

async function findUsers(q: string) {
  const ql = q.toLowerCase();
  const mock = USERS.filter(
    (u) =>
      u.username.toLowerCase().includes(ql) ||
      u.displayName.toLowerCase().includes(ql),
  ).map((u) => ({ username: u.username, displayName: u.displayName }));

  let db: { username: string; displayName: string }[] = [];
  try {
    const rows = await prisma.profile.findMany({
      where: { username: { contains: q, mode: "insensitive" } },
      take: 10,
      select: { username: true },
    });
    db = rows.map((r) => ({ username: r.username, displayName: r.username }));
  } catch {
    /* DB unreachable */
  }
  // de-dupe by username
  const seen = new Set<string>();
  return [...mock, ...db].filter((u) =>
    seen.has(u.username) ? false : (seen.add(u.username), true),
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = (searchParams.q ?? "").trim();

  const [games, users] = q
    ? await Promise.all([findGames(q), findUsers(q)])
    : [[], []];
  const tags = q
    ? [...new Set(REVIEWS.flatMap((r) => r.tags))].filter((t) =>
        t.toLowerCase().includes(q.toLowerCase()),
      )
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <RetroWindow title="Search the archive" code="FIND //">
        <form action="/search" method="get" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={searchParams.q ?? ""}
            placeholder="games, users, tags…"
            autoFocus
            className="min-h-10 w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-10 items-center border-2 border-bean bg-bloodred px-5 font-body text-sm font-medium text-vanilla shadow-bevel hover:bg-bloodred-bright active:shadow-pressed"
          >
            Search
          </button>
        </form>
        <p className="mt-2 font-mono text-[11px] text-darkgreen-soft">
          Searches the full RAWG catalog — millions of games.
        </p>
      </RetroWindow>

      {q === "" ? (
        <p className="font-mono text-sm text-darkgreen">
          Type a query — a title, a series, anything RAWG knows about.
        </p>
      ) : (
        <>
          <RetroWindow title="Games" code={`${games.length} HITS //`} as="section">
            {games.length === 0 ? (
              <p className="font-mono text-sm text-darkgreen">
                No games match “{q}”.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {games.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
            )}
          </RetroWindow>

          <RetroWindow title="Users" code={`${users.length} HITS //`} as="section">
            {users.length === 0 ? (
              <p className="font-mono text-sm text-darkgreen">No players found.</p>
            ) : (
              <ul className="divide-y divide-darkgreen/30">
                {users.map((u) => (
                  <li key={u.username}>
                    <Link
                      href={`/profile/${u.username}`}
                      className="flex items-center gap-3 py-2 hover:bg-vanilla-deep/30"
                    >
                      <span className="flex h-9 w-9 items-center justify-center border-2 border-bean bg-vanilla font-display text-lg font-black text-bloodred shadow-bevel">
                        {u.displayName[0]?.toUpperCase()}
                      </span>
                      <span className="font-body text-sm font-semibold text-bean">
                        {u.displayName}
                      </span>
                      <span className="font-mono text-xs text-darkgreen">
                        @{u.username}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </RetroWindow>

          <RetroWindow title="Tags" code={`${tags.length} HITS //`} as="section">
            {tags.length === 0 ? (
              <p className="font-mono text-sm text-darkgreen">No tags match.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Link
                    key={t}
                    href={`/search?q=${encodeURIComponent(t)}`}
                    className="border border-darkgreen px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide text-darkgreen hover:bg-darkgreen hover:text-vanilla"
                  >
                    {t}
                  </Link>
                ))}
              </div>
            )}
          </RetroWindow>
        </>
      )}
    </div>
  );
}
