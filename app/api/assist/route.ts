import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { assistCard } from "@/lib/card-assist";
import { patchIsEmpty } from "@/lib/card-patch";
import { startConversation } from "@/lib/conversations";
import { assistAllowed, clientIp } from "@/lib/rate-limit";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many card requests. Wait a few minutes and try again." }, { status: 429 });
  }
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 1_500_000) return NextResponse.json({ error: "That request is too large." }, { status: 413 });
  const body = (await request.json().catch(() => null)) as { templateId?: unknown; message?: unknown; state?: unknown; test?: unknown; image?: unknown } | null;
  const ownerTest = body?.test === true && Boolean(await readSession());
  if (!body || typeof body.message !== "string") return NextResponse.json({ error: "Write a short request." }, { status: 400 });
  if (body.message.length > 400) return NextResponse.json({ error: "Keep the request under 400 characters." }, { status: 400 });
  const templateId = typeof body.templateId === "string" ? body.templateId : "";
  if (!/^[a-z0-9-]{3,64}$/.test(templateId)) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  try {
    const locale = /(?:^|;\s*)simcha_lang=yi(?:;|$)/.test(request.headers.get("cookie") || "") ? "yi" : "en";
    const result = await assistCard(templateId, body.message, body.state ?? {}, locale, typeof body.image === "string" ? body.image : undefined);
    const template = getTemplate(templateId);
    const conversationId = startConversation({
      page: "editor",
      templateId,
      category: template?.category,
      style: template?.style,
      user: body.message,
      assistant: result.reply,
      refused: result.refused,
      outcome: !result.refused && result.patch && !patchIsEmpty(result.patch) ? "card-made" : undefined,
      test: ownerTest,
    });
    return NextResponse.json({ ...result, conversationId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The helper failed.";
    return NextResponse.json({ reply: message, patch: null, refused: false, configured: true }, { status: 502 });
  }
}
