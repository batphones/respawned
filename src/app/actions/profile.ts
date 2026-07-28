"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/supabase/server";
import { prisma, withDbRetry } from "@/lib/prisma";
import type { ActionResult } from "./reviews";

const FavoriteGame = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  coverUrl: z.string().nullable().default(null),
});
const FavoriteCharacter = z.object({
  name: z.string().min(1).max(80),
  gameSlug: z.string().default(""),
  gameTitle: z.string().default(""),
});

const ProfileInput = z.object({
  displayName: z.string().max(60).default(""),
  pronouns: z.string().max(40).default(""),
  bio: z.string().max(500).default(""),
  avatarUrl: z.string().max(500).default(""),
  bannerUrl: z.string().max(500).default(""),
  skin: z.string().default("default"),
  favoriteGames: z.array(FavoriteGame).max(4).default([]),
  favoriteCharacters: z.array(FavoriteCharacter).max(6).default([]),
  wishlistGames: z.array(FavoriteGame).max(12).default([]),
});

export type ProfileInput = z.input<typeof ProfileInput>;

function okUrlOrEmpty(v: string): boolean {
  if (!v) return true;
  try {
    const p = new URL(v).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
}

/**
 * Persist the signed-in user's profile. Auth enforced server-side; RLS on
 * the profiles table is the database-level backstop. Image fields are
 * link-based (paste a URL) — no file upload.
 */
export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Log in to edit your profile." };

  const parsed = ProfileInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const d = parsed.data;

  if (!okUrlOrEmpty(d.avatarUrl)) {
    return { ok: false, error: "Profile picture must be a valid http(s) link." };
  }
  if (!okUrlOrEmpty(d.bannerUrl)) {
    return { ok: false, error: "Banner must be a valid http(s) link." };
  }

  let username: string | undefined;
  try {
    const updated = await withDbRetry(() =>
      prisma.profile.update({
        where: { id: user.id },
        data: {
          displayName: d.displayName.trim() || null,
          pronouns: d.pronouns.trim() || null,
          bio: d.bio,
          avatarUrl: d.avatarUrl.trim() || null,
          bannerUrl: d.bannerUrl.trim() || null,
          skin: d.skin,
          favoriteGames: d.favoriteGames,
          favoriteCharacters: d.favoriteCharacters,
          wishlistGames: d.wishlistGames,
        },
        select: { username: true },
      }),
    );
    username = updated.username;
  } catch (e) {
    console.error("[respawned] updateProfile —", e instanceof Error ? e.message : e);
    return { ok: false, error: "Could not save your profile. Try again." };
  }

  if (username) revalidatePath(`/profile/${username}`);
  revalidatePath("/settings");
  return { ok: true };
}
