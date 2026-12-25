"use client";

interface ShelfTooltipProps {
  id: string;
  label: string;
}

/**
 * Accessible theme-aware tooltip positioned strictly to the left of each shelf
 * item so it never clips past the right edge of the viewport.
 */
export function ShelfTooltip({ id, label }: ShelfTooltipProps) {
  return (
    <span
      id={id}
      role="tooltip"
      className="pointer-events-none invisible absolute right-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface/95 px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm backdrop-blur-[4px] transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 motion-reduce:transition-none"
    >
      {label}
    </span>
  );
}
