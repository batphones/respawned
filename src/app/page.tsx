import { ShatterHero } from "@/components/ShatterHero";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { ReviewCard } from "@/components/ReviewCard";
import { RetroLinkButton } from "@/components/retro/RetroButton";
import { GameOfTheWeekBanner } from "@/components/community/GameOfTheWeekBanner";
import { PollCard } from "@/components/community/PollCard";
import { FeaturedScreenshots } from "@/components/community/FeaturedScreenshots";
import {
  getActiveSitePoll,
  getGameOfTheWeek,
  getFeaturedScreenshots,
} from "@/lib/community";
import { getSessionUser } from "@/lib/supabase/server";
import { GAMES } from "@/data/games";
import { REVIEWS } from "@/data/mock";

export default async function HomePage() {
  const trending = [...GAMES]
    .sort((a, b) => b.ratingCount - a.ratingCount)
    .slice(0, 6);
  const recent = [...REVIEWS]
    .sort((a, b) => b.playedOn.localeCompare(a.playedOn))
    .slice(0, 3);

  const [gotw, poll, screenshots, user] = await Promise.all([
    getGameOfTheWeek(),
    getActiveSitePoll(),
    getFeaturedScreenshots(12),
    getSessionUser(),
  ]);
  const isLoggedIn = Boolean(user);

  return (
    <div>
      <ShatterHero />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        {gotw && <GameOfTheWeekBanner gotw={gotw} />}

        {/* Featured screenshot gallery takes the lead; poll sits to the side */}
        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <FeaturedScreenshots screenshots={screenshots} isLoggedIn={isLoggedIn} />
          {poll ? (
            <PollCard poll={poll} isLoggedIn={isLoggedIn} />
          ) : (
            <div />
          )}
        </div>

        <RetroWindow title="Trending this week" code="HOT //" as="section">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {trending.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
          <div className="mt-4 text-right">
            <RetroLinkButton href="/discover">
              Open the full archive →
            </RetroLinkButton>
          </div>
        </RetroWindow>

        <RetroWindow title="Fresh from the log" code="FEED //" as="section">
          <div className="grid gap-4 lg:grid-cols-3">
            {recent.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </RetroWindow>
      </div>
    </div>
  );
}
