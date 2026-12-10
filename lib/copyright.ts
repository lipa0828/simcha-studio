/** Isaac asked for 2026 until the calendar moves on, then 2026–that year. */
export function copyrightYear(year = new Date().getFullYear()): string {
  if (year <= 2026) return "2026";
  return `2026–${year}`;
}

export function rightsLine(locale: string | undefined): string {
  if (locale === "yi" || locale === "he") return "כל הזכויות שמורות";
  return "All rights reserved";
}
