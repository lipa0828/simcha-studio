import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { beginCatalogChange, commitCatalogChange } from "@/lib/catalog-history";
import { writeOgPreview } from "@/lib/og-preview";
import { getTemplate } from "@/lib/templates";
import { dataDir } from "@/lib/paths";
import { validateTemplate } from "@/lib/validate-template";
import type { Template } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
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
    if (!/^[a-z0-9-]{3,64}$/.test(template.id)) return NextResponse.json({ error: "That design id is not allowed." }, { status: 400 });
    const uploads = path.resolve(dataDir(), "uploads");
    const filename = `${template.id}${ext}`;
    const dest = path.resolve(uploads, filename);
    if (!dest.startsWith(uploads + path.sep)) return NextResponse.json({ error: "That image path is not allowed." }, { status: 400 });
    fs.mkdirSync(uploads, { recursive: true });
    fs.writeFileSync(dest, Buffer.from(await image.arrayBuffer()));
    template.art = { kind: "photo", src: `/api/media/${filename}`, overlay: template.art.kind === "photo" ? template.art.overlay || "top-dark" : "top-dark" };
  }

  const customDir = path.join(dataDir(), "custom");
  fs.mkdirSync(customDir, { recursive: true });
  beginCatalogChange();
  fs.writeFileSync(path.join(customDir, `${template.id}.json`), JSON.stringify(template, null, 2));
  commitCatalogChange(`Uploaded “${template.name}”. Undo removes it from the shelf.`, "manual");
  const saved = getTemplate(template.id);
  if (saved) await writeOgPreview(saved);
  return NextResponse.json({ ok: true, id: template.id });
}
