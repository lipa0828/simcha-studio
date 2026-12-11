import fs from "fs";
import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { listTracks, mimeFor, trackFile } from "@/lib/music-library";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  const { id } = await context.params;
  const track = listTracks(false).find((item) => item.id === id);
  const file = track ? trackFile(track) : null;
  if (!track || !file) return NextResponse.json({ error: "Unknown track." }, { status: 404 });
  const bytes = fs.readFileSync(file);
  return new NextResponse(new Uint8Array(bytes), {
    headers: { "Content-Type": mimeFor(track.ext), "Cache-Control": "no-store" },
  });
}
