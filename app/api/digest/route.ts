import { NextResponse } from "next/server";
import { conversationsSince, insightsFor } from "@/lib/conversations";
import { digestAuthorized } from "@/lib/digest-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!digestAuthorized(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Sign-in required." }, { status: 401 });
  }
  const since = new URL(request.url).searchParams.get("since") || "1970-01-01T00:00:00.000Z";
  if (Number.isNaN(Date.parse(since))) return NextResponse.json({ error: "since must be an ISO date." }, { status: 400 });
  const conversations = conversationsSince(since);
  const response = NextResponse.json({
    since,
    generatedAt: new Date().toISOString(),
    conversations,
    insights: insightsFor(conversations),
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
