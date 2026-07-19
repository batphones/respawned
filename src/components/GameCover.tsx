import type { GameRecord } from "@/lib/types";

/**
 * Self-contained generated cover (no external image hosts needed in
 * mock mode). When IGDB sync runs, real cover URLs replace these via
 * the Game table's cover_url column.
 */
export function GameCover({
  game,
  className = "",
}: {
  game: GameRecord;
  className?: string;
}) {
  return (
    <div
      className={`relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden border-2 border-bean shadow-window ${className}`}
      style={{
        background: `linear-gradient(160deg, ${game.cover.from} 0%, ${game.cover.from} 45%, ${game.cover.to} 130%)`,
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0 2px, rgba(0,0,0,0.7) 2px 3px)",
        }}
      />
      <span className="relative px-2 pt-1.5 font-pixel text-[9px] uppercase tracking-wider opacity-80" style={{ color: game.cover.ink }}>
        {`${game.genres[0]} // ${game.year}`}
      </span>
      <span
        className="relative px-2 pb-2 font-display text-lg font-bold leading-tight [text-shadow:1px_1px_0_rgba(0,0,0,0.35)]"
        style={{ color: game.cover.ink }}
      >
        {game.title}
      </span>
    </div>
  );
}
