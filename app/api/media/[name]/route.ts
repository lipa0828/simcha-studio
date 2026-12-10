import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { dataDir } from "@/lib/paths";

export const runtime = "nodejs";

const types: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const safe = path.basename(name);
  const file = path.join(dataDir(), "uploads", safe);
  if (!file.startsWith(path.join(dataDir(), "uploads")) || !fs.existsSync(file)) {
    return new NextResponse("Not found", { status: 404 });
  }
  const ext = path.extname(safe).toLowerCase();
  const body = fs.readFileSync(file);
  return new NextResponse(body, {
    headers: { "Content-Type": types[ext] || "application/octet-stream", "Cache-Control": "public, max-age=86400" },
  });
}
