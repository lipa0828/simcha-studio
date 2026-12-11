import fs from "fs";
import path from "path";
import { categoryLabel, leafCategories, occasionCategories } from "./categories";
import {
  PANEL_PRESETS,
  buildTemplate,
  isPreset,
  knownFont,
  normalizePreset,
  slugId,
  type PanelPreset,
  type WordingPatch,
} from "./design-build";
import {
  aiConfig,
  aiMockEnabled,
  assistantReady,
  baseHost,
  completeChat,
  generateBackground,
  systemPrompt,
} from "./ai";
import { beginCatalogChange, canUndoCatalog, catalogHistory, commitCatalogChange, restoreCatalog, undoCatalog } from "./catalog-history";
import { dataDir } from "./paths";
import { plainText } from "./plain-text";
import { loadTemplates } from "./templates";
import type { Template } from "./types";
import { validateTemplate } from "./validate-template";
import type { AssistantState, DesignIdea, DraftRecord } from "./assistant-types";
import {
  pushUndo,
  readDraft,
  readDrafts,
  readState,
  removeCustomTemplate,
  removeDraft,
  writeCustomTemplate,
  writeDraft,
  writeState,
  type StudioState,
} from "./studio-store";

type RawAction = {
  op?: string;
  count?: number;
  category?: string;
  name?: string;
  preset?: string;
  background?: string;
  photoPrompt?: string;
  wording?: WordingPatch;
  font?: string;
  color?: string;
  match?: string;
  ideas?: { title?: string; brief?: string; category?: string; preset?: string }[];
};

const categories = new Set([...leafCategories, ...occasionCategories].map((category) => category.slug));

const categoryHints: { slug: string; words: string[] }[] = [
  { slug: "shalom-zachor", words: ["shalom zachor", "shalom-zachor", "שלום זכר"] },
  { slug: "vach-nacht", words: ["vach nacht", "vach-nacht", "וואך נאכט"] },
  { slug: "bris", words: ["bris", "ברית"] },
  { slug: "pidyon-haben", words: ["pidyon", "פדיון"] },
  { slug: "kiddush", words: ["kiddush", "it's a girl", "its a girl", "קידוש"] },
  { slug: "upsherin", words: ["upsherin", "אפשערן"] },
  { slug: "bar-mitzvah", words: ["bar mitzvah", "bar-mitzvah", "בר מצוה"] },
  { slug: "tenoyim", words: ["tenoyim", "תנאים"] },
  { slug: "vort", words: ["vort", "ווארט"] },
  { slug: "lchaim", words: ["l'chaim", "lchaim", "לחיים"] },
  { slug: "bavarfen", words: ["bavarfen", "aufruf", "אויפרוף"] },
  { slug: "wedding", words: ["wedding", "chuppah", "חתונה"] },
  { slug: "sheva-brachos", words: ["sheva brachos", "sheva", "שבע ברכות"] },
  { slug: "chanukah", words: ["chanukah", "hanukkah", "חנוכה"] },
  { slug: "purim", words: ["purim", "פורים"] },
  { slug: "yom-tov", words: ["yom tov", "yom-tov", "יום טוב"] },
];

const colorHints: { token: string; words: string[] }[] = [
  { token: "plum", words: ["purple", "plum", "סגול"] },
  { token: "navy", words: ["navy"] },
  { token: "blush", words: ["blush", "pink", "rose"] },
  { token: "emerald", words: ["emerald", "green"] },
  { token: "ivory", words: ["ivory", "cream"] },
  { token: "parchment", words: ["parchment"] },
  { token: "torn", words: ["torn", "slate"] },
  { token: "gold", words: ["gold", "זהב"] },
];

function presetOf(template: Template): string {
  return template.art.kind === "panel" ? template.art.preset : "";
}

function hintCategories(query: string): string[] {
  const hay = query.toLowerCase();
  return categoryHints.filter((hint) => hint.words.some((word) => hay.includes(word))).map((hint) => hint.slug);
}

