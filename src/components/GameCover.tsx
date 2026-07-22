import Image from "next/image";
import type { GameRecord } from "@/lib/types";
import { coverArtFor } from "@/lib/covers";

/**
 * Game cover: real RAWG artwork when available (all fixture games have
 * one baked in), with the generated-gradient look kept as a fallback for
 * games without art. Title stays overlaid on a scrim since RAWG images
 * are screenshots/key art, not titled box art.
 */
export function GameCover({
  game,
  className = "",
}: {
  game: GameRecord;
  className?: string;
}) {
  const art = game.coverUrl ?? coverArtFor(game.id);

  return (
    <div
      className={`relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden border-2 border-bean shadow-window ${className}`}
      style={{
        background: `linear-gradient(160deg, ${game.cover.from} 0%, ${game.cover.from} 45%, ${game.cover.to} 130%)`,
      }}
    >
      {art && (
        <Image
          src={art}
          alt=""
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
          className="object-cover"
        />
      )}
      {/* scrim so the pixel label + title stay readable over artwork */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(49,15,16,0.55) 0%, rgba(49,15,16,0) 30%, rgba(49,15,16,0) 55%, rgba(49,15,16,0.8) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0 2px, rgba(0,0,0,0.7) 2px 3px)",
        }}
      />
      <span className="relative px-2 pt-1.5 font-pixel text-[9px] uppercase tracking-wider text-vanilla/90">
        {`${game.genres[0] ?? "Game"} // ${game.year || "—"}`}
      </span>
      <span className="relative px-2 pb-2 font-display text-lg font-bold leading-tight text-vanilla [text-shadow:1px_1px_0_rgba(49,15,16,0.6)]">
        {game.title}
      </span>
    </div>
  );
}
