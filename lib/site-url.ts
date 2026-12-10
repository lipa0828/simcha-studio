const DEFAULT_SITE_URL = "https://simcha.autopilotlabs.dev";

/** Read env at runtime. Bracket access keeps Next from inlining NEXT_PUBLIC_* at build time. */
function readEnv(name: string): string | undefined {
  const value = process.env[name];
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

/**
 * Canonical public origin for absolute Open Graph and Twitter URLs.
 * SITE_URL wins, then NEXT_PUBLIC_SITE_URL, then the production domain.
 */
export function getSiteUrl(): string {
  const raw = readEnv("SITE_URL") || readEnv("NEXT_PUBLIC_SITE_URL") || DEFAULT_SITE_URL;
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withProtocol).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}