function hintColors(query: string): string[] {
  const hay = query.toLowerCase();
  return colorHints.filter((hint) => hint.words.some((word) => hay.includes(word))).map((hint) => hint.token);
}

function colorHit(template: Template, token: string): boolean {
  const preset = presetOf(template);
  const name = template.name.toLowerCase();
  if (token === "gold") return preset.includes("gold") || name.includes("gold");
  if (token === "plum") return preset.includes("plum") || name.includes("plum");
  if (token === "navy") return preset.includes("navy") || name.includes("navy");
  if (token === "blush") return preset.includes("blush") || name.includes("blush");
  if (token === "emerald") return preset.includes("emerald") || name.includes("emerald");
  if (token === "ivory") return preset.includes("ivory") || name.includes("ivory");
  if (token === "parchment") return preset.includes("parchment") || name.includes("parchment");
  return preset.includes("torn") || name.includes("torn") || name.includes("slate");
}

export function findDesigns(query: string, templates: Template[]): { matches: Template[]; ambiguous: boolean } {
  const q = query.trim();
  if (!q) return { matches: [], ambiguous: false };
  const exactId = templates.filter((template) => template.id.toLowerCase() === q.toLowerCase());
  if (exactId.length === 1) return { matches: exactId, ambiguous: false };
  const exactName = templates.filter((template) => template.name.toLowerCase() === q.toLowerCase());
  if (exactName.length === 1) return { matches: exactName, ambiguous: false };
  if (exactName.length > 1) return { matches: exactName, ambiguous: true };

  const wantedCategories = hintCategories(q);
  const wantedColors = hintColors(q);
  let pool = templates;
  if (wantedCategories.length) pool = pool.filter((template) => wantedCategories.includes(template.category));
  if (wantedColors.length) pool = pool.filter((template) => wantedColors.every((token) => colorHit(template, token)));
  if (pool.length === 1) {
    const only = pool[0];
    const hay = q.toLowerCase();
    const named = hay.includes(only.id.toLowerCase()) || hay.includes(only.name.toLowerCase());
    if (!named) return { matches: pool, ambiguous: true };
    return { matches: pool, ambiguous: false };
  }
  if (pool.length === 0) return { matches: [], ambiguous: false };
  return { matches: pool.slice(0, 5), ambiguous: true };
}

function customerNotes(): string {
  try {
    const file = path.join(dataDir(), "messages.json");
    if (!fs.existsSync(file)) return "No customer messages yet.";
    const messages = JSON.parse(fs.readFileSync(file, "utf8")) as { simcha?: string; message?: string; name?: string }[];
    if (!Array.isArray(messages) || messages.length === 0) return "No customer messages yet.";
    return messages
      .slice(0, 20)
      .map((message) => `- ${message.simcha || "General"} (${message.name || "someone"}): ${String(message.message || "").slice(0, 400)}`)
      .join("\n");
  } catch {
    return "Customer messages could not be read.";
  }
}

function catalogText(templates: Template[], state: StudioState): string {
  return templates
    .map((template) => {
      const look = template.art.kind === "panel" ? template.art.preset : "photo";
      const flag = state.deleted[template.id] ? "deleted" : state.hidden[template.id] ? "hidden" : "live";
      return `${template.id} | ${template.name} | ${template.category} | ${look} | ${flag}`;
    })
    .join("\n");
}

function parseModel(text: string): { reply: string; actions: RawAction[] } {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) return { reply: text.slice(0, 700), actions: [] };
  const parsed = JSON.parse(text.slice(start, end + 1)) as { reply?: unknown; actions?: unknown };
  const actions = Array.isArray(parsed.actions) ? (parsed.actions as RawAction[]) : [];
  return { reply: typeof parsed.reply === "string" ? parsed.reply.slice(0, 1200) : "", actions: actions.slice(0, 8) };
}

function takenIds(templates: Template[]): Set<string> {
  const ids = new Set(templates.map((template) => template.id));
  for (const draft of readDrafts()) ids.add(draft.id);
  return ids;
}

