import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigured } from "./config";

/**
 * Cookie-bound Supabase client for Server Components and Server Actions.
 * Returns null when Supabase isn't configured (mock mode). The cookie
 * setters are wrapped in try/catch because Server Components can read
 * cookies but not write them — writes happen in the middleware.
 */
export function createClient(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  const cookieStore = cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // called from a Server Component — safe to ignore, the
          // middleware refreshes the session cookie on each request
        }
      },
    },
  });
}

export interface SessionUser {
  id: string;
  email: string | null;
}

/** The authenticated user for this request, or null. Server-side only. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { id: user.id, email: user.email ?? null };
}
