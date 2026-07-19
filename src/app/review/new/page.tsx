"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton } from "@/components/retro/RetroButton";
import { RetroCheckbox } from "@/components/retro/RetroCheckbox";
import { RetroRadio } from "@/components/retro/RetroRadio";
import { RatingControl } from "@/components/retro/RatingControl";
import { GameCover } from "@/components/GameCover";
import { GAMES, getGame } from "@/data/games";
import type { CompletionStatus } from "@/lib/types";

const STATUSES: { value: CompletionStatus; label: string }[] = [
  { value: "completed", label: "Completed" },
  { value: "playing", label: "Still playing" },
  { value: "replayed", label: "Replayed" },
  { value: "shelved", label: "Shelved for now" },
  { value: "abandoned", label: "Abandoned" },
];

function NewReviewForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [gameId, setGameId] = useState(params.get("game") ?? "");
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const game = getGame(gameId);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Mock mode: no persistence yet. Once Prisma/auth are live this posts
    // to a server action that inserts a Review row.
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <RetroWindow title="Entry filed" code="OK //" className="mx-auto max-w-lg">
        <p className="font-body text-sm text-bean">
          Saved to the diary (mock mode — persistence lands with the database
          step). Nice log.
        </p>
        <div className="mt-4 flex gap-3">
          <RetroButton variant="primary" onClick={() => router.push(game ? `/game/${game.id}` : "/discover")}>
            Back to the game
          </RetroButton>
          <RetroButton onClick={() => setSubmitted(false)}>
            Log another
          </RetroButton>
        </div>
      </RetroWindow>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <RetroWindow
        title="New diary entry"
        code="REC ● //"
        className="mx-auto max-w-2xl"
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            {game ? (
              <GameCover game={game} />
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center border-2 border-dashed border-darkgreen bg-vanilla-soft font-pixel text-[9px] uppercase text-darkgreen">
                no cart inserted
              </div>
            )}
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Game
                </span>
                <select
                  required
                  value={gameId}
                  onChange={(e) => setGameId(e.target.value)}
                  className="w-full border-2 border-bean bg-vanilla px-2 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
                >
                  <option value="" disabled>
                    — select from the archive —
                  </option>
                  {[...GAMES]
                    .sort((a, b) => a.title.localeCompare(b.title))
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title} ({g.year})
                      </option>
                    ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                  Platform played on
                </span>
                <select
                  className="w-full border-2 border-bean bg-vanilla px-2 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
                  defaultValue={game?.platforms[0]}
                >
                  {(game?.platforms ?? ["PC"]).map((p) => (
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
              type="text"
              placeholder="one-more-run, cried, go-in-blind"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-darkgreen/40 pt-4">
            <RetroCheckbox label="Contains spoilers" />
            <div className="flex gap-3">
              <RetroButton type="button" onClick={() => router.back()}>
                Cancel
              </RetroButton>
              <RetroButton type="submit" variant="primary" disabled={rating === 0 || !gameId}>
                File entry ▸
              </RetroButton>
            </div>
          </div>
        </div>
      </RetroWindow>
    </form>
  );
}

export default function NewReviewPage() {
  return (
    <div className="px-4 py-10">
      <Suspense>
        <NewReviewForm />
      </Suspense>
    </div>
  );
}
