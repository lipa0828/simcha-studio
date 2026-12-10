import { NextResponse } from "next/server";
import { issueSession, passwordsMatch, setSessionCookie } from "@/lib/auth";
import { clientIp, loginDelayMs, loginLocked, noteLoginFailure, noteLoginSuccess } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Set ADMIN_PASSWORD on the server before signing in." }, { status: 500 });
  }
  const ip = clientIp(request);
  if (loginLocked(ip)) {
    return NextResponse.json({ error: "Too many tries. Wait fifteen minutes." }, { status: 429 });
  }
  const delay = loginDelayMs();
  if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  const given = String(body?.password || "").slice(0, 200);
  if (!passwordsMatch(given)) {
    noteLoginFailure(ip);
    return NextResponse.json({ error: "That password does not match." }, { status: 401 });
  }
  noteLoginSuccess(ip);
  const session = issueSession();
  const response = NextResponse.json({ ok: true, csrf: session.csrf });
  response.headers.set("Cache-Control", "no-store");
  setSessionCookie(response, request, session.token, session.maxAge);
  return response;
}
