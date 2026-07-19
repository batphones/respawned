"use client";

import { useId } from "react";
import type { InputHTMLAttributes } from "react";

interface RetroCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export function RetroCheckbox({
  label,
  className = "",
  ...props
}: RetroCheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={`group inline-flex min-h-10 cursor-pointer select-none items-center gap-2.5 ${className}`}
    >
      <span className="relative inline-flex h-5 w-5 items-center justify-center border-2 border-bean bg-vanilla shadow-bevel group-active:shadow-pressed">
        <input id={id} type="checkbox" className="peer sr-only" {...props} />
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className="h-3.5 w-3.5 opacity-0 transition-opacity peer-checked:opacity-100"
        >
          <path
            d="M1.5 6.5 4.5 9.5 10.5 2.5"
            fill="none"
            stroke="#74070D"
            strokeWidth="2.5"
            strokeLinecap="square"
          />
        </svg>
      </span>
      <span className="font-body text-sm text-bean">{label}</span>
    </label>
  );
}
