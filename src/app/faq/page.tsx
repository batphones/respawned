import type { Metadata } from "next";
import Link from "next/link";
import { RetroWindow } from "@/components/retro/RetroWindow";

export const metadata: Metadata = { title: "FAQ" };

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is respawned.?",
    a: "A social catalog for video games — think Letterboxd, but for your backlog. Log what you play, rate it in floppy disks, write reviews, shelve a Top 4, and follow people with suspiciously good taste.",
  },
  {
    q: "How do ratings work?",
    a: "Five floppy disks, in half-disk steps (0.5–5.0). A game's page shows the community aggregate; your own ratings live in your diary and feed your recommendations.",
  },
  {
    q: "Where does the game data come from?",
    a: (
      <>
        Titles, artwork, genres, and release info come from the{" "}
        <a
          href="https://rawg.io"
          target="_blank"
          rel="noopener noreferrer"
          className="text-bloodred underline"
        >
          RAWG
        </a>{" "}
        video games database (with IGDB support wired for the future). If a
        game is missing, it usually just hasn&apos;t been synced yet.
      </>
    ),
  },
  {
    q: "What are skins?",
    a: (
      <>
        Profile themes inspired by classic desktop schemes — Scherzo!,
        Antique, Ice, Onyx, BeBox, System 7. Pick yours in{" "}
        <Link href="/settings" className="text-bloodred underline">
          Settings
        </Link>
        ; it recolors your profile&apos;s window chrome for everyone who
        visits.
      </>
    ),
  },
  {
    q: "Can I customize my profile picture and banner?",
    a: (
      <>
        Yes — set a profile picture and a banner image in{" "}
        <Link href="/settings" className="text-bloodred underline">
          Settings
        </Link>
        . No images set? You get the classic letter tile and your skin&apos;s
        bar color.
      </>
    ),
  },
  {
    q: "Do spoilers get hidden?",
    a: "Reviews flagged as spoilers are blurred behind a warning until you choose to reveal them. Flag responsibly — everyone remembers who spoiled the boat scene.",
  },
  {
    q: "Is respawned. free?",
    a: "Yes. It's a labor of love (and of logging too many roguelikes at 2am).",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-display text-4xl font-black text-bean">FAQ</h1>
      {FAQS.map((f, i) => (
        <RetroWindow
          key={f.q}
          title={f.q}
          code={`Q_${String(i + 1).padStart(2, "0")} //`}
          as="section"
        >
          <p className="max-w-prose font-body text-sm leading-relaxed text-bean">
            {f.a}
          </p>
        </RetroWindow>
      ))}
      <p className="font-mono text-xs text-darkgreen">
        Question not covered? Write in:{" "}
        <a href="mailto:respawnedapp@gmail.com" className="text-bloodred underline">
          respawnedapp@gmail.com
        </a>
      </p>
    </div>
  );
}
