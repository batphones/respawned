import type { Metadata } from "next";
import { RetroWindow } from "@/components/retro/RetroWindow";

export const metadata: Metadata = { title: "Credits" };

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-4xl font-black text-bean">Credits</h1>

      <RetroWindow title="About the dev" code="DEV //" as="section">
        <p className="max-w-prose font-body text-sm leading-relaxed text-bean">
          {/* Placeholder — full dev description coming later */}
          Dev description under construction. Check back soon.
        </p>
        <p className="mt-3 font-pixel text-[10px] uppercase text-darkgreen">
          ▒▒▒▒▒▒▒▒▒▒ loading… ▒▒▒▒▒▒▒▒▒▒
        </p>
      </RetroWindow>

      <RetroWindow title="Contact" code="MAIL //" as="section">
        <p className="font-body text-sm leading-relaxed text-bean">
          Bugs, ideas, game corrections, or just want to argue about the
          Silent Hill 2 remake?
        </p>
        <a
          href="mailto:sharicegus@gmail.com"
          className="mt-2 inline-block border-2 border-bean bg-vanilla px-3 py-1.5 font-mono text-sm text-bloodred shadow-bevel hover:bg-vanilla-soft active:shadow-pressed"
        >
          ✉ sharicegus@gmail.com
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
