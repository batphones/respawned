import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { GameCover } from "@/components/GameCover";
import { ReviewCard } from "@/components/ReviewCard";
import { RatingDisplay } from "@/components/retro/RatingControl";
import { getGame } from "@/data/games";
import { getProfileView } from "@/lib/profile";
import { SKINS, type FavoriteGame, type GameRecord, type Genre } from "@/lib/types";

function favToRecord(f: FavoriteGame): GameRecord {
  return {
    id: f.slug,
    igdbId: 0,
    title: f.title,
    year: 0,
    developer: "",
    genres: [] as Genre[],
    platforms: [],
    summary: "",
    moods: [],
    aggregateRating: 0,
    ratingCount: 0,
    cover: { from: "#310f10", to: "#74070d", ink: "#f3e3b2" },
    coverUrl: f.coverUrl,
  };
}

export function generateMetadata({
  params,
}: {
  params: { username: string };
}): Metadata {
  return { title: `@${params.username}` };
}

export default async function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const user = await getProfileView(params.username);
  if (!user) notFound();

  const reviews = user.reviews;
  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : 0;

  const genreCounts = new Map<string, number>();
  for (const r of reviews) {
    for (const g of getGame(r.gameId)?.genres ?? []) {
      genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
    }
  }
  const topGenres = [...genreCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxGenre = topGenres[0]?.[1] ?? 1;
  const skin = SKINS.find((s) => s.id === user.skin);

  const favRecords = user.favoriteGames.map(
    (f) => getGame(f.slug) ?? favToRecord(f),
  );
  const favGame = favRecords[0];
  const otherFaves = [favRecords[1], favRecords[2], favRecords[3]];

  const wishlistRecords = user.wishlistGames.map(
    (f) => getGame(f.slug) ?? favToRecord(f),
  );

  const gameSlot = (g: GameRecord | undefined, n: number) =>
    g ? (
      <GameCard game={g} />
    ) : (
      <div className="flex aspect-[3/4] flex-col items-center justify-center border-2 border-dashed border-darkgreen/60 bg-vanilla-soft/40 p-2 text-center">
        <span className="font-pixel text-[8px] uppercase text-darkgreen">
          fav {n}
        </span>
        <span className="mt-1 font-mono text-[9px] text-darkgreen-soft">empty</span>
      </div>
    );

  return (
    <div data-skin={user.skin} className="min-h-full">
      {/* "user etc" — the profile header banner */}
      <div
        className="border-b-2 border-bean bg-skin-bar bg-cover bg-center"
        style={
          user.bannerUrl
            ? {
                backgroundImage: `linear-gradient(rgba(49,15,16,0.5), rgba(49,15,16,0.55)), url(${user.bannerUrl})`,
              }
            : undefined
        }
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-4 px-4 pb-4 pt-10">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- user-supplied host
            <img
              src={user.avatarUrl}
              alt=""
              className="h-20 w-20 border-2 border-bean bg-vanilla object-cover shadow-window"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-20 w-20 items-center justify-center border-2 border-bean bg-vanilla font-display text-4xl font-black text-bloodred shadow-window"
            >
              {user.displayName[0]?.toUpperCase()}
            </div>
          )}
          <div className="text-vanilla">
            <h1 className="font-display text-3xl font-black [text-shadow:1px_1px_0_rgba(49,15,16,0.6)]">
              {user.displayName}
            </h1>
            <p className="font-mono text-xs opacity-90">
              @{user.username}
              {user.pronouns ? ` · ${user.pronouns}` : ""} · joined {user.joined}
            </p>
          </div>
          <span className="ml-auto font-pixel text-[9px] uppercase text-vanilla/80">
            {`SKIN: ${skin?.label ?? user.skin} //`}
          </span>
        </div>
      </div>

      {/* dashboard grid */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1.5fr]">
          {/* fav game — tall, top-left, spans two rows */}
          <div className="col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <RetroWindow title="Fav game" code="#1 //" skinned className="h-full">
              {favGame ? (
                <Link href={`/game/${favGame.id}`} className="block">
                  <GameCover game={favGame} />
                  <span className="mt-2 block font-display text-lg font-bold text-bean">
                    {favGame.title}
                  </span>
                </Link>
              ) : (
                <div className="flex aspect-[3/4] flex-col items-center justify-center border-2 border-dashed border-darkgreen/60 bg-vanilla-soft/40 text-center">
                  <span className="font-pixel text-[9px] uppercase text-darkgreen">
                    no favorite yet
                  </span>
                </div>
              )}
            </RetroWindow>
          </div>

          {/* game 1 / 2 / 3 */}
          <div className="lg:col-start-2 lg:row-start-1">{gameSlot(otherFaves[0], 2)}</div>
          <div className="lg:col-start-3 lg:row-start-1">{gameSlot(otherFaves[1], 3)}</div>
          <div className="lg:col-start-4 lg:row-start-1">{gameSlot(otherFaves[2], 4)}</div>

          {/* bio */}
          <div className="col-span-2 lg:col-span-1 lg:col-start-5 lg:row-start-1">
            <RetroWindow title="README.txt" code="BIO //" skinned className="h-full">
              <p className="font-body text-sm leading-relaxed text-bean">
                {user.bio || "No bio yet."}
              </p>
              <div className="mt-3 flex gap-4 border-t border-darkgreen/40 pt-3 font-mono text-xs text-darkgreen">
                <span>{user.followers} followers</span>
                <span>{user.following} following</span>
              </div>
            </RetroWindow>
          </div>

          {/* fav character, soundtrack, etc */}
          <div className="col-span-2 lg:col-span-3 lg:col-start-2 lg:row-start-2">
            <RetroWindow title="Favorites" code="PICKS //" skinned className="h-full">
              {user.favoriteCharacters.length > 0 && (
                <div className="mb-4">
                  <span className="mb-2 block font-mono text-[11px] uppercase text-darkgreen">
                    Favorite characters
                  </span>
                  <ul className="flex flex-wrap gap-2">
                    {user.favoriteCharacters.map((c, i) => (
                      <li
                        key={`${c.name}-${i}`}
                        className="flex items-center gap-2 border-2 border-bean bg-vanilla px-2 py-1 shadow-bevel"
                      >
                        <span className="font-body text-sm font-semibold text-bean">
                          {c.name}
                        </span>
                        {c.gameTitle &&
                          (c.gameSlug ? (
                            <Link
                              href={`/game/${c.gameSlug}`}
                              className="font-mono text-[10px] text-darkgreen hover:underline"
                            >
                              / {c.gameTitle}
                            </Link>
                          ) : (
                            <span className="font-mono text-[10px] text-darkgreen">
                              / {c.gameTitle}
                            </span>
                          ))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <span className="mb-2 block font-mono text-[11px] uppercase text-darkgreen">
                Soundtrack picks
              </span>
              {user.soundtracks.length === 0 ? (
                <p className="font-mono text-sm text-darkgreen">
                  No soundtrack picks yet. Add one from any game&apos;s page.
                </p>
              ) : (
                <ul className="space-y-2">
                  {user.soundtracks.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center gap-3 border-2 border-bean bg-vanilla px-3 py-2 shadow-pressed"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-bean bg-vanilla-soft font-mono text-xs text-bean shadow-bevel">
                        ▲ {s.upvotes}
                      </span>
                      <span className="min-w-0 flex-1">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate font-body text-sm font-semibold text-bloodred hover:underline"
                        >
                          {s.trackTitle}
                        </a>
                        <span className="block truncate font-mono text-[11px] text-darkgreen">
                          {s.artist ? `${s.artist} · ` : ""}
                          <Link href={`/game/${s.gameId}`} className="hover:underline">
                            {s.gameTitle}
                          </Link>
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </RetroWindow>
          </div>

          {/* stats */}
          <div className="col-span-2 lg:col-span-1 lg:col-start-5 lg:row-start-2">
            <RetroWindow title="Stats" code="SYS //" skinned className="h-full">
              <dl className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <dt className="font-body text-sm text-bean">Games logged</dt>
                  <dd className="font-mono text-lg font-bold text-bloodred">
                    {reviews.length}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="font-body text-sm text-bean">Average rating</dt>
                  <dd>
                    <RatingDisplay value={Math.round(avg * 2) / 2} size="sm" />
                  </dd>
                </div>
                {topGenres.length > 0 && (
                  <div>
                    <dt className="mb-2 font-body text-sm text-bean">
                      Genre breakdown
                    </dt>
                    <dd className="space-y-1.5">
                      {topGenres.map(([genre, count]) => (
                        <div key={genre} className="flex items-center gap-2">
                          <span className="w-16 shrink-0 font-mono text-[10px] uppercase text-darkgreen">
                            {genre}
                          </span>
                          <span className="h-3 flex-1 border border-bean bg-vanilla shadow-pressed">
                            <span
                              className="block h-full bg-bloodred"
                              style={{ width: `${(count / maxGenre) * 100}%` }}
                            />
                          </span>
                          <span className="w-4 text-right font-mono text-[10px] text-darkgreen">
                            {count}
                          </span>
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </RetroWindow>
          </div>

          {/* diary entries — wide, bottom-left */}
          <div className="col-span-2 lg:col-span-4 lg:col-start-1 lg:row-start-3">
            <RetroWindow
              title="Diary entries"
              code={`${reviews.length} ENTRIES //`}
              skinned
              className="h-full"
            >
              {reviews.length === 0 ? (
                <p className="font-mono text-sm text-darkgreen">
                  No logs yet.{" "}
                  <Link href="/review/new" className="text-bloodred underline">
                    Log your first game →
                  </Link>
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <ReviewCard
                      key={r.id}
                      review={r}
                      gameOverride={
                        r.gameTitle ? { id: r.gameId, title: r.gameTitle } : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </RetroWindow>
          </div>

          {/* pic uploads — bottom-right */}
          <div className="col-span-2 lg:col-span-1 lg:col-start-5 lg:row-start-3">
            <RetroWindow
              title="Pic uploads"
              code={`${user.screenshots.length} //`}
              skinned
              className="h-full"
            >
              {user.screenshots.length === 0 ? (
                <p className="font-mono text-sm text-darkgreen">
                  No uploads yet.{" "}
                  <Link href="/" className="text-bloodred underline">
                    Feature a screenshot →
                  </Link>
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {user.screenshots.map((s) => (
                    <Link
                      key={s.id}
                      href={`/game/${s.gameId}`}
                      title={`${s.gameTitle}${s.caption ? ` — ${s.caption}` : ""}`}
                      className="group relative block aspect-video overflow-hidden border-2 border-bean shadow-window"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.imageUrl}
                        alt={s.gameTitle}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                      <span className="absolute inset-x-0 bottom-0 truncate bg-bean/80 px-1.5 py-0.5 font-mono text-[9px] text-vanilla">
                        {s.gameTitle}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </RetroWindow>
          </div>

          {/* wishlist / to-be-played — full-width row */}
          <div className="col-span-2 lg:col-span-5 lg:col-start-1 lg:row-start-4">
            <RetroWindow
              title="Wishlist"
              code={`${wishlistRecords.length} TO PLAY //`}
              skinned
              className="h-full"
            >
              {wishlistRecords.length === 0 ? (
                <p className="font-mono text-sm text-darkgreen">
                  Nothing queued yet. Add to-be-played games from{" "}
                  <Link href="/settings" className="text-bloodred underline">
                    Settings →
                  </Link>
                </p>
              ) : (
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                  {wishlistRecords.map((g) => (
                    <li key={g.id}>
                      <Link href={`/game/${g.id}`} className="block">
                        <GameCover game={g} />
                        <span className="mt-1 block truncate font-body text-[11px] font-semibold text-bean">
                          {g.title}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </RetroWindow>
          </div>
        </div>
      </div>
    </div>
  );
}
