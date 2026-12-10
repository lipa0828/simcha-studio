import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cleanCardState } from "./card-request";
import { dataDir } from "./paths";
import type { CardState } from "./types";

export type Wish = { id: string; name: string; text: string; at: string; hidden: boolean };
export type Rsvp = { id: string; name: string; count: number; at: string };

export type LivePage = {
  id: string;
  ownerKey: string;
  templateId: string;
  state: CardState;
  when: string;
  time: string;
  address: string;
  wishes: Wish[];
  rsvps: Rsvp[];
};

const RSVP_CATEGORIES = new Set(["sheva-brachos", "kiddush", "bar-mitzvah"]);

function file(): string {
  return path.join(dataDir(), "studio", "live-pages.json");
}

function readAll(): LivePage[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(file(), "utf8")) as LivePage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(pages: LivePage[]): void {
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(pages));
}

export function rsvpAllowed(category: string): boolean {
  return RSVP_CATEGORIES.has(category);
}

export function createLivePage(input: { templateId: string; state: unknown; when?: string; time?: string; address?: string }): LivePage {
  const page: LivePage = {
    id: crypto.randomBytes(9).toString("hex"),
    ownerKey: crypto.randomBytes(16).toString("hex"),
    templateId: input.templateId,
    state: cleanCardState(input.state as CardState),
    when: String(input.when || "").slice(0, 80),
    time: String(input.time || "").slice(0, 80),
    address: String(input.address || "").slice(0, 160),
    wishes: [],
    rsvps: [],
  };
  const pages = readAll();
  pages.push(page);
  writeAll(pages);
  return page;
}

export function getLivePage(id: string): LivePage | null {
  if (!/^[a-f0-9]{18}$/.test(id)) return null;
  return readAll().find((page) => page.id === id) || null;
}

export function ownerMatches(page: LivePage, key: string | undefined): boolean {
  if (!key || key.length !== page.ownerKey.length) return false;
  return crypto.timingSafeEqual(Buffer.from(key), Buffer.from(page.ownerKey));
}

function plain(value: string, max: number): string {
  return value.replace(/https?:\/\/|www\./gi, "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function addWish(id: string, name: string, text: string): Wish | null {
  const pages = readAll();
  const page = pages.find((item) => item.id === id);
  if (!page) return null;
  const wish: Wish = { id: crypto.randomBytes(6).toString("hex"), name: plain(name, 40) || "A friend", text: plain(text, 240), at: new Date().toISOString(), hidden: false };
  if (!wish.text || /https?:|www\./i.test(text)) return null;
  const recent = page.wishes.filter((item) => Date.now() - Date.parse(item.at) < 10 * 60 * 1000);
  if (recent.length > 12) return null;
  page.wishes.push(wish);
  writeAll(pages);
  return wish;
}

export function hideWish(id: string, wishId: string, key: string): boolean {
  const pages = readAll();
  const page = pages.find((item) => item.id === id);
  if (!page || !ownerMatches(page, key)) return false;
  const wish = page.wishes.find((item) => item.id === wishId);
  if (!wish) return false;
  wish.hidden = true;
  writeAll(pages);
  return true;
}

export function addRsvp(id: string, name: string, count: number): Rsvp | null {
  const pages = readAll();
  const page = pages.find((item) => item.id === id);
  if (!page) return null;
  const rsvp: Rsvp = { id: crypto.randomBytes(6).toString("hex"), name: plain(name, 40) || "Guest", count: Math.min(12, Math.max(1, Math.floor(count) || 1)), at: new Date().toISOString() };
  page.rsvps.push(rsvp);
  writeAll(pages);
  return rsvp;
}
