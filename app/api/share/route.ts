import { NextResponse } from "next/server";
import { saveShare } from "@/lib/share-file";
import { getSiteUrl } from "@/lib/site-url";
import { getTemplate } from "@/lib/templates";
import { assistAllowed, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many shares. Wait a few minutes." }, { status: 429 });
  }
  const form = await request.formData();
  const upload = form.get("file");
  const templateId = String(form.get("templateId") || "");
  const phone = String(form.get("phone") || "").replace(/\D/g, "").slice(0, 15);
  if (!(upload instanceof File)) return NextResponse.json({ error: "Attach the card file." }, { status: 400 });
  if (!getTemplate(templateId)) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
  const saved = await saveShare(upload, templateId);
  if (!saved) return NextResponse.json({ error: "Use a PNG, PDF, or MP4 under 20 MB." }, { status: 400 });
  const page = `${getSiteUrl()}/share/${saved.id}`;
  const text = encodeURIComponent(`A card from Simcha Studio: ${page}`);
  const whatsapp = phone.length >= 8 ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
  return NextResponse.json({ id: saved.id, url: page, whatsapp });
}