async function maybePhoto(id: string, prompt: string, notes: string[]): Promise<string | undefined> {
  const cfg = aiConfig();
  if (!cfg.imageModel) {
    notes.push("No AI_IMAGE_MODEL is set, so this draft uses an original panel instead of a generated photograph.");
    return undefined;
  }
  try {
    const image = await generateBackground(prompt || "A quiet original still life in ivory and gold, with no lettering.");
    if (!image) {
      notes.push("Image generation did not return a picture, so this draft uses an original panel.");
      return undefined;
    }
    const ext = image[0] === 0x89 && image[1] === 0x50 ? "png" : "jpg";
    const filename = `${id}.${ext}`;
    if (!/^[a-z0-9-]{3,64}\.(png|jpg)$/.test(filename)) {
      notes.push("The picture could not be stored, so this draft uses an original panel.");
      return undefined;
    }
    const uploads = path.resolve(dataDir(), "uploads");
    const dest = path.resolve(uploads, filename);
    if (!dest.startsWith(uploads + path.sep)) return undefined;
    fs.mkdirSync(uploads, { recursive: true });
    fs.writeFileSync(dest, image);
    return `/api/media/${filename}`;
  } catch {
    notes.push("Image generation failed, so this draft uses an original panel.");
    return undefined;
  }
}

function rememberDraft(template: Template, summary: string, baseId?: string): DraftRecord {
  const checked = validateTemplate(template);
  if (!checked.ok) throw new Error(checked.error);
  const draft: DraftRecord = { id: checked.template.id, template: checked.template, summary, baseId, at: new Date().toISOString() };
  writeDraft(draft);
  return draft;
}

async function applyCreate(action: RawAction, templates: Template[], notes: string[]): Promise<string[]> {
  const category = String(action.category || "");
  if (!categories.has(category)) {
    notes.push(`I don't have a shelf called "${category || "blank"}".`);
    return [];
  }
  const count = Math.min(6, Math.max(1, Number(action.count) || 1));
  const start = normalizePreset(action.preset);
  const names: string[] = [];
  const taken = takenIds(templates);
  for (let index = 0; index < count; index += 1) {
    const preset = PANEL_PRESETS[(PANEL_PRESETS.indexOf(start) + index) % PANEL_PRESETS.length] as PanelPreset;
    const baseName = plainText(action.name, 70) || `${categoryLabel(category)} ${preset}`;
    const name = count > 1 ? `${baseName} ${index + 1}` : baseName;
    const id = slugId(category, name, taken);
    taken.add(id);
    const wantPhoto = String(action.background || "panel") === "photo";
    const photoSrc = wantPhoto ? await maybePhoto(id, String(action.photoPrompt || ""), notes) : undefined;
    const template = buildTemplate(
      {
        category,
        name,
        preset: photoSrc ? preset : preset,
        font: action.font,
        color: action.color,
        wording: action.wording,
        photoSrc,
      },
      id,
    );
    if (!template) {
      notes.push(`Could not build a ${category} card.`);
      continue;
    }
    rememberDraft(template, "Preview only. Publish to put it on the site.", undefined);
    names.push(template.name);
  }
  return names;
}

function applyWording(template: Template, wording: WordingPatch | undefined): Template {
  if (!wording) return template;
  const blocks = template.blocks.map((block) => {
    const patch = wording[block.id];
    if (!patch) return block;
    if (typeof patch === "string") {
      const text = plainText(patch, 800);
      return { ...block, nusach: { chassidish: text, ashkenaz: text, short: text, yi: text } };
    }
    return {
      ...block,
      nusach: {
        chassidish: typeof patch.chassidish === "string" ? plainText(patch.chassidish, 800) : block.nusach.chassidish,
        ashkenaz: typeof patch.ashkenaz === "string" ? plainText(patch.ashkenaz, 800) : block.nusach.ashkenaz,
        short: typeof patch.short === "string" ? plainText(patch.short, 800) : block.nusach.short,
        yi: typeof patch.yi === "string" ? plainText(patch.yi, 800) : block.nusach.yi,
      },
    };
  });
  return { ...template, blocks };
}

