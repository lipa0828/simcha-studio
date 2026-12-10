import { NextResponse } from "next/server";
import { addRsvp, addWish, hideWish } from "@/lib/live-pages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { action?: string; name?: string; text?: string; count?: number; wishId?: string; key?: string } | null;
  if (body?.action === "wish") {
    const wish = addWish(id, String(body.name || ""), String(body.text || ""));
    if (!wish) return NextResponse.json({ error: "Write a short wish, with no links." }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "rsvp") {
    const rsvp = addRsvp(id, String(body.name || ""), Number(body.count || 1));
    if (!rsvp) return NextResponse.json({ error: "That page is gone." }, { status: 404 });
    return NextResponse.json({ ok: true });
  }
  if (body?.action === "hide") {
    if (!hideWish(id, String(body.wishId || ""), String(body.key || ""))) return NextResponse.json({ error: "Only the owner can hide a wish." }, { status: 403 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
