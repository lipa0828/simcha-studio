import fs from "fs";
import { NextResponse } from "next/server";
import { enabledTrackFile, mimeFor } from "@/lib/music-library";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return NextResponse.json({ error: "Unknown track." }, { status: 404 });
  const found = enabledTrackFile(id);
  if (!found) return NextResponse.json({ error: "Unknown track." }, { status: 404 });
  const bytes = fs.readFileSync(found.file);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mimeFor(found.track.ext),
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=3600",
      "Accept-Ranges": "bytes",
    },
  });
}
