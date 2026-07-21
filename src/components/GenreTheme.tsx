import type { ReactNode, CSSProperties } from "react";
import { themeForGenre } from "@/lib/genreThemes";
import { themeFontVars } from "@/lib/themeFonts";

/**
 * Reusable genre-theme wrapper: applies the genre's background, decorative
 * layers, ink/accent CSS variables, and heading/body font variables to
 * everything inside. Content structure is untouched — children can opt
 * into the themed fonts with the `gt-heading` / `gt-body` classes and
 * colors via `var(--gt-accent)` etc.
 *
 *   <GenreTheme genre="Horror">…</GenreTheme>
 *
 * `paint={false}` skips the background + decorative layers (fonts and
 * color variables only) — used when the page supplies its own backdrop,
 * e.g. the Discover ambient <GenreBackdrop>.
 */
export function GenreTheme({
  genre,
  children,
  className = "",
  paint = true,
}: {
  genre: string;
  children: ReactNode;
  className?: string;
  paint?: boolean;
}) {
  const t = themeForGenre(genre);
  const vars = {
    "--gt-heading": t.headingVar,
    "--gt-body": t.bodyVar,
    "--gt-ink": t.ink,
    "--gt-dim": t.dim,
    "--gt-accent": t.accent,
    "--gt-accent-text": t.accentText ?? t.accent,
    "--gt-on-accent": t.onAccent,
  } as CSSProperties;

  return (
    <div
      data-genre={genre}
      className={`${themeFontVars} relative ${className}`}
      style={paint ? { background: t.bg, color: t.ink, ...vars } : { color: t.ink, ...vars }}
    >
      {paint &&
        t.layers?.map((layer, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={layer}
          />
        ))}
      <div className="relative">{children}</div>
    </div>
  );
}