function applyEdit(action: RawAction, templates: Template[], notes: string[]): string | null {
  const found = findDesigns(String(action.match || action.name || ""), templates);
  if (found.ambiguous || found.matches.length !== 1) {
    notes.push(describeMiss(String(action.match || ""), found.matches));
    return null;
  }
  let template = structuredClone(found.matches[0]) as Template;
  if (action.preset) {
    const preset = normalizePreset(action.preset);
    template = {
      ...template,
      style: preset === "parchment" ? "parchment" : preset === "torn-slate" ? "torn" : "formal",
      art: { kind: "panel", preset, overlay: "none" },
    };
  }
  const font = knownFont(action.font);
  const color = /^#[0-9a-fA-F]{6}$/.test(action.color || "") ? action.color : "";
  if (font || color) {
    template = {
      ...template,
      blocks: template.blocks.map((block) => ({
        ...block,
        font: font && (block.id === "title" || block.id === "body") ? font : block.font,
        color: color && block.id === "title" ? color : block.color,
      })),
    };
  }
  if (action.name) template = { ...template, name: plainText(action.name, 80) || template.name };
  template = applyWording(template, action.wording);
  rememberDraft(template, `Edited “${found.matches[0].name}”. The live card stays as it is until you publish.`, template.id);
  return template.name;
}

function describeMiss(query: string, matches: Template[]): string {
  if (matches.length === 0) return `I couldn't find a design for “${query.trim()}”.`;
  const list = matches.map((template) => `${template.name} (${categoryLabel(template.category)})`).join(", ");
  return `“${query.trim()}” matches more than one card: ${list}. Tell me the exact name.`;
}

function applyHide(action: RawAction, templates: Template[], state: StudioState, notes: string[]): void {
  const found = findDesigns(String(action.match || ""), templates);
  if (found.ambiguous || found.matches.length !== 1) {
    notes.push(describeMiss(String(action.match || ""), found.matches));
    return;
  }
  const template = found.matches[0];
  if (state.hidden[template.id] || state.deleted[template.id]) {
    notes.push(`${template.name} is already off the shelf.`);
    return;
  }
  const custom = fs.existsSync(path.join(dataDir(), "custom", `${template.id}.json`));
  state.hidden[template.id] = { at: new Date().toISOString(), origin: custom ? "custom" : "builtin", template };
  pushUndo(state, { type: "hide", id: template.id });
  notes.push(`Hid ${template.name}. Undo puts it back.`);
}

function applyDeleteRequest(action: RawAction, templates: Template[], state: StudioState, notes: string[]): void {
  const found = findDesigns(String(action.match || ""), templates);
  if (found.ambiguous || found.matches.length !== 1) {
    notes.push(describeMiss(String(action.match || ""), found.matches));
    return;
  }
  const template = found.matches[0];
  state.pendingDeletes = state.pendingDeletes.filter((item) => item.id !== template.id);
  state.pendingDeletes.unshift({ id: template.id, name: template.name, at: new Date().toISOString() });
  notes.push(`Permanent delete needs a confirm for ${template.name}. It is not deleted yet.`);
}

function applyIdeas(action: RawAction, state: StudioState): void {
  const ideas: DesignIdea[] = [];
  for (const idea of action.ideas || []) {
    const category = String(idea.category || "");
    if (!categories.has(category)) continue;
    const title = String(idea.title || "New design").slice(0, 80);
    ideas.push({
      id: slugId(category, title, new Set(ideas.map((item) => item.id))),
      title,
      brief: String(idea.brief || "").slice(0, 400),
      category,
      preset: isPreset(String(idea.preset || "")) ? String(idea.preset) : normalizePreset(idea.preset),
      at: new Date().toISOString(),
    });
  }
  if (ideas.length) state.ideas = ideas.slice(0, 6);
}

