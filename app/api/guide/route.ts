import { NextResponse } from "next/server";
import { validateCardPatch } from "@/lib/card-patch";
import { encodeCardLink } from "@/lib/card-link";
import { extractGuideAnswers, guideMedia, guideNusach, guidePatch, pickDesign, safeMedia, type GuideAnswers, type GuideDesign } from "@/lib/guide";
import { isNonCardIntent } from "@/lib/card-assist";
import { plainText } from "@/lib/plain-text";
import { assistAllowed, clientIp } from "@/lib/rate-limit";
import { getAllTemplates } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { message?: unknown; answers?: GuideAnswers; design?: unknown } | null;
  const message = plainText(body?.message, 400);
  if (!message) return NextResponse.json({ error: "Tell me about the simcha in a sentence." }, { status: 400 });
  if (isNonCardIntent(message)) {
    return NextResponse.json({
      reply: "I can only fill your card. I can't change the catalog.",
      refused: true,
      patch: null,
      templateId: null,
    });
  }
  const extracted = await extractGuideAnswers(message, body?.answers || {});
  const answers = extracted.answers;
  const designs: GuideDesign[] = getAllTemplates().map((template) => ({
    id: template.id,
    name: template.name,
    category: template.category,
    style: template.style,
    art: template.art.kind,
  }));
  const locked = typeof body?.design === "string" ? body.design : "";
  const chosen = pickDesign(designs, answers, /^[a-z0-9-]{3,64}$/.test(locked) ? locked : undefined);
  if (!chosen) return NextResponse.json({ reply: "Pick a simcha and I'll fill a card.", patch: null, templateId: null, refused: false });
  const template = getAllTemplates().find((item) => item.id === chosen.id);
  if (!template) return NextResponse.json({ reply: "That design is not available.", patch: null, templateId: null, refused: true });
  const patch = validateCardPatch(template, guidePatch(template.fields, answers));
  const media = safeMedia(guideMedia(answers.category || template.category, answers.style).videoStyle, guideMedia(answers.category || template.category, answers.style).music);
  const editorPath = `/editor/${template.id}?d=${encodeCardLink({
    values: patch.values || {},
    nusach: patch.nusach || guideNusach(answers.language),
    overrides: patch.overrides,
    videoStyle: media.videoStyle,
    music: media.music,
  })}`;
  const reply = extracted.reask
    ? "Send the names, the parsha, and the time in Hebrew letters. I kept only the words you wrote in Hebrew."
    : `I filled ${template.name}. You can change any line, then download.`;
  return NextResponse.json({
    reply,
    reask: extracted.reask,
    refused: false,
    templateId: template.id,
    patch,
    answers,
    editorPath,
    videoStyle: media.videoStyle,
    music: media.music,
  });
}
