"use client";

import Link from "next/link";
import { useState } from "react";
import type { ReviewRecord } from "@/lib/types";
import { getGame } from "@/data/games";
import { RatingDisplay } from "./retro/RatingControl";
import { GenreChip } from "./retro/GenreChip";

const STATUS_LABEL: Record<ReviewRecord["status"], string> = {
  playing: "NOW PLAYING",
  completed: "COMPLETED",
  abandoned: "ABANDONED",
  shelved: "SHELVED",
  replayed: "REPLAYED",
};

export function ReviewCard({
  review,
  showGame = true,
  gameOverride,
}: {
  review: ReviewRecord;
  showGame?: boolean;
  /** For DB reviews of non-fixture games, supply the title directly. */
  gameOverride?: { id: string; title: string };
}) {
  const [revealed, setRevealed] = useState(false);
  const fixtureGame = getGame(review.gameId);
  const game =
    fixtureGame ?? (gameOverride?.title ? gameOverride : undefined);
  const hidden = review.spoiler && !revealed;

  return (
    <article className="border-2 border-bean bg-vanilla-soft shadow-window">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-darkgreen/40 px-3 py-2">
        <Link
          href={`/profile/${review.username}`}
          className="font-body text-sm font-semibold text-bloodred hover:underline"
        >
          @{review.username}
        </Link>
        {showGame && game && (
          <Link
            href={`/game/${game.id}`}
            className="font-display text-sm font-semibold text-bean hover:text-bloodred"
          >
            {game.title}
          </Link>
        )}
        <span className="ml-auto flex items-center gap-3">
          <span className="font-pixel text-[9px] uppercase text-darkgreen">
            {STATUS_LABEL[review.status]}
          </span>
          <RatingDisplay value={review.rating} size="sm" showValue={false} />
        </span>
      </header>
      <div className="px-3 py-3">
        {hidden ? (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="w-full border border-dashed border-bloodred bg-vanilla px-3 py-4 font-mono text-xs uppercase tracking-wide text-bloodred hover:bg-vanilla-deep/40"
          >
            ⚠ spoilers inside — click to reveal
          </button>
        ) : (
          <p className="font-body text-sm leading-relaxed text-bean">
            {review.text}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {review.tags.map((t) => (
            <GenreChip key={t} label={t} tone="mood" href={`/search?q=${encodeURIComponent(t)}`} />
          ))}
        </div>
      </div>
      <footer className="flex items-center gap-4 border-t border-darkgreen/40 px-3 py-1.5 font-mono text-[11px] text-darkgreen">
        <span>{review.platform}</span>
        <span>{review.playedOn}</span>
        <span className="ml-auto">♥ {review.likes}</span>
      </footer>
    </article>
  );
}
