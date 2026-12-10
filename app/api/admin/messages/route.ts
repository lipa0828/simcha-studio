import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { currentCsrf, guardAdmin } from "@/lib/auth";
import { dataDir } from "@/lib/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  const file = path.join(dataDir(), "messages.json");
  const messages = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as unknown[]) : [];
  const response = NextResponse.json({ messages, csrf: await currentCsrf() });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
