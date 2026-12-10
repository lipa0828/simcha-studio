import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { dataDir } from "@/lib/paths";
import { validateTemplate } from "@/lib/validate-template";
import type { Template } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const form = await request.formData();
  const jsonFile = form.get("template");
  const image = form.get("image");
  if (!(jsonFile instanceof File)) return NextResponse.json({ error: "Attach a template JSON file." }, { status: 400 });
  if (jsonFile.size > 1_000_000) return NextResponse.json({ error: "JSON file is too large." }, { status: 400 });

  let parsed: unknown;
  try {
    parsed = JSON.parse(await jsonFile.text());
  } catch {
    return NextResponse.json({ error: "That file is not valid JSON." }, { status: 400 });
  }
  const result = validateTemplate(parsed);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  const template: Template = result.template;

  if (image instanceof File && image.size > 0) {
    if (image.size > 8_000_000) return NextResponse.json({ error: "Image must be under 8MB." }, { status: 400 });
    const type = image.type;
    const ext = type === "image/png" ? ".png" : type === "image/webp" ? ".webp" : type === "image/jpeg" ? ".jpg" : "";
    if (!ext) return NextResponse.json({ error: "Use a JPEG, PNG, or WebP image." }, { status: 400 });
    const uploads = path.join(dataDir(), "uploads");
    fs.mkdirSync(uploads, { recursive: true });
    const filename = `${template.id}${ext}`;
    fs.writeFileSync(path.join(uploads, filename), Buffer.from(await image.arrayBuffer()));
    template.art = { kind: "photo", src: `/api/media/${filename}`, overlay: template.art.kind === "photo" ? template.art.overlay || "top-dark" : "top-dark" };
  }

  const customDir = path.join(dataDir(), "custom");
  fs.mkdirSync(customDir, { recursive: true });
  fs.writeFileSync(path.join(customDir, `${template.id}.json`), JSON.stringify(template, null, 2));
  return NextResponse.json({ ok: true, id: template.id });
}