async function applyActions(actions: RawAction[], notes: string[]): Promise<void> {
  beginCatalogChange();
  const state = readState();
  const templates = loadTemplates();
  for (const action of actions) {
    const op = String(action.op || "");
    if (op === "create") {
      const names = await applyCreate(action, templates, notes);
      if (names.length) notes.push(`Drafted ${names.join(", ")}. Publish when you want ${names.length === 1 ? "it" : "them"} on the site.`);
    } else if (op === "edit") {
      const name = applyEdit(action, templates, notes);
      if (name) notes.push(`Drafted an edit of ${name}. The live card is unchanged until you publish.`);
    } else if (op === "hide") {
      applyHide(action, templates, state, notes);
    } else if (op === "delete") {
      applyDeleteRequest(action, templates, state, notes);
    } else if (op === "ideas") {
      applyIdeas(action, state);
      notes.push("Suggestions are under Ideas. Create this makes a preview, not a live card.");
    }
  }
  writeState(state);
  commitCatalogChange(notes.filter(Boolean).join(" ") || "Updated the catalog", "ai");
}

function missingKeyMessage(): string {
  return "No AI key is set. Add AI_API_KEY on the server. AI_BASE_URL defaults to https://api.openai.com/v1 and AI_MODEL defaults to gpt-4o-mini. Uploads and messages still work.";
}

async function runModel(userText: string): Promise<{ reply: string; notes: string[] }> {
  const state = readState();
  const templates = loadTemplates();
  const history = state.chat.slice(-8).map((turn) => ({ role: turn.role, content: turn.content }));
  const user = [`Designs:\n${catalogText(templates, state)}`, userText].join("\n\n");
  const text = await completeChat([{ role: "system", content: systemPrompt() }, ...history, { role: "user", content: user }]);
  let parsed: { reply: string; actions: RawAction[] };
  try {
    parsed = parseModel(text);
  } catch {
    return { reply: "The model replied, but not in a shape I could apply. Try the request in one sentence.", notes: [] };
  }
  const notes: string[] = [];
  await applyActions(parsed.actions, notes);
  const reply = [parsed.reply, ...notes].filter(Boolean).join("\n");
  return { reply: reply || "Done.", notes };
}

function rememberChat(user: string, assistant: string): void {
  const state = readState();
  const at = new Date().toISOString();
  state.chat.push({ role: "user", content: user.slice(0, 2000), at });
  state.chat.push({ role: "assistant", content: assistant.slice(0, 2000), at });
  state.chat = state.chat.slice(-40);
  writeState(state);
}

export function assistantState(): AssistantState {
  const cfg = aiConfig();
  const state = readState();
  const templates = loadTemplates();
  const byId = new Map(templates.map((template) => [template.id, template]));
  return {
    configured: assistantReady(),
    mock: aiMockEnabled(),
    model: cfg.model,
    baseHost: baseHost(),
    imageModel: cfg.imageModel,
    chat: state.chat,
    drafts: readDrafts(),
    hidden: Object.keys(state.hidden).map((id) => {
      const template = state.hidden[id].template || byId.get(id);
      return { id, name: template?.name || id, category: template?.category || "" };
    }),
    pendingDeletes: state.pendingDeletes,
    ideas: state.ideas,
    undoCount: canUndoCatalog() ? 1 : 0,
    history: catalogHistory(),
  };
}

export async function chat(message: string): Promise<AssistantState & { error?: string }> {
  const text = message.trim();
  if (!text) return { ...assistantState(), error: "Write a request first." };
  if (!assistantReady()) {
    rememberChat(text, missingKeyMessage());
    return { ...assistantState(), error: missingKeyMessage() };
  }
  try {
    const result = await runModel(text.slice(0, 2000));
    rememberChat(text, result.reply);
    return assistantState();
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "The assistant failed.";
    rememberChat(text, messageText);
    return { ...assistantState(), error: messageText };
  }
}

export async function suggestFromCustomers(): Promise<AssistantState & { error?: string }> {
  const display = "What are customers asking for?";
  if (!assistantReady()) return chat(display);
  try {
    const result = await runModel(`Suggest new designs from these customer requests. Return ideas only.\n${customerNotes()}`);
    rememberChat(display, result.reply);
    return assistantState();
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "The assistant failed.";
    rememberChat(display, messageText);
    return { ...assistantState(), error: messageText };
  }
}

