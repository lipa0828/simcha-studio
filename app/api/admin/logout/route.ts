import { NextResponse } from "next/server";
import { clearSessionCookie, guardAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response, request);
  return response;
}
