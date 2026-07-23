"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/supabase/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import type { ActionResult } from "./reviews";

// Prisma unique-constraint violation
function isUniqueViolation(e: unknown): boolean {
  return Boolean(e && typeof e === "object" && "code" in e && (e as { code?: string }).code === "P2002");
}

/**
 * Cast a vote in a poll. Auth is enforced server-side; the (poll_id,
 * user_id) unique constraint (and RLS) guarantee one vote per poll even
 * against a race. Votes are final — there's no update path.
 */
export async function voteOnPoll(
  pollId: string,
  optionId: string,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Log in to vote." };
  if (!pollId || !optionId) return { ok: false, error: "Invalid vote." };

  try {
    // Fast-path rejection with a friendly message before hitting the constraint.
    const existing = await prisma.pollVote.findUnique({
      where: { pollId_userId: { pollId, userId: user.id } },
      select: { id: true },
    });
    if (existing) return { ok: false, error: "You've already voted in this poll." };

    await withDbRetry(() =>
      prisma.pollVote.create({
        data: { pollId, optionId, userId: user.id },
      }),
    );
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, error: "You've already voted in this poll." };
    }
    return { ok: false, error: "Could not record your vote. Try again." };
  }

  revalidatePath("/");
  return { ok: true };
}

const GameRef = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  coverUrl: z.string().nullable().default(null),
  year: z.number().nullable().default(null),
  genres: z.array(z.string()).default([]),
  platforms: z.array(z.string()).default([]),
});

const SoundtrackInput = z.object({
  game: GameRef,
  trackTitle: z.string().min(1, "Track title is required.").max(200),
  artist: z.string().max(200).default(""),
  url: z.string().url("Enter a valid link."),
  note: z.string().max(500).optional(),
});

export type SoundtrackInput = z.input<typeof SoundtrackInput>;

/** Ensure a game row exists (id = slug), matching the fixture seed. */
async function ensureGame(g: z.infer<typeof GameRef>) {
  await prisma.game.upsert({
    where: { id: g.slug },
    create: {
      id: g.slug,
      slug: g.slug,
      title: g.title,
      coverUrl: g.coverUrl,
      genres: g.genres,
      platforms: g.platforms,
      releaseDate: g.year ? new Date(`${g.year}-01-01`) : null,
    },
    update: {},
  });
}

const ALLOWED_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "music.youtube.com",
  "open.spotify.com",
  "spotify.com",
];

/** Submit a soundtrack recommendation for a game (YouTube/Spotify links). */
export async function submitSoundtrackRec(
  input: SoundtrackInput,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Log in to add a track." };

  const parsed = SoundtrackInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid track." };
  }

  let host: string;
  try {
    host = new URL(parsed.data.url).hostname.toLowerCase();
  } catch {
    return { ok: false, error: "Enter a valid link." };
  }
  if (!ALLOWED_HOSTS.includes(host)) {
    return { ok: false, error: "Only YouTube or Spotify links are allowed." };
  }

  try {
    await withDbRetry(async () => {
      await ensureGame(parsed.data.game); // upsert so the FK resolves for RAWG games
      await prisma.soundtrackRec.create({
        data: {
          gameId: parsed.data.game.slug,
          userId: user.id,
          trackTitle: parsed.data.trackTitle,
          artist: parsed.data.artist,
          url: parsed.data.url,
          note: parsed.data.note || null,
        },
      });
    });
  } catch (e) {
    console.error("[respawned] submitSoundtrackRec —", e instanceof Error ? e.message : e);
    return { ok: false, error: "Could not save the track. Try again." };
  }

  revalidatePath(`/game/${parsed.data.game.slug}`);
  return { ok: true };
}

/** Upvote a soundtrack rec once. Duplicate upvotes are rejected. */
export async function upvoteSoundtrackRec(recId: string): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Log in to upvote." };

  try {
    const rec = await prisma.soundtrackRec.findUnique({
      where: { id: recId },
      select: { gameId: true },
    });
    if (!rec) return { ok: false, error: "That track no longer exists." };

    await withDbRetry(() =>
      prisma.soundtrackRecVote.create({ data: { recId, userId: user.id } }),
    );
    revalidatePath(`/game/${rec.gameId}`);
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { ok: false, error: "You've already upvoted this track." };
    }
    return { ok: false, error: "Could not record your upvote. Try again." };
  }

  return { ok: true };
}

const ScreenshotInput = z.object({
  gameId: z.string().min(1, "Pick a game."),
  gameTitle: z.string().min(1),
  imageUrl: z.string().url("Enter a valid image link."),
  caption: z.string().max(200).optional(),
});

export type ScreenshotInput = z.input<typeof ScreenshotInput>;

/** Submit a screenshot of a favorite game for the home carousel. */
export async function submitScreenshot(
  input: ScreenshotInput,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Log in to feature a screenshot." };

  const parsed = ScreenshotInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid screenshot." };
  }

  // Basic image-URL sanity check (http/https + common image host or extension).
  let host: string;
  try {
    host = new URL(parsed.data.imageUrl).protocol;
  } catch {
    return { ok: false, error: "Enter a valid image link." };
  }
  if (host !== "http:" && host !== "https:") {
    return { ok: false, error: "Image link must start with http(s)." };
  }

  try {
    await prisma.featuredScreenshot.create({
      data: {
        userId: user.id,
        gameId: parsed.data.gameId,
        gameTitle: parsed.data.gameTitle,
        imageUrl: parsed.data.imageUrl,
        caption: parsed.data.caption || null,
      },
    });
  } catch {
    return { ok: false, error: "Could not save the screenshot. Try again." };
  }

  revalidatePath("/");
  return { ok: true };
}
