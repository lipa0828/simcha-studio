import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getLivePage } from "@/lib/live-pages";
import { getSiteUrl } from "@/lib/site-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getLivePage(id)) return new NextResponse("Not found", { status: 404 });
  const svg = await QRCode.toString(`${getSiteUrl()}/s/${id}`, { type: "svg", margin: 1, color: { dark: "#1c1a17", light: "#fffdf8" } });
  return new NextResponse(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
