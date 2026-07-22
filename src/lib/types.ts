export type Genre =
  | "RPG"
  | "FPS"
  | "Indie"
  | "Horror"
  | "Platformer"
  | "Strategy"
  | "Racing"
  | "Fighting"
  | "Adventure"
  | "Sim"
  | "Sandbox";

export interface GameRecord {
  id: string; // slug used in routes
  igdbId: number; // IGDB id for re-sync (placeholder until first real sync)
  title: string;
  year: number;
  developer: string;
  genres: Genre[];
  platforms: string[];
  summary: string;
  moods: string[];
  aggregateRating: number; // 0.5–5.0
  ratingCount: number;
  cover: {
    from: string; // gradient start
    to: string; // gradient end
    ink: string; // title color on the cover
  };
  /** Real cover image URL — set for DB/RAWG-backed games not in the fixture */
  coverUrl?: string | null;
}

export interface FavoriteGame {
  slug: string;
  title: string;
  coverUrl: string | null;
}

export interface FavoriteCharacter {
  name: string;
  gameSlug: string;
  gameTitle: string;
}

/** Lightweight game hit from the RAWG search typeahead (or fixture fallback). */
export interface GameSearchResult {
  slug: string; // stable id used as the review/community gameId
  rawgId: number | null;
  title: string;
  year: number | null;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
}

export type CompletionStatus =
  | "playing"
  | "completed"
  | "abandoned"
  | "shelved"
  | "replayed";

export interface ReviewRecord {
  id: string;
  gameId: string;
  username: string;
  rating: number; // 0.5–5.0
  text: string;
  tags: string[];
  platform: string;
  status: CompletionStatus;
  spoiler: boolean;
  likes: number;
  playedOn: string; // ISO date
}

export interface UserRecord {
  username: string;
  displayName: string;
  bio: string;
  pronouns?: string;
  skin: SkinId;
  /** Custom profile picture URL; falls back to the initial-letter tile */
  avatarUrl?: string;
  /** Custom profile banner image URL; falls back to the skin bar color */
  bannerUrl?: string;
  joined: string; // ISO date
  topFour: string[]; // game ids, ranked
  following: string[];
  followers: string[];
}

export type SkinId =
  | "default"
  | "scherzo"
  | "antique"
  | "ice"
  | "onyx"
  | "bebox"
  | "system7";

export const SKINS: { id: SkinId; label: string; blurb: string }[] = [
  { id: "default", label: "respawned.", blurb: "House vanilla & blood red" },
  { id: "scherzo", label: "Scherzo!", blurb: "Playful mauve chaos" },
  { id: "antique", label: "Antique", blurb: "Oxblood woodgrain" },
  { id: "ice", label: "Ice", blurb: "Cool platinum blue" },
  { id: "onyx", label: "Onyx", blurb: "Hazard-stripe black & gold" },
  { id: "bebox", label: "BeBox", blurb: "Taxi yellow dual-CPU energy" },
  { id: "system7", label: "System 7", blurb: "Honest grayscale + lavender" },
];
