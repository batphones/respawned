"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroLinkButton } from "@/components/retro/RetroButton";
import { voteOnPoll } from "@/app/actions/community";
import type { PollView } from "@/lib/community";

export function PollCard({
  poll,
  isLoggedIn,
}: {
  poll: PollView;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [voted, setVoted] = useState<string | null>(poll.userVoteOptionId);

  const hasVoted = voted !== null;
  // Show result bars once the user has voted or when logged out (read-only).
  const showResults = hasVoted || !isLoggedIn;

  function vote(optionId: string) {
    setError(null);
    startTransition(async () => {
      const res = await voteOnPoll(poll.id, optionId);
      if (res.ok) {
        setVoted(optionId);
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <RetroWindow title={poll.question} code="POLL //" as="section">
      {error && (
        <div
          role="alert"
          className="mb-3 border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
        >
          <span className="font-pixel text-[9px] uppercase text-bloodred">⚠ error //</span>
          <p className="mt-1 font-body text-sm text-bean">{error}</p>
        </div>
      )}

      <ul className="space-y-2.5">
        {poll.options.map((opt) => {
          const pct =
            poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
          const isChoice = voted === opt.id;

          if (showResults) {
            return (
              <li key={opt.id}>
                <div
                  className={`relative overflow-hidden border-2 bg-vanilla shadow-pressed ${
                    isChoice ? "border-darkgreen" : "border-bean"
                  }`}
                >
                  {/* the On/Off-style fill: proportional to vote share */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 transition-[width] duration-500 ${
                      isChoice ? "bg-darkgreen/35" : "bg-bloodred/25"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center gap-2 px-3 py-2">
                    {opt.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={opt.imageUrl}
                        alt=""
                        className="h-8 w-8 shrink-0 border border-bean object-cover"
                      />
                    )}
                    <span className="flex-1 font-body text-sm font-semibold text-bean">
                      {opt.label}
                      {isChoice && (
                        <span className="ml-2 font-pixel text-[8px] uppercase text-darkgreen">
                          ✓ your vote
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-bean">
                      {pct}% · {opt.votes}
                    </span>
                  </div>
                </div>
              </li>
            );
          }

          // Logged in, not yet voted → beveled clickable options
          return (
            <li key={opt.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => vote(opt.id)}
                className="flex w-full items-center gap-2 border-2 border-bean bg-vanilla px-3 py-2 text-left shadow-bevel transition-transform hover:bg-vanilla-soft active:translate-y-[1px] active:shadow-pressed disabled:opacity-60"
              >
                {opt.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={opt.imageUrl}
                    alt=""
                    className="h-8 w-8 shrink-0 border border-bean object-cover"
                  />
                )}
                <span className="flex-1 font-body text-sm font-semibold text-bean">
                  {opt.label}
                </span>
                <span className="font-pixel text-[8px] uppercase text-bloodred">
                  vote ▸
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between border-t border-darkgreen/40 pt-3">
        <span className="font-mono text-[11px] text-darkgreen">
          {poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"} cast
        </span>
        {!isLoggedIn && (
          <RetroLinkButton href="/login" variant="primary">
            Log in to vote ▸
          </RetroLinkButton>
        )}
      </div>
    </RetroWindow>
  );
}
