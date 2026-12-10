import fs from "fs";
import path from "path";
import { dataDir } from "./paths";
import type { Template } from "./types";
import type { ChatTurn, DesignIdea, DraftRecord, PendingDelete } from "./assistant-types";

export type UndoEntry =
  | { type: "hide"; id: string }
  | { type: "delete"; id: string }
  | { type: "publish"; id: string; previous: Template | null; published: Template }
  | { type: "unhide"; id: string; template: Template; origin: "builtin" | "custom" };

type Snapshot = { at: string; origin: "builtin" | "custom"; template: Template };

export type StudioState = {
  hidden: Record<string, Snapshot>;
  deleted: Record<string, Snapshot>;
  pendingDeletes: PendingDelete[];
  ideas: DesignIdea[];
  chat: ChatTurn[];
  undo: UndoEntry[];
};

const empty = (): StudioState => ({
  hidden: {},
  deleted: {},
  pendingDeletes: [],
  ideas: [],
  chat: [],
  undo: [],
});

export function studioDir(): string {
  return path.join(dataDir(), "studio");
}

function stateFile(): string {
  return path.join(studioDir(), "state.json");
}

function draftsDir(): string {
  return path.join(studioDir(), "drafts");
}

function ensure(): void {
  fs.mkdirSync(draftsDir(), { recursive: true });
}

export function readState(): StudioState {
  try {
    const raw = fs.readFileSync(stateFile(), "utf8");
    const parsed = JSON.parse(raw) as Partial<StudioState>;
    return {
      hidden: parsed.hidden || {},
      deleted: parsed.deleted || {},
      pendingDeletes: Array.isArray(parsed.pendingDeletes) ? parsed.pendingDeletes : [],
      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
      chat: Array.isArray(parsed.chat) ? parsed.chat : [],
      undo: Array.isArray(parsed.undo) ? parsed.undo : [],
    };
  } catch {
    return empty();
  }
}

export function writeState(state: StudioState): void {
  ensure();
  fs.writeFileSync(stateFile(), JSON.stringify(state, null, 2));
}

export function hiddenIds(): Set<string> {
  const state = readState();
  return new Set([...Object.keys(state.hidden), ...Object.keys(state.deleted)]);
}

export function readDrafts(): DraftRecord[] {
  try {
    const dir = draftsDir();
    if (!fs.existsSync(dir)) return [];
    const drafts: DraftRecord[] = [];
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".json")) continue;
      try {
        drafts.push(JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as DraftRecord);
      } catch {
        // Skip a damaged draft so the desk still opens.
      }
    }
    return drafts.sort((a, b) => b.at.localeCompare(a.at));
  } catch {
    return [];
  }
}

export function writeDraft(draft: DraftRecord): void {
  ensure();
  fs.writeFileSync(path.join(draftsDir(), `${draft.id}.json`), JSON.stringify(draft, null, 2));
}

export function readDraft(id: string): DraftRecord | null {
  if (!/^[a-z0-9-]{3,64}$/.test(id)) return null;
  try {
    return JSON.parse(fs.readFileSync(path.join(draftsDir(), `${id}.json`), "utf8")) as DraftRecord;
  } catch {
    return null;
  }
}

export function removeDraft(id: string): void {
  if (!/^[a-z0-9-]{3,64}$/.test(id)) return;
  fs.rmSync(path.join(draftsDir(), `${id}.json`), { force: true });
}

export function customTemplatePath(id: string): string {
  return path.join(dataDir(), "custom", `${id}.json`);
}

export function readCustomTemplate(id: string): Template | null {
  try {
    return JSON.parse(fs.readFileSync(customTemplatePath(id), "utf8")) as Template;
  } catch {
    return null;
  }
}

export function writeCustomTemplate(template: Template): void {
  const dir = path.join(dataDir(), "custom");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${template.id}.json`), JSON.stringify(template, null, 2));
}

export function removeCustomTemplate(id: string): void {
  if (!/^[a-z0-9-]{3,64}$/.test(id)) return;
  fs.rmSync(customTemplatePath(id), { force: true });
}

export function pushUndo(state: StudioState, entry: UndoEntry): void {
  state.undo.push(entry);
  state.undo = state.undo.slice(-20);
}
