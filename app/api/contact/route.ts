import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { dataDir } from "@/lib/paths";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, string> | null;
  if (!body) return NextResponse.json({ error: "Missing message." }, { status: 400 });
  if (String(body.company || "").trim()) return NextResponse.json({ ok: true });

  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 160);
  const message = String(body.message || "").trim().slice(0, 4000);
  if (!name || !email || !message || !email.includes("@")) {
    return NextResponse.json({ error: "Name, email, and a message are required." }, { status: 400 });
  }

  const entry = {
    id: randomUUID(),
    at: new Date().toISOString(),
    name,
    email,
    phone: String(body.phone || "").trim().slice(0, 40),
    simcha: String(body.simcha || "").trim().slice(0, 80),
    message,
  };
  const dir = dataDir();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "messages.json");
  const existing = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as unknown[]) : [];
  existing.unshift(entry);
  fs.writeFileSync(file, JSON.stringify(existing.slice(0, 500), null, 2));
  return NextResponse.json({ ok: true });
}
