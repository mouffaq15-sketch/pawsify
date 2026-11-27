export function Paw({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 90" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="50" cy="62" rx="24" ry="18" />
      <ellipse cx="22" cy="44" rx="9" ry="13" transform="rotate(-18 22 44)" />
      <ellipse cx="40" cy="28" rx="9" ry="13" transform="rotate(-6 40 28)" />
      <ellipse cx="61" cy="28" rx="9" ry="13" transform="rotate(6 61 28)" />
      <ellipse cx="79" cy="44" rx="9" ry="13" transform="rotate(18 79 44)" />
    </svg>
  );
}
