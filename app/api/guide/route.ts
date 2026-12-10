import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { validateCardPatch } from "@/lib/card-patch";
import { encodeCardLink } from "@/lib/card-link";
import { startConversation } from "@/lib/conversations";
import { approvedNotesPrompt } from "@/lib/learned-notes";
import { extractGuideAnswers, guideMedia, guideNusach, guidePatch, pickDesign, safeMedia, type GuideAnswers, type GuideDesign } from "@/lib/guide";
import { isCardTopic, isNonCardIntent, offTopicReply } from "@/lib/card-assist";
import { plainText } from "@/lib/plain-text";
import { assistAllowed, clientIp } from "@/lib/rate-limit";
import { getAllTemplates } from "@/lib/templates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!assistAllowed(clientIp(request))) {
    return NextResponse.json({ error: "Too many requests. Wait a few minutes." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as { message?: unknown; answers?: GuideAnswers; design?: unknown; test?: unknown } | null;
  const ownerTest = body?.test === true && Boolean(await readSession());
  const locale = /(?:^|;\s*)simcha_lang=yi(?:;|$)/.test(request.headers.get("cookie") || "") ? "yi" : "en";
  const message = plainText(body?.message, 400);
  if (!message) return NextResponse.json({ error: "Tell me about the simcha in a sentence." }, { status: 400 });
  if (!isCardTopic(message) && !body?.answers?.category) {
    const reply = offTopicReply(locale);
    const conversationId = startConversation({ page: "start", user: message, assistant: reply, refused: true, test: ownerTest });
    return NextResponse.json({ reply, refused: true, patch: null, templateId: null, editorPath: null, conversationId });
  }
  if (isNonCardIntent(message)) {
    const conversationId = startConversation({
      page: "start",
      user: message,
      assistant: "I can only fill your card. I can't change the catalog.",
      refused: true,
      test: ownerTest,
    });
    return NextResponse.json({
      reply: "I can only fill your card. I can't change the catalog.",
      refused: true,
      patch: null,
      templateId: null,
      conversationId,
    });
  }
  const extracted = await extractGuideAnswers(message, body?.answers || {}, approvedNotesPrompt());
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
  if (!chosen) {
    const conversationId = startConversation({
      page: "start",
      category: answers.category,
      style: answers.style,
      user: message,
      assistant: "Pick a simcha and I'll fill a card.",
      refused: false,
      test: ownerTest,
    });
    return NextResponse.json({ reply: "Pick a simcha and I'll fill a card.", patch: null, templateId: null, refused: false, conversationId });
  }
  const template = getAllTemplates().find((item) => item.id === chosen.id);
  if (!template) {
    const conversationId = startConversation({
      page: "start",
      user: message,
      assistant: "That design is not available.",
      refused: true,
      test: ownerTest,
    });
    return NextResponse.json({ reply: "That design is not available.", patch: null, templateId: null, refused: true, conversationId });
  }
  const patch = validateCardPatch(template, guidePatch(template.fields, answers));
  const media = safeMedia(guideMedia(answers.category || template.category, answers.style).videoStyle, guideMedia(answers.category || template.category, answers.style).music);
  const reply = extracted.reask
    ? "Send the names, the parsha, and the time in Hebrew letters. I kept only the words you wrote in Hebrew."
    : `I filled ${template.name}. You can change any line, then download.`;
  const conversationId = startConversation({
    page: "start",
    templateId: template.id,
    category: answers.category || template.category,
    style: answers.style || template.style,
    user: message,
    assistant: reply,
    refused: false,
    outcome: "card-made",
    test: ownerTest,
  });
  const editorPath = `/editor/${template.id}?d=${encodeCardLink({
    values: patch.values || {},
    nusach: patch.nusach || guideNusach(answers.language),
    overrides: patch.overrides,
    videoStyle: media.videoStyle,
    music: media.music,
    conversationId,
  })}`;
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
    conversationId,
  });
}
