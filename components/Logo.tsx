export function Logo({ className = "logo-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="3.5" y="3.5" width="57" height="57" rx="16" fill="#fbf7f0" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M42 22.5c-1.6-3.4-6.2-5.2-11.2-3.6-6.4 2-8.6 7.2-5.2 10.6 3.2 3.2 11.4 3.4 13.2 6.8 1.8 3.6-1.2 8.2-8.4 8.6-5.4.3-10.2-2.2-12.2-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      <circle cx="46.5" cy="16.5" r="2.3" fill="#b08948" />
    </svg>
  );
}
