import { NextResponse } from "next/server";
import { recordOutcome } from "@/lib/conversations";
import { assistAllowed, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { id?: unknown; outcome?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  const outcome = typeof body?.outcome === "string" ? body.outcome : "";
  if (!recordOutcome(id, outcome)) return NextResponse.json({ error: "Unknown conversation." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
