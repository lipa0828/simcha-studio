import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const ADMIN_COOKIE = "simcha_admin";
const SESSION_SECONDS = 60 * 60 * 12;

type Session = { exp: number; csrf: string };

function password(): string {
  return process.env.ADMIN_PASSWORD || "";
}

function sessionKey(): Buffer {
  return crypto.createHash("sha256").update(`simcha-studio-session-v2\0${password()}`).digest();
}

export function passwordsMatch(given: string): boolean {
  const expected = password();
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(`simcha-admin\0${given}`).digest();
  const b = crypto.createHash("sha256").update(`simcha-admin\0${expected}`).digest();
  return crypto.timingSafeEqual(a, b);
}

function sign(session: Session): string {
  const body = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = crypto.createHmac("sha256", sessionKey()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token: string): Session | null {
  const expectedPassword = password();
  if (!expectedPassword || !token) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", sessionKey()).update(body).digest("base64url");
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<Session>;
    if (!parsed || typeof parsed.exp !== "number" || typeof parsed.csrf !== "string") return null;
    if (parsed.exp < Date.now()) return null;
    if (!/^[A-Za-z0-9_-]{20,128}$/.test(parsed.csrf)) return null;
    return { exp: parsed.exp, csrf: parsed.csrf };
  } catch {
    return null;
  }
}

export function issueSession(): { token: string; csrf: string; maxAge: number } {
  const csrf = crypto.randomBytes(32).toString("base64url");
  const exp = Date.now() + SESSION_SECONDS * 1000;
  return { token: sign({ exp, csrf }), csrf, maxAge: SESSION_SECONDS };
}

export async function readSession(): Promise<Session | null> {
  if (!password()) return null;
  const jar = await cookies();
  return verify(jar.get(ADMIN_COOKIE)?.value || "");
}

export function csrfMatches(expected: string, header: string): boolean {
  const a = crypto.createHash("sha256").update(expected).digest();
  const b = crypto.createHash("sha256").update(header).digest();
  return crypto.timingSafeEqual(a, b);
}

export function cookieSecure(request: Request): boolean {
  const proto = (request.headers.get("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
  if (proto === "https") return true;
  if (proto === "http") return false;
  return process.env.NODE_ENV === "production";
}

export function setSessionCookie(response: NextResponse, request: Request, token: string, maxAge: number): void {
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(request),
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}

export function clearSessionCookie(response: NextResponse, request: Request): void {
  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    secure: cookieSecure(request),
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function guardAdmin(request: Request, options?: { mutate?: boolean }): Promise<NextResponse | null> {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (options?.mutate) {
    const header = request.headers.get("x-csrf-token") || "";
    if (!csrfMatches(session.csrf, header)) {
      return NextResponse.json({ error: "Refresh the desk and try again." }, { status: 403 });
    }
  }
  return null;
}

export async function currentCsrf(): Promise<string | null> {
  const session = await readSession();
  return session?.csrf || null;
}
