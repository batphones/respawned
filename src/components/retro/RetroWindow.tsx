import type { ReactNode } from "react";

interface RetroWindowProps {
  title: string;
  children: ReactNode;
  /** Optional Silkscreen label on the right of the title bar, e.g. "FILE_02 //" */
  code?: string;
  className?: string;
  barClassName?: string;
  /** Use the profile-skin bar color instead of the default bloodred */
  skinned?: boolean;
  as?: "div" | "section" | "article" | "aside";
}

function ControlDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-2.5 w-2.5 border border-bean/70 bg-vanilla shadow-bevel ${className ?? ""}`}
    />
  );
}

export function RetroWindow({
  title,
  children,
  code,
  className = "",
  barClassName = "",
  skinned = false,
  as: Tag = "div",
}: RetroWindowProps) {
  return (
    <Tag
      className={`border-2 border-bean bg-vanilla shadow-window ${className}`}
    >
      <div
        className={`flex items-center gap-2 border-b-2 border-bean px-2 py-1.5 text-vanilla ${
          skinned ? "bg-skin-bar" : "bg-bloodred"
        } ${barClassName}`}
      >
        <ControlDot />
        <ControlDot className="hidden sm:inline-block" />
        <span className="mx-1 hidden h-3 flex-1 bg-titlebar-lines sm:block" />
        <h2 className="min-w-0 flex-1 truncate font-display text-sm font-semibold tracking-wide sm:flex-none sm:text-base">
          {title}
        </h2>
        <span className="mx-1 hidden h-3 flex-1 bg-titlebar-lines sm:block" />
        {code && (
          <span className="font-pixel text-[10px] uppercase tracking-wider opacity-90">
            {code}
          </span>
        )}
        <ControlDot />
      </div>
      <div className="p-4">{children}</div>
    </Tag>
  );
}
