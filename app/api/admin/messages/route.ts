import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { dataDir } from "@/lib/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const file = path.join(dataDir(), "messages.json");
  if (!fs.existsSync(file)) return NextResponse.json({ messages: [] });
  const messages = JSON.parse(fs.readFileSync(file, "utf8")) as unknown[];
  return NextResponse.json({ messages });
}
