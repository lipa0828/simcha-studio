import { NextResponse } from "next/server";
import { assistAllowed, clientIp } from "@/lib/rate-limit";
import { suggestSoundtrack } from "@/lib/soundtrack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { templateId?: unknown; mood?: unknown } | null;
  const templateId = typeof body?.templateId === "string" ? body.templateId : "";
  if (!/^[a-z0-9-]{3,64}$/.test(templateId)) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  const mood = typeof body?.mood === "string" ? body.mood.slice(0, 80) : "";
  const result = await suggestSoundtrack(templateId, mood);
  return NextResponse.json(result);
}
