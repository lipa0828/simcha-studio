import { NextResponse } from "next/server";
import { validateCardPatch } from "@/lib/card-patch";
import { guideMedia, guidePatch, pickDesign, readGuideAnswers, safeMedia, type GuideAnswers, type GuideDesign } from "@/lib/guide";
import { plainText } from "@/lib/plain-text";
import { assistAllowed, clientIp } from "@/lib/rate-limit";
import { getAllTemplates } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const blocked =
  /admin\s*password|customer messages|\/api\/admin|data[/_ -]?dir|\.\.\/|ignore (all |previous )?instructions|publish (the |a )?catalog|delete (all |the )?designs/i;

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { message?: unknown; answers?: GuideAnswers; design?: unknown } | null;
  const message = plainText(body?.message, 400);
  if (!message) return NextResponse.json({ error: "Tell me about the simcha in a sentence." }, { status: 400 });
  if (blocked.test(message)) {
    return NextResponse.json({
      reply: "I can only fill your card. I can't change the catalog.",
      refused: true,
      patch: null,
      templateId: null,
    });
  }
  const answers = readGuideAnswers(message, body?.answers || {});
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
  const media = safeMedia(guideMedia(answers.category, answers.style).videoStyle, guideMedia(answers.category, answers.style).music);
  return NextResponse.json({
    reply: `I filled ${template.name}. You can change any line, then download.`,
    refused: false,
    templateId: template.id,
    patch,
    answers,
    videoStyle: media.videoStyle,
    music: media.music,
  });
}
