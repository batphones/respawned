"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { discoverBackdropFor } from "@/lib/genreThemes";

/**
 * Fixed, full-viewport ambient backdrop for the Discover page. Reads the
 * genre's `discoverBackdropFor` config (shared source of truth with the
 * shelf motifs), crossfades when the genre changes, adds a gentle
 * scroll parallax, and dims everything behind a scrim so foreground
 * cards and text keep WCAG-safe contrast. All motion is
 * transform/opacity/background-position based and disabled under
 * prefers-reduced-motion (globals.css kills the layer animations; the
 * parallax checks the media query itself).
 */

function Scene({ genre, fadeIn }: { genre: string; fadeIn: boolean }) {
  const spec = discoverBackdropFor(genre);
  // Initial scene renders opaque immediately; only scenes pushed by a
  // later genre switch fade in (crossfade over the previous scene).
  const [on, setOn] = useState(!fadeIn);
  useEffect(() => {
    if (!fadeIn) return;
    const raf = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(raf);
  }, [fadeIn]);
  return (
    <div
      className={`absolute inset-0 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}
      style={{ background: spec.bg }}
    >
      {spec.layers.map((layer: CSSProperties, i: number) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{ contain: "strict", ...layer }}
        />
      ))}
    </div>
  );
}

export function GenreBackdrop({ genre }: { genre: string }) {
  // Stack of at most two scenes: the old one stays fully opaque under
  // the new one fading in, then gets pruned — a smooth crossfade.
  const [stack, setStack] = useState([{ genre, key: 0 }]);
  const keyRef = useRef(0);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStack((s) =>
      s[s.length - 1].genre === genre
        ? s
        : [...s.slice(-1), { genre, key: ++keyRef.current }],
    );
    const prune = setTimeout(() => setStack((s) => s.slice(-1)), 800);
    return () => clearTimeout(prune);
  }, [genre]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (parallaxRef.current) {
          parallaxRef.current.style.transform = `translateY(${window.scrollY * -0.06}px)`;
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const scrim = discoverBackdropFor(genre).scrim;

  return (
    <div
      aria-hidden="true"
      data-gt-backdrop
      className="pointer-events-none fixed inset-0 overflow-hidden"
    >
      {/* oversized so the parallax shift never exposes an edge */}
      <div ref={parallaxRef} className="absolute inset-x-0 -bottom-[12%] top-0">
        {stack.map((s) => (
          <Scene key={s.key} genre={s.genre} fadeIn={s.key !== 0} />
        ))}
      </div>
      <div
        className="absolute inset-0 transition-[background] duration-700"
        style={{ background: scrim }}
      />
    </div>
  );
}
