"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/supabase/server";
import { prisma, withDbRetry } from "@/lib/prisma";

// The picked game, from the RAWG typeahead (or fixture fallback). We
// upsert it into the games table so the review's FK resolves and the
// game becomes viewable even if it wasn't one of the seeded fixtures.
const GameRef = z.object({
  slug: z.string().min(1, "Pick a game."),
  rawgId: z.number().nullable().default(null),
  title: z.string().min(1),
  year: z.number().nullable().default(null),
  coverUrl: z.string().nullable().default(null),
  genres: z.array(z.string()).default([]),
  platforms: z.array(z.string()).default([]),
});

const ReviewInput = z.object({
  game: GameRef,
  rating: z.number().min(0.5).max(5),
  text: z.string().max(5000).default(""),
  tags: z.array(z.string()).default([]),
  platform: z.string().default(""),
  status: z.enum(["playing", "completed", "abandoned", "shelved", "replayed"]),
  spoiler: z.boolean().default(false),
});

export type ReviewInput = z.input<typeof ReviewInput>;
export type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Create a review. Auth is enforced HERE, server-side — an unauthenticated
 * caller is rejected before any write, regardless of what the UI shows.
 * (RLS on the reviews table is the second, database-level gate.)
 */
export async function createReview(input: ReviewInput): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, error: "You must be logged in to write a review." };
  }

  const parsed = ReviewInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid review." };
  }

  const { game, ...data } = parsed.data;
  try {
    await withDbRetry(async () => {
      // Ensure the game exists locally (id = slug, matching the fixture seed).
      await prisma.game.upsert({
        where: { id: game.slug },
        create: {
          id: game.slug,
          slug: game.slug,
          rawgId: game.rawgId,
          title: game.title,
          coverUrl: game.coverUrl,
          genres: game.genres,
          platforms: game.platforms,
          releaseDate: game.year ? new Date(`${game.year}-01-01`) : null,
        },
        update: {}, // keep whatever's already synced
      });

      await prisma.review.create({
        data: {
          userId: user.id,
          gameId: game.slug,
          rating: data.rating,
          text: data.text,
          tags: data.tags,
          platform: data.platform,
          status: data.status,
          spoiler: data.spoiler,
        },
      });
    });
  } catch (e) {
    console.error("[respawned] createReview failed —", e instanceof Error ? e.message : e);
    return { ok: false, error: "Could not save the review. Try again." };
  }

  revalidatePath(`/game/${game.slug}`);
  return { ok: true };
}