export async function createIdea(ideaId: string): Promise<AssistantState & { error?: string }> {
  const state = readState();
  const idea = state.ideas.find((item) => item.id === ideaId);
  if (!idea) return { ...assistantState(), error: "That idea is no longer on the desk." };
  const templates = loadTemplates();
  const id = slugId(idea.category, idea.title, takenIds(templates));
  const template = buildTemplate({ category: idea.category, name: idea.title, preset: idea.preset }, id);
  if (!template) return { ...assistantState(), error: "That idea does not match a shelf." };
  beginCatalogChange();
  rememberDraft(template, idea.brief || "From a customer note. Publish to put it on the site.");
  commitCatalogChange(`Drafted “${idea.title}” from a customer idea. It is not on the site until you publish it.`, "ai");
  rememberChat(`Create this: ${idea.title}`, `Drafted “${idea.title}”. It is only a preview until you publish it.`);
  return assistantState();
}

export function publishDraft(id: string): AssistantState & { error?: string } {
  const draft = readDraft(id);
  if (!draft) return { ...assistantState(), error: "That preview is gone." };
  const checked = validateTemplate(draft.template);
  if (!checked.ok) return { ...assistantState(), error: checked.error };
  beginCatalogChange();
  const state = readState();
  const previous = readCustomFile(id);
  writeCustomTemplate(checked.template);
  delete state.hidden[id];
  delete state.deleted[id];
  state.pendingDeletes = state.pendingDeletes.filter((item) => item.id !== id);
  pushUndo(state, { type: "publish", id, previous, published: checked.template });
  writeState(state);
  removeDraft(id);
  commitCatalogChange(`Published “${checked.template.name}”. Undo takes it back off the shelf.`, "manual");
  return assistantState();
}

function readCustomFile(id: string): Template | null {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir(), "custom", `${id}.json`), "utf8")) as Template;
  } catch {
    return null;
  }
}

export function discardDraft(id: string): AssistantState {
  beginCatalogChange();
  removeDraft(id);
  commitCatalogChange(`Discarded the preview ${id}.`, "manual");
  return assistantState();
}

export function confirmDelete(id: string): AssistantState & { error?: string } {
  const state = readState();
  const pending = state.pendingDeletes.find((item) => item.id === id);
  if (!pending) return { ...assistantState(), error: "Nothing is waiting to be deleted." };
  const templates = loadTemplates();
  const live = templates.find((template) => template.id === id) || state.hidden[id]?.template;
  if (!live) return { ...assistantState(), error: "That design is already gone." };
  beginCatalogChange();
  const custom = Boolean(readCustomFile(id));
  state.deleted[id] = { at: new Date().toISOString(), origin: custom ? "custom" : "builtin", template: live };
  delete state.hidden[id];
  state.pendingDeletes = state.pendingDeletes.filter((item) => item.id !== id);
  removeCustomTemplate(id);
  removeDraft(id);
  pushUndo(state, { type: "delete", id });
  writeState(state);
  commitCatalogChange(`Moved “${live.name}” to the trash. Restore it from History.`, "manual");
  return assistantState();
}

export function cancelDelete(id: string): AssistantState {
  const state = readState();
  state.pendingDeletes = state.pendingDeletes.filter((item) => item.id !== id);
  writeState(state);
  return assistantState();
}

export function unhide(id: string): AssistantState {
  const state = readState();
  if (state.hidden[id]) {
    beginCatalogChange();
    const name = state.hidden[id].template?.name || id;
    delete state.hidden[id];
    writeState(state);
    commitCatalogChange(`Put “${name}” back on the shelf.`, "manual");
  }
  return assistantState();
}

export function undoLast(): AssistantState & { error?: string } {
  const result = undoCatalog();
  if (!result.ok) return { ...assistantState(), error: result.error };
  return assistantState();
}

export function restoreVersion(id: string): AssistantState & { error?: string } {
  const result = restoreCatalog(id);
  if (!result.ok) return { ...assistantState(), error: result.error };
  return assistantState();
}
