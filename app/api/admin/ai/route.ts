import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import {
  assistantState,
  cancelDelete,
  chat,
  confirmDelete,
  createIdea,
  discardDraft,
  publishDraft,
  suggestFromCustomers,
  undoLast,
  unhide,
} from "@/lib/design-studio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function guard() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  return null;
}

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  return NextResponse.json(assistantState());
}

export async function POST(request: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { action?: string; message?: string; id?: string; ideaId?: string } | null;
  const action = body?.action || "chat";
  if (action === "chat") return NextResponse.json(await chat(String(body?.message || "")));
  if (action === "ideas") return NextResponse.json(await suggestFromCustomers());
  if (action === "create-idea") return NextResponse.json(await createIdea(String(body?.ideaId || "")));
  if (action === "publish") return NextResponse.json(publishDraft(String(body?.id || "")));
  if (action === "discard") return NextResponse.json(discardDraft(String(body?.id || "")));
  if (action === "confirm-delete") return NextResponse.json(confirmDelete(String(body?.id || "")));
  if (action === "cancel-delete") return NextResponse.json(cancelDelete(String(body?.id || "")));
  if (action === "unhide") return NextResponse.json(unhide(String(body?.id || "")));
  if (action === "undo") return NextResponse.json(undoLast());
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
