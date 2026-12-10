import { NextResponse } from "next/server";
import { getLivePage } from "@/lib/live-pages";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = getLivePage(id);
  if (!page) return new NextResponse("Not found", { status: 404 });
  const template = getTemplate(page.templateId);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Simcha Studio//EN",
    "BEGIN:VEVENT",
    `UID:${page.id}@simcha.studio`,
    `DTSTAMP:${stamp}`,
    `SUMMARY:${(template?.name || "Simcha").replace(/[\n,]/g, " ")}`,
    `DESCRIPTION:${[page.when, page.time].filter(Boolean).join(" · ").replace(/[\n,]/g, " ")}`,
    `LOCATION:${page.address.replace(/[\n,]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return new NextResponse(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="${page.id}.ics"` },
  });
}
