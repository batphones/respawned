"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroButton } from "@/components/retro/RetroButton";
import { GameSearchSelect } from "@/components/GameSearchSelect";
import {
  SKINS,
  type SkinId,
  type FavoriteGame,
  type FavoriteCharacter,
  type GameSearchResult,
} from "@/lib/types";
import { updateProfile } from "@/app/actions/profile";
import type { MyProfile } from "@/lib/profile";

export function SettingsForm({ profile }: { profile: MyProfile }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [pronouns, setPronouns] = useState(profile.pronouns);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState(profile.bannerUrl);
  const [bio, setBio] = useState(profile.bio);
  const [skin, setSkin] = useState<SkinId>((profile.skin as SkinId) || "default");

  const [favGames, setFavGames] = useState<FavoriteGame[]>(profile.favoriteGames);
  const [favChars, setFavChars] = useState<FavoriteCharacter[]>(
    profile.favoriteCharacters,
  );
  const [wishlist, setWishlist] = useState<FavoriteGame[]>(profile.wishlistGames);
  const [charGame, setCharGame] = useState<GameSearchResult | null>(null);
  const [charName, setCharName] = useState("");

  function addFavGame(g: GameSearchResult | null) {
    if (!g) return;
    setFavGames((cur) =>
      cur.length >= 4 || cur.some((x) => x.slug === g.slug)
        ? cur
        : [...cur, { slug: g.slug, title: g.title, coverUrl: g.coverUrl }],
    );
  }
  function addWishlistGame(g: GameSearchResult | null) {
    if (!g) return;
    setWishlist((cur) =>
      cur.length >= 12 || cur.some((x) => x.slug === g.slug)
        ? cur
        : [...cur, { slug: g.slug, title: g.title, coverUrl: g.coverUrl }],
    );
  }
  function addFavChar() {
    const name = charName.trim();
    if (!name) return;
    setFavChars((cur) =>
      cur.length >= 6
        ? cur
        : [
            ...cur,
            {
              name,
              gameSlug: charGame?.slug ?? "",
              gameTitle: charGame?.title ?? "",
            },
          ],
    );
    setCharName("");
    setCharGame(null);
  }

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateProfile({
        displayName,
        pronouns,
        avatarUrl,
        bannerUrl,
        bio,
        skin,
        favoriteGames: favGames,
        favoriteCharacters: favChars,
        wishlistGames: wishlist,
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <form onSubmit={onSave} className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-4xl font-black text-bean">Settings</h1>

      {error && (
        <div
          role="alert"
          className="border-2 border-bloodred bg-vanilla px-3 py-2 shadow-window"
        >
          <span className="font-pixel text-[9px] uppercase text-bloodred">⚠ error //</span>
          <p className="mt-1 font-body text-sm text-bean">{error}</p>
        </div>
      )}

      <RetroWindow title="Profile.cfg" code={`@${profile.username} //`}>
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Display name
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={profile.username}
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
            <span className="mt-1 block font-mono text-[10px] text-darkgreen-soft">
              Your @handle stays <span className="text-bloodred">@{profile.username}</span>.
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Pronouns
            </span>
            <input
              type="text"
              value={pronouns}
              onChange={(e) => setPronouns(e.target.value)}
              placeholder="optional"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-[64px_1fr] sm:items-end">
            <div className="order-2 sm:order-1">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt=""
                  className="h-16 w-16 border-2 border-bean bg-vanilla object-cover shadow-bevel"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center border-2 border-bean bg-vanilla font-display text-2xl font-black text-bloodred shadow-bevel">
                  {(displayName || profile.username)[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <label className="order-1 block sm:order-2">
              <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
                Profile picture link
              </span>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://…/avatar.png"
                className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              Profile banner link
            </span>
            <input
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://…/banner.jpg (leave empty for your skin color)"
              className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-mono text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
            />
            {bannerUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bannerUrl}
                alt=""
                className="mt-2 h-16 w-full border-2 border-bean object-cover shadow-pressed"
              />
            )}
          </label>

          <label className="block">
            <span className="mb-1 block font-mono text-xs uppercase text-darkgreen">
              README.txt (bio)
            </span>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="retro-scroll w-full resize-y border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed focus:outline-none"
            />
          </label>
        </div>
      </RetroWindow>

      <RetroWindow title="Favorite games" code={`TOP ${favGames.length}/4 //`}>
        <p className="mb-3 font-mono text-xs text-darkgreen">
          Search and pick up to 4 — they headline your profile.
        </p>
        {favGames.length < 4 && (
          <div className="mb-3">
            {/* value stays null so the bar keeps searching for the next pick */}
            <GameSearchSelect value={null} onChange={addFavGame} />
          </div>
        )}
        {favGames.length === 0 ? (
          <p className="font-mono text-xs text-darkgreen-soft">No favorites yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {favGames.map((g, i) => (
              <li
                key={g.slug}
                className="relative border-2 border-bean bg-vanilla p-1 shadow-bevel"
              >
                <span className="absolute -left-1.5 -top-1.5 z-10 flex h-5 w-5 items-center justify-center border-2 border-bean bg-bloodred font-pixel text-[8px] text-vanilla">
                  {i + 1}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${g.title}`}
                  onClick={() => setFavGames((cur) => cur.filter((x) => x.slug !== g.slug))}
                  className="absolute -right-1.5 -top-1.5 z-10 flex h-5 w-5 items-center justify-center border-2 border-bean bg-vanilla font-mono text-[10px] text-bloodred shadow-bevel hover:bg-vanilla-soft"
                >
                  ✕
                </button>
                {g.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.coverUrl} alt="" className="aspect-[3/4] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[3/4] items-center justify-center bg-vanilla-deep font-pixel text-[8px] uppercase text-darkgreen">
                    no art
                  </span>
                )}
                <span className="mt-1 block truncate font-body text-[11px] font-semibold text-bean">
                  {g.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </RetroWindow>

      <RetroWindow title="Wishlist" code={`${wishlist.length}/12 TO PLAY //`}>
        <p className="mb-3 font-mono text-xs text-darkgreen">
          Games you want to get to — search and queue up to 12.
        </p>
        {wishlist.length < 12 && (
          <div className="mb-3">
            {/* value stays null so the bar keeps searching for the next pick */}
            <GameSearchSelect value={null} onChange={addWishlistGame} />
          </div>
        )}
        {wishlist.length === 0 ? (
          <p className="font-mono text-xs text-darkgreen-soft">Nothing queued yet.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {wishlist.map((g) => (
              <li
                key={g.slug}
                className="relative border-2 border-bean bg-vanilla p-1 shadow-bevel"
              >
                <button
                  type="button"
                  aria-label={`Remove ${g.title}`}
                  onClick={() => setWishlist((cur) => cur.filter((x) => x.slug !== g.slug))}
                  className="absolute -right-1.5 -top-1.5 z-10 flex h-5 w-5 items-center justify-center border-2 border-bean bg-vanilla font-mono text-[10px] text-bloodred shadow-bevel hover:bg-vanilla-soft"
                >
                  ✕
                </button>
                {g.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.coverUrl} alt="" className="aspect-[3/4] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[3/4] items-center justify-center bg-vanilla-deep font-pixel text-[8px] uppercase text-darkgreen">
                    no art
                  </span>
                )}
                <span className="mt-1 block truncate font-body text-[11px] font-semibold text-bean">
                  {g.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </RetroWindow>

      <RetroWindow title="Favorite characters" code={`${favChars.length}/6 //`}>
        <p className="mb-3 font-mono text-xs text-darkgreen">
          Name a character, and search the game they&apos;re from.
        </p>
        <div className="mb-3 space-y-2">
          <input
            type="text"
            value={charName}
            onChange={(e) => setCharName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addFavChar();
              }
            }}
            placeholder="Character name (e.g. 2B, Arthur Morgan)"
            className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
          />
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1">
              <span className="mb-1 block font-mono text-[10px] uppercase text-darkgreen">
                From game (optional)
              </span>
              <GameSearchSelect value={charGame} onChange={setCharGame} />
            </div>
            <RetroButton type="button" onClick={addFavChar} disabled={!charName.trim()}>
              + Add
            </RetroButton>
          </div>
        </div>
        {favChars.length === 0 ? (
          <p className="font-mono text-xs text-darkgreen-soft">No characters yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {favChars.map((c, i) => (
              <li
                key={`${c.name}-${i}`}
                className="flex items-center gap-2 border-2 border-bean bg-vanilla px-2 py-1 shadow-bevel"
              >
                <span className="font-body text-sm font-semibold text-bean">{c.name}</span>
                {c.gameTitle && (
                  <span className="font-mono text-[10px] text-darkgreen">/ {c.gameTitle}</span>
                )}
                <button
                  type="button"
                  aria-label={`Remove ${c.name}`}
                  onClick={() => setFavChars((cur) => cur.filter((_, j) => j !== i))}
                  className="font-mono text-[11px] text-bloodred hover:underline"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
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
        <RetroButton type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </RetroButton>
        {saved && (
          <span className="font-pixel text-[10px] uppercase text-darkgreen">
            ✔ saved to your profile
          </span>
        )}
      </div>
    </form>
  );
}
