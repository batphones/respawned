/**
 * Server-side RAWG client (https://rawg.io/apidocs).
 *
 * Much simpler auth than IGDB: a single API key passed as a query
 * param. Free tier is ~20k requests/month and requires visible
 * attribution wherever RAWG data is shown (see Footer).
 *
 * Never import this from client components — it reads the API key.
 */

const RAWG_BASE = "https://api.rawg.io/api";

export function rawgConfigured(): boolean {
  return Boolean(process.env.RAWG_API_KEY);
}

// Same politeness treatment as the IGDB client: throttle requests and
// memoize identical URLs for 10 minutes.
const responseCache = new Map<string, { at: number; data: unknown }>();
const CACHE_TTL_MS = 10 * 60_000;
let lastRequestAt = 0;
const MIN_INTERVAL_MS = 250;

async function rawgGet<T>(
  path: string,
  params: Record<string, string | number> = {},
): Promise<T> {
  const key = process.env.RAWG_API_KEY;
  if (!key) {
    throw new Error(
      "RAWG_API_KEY is not set. Get one at https://rawg.io/apidocs and add it to .env.local.",
    );
  }
  const url = new URL(`${RAWG_BASE}/${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  url.searchParams.set("key", key);

  const cacheKey = url.toString();
  const hit = responseCache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.data as T;

  const wait = lastRequestAt + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequestAt = Date.now();

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`RAWG ${path} failed: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as T;
  responseCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

export interface RawgGameListItem {
  id: number;
  slug: string;
  name: string;
  released: string | null; // "YYYY-MM-DD"
  background_image: string | null;
  rating: number; // 0–5
  ratings_count: number;
  metacritic: number | null;
  genres: { name: string }[];
  platforms: { platform: { name: string } }[] | null;
}

export interface RawgGameDetail extends RawgGameListItem {
  description_raw: string;
  developers: { name: string }[];
}

interface RawgPage<T> {
  count: number;
  results: T[];
}

/** Most-added games on RAWG — used by the sync script to seed the catalog. */
export async function getPopularGames(
  pageSize = 40,
  page = 1,
): Promise<RawgGameListItem[]> {
  const data = await rawgGet<RawgPage<RawgGameListItem>>("games", {
    ordering: "-added",
    page_size: pageSize,
    page,
  });
  return data.results;
}

/** Full detail (summary text, developers) for one game. */
export async function getGameDetail(idOrSlug: number | string): Promise<RawgGameDetail> {
  return rawgGet<RawgGameDetail>(`games/${idOrSlug}`);
}

export async function searchGames(
  query: string,
  pageSize = 20,
): Promise<RawgGameListItem[]> {
  const data = await rawgGet<RawgPage<RawgGameListItem>>("games", {
    search: query,
    page_size: pageSize,
  });
  return data.results;
}
