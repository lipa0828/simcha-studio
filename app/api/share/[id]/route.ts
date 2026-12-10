import fs from "fs";
import { NextResponse } from "next/server";
import { readShare, sweepShares } from "@/lib/share-file";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  sweepShares();
  const { id } = await params;
  const share = readShare(id);
  if (!share) return new NextResponse("Not found", { status: 404 });
  const body = fs.readFileSync(share.file);
  return new NextResponse(body, {
    headers: {
      "Content-Type": share.meta.mime,
      "Content-Disposition": `attachment; filename="${share.meta.filename}"`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
