import { NextResponse, type NextRequest } from "next/server";
import { searchGames, rawgConfigured } from "@/lib/rawg";
import { GAMES } from "@/data/games";
import { coverArtFor } from "@/lib/covers";
import type { GameSearchResult } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Typeahead search over the FULL RAWG catalog (not just the 89 fixture
 * titles). Falls back to searching the bundled fixture when RAWG isn't
 * configured, so the log form still works in mock mode.
 */
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ results: [] });

  if (rawgConfigured()) {
    try {
      const games = await searchGames(q, 14);
      const results: GameSearchResult[] = games.map((g) => ({
        slug: g.slug,
        rawgId: g.id,
        title: g.name,
        year: g.released ? Number(g.released.slice(0, 4)) : null,
        coverUrl: g.background_image,
        genres: g.genres?.map((x) => x.name) ?? [],
        platforms: g.platforms?.map((p) => p.platform.name) ?? [],
      }));
      if (results.length > 0) return NextResponse.json({ results });
    } catch {
      // fall through to fixture search
    }
  }

  const ql = q.toLowerCase();
  const results: GameSearchResult[] = GAMES.filter((g) =>
    g.title.toLowerCase().includes(ql),
  )
    .slice(0, 14)
    .map((g) => ({
      slug: g.id,
      rawgId: null,
      title: g.title,
      year: g.year,
      coverUrl: coverArtFor(g.id),
      genres: g.genres as string[],
      platforms: g.platforms,
    }));
  return NextResponse.json({ results });
}
