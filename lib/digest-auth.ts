import crypto from "crypto";

export function digestAuthorized(header: string | null): boolean {
  const expected = (process.env.DIGEST_TOKEN || "").trim();
  const given = (header || "").replace(/^Bearer\s+/i, "").trim();
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  const matches = crypto.timingSafeEqual(a, b);
  return Boolean(expected) && matches && given.length > 0;
}
