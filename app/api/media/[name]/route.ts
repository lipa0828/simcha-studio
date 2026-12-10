import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { dataDir } from "@/lib/paths";
import { getAllTemplates } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const types: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-z0-9-]{3,64}\.(png|jpe?g|webp)$/i.test(name)) return new NextResponse("Not found", { status: 404 });
  const uploads = path.resolve(dataDir(), "uploads");
  const file = path.resolve(uploads, name);
  if (!file.startsWith(uploads + path.sep) || !fs.existsSync(file)) return new NextResponse("Not found", { status: 404 });
  const published = getAllTemplates().some((template) => template.art.kind === "photo" && template.art.src === `/api/media/${name}`);
  if (!published) return new NextResponse("Not found", { status: 404 });
  const ext = path.extname(name).toLowerCase();
  const body = fs.readFileSync(file);
  return new NextResponse(body, {
    headers: { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control": "public, max-age=86400" },
  });
}
