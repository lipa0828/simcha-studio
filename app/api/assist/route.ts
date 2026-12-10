import { NextResponse } from "next/server";
import { assistCard } from "@/lib/card-assist";
import { assistAllowed, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many card requests. Wait a few minutes and try again." }, { status: 429 });
  }
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 12_000) return NextResponse.json({ error: "That request is too large." }, { status: 413 });
  const body = (await request.json().catch(() => null)) as { templateId?: unknown; message?: unknown; state?: unknown } | null;
  if (!body || typeof body.message !== "string") return NextResponse.json({ error: "Write a short request." }, { status: 400 });
  if (body.message.length > 400) return NextResponse.json({ error: "Keep the request under 400 characters." }, { status: 400 });
  const templateId = typeof body.templateId === "string" ? body.templateId : "";
  if (!/^[a-z0-9-]{3,64}$/.test(templateId)) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  try {
    const result = await assistCard(templateId, body.message, body.state ?? {});
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The helper failed.";
    return NextResponse.json({ reply: message, patch: null, refused: false, configured: true }, { status: 502 });
  }
}
