"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton, RetroLinkButton } from "@/components/retro/RetroButton";
import { GameSearchSelect } from "@/components/GameSearchSelect";
import { submitScreenshot } from "@/app/actions/community";
import type { GameSearchResult } from "@/lib/types";
import type { FeaturedScreenshotView as FSV } from "@/lib/community";

export function FeaturedScreenshots({
  screenshots,
  isLoggedIn,
}: {
  screenshots: FSV[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [adding, setAdding] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [game, setGame] = useState<GameSearchResult | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");

  const count = screenshots.length;

  // Auto-advance the carousel
  useEffect(() => {
    if (count < 2 || adding) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [count, adding]);

  useEffect(() => {
    if (idx >= count) setIdx(0);
  }, [count, idx]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!game) {
      setError("Pick a game first.");
      return;
    }
    startTransition(async () => {
      const res = await submitScreenshot({
        gameId: game.slug,
        gameTitle: game.title,
        imageUrl,
        caption,
      });
      if (res.ok) {
        setGame(null);
        setImageUrl("");
        setCaption("");
        setAdding(false);
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  const current = screenshots[idx];

  return (
    <RetroWindow title="Featured screenshots" code="GALLERY //" as="section">
      {error && (
        <div
          role="alert"
          className="mb-3 border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
        >
          <span className="font-pixel text-[9px] uppercase text-bloodred">⚠ error //</span>
          <p className="mt-1 font-body text-sm text-bean">{error}</p>
        </div>
      )}

      {adding ? (
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Game
            </span>
            <GameSearchSelect value={game} onChange={setGame} />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Screenshot image link
            </span>
            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…/screenshot.png"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
            <span className="mt-1 block font-mono text-[10px] text-darkgreen-soft">
              Paste a link to your image (imgur, Steam, etc.).
            </span>
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Caption <span className="normal-case">(optional)</span>
            </span>
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="that one perfect vista"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>
          <div className="flex gap-3">
            <RetroButton type="button" onClick={() => setAdding(false)}>
              Cancel
            </RetroButton>
            <RetroButton type="submit" variant="primary" disabled={pending}>
              {pending ? "Featuring…" : "Feature it ▸"}
            </RetroButton>
          </div>
        </form>
      ) : count === 0 ? (
        <div className="space-y-3">
          <div className="flex aspect-video items-center justify-center border-2 border-dashed border-darkgreen bg-vanilla-soft">
            <span className="font-pixel text-[10px] uppercase text-darkgreen">
              no screenshots yet
            </span>
          </div>
          <p className="font-mono text-xs text-darkgreen">
            Be the first to feature a shot of a game you love.
          </p>
          {isLoggedIn ? (
            <RetroButton variant="primary" onClick={() => setAdding(true)}>
              ✦ Feature your screenshot
            </RetroButton>
          ) : (
            <RetroLinkButton href="/login" variant="primary">
              Log in to feature yours ▸
            </RetroLinkButton>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative aspect-video overflow-hidden border-2 border-bean bg-bean shadow-window">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.imageUrl}
              alt={current.caption ?? current.gameTitle}
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 55%, rgba(49,15,16,0.85) 100%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
              <div className="min-w-0">
                <Link
                  href={`/game/${current.gameId}`}
                  className="block truncate font-display text-lg font-black text-vanilla [text-shadow:1px_1px_0_rgba(0,0,0,0.8)] hover:underline"
                >
                  {current.gameTitle}
                </Link>
                <span className="block truncate font-mono text-[11px] text-vanilla/85">
                  {current.caption ? `${current.caption} · ` : ""}
                  {current.username ? `@${current.username}` : "anon"}
                </span>
              </div>
              {count > 1 && (
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() => setIdx((i) => (i - 1 + count) % count)}
                    className="flex h-8 w-8 items-center justify-center border-2 border-vanilla/70 bg-bean/60 font-bold text-vanilla hover:bg-bean"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => setIdx((i) => (i + 1) % count)}
                    className="flex h-8 w-8 items-center justify-center border-2 border-vanilla/70 bg-bean/60 font-bold text-vanilla hover:bg-bean"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            {count > 1 && (
              <div className="flex gap-1.5">
                {screenshots.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Screenshot ${i + 1}`}
                    onClick={() => setIdx(i)}
                    className={`h-2.5 w-2.5 border border-bean ${
                      i === idx ? "bg-bloodred" : "bg-vanilla"
                    }`}
                  />
                ))}
              </div>
            )}
            <span className="ml-auto">
              {isLoggedIn ? (
                <RetroButton onClick={() => setAdding(true)}>
                  ✦ Feature yours
                </RetroButton>
              ) : (
                <RetroLinkButton href="/login">Log in to feature yours</RetroLinkButton>
              )}
            </span>
          </div>
        </div>
      )}
    </RetroWindow>
  );
}
