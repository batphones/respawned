/**
 * Seed/sync the local Game table.
 *
 *   npm run db:sync            # IGDB if credentials exist, else fixture
 *   npm run db:sync -- --fixture   # force the bundled fixture
 *
 * With IGDB_CLIENT_ID/SECRET set, pulls the most-logged games from IGDB
 * and upserts them by igdb_id (denormalizing title/cover/genres/platforms
 * for fast local queries). Re-running refreshes synced metadata without
 * touching reviews or favorites.
 */
import "./load-env";
import { PrismaClient } from "@prisma/client";
import {
  getPopularGames,
  coverUrl,
  igdbConfigured,
  type IgdbGame,
} from "../src/lib/igdb";
import { GAMES } from "../src/data/games";

const prisma = new PrismaClient();

function fromIgdb(g: IgdbGame) {
  const developer =
    g.involved_companies?.find((c) => c.developer)?.company.name ?? "";
  return {
    igdbId: g.id,
    slug: g.slug,
    title: g.name,
    coverUrl: g.cover ? coverUrl(g.cover.image_id) : null,
    genres: g.genres?.map((x) => x.name) ?? [],
    platforms: g.platforms?.map((x) => x.abbreviation ?? x.name) ?? [],
    summary: g.summary ?? "",
    developer,
    releaseDate: g.first_release_date
      ? new Date(g.first_release_date * 1000)
      : null,
    extRating: g.total_rating ? g.total_rating / 20 : null, // 0–100 → 0–5
    extRatingCount: g.total_rating_count ?? null,
    syncedAt: new Date(),
  };
}

function fromFixture(g: (typeof GAMES)[number]) {
  return {
    igdbId: g.igdbId,
    slug: g.id,
    title: g.title,
    coverUrl: null,
    genres: g.genres as string[],
    platforms: g.platforms,
    summary: g.summary,
    developer: g.developer,
    releaseDate: new Date(`${g.year}-01-01`),
    extRating: g.aggregateRating,
    extRatingCount: g.ratingCount,
    syncedAt: new Date(),
  };
}

async function upsertAll(rows: ReturnType<typeof fromIgdb>[]) {
  for (const row of rows) {
    await prisma.game.upsert({
      where: { igdbId: row.igdbId },
      create: row,
      update: row,
    });
  }
}

async function main() {
  const forceFixture = process.argv.includes("--fixture");
  const useIgdb = igdbConfigured() && !forceFixture;

  if (useIgdb) {
    console.log("Syncing from IGDB (top-logged games, 3 pages of 100)…");
    let total = 0;
    for (let page = 0; page < 3; page++) {
      const games = await getPopularGames(100, page * 100);
      await upsertAll(games.map(fromIgdb));
      total += games.length;
      console.log(`  page ${page + 1}: ${games.length} games upserted`);
      if (games.length < 100) break;
    }
    console.log(`Done — ${total} games synced from IGDB.`);
  } else {
    console.log(
      forceFixture
        ? "Seeding from bundled fixture (--fixture)…"
        : "IGDB credentials not set — seeding from bundled fixture instead.",
    );
    await upsertAll(GAMES.map(fromFixture));
    console.log(`Done — ${GAMES.length} fixture games upserted.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
