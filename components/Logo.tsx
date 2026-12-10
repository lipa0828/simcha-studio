export function Logo({ className = "logo-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M9 21.2V14.2c0-3.9 3.1-6.4 7-6.4s7 2.5 7 6.4v7" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="M16 8.2v13" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
