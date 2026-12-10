import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";
import { plainText } from "./plain-text";
import type { Conversation } from "./conversations";

export type LearnedNote = {
  id: string;
  text: string;
  status: "proposed" | "approved";
  at: string;
};

function file(): string {
  return path.join(dataDir(), "studio", "notes.json");
}

export function readNotes(): LearnedNote[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(file(), "utf8")) as LearnedNote[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeNotes(notes: LearnedNote[]): void {
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(notes, null, 2));
}

export function approvedNotesPrompt(): string {
  const notes = readNotes().filter((note) => note.status === "approved" && note.text.trim());
  if (!notes.length) return "";
  return ["Studio notes the owner approved. Follow them when they fit this card.", ...notes.map((note) => `- ${note.text}`)].join("\n");
}

export function proposeNotes(conversations: Conversation[]): LearnedNote[] {
  const notes = readNotes();
  const have = new Set(notes.map((note) => note.text));
  const names = new Map<string, number>();
  for (const conversation of conversations) {
    for (const turn of conversation.turns) {
      if (turn.role !== "user") continue;
      const family = turn.text.match(/משפחת\s+(\S+)/);
      if (family?.[1]) names.set(family[1], (names.get(family[1]) || 0) + 1);
    }
  }
  for (const [name, count] of names) {
    if (count < 1) continue;
    const text = `Family name ${name} is often requested. Keep that spelling.`;
    if (have.has(text)) continue;
    notes.push({ id: crypto.randomBytes(8).toString("hex"), text, status: "proposed", at: new Date().toISOString() });
  }
  const refused = conversations.filter((item) => item.outcome === "refused").length;
  if (refused) {
    const text = "Some requests are not card edits. Keep refusing catalog, message, and admin requests.";
    if (!have.has(text)) notes.push({ id: crypto.randomBytes(8).toString("hex"), text, status: "proposed", at: new Date().toISOString() });
  }
  writeNotes(notes);
  return notes;
}

export function updateNote(id: string, patch: { text?: string; status?: "proposed" | "approved" }): LearnedNote | null {
  if (!/^[a-f0-9]{16}$/.test(id)) return null;
  const notes = readNotes();
  const note = notes.find((item) => item.id === id);
  if (!note) return null;
  if (typeof patch.text === "string") note.text = plainText(patch.text, 400);
  if (patch.status === "proposed" || patch.status === "approved") note.status = patch.status;
  writeNotes(notes);
  return note;
}

export function deleteNote(id: string): boolean {
  if (!/^[a-f0-9]{16}$/.test(id)) return false;
  const notes = readNotes();
  const next = notes.filter((note) => note.id !== id);
  if (next.length === notes.length) return false;
  writeNotes(next);
  return true;
}
