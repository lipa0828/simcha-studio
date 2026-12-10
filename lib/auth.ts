import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "simcha_admin";

function expectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return crypto.createHmac("sha256", password).update("simcha-studio-admin-v1").digest("hex");
}

export function tokenForPassword(password: string): string | null {
  const expected = expectedToken();
  if (!expected || !process.env.ADMIN_PASSWORD) return null;
  const given = crypto.createHmac("sha256", process.env.ADMIN_PASSWORD).update("simcha-studio-admin-v1").digest("hex");
  const passwordOk =
    password.length === process.env.ADMIN_PASSWORD.length &&
    crypto.timingSafeEqual(Buffer.from(password), Buffer.from(process.env.ADMIN_PASSWORD));
  if (!passwordOk) {
    // Compare the hmac too so the response time stays similar when the length matches.
    crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
    return null;
  }
  return given;
}

export async function isAdmin(): Promise<boolean> {
  const expected = expectedToken();
  if (!expected) return false;
  const jar = await cookies();
  const got = jar.get(ADMIN_COOKIE)?.value || "";
  if (got.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}
