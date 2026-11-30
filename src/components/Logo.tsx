export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M31 32 L27 10 L47 24" />
      <path d="M65 32 L69 10 L49 24" />
      <circle cx="48" cy="46" r="26" />
      <path d="M48 61 C48 61 33 52 33 42 C33 36.8 38 33.4 42.5 33.4 C46 33.4 47.6 35.7 48 37.6 C48.4 35.7 50 33.4 53.5 33.4 C58 33.4 63 36.8 63 42 C63 52 48 61 48 61 Z" />
      <g fill="currentColor" stroke="none">
        <ellipse cx="48" cy="49" rx="4.4" ry="3.2" />
        <circle cx="44.4" cy="44.6" r="1.7" />
        <circle cx="48" cy="43.8" r="1.7" />
        <circle cx="51.6" cy="44.6" r="1.7" />
      </g>
    </svg>
  );
}

export function Logo({ variant = "stacked" }: { variant?: "stacked" | "inline" }) {
  if (variant === "inline") {
    return (
      <span className="inline-flex items-center gap-3">
        <LogoMark className="h-11 w-11 text-primary" />
        <span className="flex flex-col leading-none">
          <span className="text-xl font-extrabold tracking-wide text-primary">PAWSIFY</span>
          <span className="mt-1 text-[11px] font-medium text-muted">متجر طعام القطط</span>
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-center leading-none">
      <LogoMark className="h-14 w-14 text-primary" />
      <span className="mt-1 text-base font-extrabold tracking-[0.18em] text-primary">PAWSIFY</span>
    </span>
  );
}
