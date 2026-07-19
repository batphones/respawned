import Link from "next/link";

/** Monospace pill for genre/mood tags. Links to filtered discover/search. */
export function GenreChip({
  label,
  href,
  tone = "outline",
}: {
  label: string;
  href?: string;
  tone?: "outline" | "solid" | "mood";
}) {
  const tones = {
    outline:
      "border-darkgreen text-darkgreen hover:bg-darkgreen hover:text-vanilla",
    solid: "border-bloodred bg-bloodred text-vanilla hover:bg-bloodred-bright",
    mood: "border-darkgreen-faint text-darkgreen-soft hover:border-darkgreen hover:text-darkgreen",
  } as const;
  const cls = `inline-flex items-center border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide transition-colors ${tones[tone]}`;

  if (href) {
    return (
      <Link href={href} className={cls}>
        {label}
      </Link>
    );
  }
  return <span className={cls}>{label}</span>;
}
