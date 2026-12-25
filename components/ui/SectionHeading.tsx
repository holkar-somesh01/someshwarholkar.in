interface SectionHeadingProps {
  readonly id?: string;
  readonly eyebrow?: string;
  readonly title: string;
  readonly accentWord?: string;
  readonly description?: string;
  readonly className?: string;
}

/**
 * Shared semantic section heading primitive matching the approved portfolio
 * typography (Satoshi Variable 900 display + subtle muted description).
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  accentWord,
  description,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={className}>
      {eyebrow && (
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-[1.5px] w-8 bg-accent" />
          <p className="text-sm font-medium text-foreground/85 sm:text-base">
            {eyebrow}
          </p>
        </div>
      )}

      <h2
        id={id}
        className={`type-section text-foreground ${eyebrow ? "mt-3" : ""}`}
      >
        {title}
        {accentWord ? (
          <>
            {" "}
            <span className="text-accent">{accentWord}</span>
          </>
        ) : null}
      </h2>

      {description && (
        <p className="type-body mt-3 max-w-[56ch] text-muted">{description}</p>
      )}
    </div>
  );
}
