import { NextResponse } from "next/server";
import { aiMockEnabled, assistantReady } from "@/lib/ai";
import { currentCsrf, guardAdmin } from "@/lib/auth";
import { beginCatalogChange, commitCatalogChange } from "@/lib/catalog-history";
import { conversationsSince, insightsFor } from "@/lib/conversations";
import { chat } from "@/lib/design-studio";
import { buildTemplate, slugId } from "@/lib/design-build";
import { deleteNote, proposeNotes, readNotes, updateNote } from "@/lib/learned-notes";
import { loadTemplates } from "@/lib/templates";
import { readDrafts, writeDraft } from "@/lib/studio-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function payload() {
  const conversations = conversationsSince("1970-01-01T00:00:00.000Z");
  return { conversations, insights: insightsFor(conversations), notes: readNotes() };
}

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  const response = NextResponse.json({ ...payload(), csrf: await currentCsrf() });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function POST(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as {
    action?: string;
    id?: string;
    text?: string;
    title?: string;
    brief?: string;
    category?: string;
    q?: string;
  } | null;
  const action = body?.action || "";
  if (action === "propose") {
    beginCatalogChange();
    proposeNotes(conversationsSince("1970-01-01T00:00:00.000Z"));
    commitCatalogChange("Proposed notes from customer questions.", "manual");
    return NextResponse.json(payload());
  }
  if (action === "approve" || action === "edit") {
    beginCatalogChange();
    const note = updateNote(String(body?.id || ""), {
      status: action === "approve" ? "approved" : undefined,
      text: action === "edit" ? body?.text : undefined,
    });
    if (!note) return NextResponse.json({ error: "Unknown note." }, { status: 404 });
    commitCatalogChange(action === "approve" ? "Approved a learned note." : "Edited a learned note.", "manual");
    return NextResponse.json(payload());
  }
  if (action === "delete-note") {
    beginCatalogChange();
    if (!deleteNote(String(body?.id || ""))) return NextResponse.json({ error: "Unknown note." }, { status: 404 });
    commitCatalogChange("Deleted a learned note.", "manual");
    return NextResponse.json(payload());
  }
  if (action === "draft") {
    const category = String(body?.category || "");
    const title = String(body?.title || "Customer request").slice(0, 70);
    const brief = String(body?.brief || "").slice(0, 400);
    if (assistantReady() && !aiMockEnabled()) {
      const before = new Set(readDrafts().map((draft) => draft.id));
      const state = await chat(
        `Create one unpublished draft from this customer suggestion. Category: ${category}. Name: ${title}. ${brief} Use one create action, a panel background, and preset navy-gold. Do not publish.`,
      );
      const created = state.drafts.find((draft) => !before.has(draft.id));
      if (created) return NextResponse.json({ ok: true, id: created.id });
    }
    const taken = new Set(loadTemplates().map((template) => template.id));
    for (const draft of readDrafts()) taken.add(draft.id);
    const id = slugId(category, title, taken);
    const template = buildTemplate({ category, name: title, preset: "navy-gold" }, id);
    if (!template) return NextResponse.json({ error: "That shelf is not one we have." }, { status: 400 });
    beginCatalogChange();
    writeDraft({ id: template.id, template, summary: brief || "From a customer question. Not on the site until you publish.", at: new Date().toISOString() });
    commitCatalogChange(`Drafted “${template.name}” from a customer question.`, "ai");
    return NextResponse.json({ ok: true, id: template.id });
  }
  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
