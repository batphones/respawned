"use client";

import { useState } from "react";
import { FloppyIcon } from "./FloppyIcon";

function modeFor(value: number, slot: number): "full" | "half" | "empty" {
  if (value >= slot) return "full";
  if (value >= slot - 0.5) return "half";
  return "empty";
}

/** Read-only rating display: five pixel floppies + numeric value. */
export function RatingDisplay({
  value,
  size = "md",
  showValue = true,
}: {
  value: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
}) {
  const px = { sm: "h-3.5 w-3.5", md: "h-[18px] w-[18px]", lg: "h-6 w-6" }[size];
  return (
    <span
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={`Rated ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((slot) => (
        <FloppyIcon key={slot} mode={modeFor(value, slot)} className={px} />
      ))}
      {showValue && (
        <span className="ml-1 font-mono text-xs text-darkgreen">
          {value.toFixed(1)}
        </span>
      )}
    </span>
  );
}

/**
 * Interactive 5-point rating in half-floppy increments.
 * Left half of each floppy = .5, right half = full point.
 */
export function RatingControl({
  value,
  onChange,
  name = "rating",
}: {
  value: number;
  onChange: (value: number) => void;
  name?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value;

  return (
    <div
      className="inline-flex items-center gap-1.5"
      role="radiogroup"
      aria-label="Rating out of 5"
      onMouseLeave={() => setHover(null)}
    >
      <input type="hidden" name={name} value={value} />
      {[1, 2, 3, 4, 5].map((slot) => (
        <span key={slot} className="relative inline-flex">
          <FloppyIcon mode={modeFor(shown, slot)} className="h-8 w-8" />
          {[slot - 0.5, slot].map((v, i) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={value === v}
              aria-label={`${v} out of 5`}
              onClick={() => onChange(v)}
              onMouseEnter={() => setHover(v)}
              onFocus={() => setHover(v)}
              onBlur={() => setHover(null)}
              className={`absolute top-0 h-full w-1/2 ${i === 0 ? "left-0" : "right-0"}`}
            />
          ))}
        </span>
      ))}
      <span className="ml-2 w-10 font-mono text-sm text-bloodred">
        {shown > 0 ? shown.toFixed(1) : "—"}
      </span>
    </div>
  );
}
