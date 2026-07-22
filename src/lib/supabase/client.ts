"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigured } from "./config";

/**
 * Browser Supabase client for Client Components (sign-in/up, sign-out).
 * Returns null when Supabase isn't configured so callers can render a
 * "not configured" / logged-out state instead of crashing.
 */
export function createClient() {
  if (!supabaseConfigured()) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
