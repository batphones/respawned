/**
 * Server-side IGDB client.
 *
 * IGDB authenticates through Twitch: a Twitch Developer app's client id
 * + secret are exchanged for an app access token, which is sent as a
 * Bearer token alongside the Client-ID header on every IGDB call.
 * https://api-docs.igdb.com/#authentication
 *
 * Never import this from client components — it reads secrets.
 */

const TWITCH_TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const IGDB_BASE = "https://api.igdb.com/v4";

interface TwitchToken {
  access_token: string;
  expires_in: number; // seconds
}

let cachedToken: { value: string; expiresAt: number } | null = null;

export function igdbConfigured(): boolean {
  return Boolean(process.env.IGDB_CLIENT_ID && process.env.IGDB_CLIENT_SECRET);
}

/** Fetch (or reuse) the Twitch app access token, refreshing 5 min early. */
async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 5 * 60_000) {
    return cachedToken.value;
  }
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      "IGDB_CLIENT_ID / IGDB_CLIENT_SECRET are not set. Create a Twitch Developer app (https://dev.twitch.tv/console/apps) and add them to .env.local.",
    );
  }
  const res = await fetch(
    `${TWITCH_TOKEN_URL}?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: "POST" },
  );
  if (!res.ok) {
    throw new Error(`Twitch token request failed: ${res.status} ${await res.text()}`);
  }
  const token = (await res.json()) as TwitchToken;
  cachedToken = {
    value: token.access_token,
    expiresAt: Date.now() + token.expires_in * 1000,
  };
  return token.access_token;
}

// IGDB free tier allows 4 requests/second; space queries out a touch
// and memoize identical query bodies for 10 minutes.
const responseCache = new Map<string, { at: number; data: unknown }>();
const CACHE_TTL_MS = 10 * 60_000;
let lastRequestAt = 0;
const MIN_INTERVAL_MS = 300;

/** Raw IGDB query (Apicalypse body) against an endpoint like "games". */
export async function igdbQuery<T>(endpoint: string, body: string): Promise<T> {
  const cacheKey = `${endpoint}\n${body}`;
  const hit = responseCache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data as T;

  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();

  const token = await getAccessToken();
  const res = await fetch(`${IGDB_BASE}/${endpoint}`, {
    method: "POST",
    headers: {
      "Client-ID": process.env.IGDB_CLIENT_ID!,
      Authorization: `Bearer ${token}`,
      "Content-Type": "text/plain",
    },
    body,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`IGDB ${endpoint} failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as T;
  responseCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

export interface IgdbGame {
  id: number;
  name: string;
  slug: string;
  summary?: string;
  first_release_date?: number; // unix seconds
  total_rating?: number; // 0–100
  total_rating_count?: number;
  cover?: { image_id: string };
  genres?: { name: string }[];
  platforms?: { abbreviation?: string; name: string }[];
  involved_companies?: { developer: boolean; company: { name: string } }[];
}

const GAME_FIELDS =
  "fields name, slug, summary, first_release_date, total_rating, total_rating_count, cover.image_id, genres.name, platforms.abbreviation, platforms.name, involved_companies.developer, involved_companies.company.name;";

export function coverUrl(imageId: string, size = "t_cover_big"): string {
  return `https://images.igdb.com/igdb/image/upload/${size}/${imageId}.jpg`;
}

export async function searchGames(query: string, limit = 20): Promise<IgdbGame[]> {
  return igdbQuery<IgdbGame[]>(
    "games",
    `${GAME_FIELDS} search "${query.replace(/"/g, "")}"; limit ${limit};`,
  );
}

export async function getGamesById(igdbIds: number[]): Promise<IgdbGame[]> {
  if (igdbIds.length === 0) return [];
  return igdbQuery<IgdbGame[]>(
    "games",
    `${GAME_FIELDS} where id = (${igdbIds.join(",")}); limit ${igdbIds.length};`,
  );
}

/** Popular, rated games — used by the sync script to seed the catalog. */
export async function getPopularGames(limit = 100, offset = 0): Promise<IgdbGame[]> {
  return igdbQuery<IgdbGame[]>(
    "games",
    `${GAME_FIELDS} where total_rating_count > 50 & category = 0; sort total_rating_count desc; limit ${limit}; offset ${offset};`,
  );
}
