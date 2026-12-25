export type SectionTransitionVariant = "none" | "gradient" | "edge-blend";

export type SectionTransitionEdge = "top" | "bottom";

interface SectionTransitionProps {
  readonly variant?: SectionTransitionVariant;
  readonly edge?: SectionTransitionEdge;
  readonly heightClassName?: string;
  readonly className?: string;
}

/**
 * Shared non-interactive section boundary transition layer for future sections.
 * Always sits below interactive foreground content with `pointer-events: none`.
 */
export function SectionTransition({
  variant = "gradient",
  edge = "bottom",
  heightClassName = "h-[60px] md:h-[90px] lg:h-[120px]",
  className = "",
}: SectionTransitionProps) {
  if (variant === "none") return null;

  const positionClass = edge === "top" ? "top-0" : "bottom-0";
  const direction = edge === "top" ? "to bottom" : "to top";

  const backgroundStyle =
    variant === "edge-blend"
      ? undefined
      : {
          background: `linear-gradient(${direction}, var(--bg) 0%, transparent 100%)`,
        };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 ${positionClass} ${heightClassName} z-[15] ${className}`}
      style={backgroundStyle}
    />
  );
}
