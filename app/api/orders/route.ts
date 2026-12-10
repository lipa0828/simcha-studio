import { NextResponse } from "next/server";
import { createOrder } from "@/lib/print-orders";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { templateId?: string; quantity?: number; paper?: string; method?: string; phone?: string; note?: string } | null;
  if (!body || !getTemplate(String(body.templateId || ""))) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  const order = createOrder({
    templateId: String(body.templateId),
    quantity: Number(body.quantity || 1),
    paper: String(body.paper || "card"),
    method: String(body.method || "pickup"),
    phone: String(body.phone || ""),
    note: body.note,
  });
  if (!order) return NextResponse.json({ error: "Add a phone number so we can confirm the order." }, { status: 400 });
  return NextResponse.json({ ok: true, id: order.id });
}
