import type { Metadata } from "next";
import { RetroWindow } from "@/components/retro/RetroWindow";
import { RetroLinkButton } from "@/components/retro/RetroButton";
import { getSessionUser } from "@/lib/supabase/server";
import { getMyProfile } from "@/lib/profile";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="px-4 py-16">
        <RetroWindow
          title="Log in to edit your profile"
          code="AUTH //"
          className="mx-auto max-w-lg"
        >
          <p className="font-body text-sm text-bean">
            Settings live on your account, so you&apos;ll need to sign in to
            change your name, picture, banner, bio, or skin.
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

  const profile = await getMyProfile(user.id);
  if (!profile) {
    return (
      <div className="px-4 py-16">
        <RetroWindow title="Profile unavailable" code="ERR //" className="mx-auto max-w-lg">
          <p className="font-body text-sm text-bean">
            Couldn&apos;t load your profile right now. Try again in a moment.
          </p>
        </RetroWindow>
      </div>
    );
  }

  return <SettingsForm profile={profile} />;
}
