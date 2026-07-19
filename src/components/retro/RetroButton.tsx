import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "default" | "primary" | "ghost";

const base =
  "inline-flex min-h-10 items-center justify-center gap-2 border-2 border-bean px-4 py-1.5 font-body text-sm font-medium " +
  "shadow-bevel transition-[transform,box-shadow] active:translate-x-[1px] active:translate-y-[1px] active:shadow-pressed " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  default: "bg-vanilla text-bean hover:bg-vanilla-soft",
  primary: "bg-bloodred text-vanilla hover:bg-bloodred-bright",
  ghost: "border-darkgreen bg-transparent text-darkgreen hover:bg-vanilla-deep/40",
};

interface RetroButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function RetroButton({
  variant = "default",
  className = "",
  children,
  ...props
}: RetroButtonProps) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function RetroLinkButton({
  href,
  variant = "default",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
