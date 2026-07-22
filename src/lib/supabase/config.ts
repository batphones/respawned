// Client-safe Supabase config. The anon key and URL are public by design
// (RLS is what protects data). The service-role key is read only in
// server-only code (never imported here).

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * Whether Supabase is wired up. When false the app runs in mock mode:
 * clients aren't created, no session ever exists, and auth-gated UI
 * shows its logged-out state — mirroring the IGDB/RAWG fixture pattern.
 */
export function supabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}
