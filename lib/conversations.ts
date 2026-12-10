import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

const RETENTION_MS = 180 * 24 * 60 * 60 * 1000;

export type ConvOutcome = "card-made" | "downloaded-png" | "downloaded-pdf" | "downloaded-video" | "abandoned" | "refused";

export type ConvEvent = {
  id: string;
  at: string;
  kind: "turn" | "outcome";
  page: "start" | "editor";
  templateId?: string;
  category?: string;
  style?: string;
  role?: "user" | "assistant";
  text?: string;
  refused?: boolean;
  outcome?: ConvOutcome;
  test?: boolean;
};

export type Conversation = {
  id: string;
  page: "start" | "editor";
  templateId: string;
  category: string;
  style: string;
  startedAt: string;
  updatedAt: string;
  outcome: ConvOutcome | "";
  turns: { at: string; role: "user" | "assistant"; text: string; refused: boolean }[];
  test?: boolean;
};

const OUTCOMES = new Set<ConvOutcome>(["card-made", "downloaded-png", "downloaded-pdf", "downloaded-video", "abandoned", "refused"]);

function logFile(): string {
  return path.join(dataDir(), "conversations", "log.jsonl");
}

function readEvents(): ConvEvent[] {
  const file = logFile();
  if (!fs.existsSync(file)) return [];
  const cutoff = Date.now() - RETENTION_MS;
  const events: ConvEvent[] = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    try {
      const event = JSON.parse(line) as ConvEvent;
      if (Date.parse(event.at) >= cutoff) events.push(event);
    } catch {
      // Skip a damaged line.
    }
  }
  return events;
}

function writeEvents(events: ConvEvent[]): void {
  const file = logFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, events.map((event) => JSON.stringify(event)).join("\n") + (events.length ? "\n" : ""));
}

export function appendConversation(event: ConvEvent): void {
  const kept = readEvents();
  kept.push(event);
  writeEvents(kept);
}

export function startConversation(input: {
  page: "start" | "editor";
  templateId?: string;
  category?: string;
  style?: string;
  user: string;
  assistant: string;
  refused: boolean;
  outcome?: ConvOutcome;
  test?: boolean;
}): string {
  const id = crypto.randomBytes(16).toString("hex");
  const at = new Date().toISOString();
  appendConversation({
    id,
    at,
    kind: "turn",
    page: input.page,
    templateId: input.templateId,
    category: input.category,
    style: input.style,
    role: "user",
    text: input.user.slice(0, 2000),
    test: input.test || undefined,
  });
  appendConversation({
    id,
    at,
    kind: "turn",
    page: input.page,
    templateId: input.templateId,
    category: input.category,
    style: input.style,
    role: "assistant",
    text: input.assistant.slice(0, 2000),
    refused: input.refused,
    outcome: input.refused ? "refused" : undefined,
    test: input.test || undefined,
  });
  const outcome = input.refused ? "refused" : input.outcome;
  if (outcome) {
    appendConversation({ id, at, kind: "outcome", page: input.page, templateId: input.templateId, category: input.category, style: input.style, outcome, test: input.test || undefined });
  }
  return id;
}

export function recordOutcome(id: string, outcome: string): boolean {
  if (!/^[a-f0-9]{32}$/.test(id) || !OUTCOMES.has(outcome as ConvOutcome)) return false;
  const events = readEvents();
  const prior = events.find((event) => event.id === id);
  if (!prior) return false;
  appendConversation({
    id,
    at: new Date().toISOString(),
    kind: "outcome",
    page: prior.page,
    templateId: prior.templateId,
    category: prior.category,
    style: prior.style,
    outcome: outcome as ConvOutcome,
  });
  return true;
}

export function conversationsSince(since: string): Conversation[] {
  const start = Date.parse(since);
  const from = Number.isNaN(start) ? 0 : start;
  const grouped = new Map<string, Conversation>();
  for (const event of readEvents()) {
    if (Date.parse(event.at) < from) continue;
    const current = grouped.get(event.id) || {
      id: event.id,
      page: event.page,
      templateId: event.templateId || "",
      category: event.category || "",
      style: event.style || "",
      startedAt: event.at,
      updatedAt: event.at,
      outcome: "" as ConvOutcome | "",
      turns: [],
      test: false,
    };
    current.updatedAt = event.at;
    if (event.templateId) current.templateId = event.templateId;
    if (event.category) current.category = event.category;
    if (event.style) current.style = event.style;
    if (event.kind === "turn" && event.role && event.text) {
      current.turns.push({ at: event.at, role: event.role, text: event.text, refused: Boolean(event.refused) });
    }
    if (event.test) current.test = true;
    if (event.outcome) current.outcome = event.outcome;
    if (!current.outcome && current.turns.some((turn) => turn.refused)) current.outcome = "refused";
    grouped.set(event.id, current);
  }
  return [...grouped.values()]
    .filter((conversation) => !conversation.test)
    .map(({ test: _test, ...conversation }) => ({
      ...conversation,
      outcome: conversation.outcome || "abandoned",
    }));
}

export type Insights = {
  simchaTypes: { category: string; count: number }[];
  styles: { style: string; count: number }[];
  designs: { templateId: string; count: number }[];
  unfulfilled: { id: string; text: string; reason: string }[];
  suggestions: { id: string; title: string; brief: string; category: string }[];
};

function tally<T extends string>(items: T[]): { key: T; count: number }[] {
  const map = new Map<T, number>();
  for (const item of items) map.set(item, (map.get(item) || 0) + 1);
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
}

export function insightsFor(conversations: Conversation[]): Insights {
  const simchaTypes = tally(conversations.map((item) => item.category).filter(Boolean)).map((item) => ({
    category: item.key,
    count: item.count,
  }));
  const styles = tally(conversations.map((item) => item.style).filter(Boolean)).map((item) => ({ style: item.key, count: item.count }));
  const designs = tally(conversations.map((item) => item.templateId).filter(Boolean)).map((item) => ({
    templateId: item.key,
    count: item.count,
  }));
  const unfulfilled = conversations
    .filter((item) => item.outcome === "refused" || item.turns.some((turn) => turn.refused))
    .slice(0, 20)
    .map((item) => ({
      id: item.id,
      text: item.turns.find((turn) => turn.role === "user")?.text || "",
      reason: "The helper refused this. It was not a change to one card.",
    }));
  const suggestions = simchaTypes.slice(0, 5).map((item) => ({
    id: `suggest-${item.category}`,
    title: `Another ${item.category} design`,
    brief: `Customers asked for ${item.category} ${item.count} time${item.count === 1 ? "" : "s"}. Add another original design for that shelf.`,
    category: item.category,
  }));
  for (const item of unfulfilled.slice(0, 3)) {
    suggestions.push({
      id: `suggest-gap-${item.id.slice(0, 8)}`,
      title: "Wording the helper could not fill",
      brief: `Look at this request and add wording or a design if the shelf cannot say it: ${item.text.slice(0, 180)}`,
      category: conversations.find((conversation) => conversation.id === item.id)?.category || "chanukah",
    });
  }
  return { simchaTypes, styles, designs, unfulfilled, suggestions };
}
