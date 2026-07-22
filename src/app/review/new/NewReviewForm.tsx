"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton } from "@/components/retro/RetroButton";
import { RetroCheckbox } from "@/components/retro/RetroCheckbox";
import { RetroRadio } from "@/components/retro/RetroRadio";
import { RatingControl } from "@/components/retro/RatingControl";
import { GameSearchSelect } from "@/components/GameSearchSelect";
import { getGame } from "@/data/games";
import { coverArtFor } from "@/lib/covers";
import type { CompletionStatus, GameSearchResult } from "@/lib/types";
import { createReview } from "@/app/actions/reviews";

const STATUSES: { value: CompletionStatus; label: string }[] = [
  { value: "completed", label: "Completed" },
  { value: "playing", label: "Still playing" },
  { value: "replayed", label: "Replayed" },
  { value: "shelved", label: "Shelved for now" },
  { value: "abandoned", label: "Abandoned" },
];

// Seed the selection from ?game=<slug> (a fixture game), if present.
function fixtureToResult(slug: string): GameSearchResult | null {
  const g = getGame(slug);
  if (!g) return null;
  return {
    slug: g.id,
    rawgId: null,
    title: g.title,
    year: g.year,
    coverUrl: coverArtFor(g.id),
    genres: g.genres as string[],
    platforms: g.platforms,
  };
}

export function NewReviewForm({ initialGameId }: { initialGameId: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [selected, setSelected] = useState<GameSearchResult | null>(
    initialGameId ? fixtureToResult(initialGameId) : null,
  );
  const [rating, setRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selected) {
      setError("Search for and pick a game first.");
      return;
    }
    const form = formRef.current;
    if (!form) return;
    const fd = new FormData(form);
    const tags = String(fd.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    startTransition(async () => {
      const result = await createReview({
        game: selected,
        rating,
        text: String(fd.get("text") ?? ""),
        tags,
        platform: String(fd.get("platform") ?? ""),
        status: (fd.get("status") as CompletionStatus) ?? "completed",
        spoiler: fd.get("spoiler") === "on",
      });
      if (result.ok) setSubmitted(true);
      else setError(result.error);
    });
  }

  if (submitted) {
    return (
      <RetroWindow title="Entry filed" code="OK //" className="mx-auto max-w-lg">
        <p className="font-body text-sm text-bean">Saved to your diary. Nice log.</p>
        <div className="mt-4 flex gap-3">
          <RetroButton
            variant="primary"
            onClick={() =>
              router.push(selected ? `/game/${selected.slug}` : "/discover")
            }
          >
            Back to the game
          </RetroButton>
          <RetroButton
            onClick={() => {
              setSubmitted(false);
              setRating(0);
            }}
          >
            Log another
          </RetroButton>
        </div>
      </RetroWindow>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit}>
      <RetroWindow title="New diary entry" code="REC ● //" className="mx-auto max-w-2xl">
        <div className="space-y-5">
          {error && (
            <div
              role="alert"
              className="border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
            >
              <span className="font-pixel text-[9px] uppercase text-bloodred">
                ⚠ error //
              </span>
              <p className="mt-1 font-body text-sm text-bean">{error}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            {selected?.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.coverUrl}
                alt=""
                className="aspect-[3/4] w-full border-2 border-bean object-cover shadow-window"
              />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center border-2 border-dashed border-darkgreen bg-vanilla-soft font-pixel text-[9px] uppercase text-darkgreen">
                {selected ? "no art" : "no cart inserted"}
              </div>
            )}
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Game
                </span>
                <GameSearchSelect value={selected} onChange={setSelected} />
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Platform played on
                </span>
                <select
                  name="platform"
                  key={selected?.slug ?? "none"}
                  className="w-full border-2 border-bean bg-vanilla px-2 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
                  defaultValue={selected?.platforms[0]}
                >
                  {(selected?.platforms.length ? selected.platforms : ["PC"]).map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <div>
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Rating
                </span>
                <RatingControl value={rating} onChange={setRating} />
              </div>
            </div>
          </div>

          <fieldset>
            <legend className="mb-1 font-mono text-xs uppercase text-darkgreen">
              Status
            </legend>
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              {STATUSES.map((s, i) => (
                <RetroRadio
                  key={s.value}
                  name="status"
                  value={s.value}
                  label={s.label}
                  defaultChecked={i === 0}
                />
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Review
            </span>
            <textarea
              name="text"
              rows={5}
              placeholder="What did it do to you?"
              className="retro-scroll w-full resize-y border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Tags <span className="normal-case">(comma-separated)</span>
            </span>
            <input
              name="tags"
              type="text"
              placeholder="one-more-run, cried, go-in-blind"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-darkgreen/40 pt-4">
            <RetroCheckbox name="spoiler" label="Contains spoilers" />
            <div className="flex gap-3">
              <RetroButton type="button" onClick={() => router.back()}>
                Cancel
              </RetroButton>
              <RetroButton
                type="submit"
                variant="primary"
                disabled={rating === 0 || !selected || pending}
              >
                {pending ? "Filing…" : "File entry ▸"}
              </RetroButton>
            </div>
          </div>
        </div>
      </RetroWindow>
    </form>
  );
}
