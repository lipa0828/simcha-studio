export function Logo({ className = "logo-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="10" width="52" height="44" rx="14" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M18 40 V28c0-6 5-10 14-10s14 4 14 10v12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 18v22" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="46" cy="18" r="3.2" fill="currentColor" />
    </svg>
  );
}
