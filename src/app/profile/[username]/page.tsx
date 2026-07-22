import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { GameCard } from "@/components/GameCard";
import { ReviewCard } from "@/components/ReviewCard";
import { RatingDisplay } from "@/components/retro/RatingControl";
import { getGame } from "@/data/games";
import { recommendFor } from "@/lib/recommend";
import { getProfileView } from "@/lib/profile";
import { SKINS } from "@/lib/types";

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
  const recs = user.source === "mock" ? recommendFor(user.username, 4) : [];

  const topFourGames = user.topFour
    .map((id) => getGame(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div data-skin={user.skin} className="min-h-full">
      {/* Banner: custom image when set, else the skin bar color */}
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

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          {topFourGames.length > 0 && (
            <RetroWindow title="Top 4" code="SHELF //" skinned as="section">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {topFourGames.map((g, i) => (
                  <div key={g.id} className="relative">
                    <span className="absolute -left-1.5 -top-1.5 z-10 flex h-6 w-6 items-center justify-center border-2 border-bean bg-bloodred font-pixel text-[10px] text-vanilla shadow-window">
                      {i + 1}
                    </span>
                    <GameCard game={g} />
                  </div>
                ))}
              </div>
            </RetroWindow>
          )}

          <RetroWindow
            title="Diary"
            code={`${reviews.length} ENTRIES //`}
            skinned
            as="section"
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

        <div className="space-y-6">
          <RetroWindow title="README.txt" code="BIO //" skinned as="aside">
            <p className="font-body text-sm leading-relaxed text-bean">
              {user.bio || "No bio yet."}
            </p>
            <div className="mt-3 flex gap-4 border-t border-darkgreen/40 pt-3 font-mono text-xs text-darkgreen">
              <span>{user.followers} followers</span>
              <span>{user.following} following</span>
            </div>
          </RetroWindow>

          <RetroWindow title="Stats panel" code="SYS //" skinned as="aside">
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
                        <span className="w-20 shrink-0 font-mono text-[11px] uppercase text-darkgreen">
                          {genre}
                        </span>
                        <span className="h-3 flex-1 border border-bean bg-vanilla shadow-pressed">
                          <span
                            className="block h-full bg-bloodred"
                            style={{ width: `${(count / maxGenre) * 100}%` }}
                          />
                        </span>
                        <span className="w-4 text-right font-mono text-[11px] text-darkgreen">
                          {count}
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </RetroWindow>

          {recs.length > 0 && (
            <RetroWindow title="Recommended next" code="REC //" skinned as="aside">
              <div className="grid grid-cols-2 gap-3">
                {recs.map((g) => (
                  <GameCard key={g.id} game={g} />
                ))}
              </div>
              <p className="mt-3 font-mono text-[11px] text-darkgreen">
                scored from this diary&apos;s genres &amp; moods ·{" "}
                <Link href="/discover" className="text-bloodred underline">
                  see more
                </Link>
              </p>
            </RetroWindow>
          )}
        </div>
      </div>
    </div>
  );
}
