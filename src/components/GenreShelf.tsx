"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { GameRecord } from "@/lib/types";
import { GENRES } from "@/data/games";
import { coverArtFor } from "@/lib/covers";
import { themeForGenre } from "@/lib/genreThemes";
import { GenreTheme } from "@/components/GenreTheme";
import { RatingDisplay } from "@/components/retro/RatingControl";

const AUTO_SPEED = 0.045; // px per ms (~45px/s)

/**
 * VHS-shelf carousel for one genre. The track holds three copies of the
 * shelf and keeps scrollLeft wrapped inside the middle copy, so it
 * cycles forever in both directions — under autoplay, trackpad/touch
 * scrolling, or the arrow buttons. Hovering (or focusing) a spine
 * pauses autoplay.
 */
export function GenreShelf({
  genre,
  games,
}: {
  genre: string;
  games: GameRecord[];
}) {
  const theme = themeForGenre(genre);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [focused, setFocused] = useState<GameRecord | null>(null);
  const shelf = games.slice(0, 10);
  const fileNo = String(
    Math.max(1, GENRES.findIndex((g) => g === genre) + 1),
  ).padStart(2, "0");

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const copy = el.scrollWidth / 3;
      const dt = Math.min(now - last, 100);
      last = now;
      if (copy > 0) {
        // seed into the middle copy on first layout
        if (el.scrollLeft < 1) el.scrollLeft = copy;
        if (!pausedRef.current && !reduced) el.scrollLeft += dt * AUTO_SPEED;
        // wrap back into the middle copy (identical content either side)
        if (el.scrollLeft >= copy * 2) el.scrollLeft -= copy;
        else if (el.scrollLeft < copy * 0.5) el.scrollLeft += copy;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  function nudge(dir: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const spine = el.querySelector("a");
    const step = (spine ? spine.clientWidth + 24 : 140) * 2;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  const arrowCls =
    "flex h-12 w-12 shrink-0 items-center justify-center border-2 text-2xl font-bold transition-transform active:translate-y-[1px]";

  return (
    // paint={false}: the Discover page's <GenreBackdrop> supplies the scene
    <GenreTheme genre={genre} paint={false} className="pb-12">
      <div className="mx-auto max-w-6xl px-4 pt-8">
        {/* header */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: "var(--gt-dim)" }}
        >
          <Link
            href="/discover"
            className="gt-body border-2 px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide"
            style={{ borderColor: "var(--gt-dim)", color: "var(--gt-ink)" }}
          >
            ← Back / all files
          </Link>
          <h1
            className={`gt-heading text-center text-3xl font-black lowercase sm:text-5xl ${theme.headingClass ?? ""}`}
          >
            {genre}
          </h1>
          <div className="flex flex-col items-end gap-0.5">
            <span
              className="font-pixel text-[10px] uppercase tracking-widest"
              style={{ color: "var(--gt-accent-text)" }}
            >
              {`FILE_${fileNo} // ${shelf.length} TITLES`}
            </span>
            <span
              className="gt-body text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--gt-dim)" }}
            >
              {theme.tagline}
            </span>
          </div>
        </div>

        {/* genre pills */}
        <nav aria-label="Genres" className="mt-4 flex flex-wrap gap-1.5">
          {GENRES.map((g) => (
            <Link
              key={g}
              href={`/discover?genre=${g}`}
              className="gt-body border px-2.5 py-1 text-xs font-bold uppercase tracking-wide transition-colors"
              style={
                g === genre
                  ? {
                      background: "var(--gt-accent)",
                      borderColor: "var(--gt-accent)",
                      color: "var(--gt-on-accent)",
                    }
                  : { borderColor: "var(--gt-dim)", color: "var(--gt-dim)" }
              }
            >
              {g}
            </Link>
          ))}
        </nav>
      </div>

      {/* shelf: arrows + infinitely wrapping scroller */}
      <div className="mt-10 flex items-center gap-2 px-2 sm:gap-3 sm:px-4">
        <button
          type="button"
          aria-label="Scroll shelf left"
          onClick={() => nudge(-1)}
          className={arrowCls}
          style={{ borderColor: "var(--gt-dim)", color: "var(--gt-ink)" }}
        >
          ‹
        </button>

        <div
          ref={scrollerRef}
          className="no-scrollbar flex-1 overflow-x-auto overscroll-x-contain"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
            setFocused(null);
          }}
          onTouchStart={() => {
            pausedRef.current = true;
          }}
          onTouchEnd={() => {
            pausedRef.current = false;
          }}
          onFocus={() => {
            pausedRef.current = true;
          }}
          onBlur={() => {
            pausedRef.current = false;
          }}
        >
          {/* generous vertical padding so a hovered spine can grow to 1.5x
              without the horizontal scroller clipping it top/bottom */}
          <div className="flex w-max items-center py-28">
            {[0, 1, 2].map((copy) => (
              <div key={copy} className="flex items-center gap-4 pr-4 sm:gap-6 sm:pr-6">
                {shelf.map((game) => {
                  const art = coverArtFor(game.id);
                  const hidden = copy !== 1;
                  return (
                    <Link
                      key={`${copy}-${game.id}`}
                      href={`/game/${game.id}`}
                      aria-hidden={hidden}
                      tabIndex={hidden ? -1 : undefined}
                      onMouseEnter={() => setFocused(game)}
                      onFocus={() => setFocused(game)}
                      className="gt-spine group relative block h-80 w-20 shrink-0 origin-center overflow-hidden sm:h-[26rem] sm:w-28"
                      style={{
                        border: theme.spineFrame
                          ? `${theme.spineFrame.width}px solid ${theme.spineFrame.color}`
                          : `2px solid ${theme.light ? "#2b2214" : "#000"}`,
                        background: `linear-gradient(160deg, ${game.cover.from}, ${game.cover.to})`,
                        boxShadow: `4px 5px 0 rgba(0,0,0,${theme.light ? 0.3 : 0.55})`,
                      }}
                    >
                      {art && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={art}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(90deg, rgba(0,0,0,0.5) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.5) 100%), linear-gradient(180deg, rgba(0,0,0,0.65) 0%, transparent 25%, transparent 65%, rgba(0,0,0,0.8) 100%)",
                        }}
                      />
                      <span className="absolute left-1/2 top-2 -translate-x-1/2 font-pixel text-[9px] uppercase text-vanilla/90">
                        {fileNo}
                      </span>
                      <span className="absolute left-1/2 top-1/2 max-h-[68%] -translate-x-1/2 -translate-y-1/2 overflow-hidden whitespace-nowrap font-display text-lg font-black text-vanilla [text-shadow:0_0_6px_rgba(0,0,0,0.9),1px_1px_0_rgba(0,0,0,0.9)] [writing-mode:vertical-rl] sm:text-2xl">
                        {game.title}
                      </span>
                      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[11px] font-bold text-vanilla/95">
                        {game.year}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          aria-label="Scroll shelf right"
          onClick={() => nudge(1)}
          className={arrowCls}
          style={{ borderColor: "var(--gt-dim)", color: "var(--gt-ink)" }}
        >
          ›
        </button>
      </div>

      {/* shelf plank */}
      <div
        aria-hidden="true"
        className="mx-auto h-2 max-w-6xl border-t-2"
        style={{ borderColor: "var(--gt-dim)", background: "rgba(0,0,0,0.25)" }}
      />

      {/* caption for the hovered spine */}
      <div className="mx-auto mt-8 flex min-h-28 max-w-6xl flex-col items-center gap-1.5 px-4 text-center">
        {focused ? (
          <>
            <span
              className={`gt-heading text-3xl font-black sm:text-4xl ${theme.headingClass ?? ""}`}
            >
              {focused.title}
            </span>
            <span
              className="gt-body text-sm font-bold uppercase tracking-wider"
              style={{ color: "var(--gt-accent-text)" }}
            >
              {focused.developer} · {focused.year}
            </span>
            <span className={theme.light ? "" : "rounded bg-vanilla/90 px-2 py-0.5"}>
              <RatingDisplay value={focused.aggregateRating} />
            </span>
          </>
        ) : (
          <span
            className="gt-body text-sm font-bold uppercase tracking-widest"
            style={{ color: "var(--gt-dim)" }}
          >
            hover to pause · scroll or use the arrows · click to open its file
          </span>
        )}
      </div>
    </GenreTheme>
  );
}
