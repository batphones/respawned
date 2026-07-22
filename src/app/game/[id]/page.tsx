import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroLinkButton, RetroButton } from "@/components/retro/RetroButton";
import { GameCover } from "@/components/GameCover";
import { GenreChip } from "@/components/retro/GenreChip";
import { RatingDisplay } from "@/components/retro/RatingControl";
import { ReviewCard } from "@/components/ReviewCard";
import { GameCard } from "@/components/GameCard";
import { SoundtrackRecsPanel } from "@/components/community/SoundtrackRecsPanel";
import { getSoundtrackRecs, getDbReviewsForGame } from "@/lib/community";
import { getGameForDisplay } from "@/lib/gameDisplay";
import { getSessionUser } from "@/lib/supabase/server";
import { GAMES } from "@/data/games";
import { reviewsForGame } from "@/data/mock";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const game = await getGameForDisplay(params.id);
  return { title: game ? game.title : "Not found" };
}

export default async function GamePage({ params }: { params: { id: string } }) {
  const game = await getGameForDisplay(params.id);
  if (!game) notFound();

  const [soundtrackRecs, dbReviews, user] = await Promise.all([
    getSoundtrackRecs(game.id),
    getDbReviewsForGame(game.id),
    getSessionUser(),
  ]);
  // Real logged reviews first, then any bundled demo reviews for the fixture.
  const reviews = [...dbReviews, ...reviewsForGame(game.id)];
  const similar = GAMES.filter(
    (g) => g.id !== game.id && g.genres.some((x) => game.genres.includes(x)),
  )
    .sort((a, b) => b.aggregateRating - a.aggregateRating)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="space-y-3">
          <GameCover game={game} />
          <div className="flex flex-col gap-2">
            <RetroLinkButton href={`/review/new?game=${game.id}`} variant="primary">
              ✚ Log / rate this
            </RetroLinkButton>
            <RetroButton>♥ Add to favorites</RetroButton>
          </div>
        </div>

        <RetroWindow
          title={game.title}
          code={`ID_${String(game.igdbId).padStart(4, "0")} //`}
          as="section"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-darkgreen">
              <span>{game.year}</span>
              <span>{game.developer}</span>
              <span>{game.platforms.join(" · ")}</span>
            </div>

            <div className="flex items-center gap-3 border-y border-darkgreen/40 py-3">
              <RatingDisplay value={game.aggregateRating} size="lg" />
              <span className="font-mono text-xs text-darkgreen-soft">
                from {game.ratingCount.toLocaleString()} logs
              </span>
            </div>

            <p className="max-w-prose font-body text-base leading-relaxed text-bean">
              {game.summary}
            </p>

            <div className="flex flex-wrap gap-2">
              {game.genres.map((g) => (
                <GenreChip key={g} label={g} href={`/discover?genre=${g}`} tone="solid" />
              ))}
              {game.moods.map((m) => (
                <GenreChip key={m} label={m} tone="mood" href={`/search?q=${encodeURIComponent(m)}`} />
              ))}
            </div>
          </div>
        </RetroWindow>
      </div>

      <RetroWindow title="Reviews" code={`${reviews.length} FILED //`} as="section">
        {reviews.length === 0 ? (
          <p className="font-mono text-sm text-darkgreen">
            No reviews filed yet. Be the first —{" "}
            <a href={`/review/new?game=${game.id}`} className="text-bloodred underline">
              log it
            </a>
            .
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} showGame={false} />
            ))}
          </div>
        )}
      </RetroWindow>

      <SoundtrackRecsPanel
        game={{
          slug: game.id,
          title: game.title,
          coverUrl: game.coverUrl ?? null,
          year: game.year || null,
          genres: game.genres,
          platforms: game.platforms,
        }}
        recs={soundtrackRecs}
        isLoggedIn={Boolean(user)}
      />

      <RetroWindow title="Adjacent shards" code="MORE LIKE THIS //" as="section">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {similar.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </RetroWindow>
    </div>
  );
}
