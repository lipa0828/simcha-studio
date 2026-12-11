import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

const MAX_BYTES = 4_000_000;
const BANNED = /face|portrait|person|people|woman|women|girl|boy|child|baby|nude|naked|bikini|lingerie|sexy|cleavage|kissing|couple|bride|groom/i;

export function imagePromptAllowed(prompt: string): boolean {
  const text = prompt.replace(/\s+/g, " ").trim();
  if (text.length < 3 || text.length > 400) return false;
  return !BANNED.test(text);
}

export function sniffImage(bytes: Buffer): "png" | "jpg" | "webp" | null {
  if (bytes.length < 12 || bytes.length > MAX_BYTES) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export function cardMediaSrc(id: string, ext: string): string | null {
  if (!/^[a-f0-9]{32}$/.test(id) || !/^(png|jpe?g|webp)$/.test(ext)) return null;
  return `/api/card-media/${id}.${ext === "jpeg" ? "jpg" : ext}`;
}

import { isPlacedSrc } from "./placed-src";

export function isCardMediaSrc(value: string): boolean {
  return /^\/api\/card-media\/[a-f0-9]{32}\.(png|jpe?g|webp)$/.test(value);
}

export { isPlacedSrc };

function folder(): string {
  return path.join(dataDir(), "card-media");
}

export function saveCardMedia(bytes: Buffer): { id: string; src: string } | null {
  const ext = sniffImage(bytes);
  if (!ext) return null;
  const id = crypto.randomBytes(16).toString("hex");
  const name = `${id}.${ext}`;
  const dir = folder();
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.resolve(dir, name);
  if (!dest.startsWith(path.resolve(dir) + path.sep)) return null;
  fs.writeFileSync(dest, bytes);
  fs.writeFileSync(`${dest}.json`, JSON.stringify({ at: new Date().toISOString() }));
  return { id, src: `/api/card-media/${name}` };
}

export function readCardMedia(name: string): { bytes: Buffer; type: string } | null {
  if (!/^[a-f0-9]{32}\.(png|jpe?g|webp)$/.test(name)) return null;
  const dir = path.resolve(folder());
  const file = path.resolve(dir, name);
  if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) return null;
  const ext = path.extname(name).toLowerCase();
  const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  return { bytes: fs.readFileSync(file), type };
}

type ImageBudget = { day: string; count: number; ips: Record<string, number[]> };

function budgetFile(): string {
  return path.join(dataDir(), "studio", "image-budget.json");
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function readBudget(): ImageBudget {
  try {
    const parsed = JSON.parse(fs.readFileSync(budgetFile(), "utf8")) as ImageBudget;
    if (parsed.day !== today()) return { day: today(), count: 0, ips: {} };
    return { day: parsed.day, count: parsed.count || 0, ips: parsed.ips || {} };
  } catch {
    return { day: today(), count: 0, ips: {} };
  }
}

function writeBudget(budget: ImageBudget): void {
  fs.mkdirSync(path.dirname(budgetFile()), { recursive: true });
  fs.writeFileSync(budgetFile(), JSON.stringify(budget));
}

export function dailyImageLimit(): number {
  const raw = Number(process.env.AI_IMAGE_DAILY_LIMIT || 200);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 200;
}

/** Per address: 8 generations an hour. Whole site: AI_IMAGE_DAILY_LIMIT a day. */
export function imageGenerationAllowed(ip: string): { ok: true } | { ok: false; reason: string } {
  const budget = readBudget();
  if (budget.count >= dailyImageLimit()) return { ok: false, reason: "Image generation is paused until tomorrow." };
  const now = Date.now();
  const stamps = (budget.ips[ip] || []).filter((stamp) => now - stamp < 60 * 60 * 1000);
  if (stamps.length >= 8) return { ok: false, reason: "Too many pictures from this connection. Try again in an hour." };
  stamps.push(now);
  budget.ips[ip] = stamps;
  budget.count += 1;
  writeBudget(budget);
  return { ok: true };
}
