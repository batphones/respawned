import type { Metadata } from "next";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { GenreChip } from "@/components/retro/GenreChip";
import { GAMES, GENRES, gamesByGenre } from "@/data/games";
import { GenreShelf } from "@/components/GenreShelf";
import { GenreBackdrop } from "@/components/GenreBackdrop";

export const metadata: Metadata = { title: "Discover" };

const EDITORIAL: { file: string; title: string; blurb: string; ids: string[] }[] = [
  {
    file: "01",
    title: "DRIFT — games to disappear into",
    blurb: "Long, absorbing, no clocks allowed.",
    ids: ["elden-ring", "stardew-valley", "factorio", "red-dead-redemption-2"],
  },
  {
    file: "02",
    title: "FALLING — beautiful, sad, perfect",
    blurb: "For when you want the credits to hurt.",
    ids: ["outer-wilds", "hollow-knight", "silent-hill-2", "celeste"],
  },
  {
    file: "03",
    title: "SIGNAL — analog dread",
    blurb: "CRT static, tape hiss, something in the fog.",
    ids: ["signalis", "amnesia-the-dark-descent", "alan-wake-2", "bloodborne"],
  },
  {
    file: "04",
    title: "AFTER WORK — one-more-run machines",
    blurb: "Twenty minutes, honest. Okay, forty.",
    ids: ["balatro", "hades", "slay-the-spire", "vampire-survivors"],
  },
];

export default function DiscoverPage({
  searchParams,
}: {
  searchParams: { genre?: string };
}) {
  const genre = searchParams.genre;

  // A picked shard/genre: ambient themed backdrop behind the VHS shelf
  // plus the classic RetroWindow grid of every matching title
  if (genre) {
    const shelfGames = gamesByGenre(genre).sort(
      (a, b) => b.ratingCount - a.ratingCount,
    );
    return (
      <div className="relative">
        <GenreBackdrop genre={genre} />
        <div className="relative">
          <GenreShelf genre={genre} games={shelfGames} />
          <section className="mx-auto max-w-6xl px-4 pb-12">
            <RetroWindow
              title={`Shard: ${genre}`}
              code={`${shelfGames.length} HITS //`}
              as="section"
            >
              {shelfGames.length === 0 ? (
                <p className="font-mono text-sm text-darkgreen">
                  Nothing filed under “{genre}” yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {shelfGames.map((g) => (
                    <GameCard key={g.id} game={g} />
                  ))}
                </div>
              )}
            </RetroWindow>
          </section>
        </div>
      </div>
    );
  }

  const trending = [...GAMES]
    .sort((a, b) => b.ratingCount - a.ratingCount)
    .slice(0, 12);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header className="flex flex-wrap items-baseline gap-4">
        <h1 className="font-display text-4xl font-black text-bean">Discover</h1>
        <span className="font-pixel text-[10px] uppercase text-darkgreen">
          ARCHIVE LOG // {GAMES.length} titles indexed
        </span>
      </header>

      <div className="flex flex-wrap gap-2">
        <GenreChip label="All" href="/discover" tone="solid" />
        {GENRES.map((g) => (
          <GenreChip key={g} label={g} href={`/discover?genre=${g}`} tone="outline" />
        ))}
      </div>

      <RetroWindow title="Trending" code="HOT //" as="section">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {trending.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </RetroWindow>

      {EDITORIAL.map((list) => (
        <RetroWindow
          key={list.file}
          title={list.title}
          code={`FILE_${list.file} //`}
          as="section"
        >
          <p className="mb-4 font-mono text-xs text-darkgreen">{list.blurb}</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {list.ids
              .map((id) => GAMES.find((g) => g.id === id))
              .filter((g): g is NonNullable<typeof g> => Boolean(g))
              .map((g) => (
                <GameCard key={g.id} game={g} />
              ))}
          </div>
        </RetroWindow>
      ))}
    </div>
  );
}
