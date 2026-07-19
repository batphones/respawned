// Pixel-art floppy disk used by RatingControl. Drawn on a 16x16 grid with
// crisp edges; `fill` mode controls full / half / empty rendering.
export function FloppyIcon({
  mode,
  className = "",
}: {
  mode: "full" | "half" | "empty";
  className?: string;
}) {
  const body = mode === "empty" ? "#E4D094" : "#74070D";
  const outline = "#310F10";
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
    >
      {mode === "half" && (
        <defs>
          <clipPath id="floppy-half">
            <rect x="0" y="0" width="8" height="16" />
          </clipPath>
        </defs>
      )}
      {/* Empty base (always drawn; full/half painted on top) */}
      <g>
        <path d="M1 1 H13 L15 3 V15 H1 Z" fill="#E4D094" stroke={outline} strokeWidth="1" />
        <rect x="4" y="1.5" width="7" height="4.5" fill="#F3E3B2" stroke={outline} strokeWidth="0.75" />
        <rect x="8.5" y="2.25" width="1.75" height="3" fill={outline} />
        <rect x="3.5" y="8.5" width="9" height="5.5" fill="#F3E3B2" stroke={outline} strokeWidth="0.75" />
        <rect x="4.75" y="10" width="6.5" height="0.9" fill="#8F8F6E" />
        <rect x="4.75" y="12" width="6.5" height="0.9" fill="#8F8F6E" />
      </g>
      {mode !== "empty" && (
        <g clipPath={mode === "half" ? "url(#floppy-half)" : undefined}>
          <path d="M1 1 H13 L15 3 V15 H1 Z" fill={body} stroke={outline} strokeWidth="1" />
          <rect x="4" y="1.5" width="7" height="4.5" fill="#F3E3B2" stroke={outline} strokeWidth="0.75" />
          <rect x="8.5" y="2.25" width="1.75" height="3" fill={outline} />
          <rect x="3.5" y="8.5" width="9" height="5.5" fill="#F3E3B2" stroke={outline} strokeWidth="0.75" />
          <rect x="4.75" y="10" width="6.5" height="0.9" fill={body} />
          <rect x="4.75" y="12" width="6.5" height="0.9" fill={body} />
        </g>
      )}
    </svg>
  );
}
