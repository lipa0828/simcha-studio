import fs from "fs";
import { NextResponse } from "next/server";
import { getVideoJob } from "@/lib/video/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = getVideoJob(id);
  if (!job || job.status !== "done" || !job.file || !fs.existsSync(job.file)) {
    return NextResponse.json({ error: "The video is not ready." }, { status: 404 });
  }
  const data = fs.readFileSync(job.file);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(data.length),
      "Content-Disposition": `attachment; filename="${job.filename.replace(/"/g, "")}"`,
      "Cache-Control": "no-store",
    },
  });
}
