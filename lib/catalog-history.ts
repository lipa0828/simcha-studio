import crypto from "crypto";
import fs from "fs";
import path from "path";
import { readNotes, writeNotes, type LearnedNote } from "./learned-notes";
import { dataDir } from "./paths";
import { readDrafts, readState, removeDraft, studioDir, writeDraft, writeState } from "./studio-store";
import type { Template } from "./types";
import type { DraftRecord } from "./assistant-types";

type HiddenSnap = { at: string; origin: "builtin" | "custom"; template: Template };

export type CatalogVersion = {
  id: string;
  at: string;
  summary: string;
  source: "ai" | "manual" | "start";
  custom: Record<string, Template>;
  hidden: Record<string, HiddenSnap>;
  deleted: Record<string, HiddenSnap>;
  drafts: DraftRecord[];
  notes?: LearnedNote[];
};

type HistoryFile = { cursor: number; versions: CatalogVersion[] };

function historyFile(): string {
  return path.join(studioDir(), "history.json");
}

function readHistory(): HistoryFile {
  try {
    const parsed = JSON.parse(fs.readFileSync(historyFile(), "utf8")) as Partial<HistoryFile>;
    return {
      cursor: typeof parsed.cursor === "number" ? parsed.cursor : 0,
      versions: Array.isArray(parsed.versions) ? parsed.versions : [],
    };
  } catch {
    return { cursor: 0, versions: [] };
  }
}

function writeHistory(history: HistoryFile): void {
  fs.mkdirSync(studioDir(), { recursive: true });
  fs.writeFileSync(historyFile(), JSON.stringify(history));
}

function readCustom(): Record<string, Template> {
  const dir = path.join(dataDir(), "custom");
  const custom: Record<string, Template> = {};
  if (!fs.existsSync(dir)) return custom;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    const id = file.slice(0, -5);
    if (!/^[a-z0-9-]{3,64}$/.test(id)) continue;
    try {
      custom[id] = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Template;
    } catch {
      // Skip a damaged file. The next save replaces it.
    }
  }
  return custom;
}

function capture(summary: string, source: CatalogVersion["source"]): CatalogVersion {
  const state = readState();
  return {
    id: crypto.randomBytes(8).toString("hex"),
    at: new Date().toISOString(),
    summary: summary.slice(0, 240),
    source,
    custom: readCustom(),
    hidden: state.hidden,
    deleted: state.deleted,
    drafts: readDrafts(),
    notes: readNotes(),
  };
}

function overlayKey(version: CatalogVersion): string {
  return JSON.stringify({
    custom: version.custom,
    hidden: version.hidden,
    deleted: version.deleted,
    drafts: version.drafts,
    notes: version.notes || [],
  });
}

function apply(version: CatalogVersion): void {
  const customDir = path.join(dataDir(), "custom");
  fs.mkdirSync(customDir, { recursive: true });
  for (const file of fs.readdirSync(customDir)) {
    if (!file.endsWith(".json")) continue;
    const id = file.slice(0, -5);
    if (!version.custom[id]) fs.rmSync(path.join(customDir, file), { force: true });
  }
  for (const [id, template] of Object.entries(version.custom)) {
    if (!/^[a-z0-9-]{3,64}$/.test(id)) continue;
    fs.writeFileSync(path.join(customDir, `${id}.json`), JSON.stringify(template, null, 2));
  }
  const state = readState();
  state.hidden = version.hidden || {};
  state.deleted = version.deleted || {};
  state.pendingDeletes = [];
  writeState(state);
  for (const draft of readDrafts()) removeDraft(draft.id);
  for (const draft of version.drafts || []) {
    if (/^[a-z0-9-]{3,64}$/.test(draft.id)) writeDraft(draft);
  }
  if (Array.isArray(version.notes)) writeNotes(version.notes);
}

export function beginCatalogChange(): void {
  const history = readHistory();
  if (history.versions.length > 0) return;
  history.versions.push(capture("Starting catalog", "start"));
  history.cursor = 0;
  writeHistory(history);
}

export function commitCatalogChange(summary: string, source: "ai" | "manual"): void {
  const history = readHistory();
  if (history.versions.length === 0) {
    history.versions.push(capture("Starting catalog", "start"));
    history.cursor = 0;
  }
  const next = capture(summary, source);
  const current = history.versions[history.cursor];
  if (current && overlayKey(current) === overlayKey(next)) return;
  history.versions = history.versions.slice(0, history.cursor + 1);
  history.versions.push(next);
  if (history.versions.length > 40) history.versions = history.versions.slice(-40);
  history.cursor = history.versions.length - 1;
  writeHistory(history);
}

export function catalogHistory(): { id: string; at: string; summary: string; source: string; current: boolean }[] {
  const history = readHistory();
  return history.versions.map((version, index) => ({
    id: version.id,
    at: version.at,
    summary: version.summary,
    source: version.source,
    current: index === history.cursor,
  }));
}

export function canUndoCatalog(): boolean {
  const history = readHistory();
  return history.cursor > 0;
}

export function undoCatalog(): { ok: true; summary: string } | { ok: false; error: string } {
  const history = readHistory();
  if (history.cursor <= 0 || history.versions.length < 2) return { ok: false, error: "Nothing to undo." };
  history.cursor -= 1;
  apply(history.versions[history.cursor]);
  writeHistory(history);
  return { ok: true, summary: history.versions[history.cursor].summary };
}

export function restoreCatalog(id: string): { ok: true; summary: string } | { ok: false; error: string } {
  if (!/^[a-f0-9]{16}$/.test(id)) return { ok: false, error: "Unknown version." };
  const history = readHistory();
  const index = history.versions.findIndex((version) => version.id === id);
  if (index < 0) return { ok: false, error: "That version is not in the history." };
  history.cursor = index;
  apply(history.versions[index]);
  writeHistory(history);
  return { ok: true, summary: history.versions[index].summary };
}
