"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getGame } from "@/data/games";
import { coverArtFor } from "@/lib/covers";

type Pt = [number, number];

// Fracture center the shards radiate from (in % of the hero box).
const C: Pt = [56, 44];

// Edge/corner vertices of the crack web, clockwise from the left edge.
const SHARD_DEFS: {
  genre: string;
  file: string;
  gameId: string;
  ring: Pt[]; // outer vertices; polygon = [C, ...ring]
  depth: number; // parallax multiplier
}[] = [
  { genre: "RPG",        file: "01", gameId: "elden-ring",      ring: [[0, 26], [0, 0], [30, 0]],        depth: 14 },
  { genre: "FPS",        file: "02", gameId: "titanfall-2",     ring: [[30, 0], [68, 0]],                depth: 22 },
  { genre: "Horror",     file: "03", gameId: "signalis",        ring: [[68, 0], [100, 0], [100, 38]],    depth: 12 },
  { genre: "Sandbox",    file: "04", gameId: "minecraft",       ring: [[100, 38], [100, 78]],            depth: 26 },
  { genre: "Racing",     file: "05", gameId: "forza-horizon-5", ring: [[100, 78], [100, 100], [62, 100]], depth: 16 },
  { genre: "Platformer", file: "06", gameId: "celeste",         ring: [[62, 100], [30, 100]],            depth: 24 },
  { genre: "Strategy",   file: "07", gameId: "into-the-breach", ring: [[30, 100], [0, 100], [0, 60]],    depth: 12 },
  { genre: "Indie",      file: "08", gameId: "hollow-knight",   ring: [[0, 60], [0, 26]],                depth: 20 },
];

function centroid(points: Pt[]): Pt {
  const [sx, sy] = points.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  return [sx / points.length, sy / points.length];
}

// Inset every vertex toward the shard centroid so a sliver of the dark
// backdrop shows between shards — that gap *is* the crack line.
function insetPolygon(points: Pt[], amount: number): Pt[] {
  const [cx, cy] = centroid(points);
  return points.map(([x, y]) => [
    x + (cx - x) * amount,
    y + (cy - y) * amount,
  ]);
}

const SHARDS = SHARD_DEFS.map((def) => {
  const poly = insetPolygon([C, ...def.ring], 0.035);
  const clipPath = `polygon(${poly.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`;
  const [lx, ly] = centroid([C, ...def.ring]);
  return { ...def, clipPath, label: [lx, ly] as Pt };
});

export function ShatterHero() {
  const ref = useRef<HTMLDivElement>(null);
  const [mouse, setMouse] = useState<Pt>([0, 0]);

  function onMove(e: React.MouseEvent) {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    setMouse([
      ((e.clientX - box.left) / box.width - 0.5) * 2,
      ((e.clientY - box.top) / box.height - 0.5) * 2,
    ]);
  }

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setMouse([0, 0])}
      aria-label="Pick a genre to explore"
      className="relative h-[calc(100dvh-4rem)] min-h-[440px] w-full overflow-hidden border-b-2 border-bean bg-bean"
    >
      {/* faint map-paper texture behind the cracks */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 60px, rgba(243,227,178,0.25) 60px 61px), repeating-linear-gradient(0deg, transparent 0 60px, rgba(243,227,178,0.25) 60px 61px)",
        }}
      />
      {SHARDS.map((shard, i) => {
        const game = getGame(shard.gameId)!;
        const art = coverArtFor(game.id);
        // Real key art behind a color tint; tint alone if no art exists
        const tint = `linear-gradient(${120 + i * 40}deg, ${game.cover.from}D9 10%, ${game.cover.to}73 120%)`;
        return (
          <Link
            key={shard.genre}
            href={`/discover?genre=${shard.genre}`}
            className="shard absolute inset-0 block bg-cover bg-center"
            style={{
              clipPath: shard.clipPath,
              backgroundImage: art
                ? `${tint}, url(${art})`
                : `linear-gradient(${120 + i * 40}deg, ${game.cover.from} 10%, ${game.cover.to} 120%)`,
              transform: `translate(${mouse[0] * shard.depth * -0.5}px, ${mouse[1] * shard.depth * -0.5}px)`,
            }}
          >
            <span
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
              style={{ left: `${shard.label[0]}%`, top: `${shard.label[1]}%` }}
            >
              <span className="font-pixel text-[9px] uppercase tracking-widest text-vanilla/80 sm:text-[10px]">
                {`FILE_${shard.file} // ${shard.genre}`}
              </span>
              <span className="max-w-40 font-display text-sm font-bold leading-tight text-vanilla [text-shadow:1px_1px_0_rgba(49,15,16,0.8)] sm:text-lg">
                {game.title}
              </span>
            </span>
          </Link>
        );
      })}

      {/* Centerpiece plate over the fracture origin */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-center">
        <h1 className="border-2 border-bean bg-bloodred px-6 py-3 font-display text-4xl font-black tracking-tight text-vanilla shadow-window-lg sm:text-6xl">
          respawned.
        </h1>
        <p className="mx-auto mt-3 inline-block border-2 border-bean bg-vanilla px-3 py-1 font-mono text-xs text-bean shadow-window">
          pick a shard · find your next game
        </p>
      </div>
    </section>
  );
}
