/**
 * Seed data the community features need to have something to show:
 *  - upserts every fixture game as a real `games` row keyed by its slug
 *    (so review/poll/soundtrack `gameId` FKs resolve to the same slugs the
 *    UI already uses),
 *  - one active site-wide character poll,
 *  - one Game of the Week.
 *
 * Idempotent — safe to re-run. Part of `npm run db:setup`.
 */
import "./load-env";
import { PrismaClient } from "@prisma/client";
import { GAMES } from "../src/data/games";

const prisma = new PrismaClient();

async function seedGames() {
  for (const g of GAMES) {
    const data = {
      slug: g.id,
      title: g.title,
      genres: g.genres as string[],
      platforms: g.platforms,
      summary: g.summary,
      developer: g.developer,
      releaseDate: new Date(`${g.year}-01-01`),
      extRating: g.aggregateRating,
      extRatingCount: g.ratingCount,
    };
    // id == slug so gameId FKs line up with the fixture-driven UI.
    await prisma.game.upsert({
      where: { id: g.id },
      create: { id: g.id, ...data },
      update: data,
    });
  }
  console.log(`  games: ${GAMES.length} upserted (id = slug)`);
}

async function seedPoll() {
  const question = "Who's the greatest video game protagonist?";
  const existing = await prisma.poll.findFirst({ where: { question } });
  if (existing) {
    console.log("  poll: already present");
    return;
  }
  await prisma.poll.create({
    data: {
      question,
      gameId: null, // site-wide
      active: true,
      options: {
        create: [
          { label: "Arthur Morgan (RDR2)" },
          { label: "The Hunter (Bloodborne)" },
          { label: "2B (NieR: Automata)" },
          { label: "Chell (Portal)" },
          { label: "The Courier (Fallout: New Vegas)" },
        ],
      },
    },
  });
  console.log("  poll: created 'greatest protagonist' with 5 options");
}

async function seedGameOfTheWeek() {
  const gameId = "outer-wilds";
  const existing = await prisma.gameOfTheWeek.findFirst({
    where: { gameId, active: true },
  });
  if (existing) {
    console.log("  game of the week: already present");
    return;
  }
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 7);
  await prisma.gameOfTheWeek.create({
    data: {
      gameId,
      weekStart: start,
      weekEnd: end,
      blurb:
        "A 22-minute solar system on a loop and the best ending in games. Go in blind, bring marshmallows, tell us where the loop first broke your heart.",
      active: true,
    },
  });
  console.log("  game of the week: Outer Wilds");
}

async function main() {
  console.log("Seeding community data…");
  await seedGames();
  await seedPoll();
  await seedGameOfTheWeek();
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
