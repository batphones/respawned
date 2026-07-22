"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton, RetroLinkButton } from "@/components/retro/RetroButton";
import {
  submitSoundtrackRec,
  upvoteSoundtrackRec,
} from "@/app/actions/community";
import type { SoundtrackRecView } from "@/lib/community";

export interface SoundtrackGameRef {
  slug: string;
  title: string;
  coverUrl: string | null;
  year: number | null;
  genres: string[];
  platforms: string[];
}

export function SoundtrackRecsPanel({
  game,
  recs,
  isLoggedIn,
}: {
  game: SoundtrackGameRef;
  recs: SoundtrackRecView[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [trackTitle, setTrackTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [url, setUrl] = useState("");
  const [note, setNote] = useState("");

  function upvote(recId: string) {
    setError(null);
    startTransition(async () => {
      const res = await upvoteSoundtrackRec(recId);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitSoundtrackRec({ game, trackTitle, artist, url, note });
      if (res.ok) {
        setTrackTitle("");
        setArtist("");
        setUrl("");
        setNote("");
        setShowForm(false);
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <RetroWindow
      title="Community soundtrack"
      code={`${recs.length} TRACKS //`}
      as="section"
    >
      {error && (
        <div
          role="alert"
          className="mb-3 border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
        >
          <span className="font-pixel text-[9px] uppercase text-bloodred">⚠ error //</span>
          <p className="mt-1 font-body text-sm text-bean">{error}</p>
        </div>
      )}

      {recs.length === 0 ? (
        <p className="font-mono text-sm text-darkgreen">
          No tracks yet. Be the first to recommend one.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {recs.map((rec) => (
            <li
              key={rec.id}
              className="flex items-center gap-3 border-2 border-bean bg-vanilla-soft px-3 py-2 shadow-window"
            >
              <button
                type="button"
                disabled={pending || rec.userHasUpvoted || !isLoggedIn}
                onClick={() => upvote(rec.id)}
                title={
                  !isLoggedIn
                    ? "Log in to upvote"
                    : rec.userHasUpvoted
                      ? "You upvoted this"
                      : "Upvote"
                }
                className={`flex h-12 w-11 shrink-0 flex-col items-center justify-center border-2 border-bean font-mono text-xs shadow-bevel transition-transform active:translate-y-[1px] disabled:cursor-not-allowed ${
                  rec.userHasUpvoted
                    ? "bg-bloodred text-vanilla"
                    : "bg-vanilla text-bean hover:bg-vanilla-soft disabled:opacity-60"
                }`}
              >
                <span aria-hidden="true">▲</span>
                <span className="font-bold">{rec.upvotes}</span>
              </button>
              <div className="min-w-0 flex-1">
                <a
                  href={rec.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate font-body text-sm font-semibold text-bloodred hover:underline"
                >
                  {rec.trackTitle}
                </a>
                <span className="block truncate font-mono text-[11px] text-darkgreen">
                  {rec.artist ? `${rec.artist} · ` : ""}
                  {rec.username ? `@${rec.username}` : "anon"}
                </span>
                {rec.note && (
                  <p className="mt-0.5 font-body text-xs text-bean/80">{rec.note}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 border-t border-darkgreen/40 pt-4">
        {!isLoggedIn ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-darkgreen">
              Got a track that belongs here?
            </span>
            <RetroLinkButton href="/login" variant="primary">
              Log in to add a track ▸
            </RetroLinkButton>
          </div>
        ) : showForm ? (
          <form onSubmit={submit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Track title
                </span>
                <input
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  required
                  className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Artist / composer
                </span>
                <input
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                YouTube / Spotify link
              </span>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                placeholder="https://open.spotify.com/…"
                className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                Note <span className="normal-case">(optional)</span>
              </span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="why it hits"
                className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
              />
            </label>
            <div className="flex gap-3">
              <RetroButton type="button" onClick={() => setShowForm(false)}>
                Cancel
              </RetroButton>
              <RetroButton type="submit" variant="primary" disabled={pending}>
                {pending ? "Adding…" : "Add track ▸"}
              </RetroButton>
            </div>
          </form>
        ) : (
          <RetroButton type="button" variant="primary" onClick={() => setShowForm(true)}>
            ♫ Add a track
          </RetroButton>
        )}
      </div>
    </RetroWindow>
  );
}
