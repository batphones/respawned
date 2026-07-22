"use client";

import { useEffect, useRef, useState } from "react";
import type { GameSearchResult } from "@/lib/types";

/**
 * Retro-styled typeahead for picking a game to log. Debounced search
 * against /api/games/search (full RAWG catalog). Replaces the old
 * scroll-through <select> dropdown.
 */
export function GameSearchSelect({
  value,
  onChange,
}: {
  value: GameSearchResult | null;
  onChange: (game: GameSearchResult | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GameSearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  // Debounced fetch
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/games/search?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        const data = (await res.json()) as { results: GameSearchResult[] };
        setResults(data.results ?? []);
        setActive(0);
        setOpen(true);
      } catch {
        /* aborted or failed */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  // Close on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function pick(game: GameSearchResult) {
    onChange(game);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  // Selected state — compact chip with a "change" affordance
  if (value) {
    return (
      <div className="flex items-center gap-2 border-2 border-bean bg-vanilla px-2 py-1.5 shadow-pressed">
        {value.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value.coverUrl}
            alt=""
            className="h-9 w-9 shrink-0 border border-bean object-cover"
          />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-body text-sm font-semibold text-bean">
            {value.title}
          </span>
          {value.year && (
            <span className="font-mono text-[11px] text-darkgreen">{value.year}</span>
          )}
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="shrink-0 border-2 border-bean bg-vanilla px-2 py-1 font-mono text-[10px] uppercase text-bloodred shadow-bevel hover:bg-vanilla-soft active:shadow-pressed"
        >
          change
        </button>
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.trim().length >= 2 && setOpen(true)}
        onKeyDown={(e) => {
          if (!open || results.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder="Search any game… (type 2+ letters)"
        role="combobox"
        aria-expanded={open}
        aria-controls="game-search-listbox"
        className="w-full border-2 border-bean bg-vanilla px-3 py-2 font-body text-sm text-bean shadow-pressed placeholder:text-darkgreen-faint focus:outline-none"
      />

      {loading && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-pixel text-[9px] uppercase text-darkgreen">
          …
        </span>
      )}

      {open && results.length > 0 && (
        <ul
          id="game-search-listbox"
          role="listbox"
          className="retro-scroll absolute z-30 mt-1 max-h-72 w-full overflow-y-auto border-2 border-bean bg-vanilla shadow-window-lg"
        >
          {results.map((g, i) => (
            <li key={`${g.slug}-${g.rawgId ?? "fx"}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(g)}
                className={`flex w-full items-center gap-2 px-2 py-1.5 text-left ${
                  i === active ? "bg-vanilla-deep/50" : "hover:bg-vanilla-soft"
                }`}
              >
                {g.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={g.coverUrl}
                    alt=""
                    loading="lazy"
                    className="h-9 w-9 shrink-0 border border-bean object-cover"
                  />
                ) : (
                  <span className="h-9 w-9 shrink-0 border border-bean bg-vanilla-deep" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-sm font-semibold text-bean">
                    {g.title}
                  </span>
                  <span className="block truncate font-mono text-[10px] text-darkgreen">
                    {g.year ?? "—"}
                    {g.genres.length > 0 ? ` · ${g.genres.slice(0, 2).join(", ")}` : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {open && !loading && query.trim().length >= 2 && results.length === 0 && (
        <div className="absolute z-30 mt-1 w-full border-2 border-bean bg-vanilla px-3 py-2 shadow-window">
          <span className="font-mono text-xs text-darkgreen">
            No games found for “{query}”.
          </span>
        </div>
      )}
    </div>
  );
}
