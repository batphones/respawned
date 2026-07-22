"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "./reviews";

const ForumPostInput = z.object({
  title: z.string().min(3, "Give your post a title.").max(200),
  body: z.string().max(20000).default(""),
  tags: z.array(z.string()).default([]),
});

export type ForumPostInput = z.input<typeof ForumPostInput>;

/**
 * Create a forum post. Like reviews, auth is enforced server-side before
 * any write; RLS on forum_posts is the database-level backstop.
 */
export async function createForumPost(
  input: ForumPostInput,
): Promise<ActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, error: "You must be logged in to post." };
  }

  const parsed = ForumPostInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid post." };
  }

  try {
    await prisma.forumPost.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        body: parsed.data.body,
        tags: parsed.data.tags,
      },
    });
  } catch {
    return { ok: false, error: "Could not save the post. Try again." };
  }

  revalidatePath("/forum");
  return { ok: true };
}
