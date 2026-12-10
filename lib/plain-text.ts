/** Drop markup and control characters from text that will be stored or shown on a card. */
export function plainText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/javascript\s*:/gi, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, max);
}
