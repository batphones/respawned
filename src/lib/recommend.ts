import { GAMES } from "@/data/games";
import { reviewsByUser } from "@/data/mock";
import type { GameRecord } from "@/lib/types";

/**
 * Simple genre/tag affinity scoring (no ML): a user's logged games vote
 * for their genres and moods, weighted by the rating given; candidates
 * score by overlap, damped by popularity so the feed isn't only hits.
 */
export function recommendFor(username: string, limit = 6): GameRecord[] {
  const logged = reviewsByUser(username);
  const seen = new Set(logged.map((r) => r.gameId));

  const genreAffinity = new Map<string, number>();
  const moodAffinity = new Map<string, number>();
  for (const review of logged) {
    const game = GAMES.find((g) => g.id === review.gameId);
    if (!game) continue;
    const weight = review.rating - 2.5; // dislikes vote against
    for (const genre of game.genres) {
      genreAffinity.set(genre, (genreAffinity.get(genre) ?? 0) + weight);
    }
    for (const mood of game.moods) {
      moodAffinity.set(mood, (moodAffinity.get(mood) ?? 0) + weight * 0.5);
    }
  }

  return GAMES.filter((g) => !seen.has(g.id))
    .map((game) => {
      let score = 0;
      for (const genre of game.genres) score += genreAffinity.get(genre) ?? 0;
      for (const mood of game.moods) score += moodAffinity.get(mood) ?? 0;
      score += (game.aggregateRating - 3.5) * 1.5; // quality prior
      score -= Math.log10(game.ratingCount) * 0.3; // nudge past the megahits
      return { game, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.game);
}
