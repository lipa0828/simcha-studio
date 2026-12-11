import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cleanCardState } from "./card-request";
import { dataDir } from "./paths";
import type { CardState } from "./types";

export type SavedCard = { templateId: string; name: string; state: CardState };
export type CardBundle = { token: string; email: string; at: string; cards: SavedCard[] };

function file(): string {
  return path.join(dataDir(), "studio", "saved-cards.json");
}

function readAll(): CardBundle[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(file(), "utf8")) as CardBundle[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBundle(email: string, cards: { templateId: string; name?: string; state: unknown }[]): CardBundle {
  const bundle: CardBundle = {
    token: crypto.randomBytes(18).toString("hex"),
    email: email.slice(0, 120),
    at: new Date().toISOString(),
    cards: cards.slice(0, 24).map((card) => ({
      templateId: card.templateId,
      name: String(card.name || card.templateId).slice(0, 80),
      state: cleanCardState(card.state as CardState),
    })),
  };
  const all = readAll();
  all.push(bundle);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(all));
  return bundle;
}

export function findBundleByEmail(email: string): CardBundle | null {
  const needle = email.trim().toLowerCase();
  if (!needle || !needle.includes("@")) return null;
  const matches = readAll().filter((bundle) => bundle.email.trim().toLowerCase() === needle);
  return matches.at(-1) || null;
}

export function getBundle(token: string): CardBundle | null {
  if (!/^[a-f0-9]{36}$/.test(token)) return null;
  return readAll().find((bundle) => bundle.token === token) || null;
}
