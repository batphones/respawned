import Link from "next/link";
import type { GameRecord } from "@/lib/types";
import { GameCover } from "./GameCover";
import { RatingDisplay } from "./retro/RatingControl";

export function GameCard({ game }: { game: GameRecord }) {
  return (
    <Link
      href={`/game/${game.id}`}
      className="group block transition-transform hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      <GameCover game={game} />
      <div className="mt-2 space-y-0.5">
        <span className="block truncate font-body text-sm font-semibold text-bean group-hover:text-bloodred">
          {game.title}
        </span>
        <span className="flex items-center justify-between">
          <RatingDisplay value={game.aggregateRating} size="sm" showValue={false} />
          <span className="font-mono text-[11px] text-darkgreen-soft">
            {game.year}
          </span>
        </span>
      </div>
    </Link>
  );
}
