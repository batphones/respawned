import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroLinkButton } from "@/components/retro/RetroButton";
import { GameCover } from "@/components/GameCover";
import { RatingDisplay } from "@/components/retro/RatingControl";
import { getGame } from "@/data/games";
import type { GameOfTheWeekView } from "@/lib/community";

/**
 * Featured spotlight for the current Game of the Week. Public — no auth.
 * Game display data comes from the fixture catalog (keyed by slug), so it
 * renders identically whether or not the catalog is DB-backed.
 */
export function GameOfTheWeekBanner({ gotw }: { gotw: GameOfTheWeekView }) {
  const game = getGame(gotw.gameId);
  if (!game) return null;

  return (
    <RetroWindow title="Game of the Week" code="SPOTLIGHT //" as="section">
      <div className="grid gap-5 sm:grid-cols-[160px_1fr]">
        <Link href={`/game/${game.id}`} className="block max-w-[160px]">
          <GameCover game={game} />
        </Link>
        <div className="flex flex-col">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-display text-2xl font-black text-bean">
              {game.title}
            </h3>
            <span className="font-mono text-xs text-darkgreen">
              {game.developer} · {game.year}
            </span>
          </div>
          <div className="mt-1">
            <RatingDisplay value={game.aggregateRating} size="sm" />
          </div>
          <p className="mt-3 max-w-prose font-body text-sm leading-relaxed text-bean">
            {gotw.blurb || game.summary}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <RetroLinkButton href={`/game/${game.id}`} variant="primary">
              Open its file ▸
            </RetroLinkButton>
            <RetroLinkButton href={`/game/${game.id}#reviews`}>
              Join the discussion
            </RetroLinkButton>
          </div>
          <span className="mt-3 font-pixel text-[9px] uppercase text-darkgreen">
            {`week of ${gotw.weekStart}`}
          </span>
        </div>
      </div>
    </RetroWindow>
  );
}
