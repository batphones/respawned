import "server-only";
import { prisma } from "@/lib/prisma";
import { getGame } from "@/data/games";
import type { GameRecord, Genre } from "@/lib/types";

/**
 * Resolve a game for display by slug: the bundled fixture first (fast,
 * always available), then the DB (for games logged from the full RAWG
 * catalog that aren't in the fixture). Returns null if neither has it.
 */
export async function getGameForDisplay(
  slug: string,
): Promise<GameRecord | null> {
  const fixture = getGame(slug);
  if (fixture) return fixture;

  try {
    const g = await prisma.game.findUnique({ where: { id: slug } });
    if (!g) return null;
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
  } catch {
    return null;
  }
}
