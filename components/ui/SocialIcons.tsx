interface IconProps {
  readonly className?: string;
}

export function LinkedInGlyph({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.5 17V10H6.2V17H8.5ZM7.35 8.95A1.32 1.32 0 1 0 7.35 6.3A1.32 1.32 0 0 0 7.35 8.95ZM18 17V13.1C18 11.02 16.88 9.85 15.1 9.85C13.9 9.85 13.2 10.5 12.88 11H12.85V10H10.65V17H12.95V13.5C12.95 12.55 13.15 11.65 14.3 11.65C15.45 11.65 15.7 12.7 15.7 13.55V17H18Z" />
    </svg>
  );
}

export function GitHubGlyph({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2A10 10 0 0 0 8.84 21.49C9.34 21.58 9.52 21.27 9.52 21.01V19.31C6.74 19.91 6.15 17.97 6.15 17.97C5.7 16.82 5.04 16.51 5.04 16.51C4.14 15.89 5.11 15.91 5.11 15.91C6.11 15.98 6.64 16.94 6.64 16.94C7.53 18.46 8.98 18.02 9.55 17.77C9.64 17.12 9.9 16.68 10.18 16.43C7.96 16.18 5.62 15.32 5.62 11.48C5.62 10.39 6.01 9.49 6.65 8.79C6.55 8.54 6.2 7.52 6.75 6.14C6.75 6.14 7.59 5.87 9.5 7.16A9.6 9.6 0 0 1 14.5 7.16C16.41 5.87 17.25 6.14 17.25 6.14C17.8 7.52 17.45 8.54 17.35 8.79C17.99 9.49 18.38 10.39 18.38 11.48C18.38 15.33 16.04 16.18 13.81 16.42C14.17 16.73 14.49 17.34 14.49 18.27V21.02C14.49 21.29 14.67 21.6 15.18 21.5A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export function InstagramGlyph({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
