import { NextResponse } from "next/server";
import { generateBackground } from "@/lib/ai";
import { imageGenerationAllowed, imagePromptAllowed, saveCardMedia, sniffImage } from "@/lib/card-media";
import { clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("multipart/form-data")) {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a picture." }, { status: 400 });
    if (file.size > 4_000_000) return NextResponse.json({ error: "That picture is larger than 4 MB." }, { status: 413 });
    const bytes = Buffer.from(await file.arrayBuffer());
    if (!sniffImage(bytes)) return NextResponse.json({ error: "Use a JPEG, PNG, or WebP picture." }, { status: 400 });
    const saved = saveCardMedia(bytes);
    if (!saved) return NextResponse.json({ error: "That picture could not be stored." }, { status: 400 });
    return NextResponse.json(saved);
  }
  const body = (await request.json().catch(() => null)) as { prompt?: unknown } | null;
  const prompt = String(body?.prompt || "").trim();
  if (!imagePromptAllowed(prompt)) {
    return NextResponse.json({ error: "Describe a still life only: flowers, wine, gold, or a quiet room. No people and no faces." }, { status: 400 });
  }
  const gate = imageGenerationAllowed(clientIp(request));
  if (!gate.ok) return NextResponse.json({ error: gate.reason }, { status: 429 });
  const image = await generateBackground(`${prompt}. Tasteful, tznius, no people, no faces, no lettering.`);
  if (!image) return NextResponse.json({ error: "Picture generation is off until AI_IMAGE_MODEL is set." }, { status: 503 });
  const saved = saveCardMedia(image);
  if (!saved) return NextResponse.json({ error: "The picture came back in a shape we could not keep." }, { status: 502 });
  return NextResponse.json(saved);
}
