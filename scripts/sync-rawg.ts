/**
 * Seed/sync the local Game table from RAWG.
 *
 *   npm run db:sync:rawg              # 3 pages × 40 most-added games
 *   npm run db:sync:rawg -- --pages 5 # more pages
 *
 * Upserts by rawg_id, denormalizing title/cover/genres/platforms plus a
 * per-game detail call for the summary and developer. Re-running
 * refreshes synced metadata without touching reviews or favorites.
 */
import "./load-env";
import { PrismaClient } from "@prisma/client";
import {
  getPopularGames,
  getGameDetail,
  rawgConfigured,
  type RawgGameListItem,
  type RawgGameDetail,
} from "../src/lib/rawg";

const prisma = new PrismaClient();

function toRow(g: RawgGameListItem, detail: RawgGameDetail | null) {
  return {
    rawgId: g.id,
    slug: g.slug,
    title: g.name,
    coverUrl: g.background_image,
    genres: g.genres.map((x) => x.name),
    platforms: g.platforms?.map((x) => x.platform.name) ?? [],
    summary: detail?.description_raw ?? "",
    developer: detail?.developers.map((d) => d.name).join(", ") ?? "",
    releaseDate: g.released ? new Date(g.released) : null,
    extRating: g.rating > 0 ? g.rating : null, // already 0–5
    extRatingCount: g.ratings_count,
    syncedAt: new Date(),
  };
}

async function main() {
  if (!rawgConfigured()) {
    console.error(
      "RAWG_API_KEY is not set — get one at https://rawg.io/apidocs and add it to .env.local",
    );
    process.exit(1);
  }

  const pagesFlag = process.argv.indexOf("--pages");
  const pages = pagesFlag > -1 ? Number(process.argv[pagesFlag + 1]) || 3 : 3;

  console.log(`Syncing from RAWG (${pages} pages × 40 most-added games)…`);
  let total = 0;
  for (let page = 1; page <= pages; page++) {
    const games = await getPopularGames(40, page);
    for (const g of games) {
      let detail: RawgGameDetail | null = null;
      try {
        detail = await getGameDetail(g.id);
      } catch {
        // detail is nice-to-have; keep the row with list data only
      }
      const row = toRow(g, detail);
      await prisma.game.upsert({
        where: { rawgId: row.rawgId },
        create: row,
        update: row,
      });
      total++;
    }
    console.log(`  page ${page}: ${games.length} games upserted`);
    if (games.length < 40) break;
  }
  console.log(`Done — ${total} games synced from RAWG.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
