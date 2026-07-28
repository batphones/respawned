import "server-only";
import { prisma } from "@/lib/prisma";
import { getUser, reviewsByUser } from "@/data/mock";
import { getGame } from "@/data/games";
import { coverArtFor } from "@/lib/covers";
import {
  getDbReviewsForUser,
  getSoundtrackRecsByUser,
  getScreenshotsByUser,
  type DbReviewView,
  type UserSoundtrackView,
  type FeaturedScreenshotView,
} from "@/lib/community";
import type { FavoriteGame, FavoriteCharacter } from "@/lib/types";

export interface ProfileView {
  source: "mock" | "db";
  username: string;
  displayName: string;
  bio: string;
  pronouns: string | null;
  skin: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
  joined: string; // YYYY-MM-DD
  favoriteGames: FavoriteGame[];
  favoriteCharacters: FavoriteCharacter[];
  wishlistGames: FavoriteGame[]; // to-be-played queue
  followers: number;
  following: number;
  reviews: DbReviewView[]; // shaped diary entries (gameTitle carried)
  soundtracks: UserSoundtrackView[];
  screenshots: FeaturedScreenshotView[];
}

// The JSON columns are untyped at the DB level — narrow them defensively.
function asFavGames(v: unknown): FavoriteGame[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is FavoriteGame => Boolean(x && typeof x === "object" && "slug" in x))
    .slice(0, 4);
}
function asFavChars(v: unknown): FavoriteCharacter[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is FavoriteCharacter => Boolean(x && typeof x === "object" && "name" in x))
    .slice(0, 6);
}
function asWishlist(v: unknown): FavoriteGame[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is FavoriteGame => Boolean(x && typeof x === "object" && "slug" in x))
    .slice(0, WISHLIST_MAX);
}

/** Max games a user can queue in their to-be-played wishlist. */
export const WISHLIST_MAX = 12;

/**
 * Unified profile view. Real accounts live in the DB (created on signup);
 * the bundled demo users still resolve from the fixture. Returns null when
 * neither has the username.
 */
export async function getProfileView(
  username: string,
): Promise<ProfileView | null> {
  // Demo/fixture users
  const mock = getUser(username);
  if (mock) {
    return {
      source: "mock",
      username: mock.username,
      displayName: mock.displayName,
      bio: mock.bio,
      pronouns: mock.pronouns ?? null,
      skin: mock.skin,
      avatarUrl: mock.avatarUrl ?? null,
      bannerUrl: mock.bannerUrl ?? null,
      joined: mock.joined,
      favoriteGames: mock.topFour
        .map((slug) => {
          const g = getGame(slug);
          return g
            ? { slug: g.id, title: g.title, coverUrl: coverArtFor(g.id) }
            : null;
        })
        .filter((x): x is FavoriteGame => Boolean(x)),
      favoriteCharacters: [],
      wishlistGames: [],
      followers: mock.followers.length,
      following: mock.following.length,
      reviews: reviewsByUser(mock.username).map((r) => ({
        ...r,
        gameTitle: "", // fixture reviews resolve the title via getGame in the card
      })),
      soundtracks: [],
      screenshots: [],
    };
  }

  // Real accounts
  try {
    const p = await prisma.profile.findUnique({ where: { username } });
    if (!p) return null;
    const [reviews, soundtracks, screenshots, followers, following] =
      await Promise.all([
        getDbReviewsForUser(p.id),
        getSoundtrackRecsByUser(p.id),
        getScreenshotsByUser(p.id),
        prisma.follow.count({ where: { followeeId: p.id } }),
        prisma.follow.count({ where: { followerId: p.id } }),
      ]);
    return {
      source: "db",
      username: p.username,
      displayName: p.displayName || p.username,
      bio: p.bio,
      pronouns: p.pronouns,
      skin: p.skin,
      avatarUrl: p.avatarUrl,
      bannerUrl: p.bannerUrl,
      joined: p.createdAt.toISOString().slice(0, 10),
      favoriteGames: asFavGames(p.favoriteGames),
      favoriteCharacters: asFavChars(p.favoriteCharacters),
      wishlistGames: asWishlist(p.wishlistGames),
      followers,
      following,
      reviews,
      soundtracks,
      screenshots,
    };
  } catch (e) {
    console.error(
      "[respawned] getProfileView failed — DATABASE_URL set:",
      Boolean(process.env.DATABASE_URL),
      "|",
      e instanceof Error ? e.message : String(e),
    );
    return null;
  }
}

export interface MyProfile {
  username: string;
  displayName: string;
  pronouns: string;
  bio: string;
  skin: string;
  avatarUrl: string;
  bannerUrl: string;
  favoriteGames: FavoriteGame[];
  favoriteCharacters: FavoriteCharacter[];
  wishlistGames: FavoriteGame[];
}

/** The signed-in user's editable profile (for the settings form), or null. */
export async function getMyProfile(userId: string): Promise<MyProfile | null> {
  try {
    const p = await prisma.profile.findUnique({ where: { id: userId } });
    if (!p) return null;
    return {
      username: p.username,
      displayName: p.displayName ?? "",
      pronouns: p.pronouns ?? "",
      bio: p.bio ?? "",
      skin: p.skin,
      avatarUrl: p.avatarUrl ?? "",
      bannerUrl: p.bannerUrl ?? "",
      favoriteGames: asFavGames(p.favoriteGames),
      favoriteCharacters: asFavChars(p.favoriteCharacters),
      wishlistGames: asWishlist(p.wishlistGames),
    };
  } catch (e) {
    console.error(
      "[respawned] getMyProfile failed — DATABASE_URL set:",
      Boolean(process.env.DATABASE_URL),
      "|",
      e instanceof Error ? e.message : String(e),
    );
    return null;
  }
}
