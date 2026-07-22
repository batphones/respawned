import "server-only";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/supabase/server";

// Once the database has proven unreachable in this process (mock mode /
// wrong DATABASE_URL), stop retrying so every page stays fast. Reset on
// server restart.
let dbDown = false;
function noteDbError() {
  dbDown = true;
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
  } catch {
    noteDbError();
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
  } catch {
    noteDbError();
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
  } catch {
    noteDbError();
    return [];
  }
}
