import type { Metadata } from "next";
import { RetroWindow } from "@/components/retro/RetroWindow";

export const metadata: Metadata = { title: "Credits" };

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-4xl font-black text-bean">Credits</h1>

      <RetroWindow title="About the dev" code="DEV //" as="section">
        <div className="max-w-prose space-y-4 font-body text-sm leading-relaxed text-bean">
          <p>
            Hey! I&apos;m Sharice, a 17-year-old student from Indonesia and the
            person behind Respawned.
          </p>
          <p>
            I&apos;ve always believed that games are more than just something
            you finish. They&apos;re worlds we get attached to, characters we
            never forget, and stories that somehow stay with us long after the
            credits roll. I wanted a place where I could keep those
            memories—not just a list of games I&apos;d played.
          </p>
          <p>That&apos;s how Respawned began.</p>
          <p>
            I designed Respawned as a passion project that blends two things I
            love: video games and design. Every screen, color, layout, and
            little retro-inspired detail was carefully thought out to make the
            website feel like opening an old game manual or navigating a classic
            game menu.
          </p>
          <p>
            I&apos;m still learning every day, and Respawned will continue to
            grow alongside me. Thanks for checking it out—I hope you find a game
            worth remembering.
          </p>
          <p className="font-pixel text-[11px] uppercase text-darkgreen">
            — Sharice
          </p>
        </div>
      </RetroWindow>

      <RetroWindow title="Contact" code="MAIL //" as="section">
        <p className="font-body text-sm leading-relaxed text-bean">
          Bugs, ideas, game corrections, or just want to argue about the
          Silent Hill 2 remake?
        </p>
        <a
          href="mailto:respawnedapp@gmail.com"
          className="mt-2 inline-block border-2 border-bean bg-vanilla px-3 py-1.5 font-mono text-sm text-bloodred shadow-bevel hover:bg-vanilla-soft active:shadow-pressed"
        >
          ✉ respawnedapp@gmail.com
        </a>
      </RetroWindow>

      <RetroWindow title="Data & thanks" code="SRC //" as="section">
        <ul className="space-y-2 font-body text-sm leading-relaxed text-bean">
          <li>
            Game data and artwork via{" "}
            <a
              href="https://rawg.io"
              target="_blank"
              rel="noopener noreferrer"
              className="text-bloodred underline"
            >
              RAWG
            </a>
            .
          </li>
          <li>
            Type: Fraunces, Space Grotesk, Space Mono &amp; Silkscreen via
            Google Fonts.
          </li>
          <li>
            UI inspired by late-90s desktop themes (Kaleidoscope, BeOS,
            System 7) and one very specific Flash-era game site.
          </li>
        </ul>
      </RetroWindow>
    </div>
  );
}
