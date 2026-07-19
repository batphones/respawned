"use client";

import { useState } from "react";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton, RetroLinkButton } from "@/components/retro/RetroButton";
import { RetroCheckbox } from "@/components/retro/RetroCheckbox";
import { RetroRadio } from "@/components/retro/RetroRadio";
import {
  RatingControl,
  RatingDisplay,
} from "@/components/retro/RatingControl";
import { GenreChip } from "@/components/retro/GenreChip";
import { GameCard } from "@/components/GameCard";
import { ReviewCard } from "@/components/ReviewCard";
import { GAMES } from "@/data/games";
import { REVIEWS } from "@/data/mock";
import { SKINS } from "@/lib/types";

export default function DevComponentsPage() {
  const [rating, setRating] = useState(3.5);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <h1 className="font-display text-3xl font-black text-bean">
        Component library{" "}
        <span className="font-pixel text-xs text-darkgreen">DEV_PREVIEW //</span>
      </h1>

      <RetroWindow title="RetroButton" code="UI_01">
        <div className="flex flex-wrap items-center gap-3">
          <RetroButton>Default</RetroButton>
          <RetroButton variant="primary">Primary</RetroButton>
          <RetroButton variant="ghost">Ghost</RetroButton>
          <RetroButton disabled>Disabled</RetroButton>
          <RetroLinkButton href="/discover" variant="primary">
            Link button →
          </RetroLinkButton>
        </div>
      </RetroWindow>

      <RetroWindow title="RetroCheckbox / RetroRadio" code="UI_02">
        <div className="flex flex-wrap gap-8">
          <div className="flex flex-col gap-1">
            <RetroCheckbox label="Contains spoilers" defaultChecked />
            <RetroCheckbox label="Played on original hardware" />
            <RetroCheckbox label="Would replay" />
          </div>
          <div className="flex flex-col gap-1">
            <RetroRadio name="demo-status" label="Completed" defaultChecked />
            <RetroRadio name="demo-status" label="Playing" />
            <RetroRadio name="demo-status" label="Abandoned" />
          </div>
        </div>
      </RetroWindow>

      <RetroWindow title="RatingControl — pixel floppies" code="UI_03">
        <div className="space-y-4">
          <RatingControl value={rating} onChange={setRating} />
          <div className="flex flex-wrap items-center gap-6">
            <RatingDisplay value={5} size="sm" />
            <RatingDisplay value={3.5} />
            <RatingDisplay value={1.5} size="lg" />
          </div>
        </div>
      </RetroWindow>

      <RetroWindow title="Tag / GenreChip" code="UI_04">
        <div className="flex flex-wrap gap-2">
          <GenreChip label="RPG" tone="solid" href="/discover?genre=RPG" />
          <GenreChip label="Horror" href="/discover?genre=Horror" />
          <GenreChip label="one-more-run" tone="mood" />
          <GenreChip label="cried" tone="mood" />
        </div>
      </RetroWindow>

      <RetroWindow title="Skinned windows" code="UI_05">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SKINS.filter((s) => s.id !== "default").map((s) => (
            <div key={s.id} data-skin={s.id}>
              <RetroWindow title={s.label} skinned code={s.id.toUpperCase()}>
                <p className="font-mono text-xs text-darkgreen">{s.blurb}</p>
              </RetroWindow>
            </div>
          ))}
        </div>
      </RetroWindow>

      <RetroWindow title="GameCard" code="UI_06">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {GAMES.slice(0, 4).map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </RetroWindow>

      <RetroWindow title="ReviewCard (incl. spoiler shield)" code="UI_07">
        <div className="space-y-4">
          <ReviewCard review={REVIEWS[0]} />
          <ReviewCard review={REVIEWS.find((r) => r.spoiler)!} />
        </div>
      </RetroWindow>

      <RetroWindow title="Retro scrollbar" code="UI_08">
        <div className="retro-scroll max-h-32 overflow-y-auto border border-darkgreen/50 bg-vanilla p-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <p key={i} className="font-mono text-xs text-darkgreen">
              {`LOG_${String(i).padStart(3, "0")} // scroll me with the inset thumb, like it's 1998 and the CRT is humming.`}
            </p>
          ))}
        </div>
      </RetroWindow>
    </div>
  );
}
