import { NextResponse } from "next/server";
import { findBundleByEmail } from "@/lib/saved-cards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const bundle = findBundleByEmail(String(body?.email || ""));
  if (!bundle) return NextResponse.json({ error: "No saved card for that email yet." }, { status: 404 });
  return NextResponse.json({ path: `/mine/${bundle.token}` });
}
