import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-bean bg-bean py-6 text-vanilla">
      <div className="mx-auto max-w-6xl space-y-3 px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-display text-lg font-bold">respawned.</span>
          <nav aria-label="Footer" className="flex items-center gap-4">
            <Link
              href="/faq"
              className="font-mono text-xs uppercase tracking-wide text-vanilla/80 underline-offset-2 hover:text-vanilla hover:underline"
            >
              FAQ
            </Link>
            <Link
              href="/credits"
              className="font-mono text-xs uppercase tracking-wide text-vanilla/80 underline-offset-2 hover:text-vanilla hover:underline"
            >
              Credits
            </Link>
            <a
              href="mailto:respawnedapp@gmail.com"
              className="font-mono text-xs uppercase tracking-wide text-vanilla/80 underline-offset-2 hover:text-vanilla hover:underline"
            >
              Contact
            </a>
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-vanilla/20 pt-3">
          <span className="font-mono text-xs text-vanilla/70">
            log what you play · rate what you love
          </span>
          <span className="font-mono text-[11px] text-vanilla/60">
            game data via{" "}
            <a
              href="https://rawg.io"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-vanilla"
            >
              RAWG
            </a>
          </span>
          <span className="font-pixel text-[9px] uppercase text-vanilla/60">
            EST. 2026 // HTML OR FLASH
          </span>
        </div>
      </div>
    </footer>
  );
}
