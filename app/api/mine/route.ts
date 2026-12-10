import { NextResponse } from "next/server";
import { saveBundle } from "@/lib/saved-cards";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; cards?: { templateId?: string; name?: string; state?: unknown }[] } | null;
  const cards = (body?.cards || []).filter((card) => card && getTemplate(String(card.templateId || "")));
  if (!cards.length) return NextResponse.json({ error: "Nothing to save yet." }, { status: 400 });
  const bundle = saveBundle(String(body?.email || ""), cards.map((card) => ({ templateId: String(card.templateId), name: card.name, state: card.state })));
  return NextResponse.json({ path: `/mine/${bundle.token}` });
}
