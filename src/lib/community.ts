import "server-only";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";
import type { ReviewRecord } from "@/lib/types";

export type DbReviewView = ReviewRecord & { gameTitle: string };

type DbReviewRow = {
  id: string;
  gameId: string;
  rating: number;
  text: string;
  tags: string[];
  platform: string;
  status: string;
  spoiler: boolean;
  playedOn: Date;
  user: { username: string };
  game: { title: string };
  _count: { likes: number };
};

function shapeReview(r: DbReviewRow): DbReviewView {
  return {
    id: r.id,
    gameId: r.gameId,
    username: r.user.username,
    rating: r.rating,
    text: r.text,
    tags: r.tags,
    platform: r.platform,
    status: r.status as ReviewRecord["status"],
    spoiler: r.spoiler,
    likes: r._count.likes,
    playedOn: r.playedOn.toISOString().slice(0, 10),
    gameTitle: r.game.title,
  };
}

const reviewInclude = {
  user: { select: { username: true } },
  game: { select: { title: true } },
  _count: { select: { likes: true } },
} as const;

/** Real reviews for a game from the DB, newest first. */
export async function getDbReviewsForGame(
  gameId: string,
): Promise<DbReviewView[]> {
  if (dbDown) return [];
  try {
    const rows = await prisma.review.findMany({
      where: { gameId },
      orderBy: { playedOn: "desc" },
      include: reviewInclude,
    });
    return rows.map(shapeReview);
  } catch (e) {
    noteDbError(e);
    return [];
  }
}

/** Real reviews by a user (their diary), newest first. */
export async function getDbReviewsForUser(
  userId: string,
): Promise<DbReviewView[]> {
  if (dbDown) return [];
  try {
    const rows = await prisma.review.findMany({
      where: { userId },
      orderBy: { playedOn: "desc" },
      include: reviewInclude,
    });
    return rows.map(shapeReview);
  } catch (e) {
    noteDbError(e);
    return [];
  }
}

export interface FeaturedScreenshotView {
  id: string;
  gameId: string;
  gameTitle: string;
  imageUrl: string;
  caption: string | null;
  username: string | null;
}

/** Recent featured screenshots for the home carousel. */
export async function getFeaturedScreenshots(
  limit = 12,
): Promise<FeaturedScreenshotView[]> {
  if (dbDown) return [];
  try {
    const rows = await prisma.featuredScreenshot.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { user: { select: { username: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      gameId: r.gameId,
      gameTitle: r.gameTitle,
      imageUrl: r.imageUrl,
      caption: r.caption,
      username: r.user?.username ?? null,
    }));
  } catch (e) {
    noteDbError(e);
    return [];
  }
}

// Once the database has proven unreachable in this process (mock mode /
// wrong DATABASE_URL), stop retrying so every page stays fast. Reset on
// server restart.
let dbDown = false;
let loggedDbError = false;
function noteDbError(e?: unknown) {
  const url = process.env.DATABASE_URL ?? "";
  // No DATABASE_URL at all = mock mode: stop retrying so pages stay fast.
  // When it IS configured, a failure is likely a transient serverless
  // hiccup — DON'T poison every future read; just log the first one.
  if (!url) {
    dbDown = true;
    return;
  }
  if (!loggedDbError) {
    loggedDbError = true;
    console.error(
      "[respawned] DB error (configured) —",
      e instanceof Error ? e.message : String(e),
    );
  }
}

/**
 * Server-side reads for the community features. Every query is wrapped so
 * that when the database is unreachable (mock mode / no DATABASE_URL) the
 * feature simply renders nothing instead of crashing — same fixture-safe
 * pattern used elsewhere. Prisma connects as the table owner, so these
 * reads see aggregate counts without RLS getting in the way; RLS still
 * guards any direct supabase-js access.
 */

export interface PollOptionView {
  id: string;
  label: string;
  imageUrl: string | null;
  votes: number;
}
export interface PollView {
  id: string;
  question: string;
  gameId: string | null;
  options: PollOptionView[];
  totalVotes: number;
  userVoteOptionId: string | null; // the current user's choice, if any
}

