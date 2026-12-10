import { NextResponse } from "next/server";
import { ADMIN_COOKIE, tokenForPassword } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Set ADMIN_PASSWORD on the server before signing in." }, { status: 500 });
  }
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const token = tokenForPassword(String(body?.password || ""));
  if (!token) return NextResponse.json({ error: "That password does not match." }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
