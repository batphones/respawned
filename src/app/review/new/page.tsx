import type { Metadata } from "next";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroLinkButton } from "@/components/retro/RetroButton";
import { getSessionUser } from "@/lib/supabase/server";
import { NewReviewForm } from "./NewReviewForm";

export const metadata: Metadata = { title: "New review" };

export default async function NewReviewPage({
  searchParams,
}: {
  searchParams: { game?: string };
}) {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="px-4 py-16">
        <RetroWindow
          title="Log in to write a review"
          code="AUTH //"
          className="mx-auto max-w-lg"
        >
          <p className="font-body text-sm text-bean">
            Reviews are tied to your account, so you&apos;ll need to be signed
            in to file one. It only takes a moment.
          </p>
          <div className="mt-4">
            <RetroLinkButton href="/login" variant="primary">
              Sign in / Sign up ▸
            </RetroLinkButton>
          </div>
        </RetroWindow>
      </div>
    );
  }

  return (
    <div className="px-4 py-10">
      <NewReviewForm initialGameId={searchParams.game ?? ""} />
    </div>
  );
}