async function shapePoll(
  poll: {
    id: string;
    question: string;
    gameId: string | null;
    options: { id: string; label: string; imageUrl: string | null; _count: { votes: number } }[];
  },
  userId: string | null,
): Promise<PollView> {
  let userVoteOptionId: string | null = null;
  if (userId) {
    const vote = await prisma.pollVote.findUnique({
      where: { pollId_userId: { pollId: poll.id, userId } },
      select: { optionId: true },
    });
    userVoteOptionId = vote?.optionId ?? null;
  }
  const options = poll.options.map((o) => ({
    id: o.id,
    label: o.label,
    imageUrl: o.imageUrl,
    votes: o._count.votes,
  }));
  return {
    id: poll.id,
    question: poll.question,
    gameId: poll.gameId,
    options,
    totalVotes: options.reduce((s, o) => s + o.votes, 0),
    userVoteOptionId,
  };
}

/** The active site-wide poll (gameId = null), or null. */
export async function getActiveSitePoll(): Promise<PollView | null> {
  if (dbDown) return null;
  try {
    const user = await getSessionUser();
    const poll = await prisma.poll.findFirst({
      where: { active: true, gameId: null },
      orderBy: { createdAt: "desc" },
      include: {
        options: {
          orderBy: { label: "asc" },
          include: { _count: { select: { votes: true } } },
        },
      },
    });
    if (!poll) return null;
    return shapePoll(poll, user?.id ?? null);
  } catch (e) {
    noteDbError(e);
    return null;
  }
}

export interface GameOfTheWeekView {
  gameId: string;
  blurb: string;
  weekStart: string;
  weekEnd: string;
}

/** The current Game of the Week, or null. */
export async function getGameOfTheWeek(): Promise<GameOfTheWeekView | null> {
  if (dbDown) return null;
  try {
    const row = await prisma.gameOfTheWeek.findFirst({
      where: { active: true },
      orderBy: { weekStart: "desc" },
    });
    if (!row) return null;
    return {
      gameId: row.gameId,
      blurb: row.blurb,
      weekStart: row.weekStart.toISOString().slice(0, 10),
      weekEnd: row.weekEnd.toISOString().slice(0, 10),
    };
  } catch (e) {
    noteDbError(e);
    return null;
  }
}

export interface SoundtrackRecView {
  id: string;
  trackTitle: string;
  artist: string;
  url: string;
  note: string | null;
  username: string | null;
  upvotes: number;
  userHasUpvoted: boolean;
}

/** Submitted tracks for a game, sorted by upvotes (desc). */
export async function getSoundtrackRecs(
  gameId: string,
): Promise<SoundtrackRecView[]> {
  if (dbDown) return [];
  try {
    const user = await getSessionUser();
    const recs = await prisma.soundtrackRec.findMany({
      where: { gameId },
      include: {
        user: { select: { username: true } },
        _count: { select: { votes: true } },
        votes: user ? { where: { userId: user.id }, select: { userId: true } } : false,
      },
    });
    return recs
      .map((r) => ({
        id: r.id,
        trackTitle: r.trackTitle,
        artist: r.artist,
        url: r.url,
        note: r.note,
        username: r.user?.username ?? null,
        upvotes: r._count.votes,
        userHasUpvoted: Array.isArray(r.votes) ? r.votes.length > 0 : false,
      }))
      .sort((a, b) => b.upvotes - a.upvotes);
  } catch (e) {
    noteDbError(e);
    return [];
  }
}

export interface UserSoundtrackView {
  id: string;
  gameId: string;
  gameTitle: string;
  trackTitle: string;
  artist: string;
  url: string;
  upvotes: number;
}

/** Soundtrack recs a user has submitted (for their profile). */
export async function getSoundtrackRecsByUser(
  userId: string,
): Promise<UserSoundtrackView[]> {
  if (dbDown) return [];
  try {
    const rows = await prisma.soundtrackRec.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        game: { select: { title: true } },
        _count: { select: { votes: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      gameId: r.gameId,
      gameTitle: r.game?.title ?? r.gameId,
      trackTitle: r.trackTitle,
      artist: r.artist,
      url: r.url,
      upvotes: r._count.votes,
    }));
  } catch (e) {
    noteDbError(e);
    return [];
  }
}

/** Screenshots a user has featured (for their profile "pic uploads"). */
export async function getScreenshotsByUser(
  userId: string,
): Promise<FeaturedScreenshotView[]> {
  if (dbDown) return [];
  try {
    const rows = await prisma.featuredScreenshot.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: { user: { select: { username: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      gameId: r.gameId,
      gameTitle: r.gameTitle,
      imageUrl: r.imageUrl,
      caption: r.caption,
      username: r.user?.username ?? null,
    }));
  } catch (e) {
    noteDbError(e);
    return [];
  }
}
