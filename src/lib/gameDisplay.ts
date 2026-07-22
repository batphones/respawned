import "server-only";
import { prisma } from "@/lib/prisma";
import { getGame } from "@/data/games";
import { getGameDetail, rawgConfigured } from "@/lib/rawg";
import type { GameRecord, Genre } from "@/lib/types";

/**
 * Resolve a game for display by slug, in order:
 *   1. bundled fixture (fast, always available)
 *   2. the DB (games logged/synced from RAWG)
 *   3. a live RAWG detail fetch (any game in RAWG's full catalog)
 * Returns null only if none of them has it.
 */
export async function getGameForDisplay(
  slug: string,
): Promise<GameRecord | null> {
  const fixture = getGame(slug);
  if (fixture) return fixture;

  // 2. DB
  try {
    const g = await prisma.game.findUnique({ where: { id: slug } });
    if (g) {
      return {
        id: g.id,
        igdbId: g.igdbId ?? 0,
        title: g.title,
        year: g.releaseDate ? g.releaseDate.getUTCFullYear() : 0,
        developer: g.developer,
        genres: g.genres as Genre[],
        platforms: g.platforms,
        summary: g.summary,
        moods: [],
        aggregateRating: g.extRating ?? 0,
        ratingCount: g.extRatingCount ?? 0,
        cover: { from: "#310f10", to: "#74070d", ink: "#f3e3b2" },
        coverUrl: g.coverUrl,
      };
    }
  } catch {
    /* DB unreachable — fall through to RAWG */
  }

  // 3. Live RAWG detail (by slug). Best-effort.
  if (rawgConfigured()) {
    try {
      const d = await getGameDetail(slug);
      return {
        id: d.slug,
        igdbId: 0,
        title: d.name,
        year: d.released ? Number(d.released.slice(0, 4)) : 0,
        developer: d.developers?.map((x) => x.name).join(", ") ?? "",
        genres: (d.genres?.map((x) => x.name) ?? []) as Genre[],
        platforms: d.platforms?.map((p) => p.platform.name) ?? [],
        summary: d.description_raw ?? "",
        moods: [],
        aggregateRating: d.rating ? d.rating : 0,
        ratingCount: d.ratings_count ?? 0,
        cover: { from: "#310f10", to: "#74070d", ink: "#f3e3b2" },
        coverUrl: d.background_image,
      };
    } catch {
      return null;
    }
  }

  return null;
}
