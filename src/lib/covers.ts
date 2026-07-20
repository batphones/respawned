import coversJson from "@/data/rawg-covers.json";

interface CoverEntry {
  rawgId: number;
  name: string;
  coverUrl: string | null;
}

// Real artwork resolved from RAWG for the fixture catalog (baked at build
// time — no runtime API calls). Regenerate via the fetch-covers script if
// the fixture changes.
const COVERS = coversJson as Record<string, CoverEntry>;

export function coverArtFor(gameId: string): string | null {
  return COVERS[gameId]?.coverUrl ?? null;
}
