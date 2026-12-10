import fs from "fs";
import { NextResponse } from "next/server";
import { ogFilePath } from "@/lib/og-preview";
import { getTemplate } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const template = getTemplate(id);
  const file = template ? ogFilePath(template.id) : null;
  if (!file || !fs.existsSync(file)) return new NextResponse("Not found", { status: 404 });
  const body = fs.readFileSync(file);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
