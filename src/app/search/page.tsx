import type { Metadata } from "next";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { GAMES } from "@/data/games";
import { USERS, REVIEWS } from "@/data/mock";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = (searchParams.q ?? "").trim().toLowerCase();

  const games = q
    ? GAMES.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.developer.toLowerCase().includes(q) ||
          g.genres.some((x) => x.toLowerCase().includes(q)) ||
          g.moods.some((x) => x.toLowerCase().includes(q)),
      )
    : [];
  const users = q
    ? USERS.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.displayName.toLowerCase().includes(q),
      )
    : [];
  const tags = q
    ? [...new Set(REVIEWS.flatMap((r) => r.tags))].filter((t) =>
        t.toLowerCase().includes(q),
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
      </RetroWindow>

      {q === "" ? (
        <p className="font-mono text-sm text-darkgreen">
          Type a query — try a title, a developer, a genre, or a mood like
          “cozy”.
        </p>
      ) : (
        <>
          <RetroWindow title="Games" code={`${games.length} HITS //`} as="section">
            {games.length === 0 ? (
              <p className="font-mono text-sm text-darkgreen">
                No cartridges match “{searchParams.q}”.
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
                        {u.displayName[0]}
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
