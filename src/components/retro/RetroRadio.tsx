"use client";

import { useId } from "react";
import type { InputHTMLAttributes } from "react";

interface RetroRadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function RetroRadio({ label, className = "", ...props }: RetroRadioProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={`group inline-flex min-h-10 cursor-pointer select-none items-center gap-2.5 ${className}`}
    >
      <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-bean bg-vanilla shadow-bevel group-active:shadow-pressed">
        <input id={id} type="radio" className="peer sr-only" {...props} />
        <span
          aria-hidden="true"
          className="h-2.5 w-2.5 rounded-full bg-bloodred opacity-0 shadow-[1px_1px_0_rgba(49,15,16,0.4)] transition-opacity peer-checked:opacity-100"
        />
      </span>
      <span className="font-body text-sm text-bean">{label}</span>
    </label>
  );
}
