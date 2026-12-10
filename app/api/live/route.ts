import { NextResponse } from "next/server";
import { createLivePage } from "@/lib/live-pages";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { templateId?: string; state?: unknown; when?: string; time?: string; address?: string } | null;
  const template = getTemplate(String(body?.templateId || ""));
  if (!template || !body) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  const values = body.state && typeof body.state === "object" ? (body.state as { values?: Record<string, string> }).values || {} : {};
  const page = createLivePage({
    templateId: template.id,
    state: body.state,
    when: body.when || values.hebrewDate || values.parsha || "",
    time: body.time || values.time || "",
    address: body.address || values.address || "",
  });
  return NextResponse.json({ id: page.id, ownerKey: page.ownerKey, path: `/s/${page.id}`, ownerPath: `/s/${page.id}?key=${page.ownerKey}` });
}
