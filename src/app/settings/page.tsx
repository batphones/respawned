"use client";

import { useState } from "react";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton } from "@/components/retro/RetroButton";
import { RetroCheckbox } from "@/components/retro/RetroCheckbox";
import { getUser, CURRENT_USER } from "@/data/mock";
import { SKINS, type SkinId } from "@/lib/types";

export default function SettingsPage() {
  const user = getUser(CURRENT_USER)!;
  const [skin, setSkin] = useState<SkinId>(user.skin);
  const [saved, setSaved] = useState(false);

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    // Mock mode: persisted skin/profile writes arrive with the DB step.
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={onSave} className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-4xl font-black text-bean">Settings</h1>

      <RetroWindow title="Profile.cfg" code="EDIT //">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Display name
            </span>
            <input
              type="text"
              defaultValue={user.displayName}
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Pronouns
            </span>
            <input
              type="text"
              defaultValue={user.pronouns ?? ""}
              placeholder="optional"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Profile picture URL
            </span>
            <input
              type="url"
              defaultValue={user.avatarUrl ?? ""}
              placeholder="https://… (leave empty for the letter tile)"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Profile banner URL
            </span>
            <input
              type="url"
              defaultValue={user.bannerUrl ?? ""}
              placeholder="https://… (leave empty for your skin color)"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              README.txt (bio)
            </span>
            <textarea
              rows={3}
              defaultValue={user.bio}
              className="retro-scroll w-full resize-y border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
            />
          </label>
          <div className="flex flex-col gap-1">
            <RetroCheckbox label="Show my diary publicly" defaultChecked />
            <RetroCheckbox label="Blur spoiler reviews by default" defaultChecked />
          </div>
        </div>
      </RetroWindow>

      <RetroWindow title="UI skin" code="THEME //">
        <p className="mb-4 font-mono text-xs text-darkgreen">
          Dresses your profile chrome in a classic desktop scheme.
        </p>
        <div
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          role="radiogroup"
          aria-label="UI skin"
        >
          {SKINS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={skin === s.id}
              onClick={() => setSkin(s.id)}
              data-skin={s.id}
              className={`border-2 bg-vanilla p-1 text-left shadow-bevel transition-transform active:translate-y-[1px] ${
                skin === s.id
                  ? "border-bloodred ring-2 ring-bloodred ring-offset-2 ring-offset-vanilla"
                  : "border-bean"
              }`}
            >
              {/* mini window preview */}
              <span className="block border border-bean">
                <span className="flex items-center gap-1 bg-skin-bar px-1.5 py-1">
                  <span className="h-1.5 w-1.5 border border-bean/60 bg-vanilla" />
                  <span className="font-pixel text-[8px] uppercase text-vanilla">
                    {s.label}
                  </span>
                </span>
                <span className="block h-8 bg-skin-surface" />
              </span>
              <span className="mt-1 block px-1 pb-0.5 font-mono text-[10px] text-darkgreen">
                {s.blurb}
              </span>
            </button>
          ))}
        </div>
      </RetroWindow>

      <div className="flex items-center gap-4">
        <RetroButton type="submit" variant="primary">
          Save changes
        </RetroButton>
        {saved && (
          <span className="font-pixel text-[10px] uppercase text-darkgreen">
            ✔ saved (mock mode)
          </span>
        )}
      </div>
    </form>
  );
}
