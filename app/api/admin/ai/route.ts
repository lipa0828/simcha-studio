import { NextResponse } from "next/server";
import { currentCsrf, guardAdmin } from "@/lib/auth";
import { writeOgPreview } from "@/lib/og-preview";
import { getTemplate } from "@/lib/templates";
import {
  assistantState,
  cancelDelete,
  chat,
  confirmDelete,
  createIdea,
  discardDraft,
  publishDraft,
  restoreVersion,
  suggestFromCustomers,
  undoLast,
  unhide,
} from "@/lib/design-studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  const response = NextResponse.json({ ...assistantState(), csrf: await currentCsrf() });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { action?: string; message?: string; id?: string; ideaId?: string } | null;
  const action = body?.action || "chat";
  if (action === "chat") return NextResponse.json(await chat(String(body?.message || "")));
  if (action === "ideas") return NextResponse.json(await suggestFromCustomers());
  if (action === "create-idea") return NextResponse.json(await createIdea(String(body?.ideaId || "")));
  if (action === "publish") {
    const id = String(body?.id || "");
    const result = publishDraft(id);
    const template = getTemplate(id);
    if (template && !result.error) await writeOgPreview(template);
    return NextResponse.json(result);
  }
  if (action === "discard") return NextResponse.json(discardDraft(String(body?.id || "")));
  if (action === "confirm-delete") return NextResponse.json(confirmDelete(String(body?.id || "")));
  if (action === "cancel-delete") return NextResponse.json(cancelDelete(String(body?.id || "")));
  if (action === "unhide") return NextResponse.json(unhide(String(body?.id || "")));
  if (action === "undo") return NextResponse.json(undoLast());
  if (action === "restore") return NextResponse.json(restoreVersion(String(body?.id || "")));
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
