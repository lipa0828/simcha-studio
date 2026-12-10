import { NextResponse } from "next/server";
import { getVideoJob } from "@/lib/video/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = getVideoJob(id);
  if (!job) return NextResponse.json({ error: "This video expired. Try again." }, { status: 404 });
  return NextResponse.json({
    status: job.status,
    progress: job.progress,
    phase: job.phase,
    error: job.error || null,
  });
}
