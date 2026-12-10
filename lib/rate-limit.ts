import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

type LoginBucket = { failures: number; start: number; lockedUntil: number };
type AssistBucket = { stamps: number[] };
type Store = { login: Record<string, LoginBucket>; assist: Record<string, AssistBucket> };

const memory: Store = { login: {}, assist: {} };
let loaded = false;

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 8;
const ASSIST_WINDOW_MS = 10 * 60 * 1000;
const ASSIST_MAX = 12;

function file(): string {
  return path.join(dataDir(), "studio", "rate-limit.json");
}

function load(): void {
  if (loaded) return;
  loaded = true;
  try {
    const parsed = JSON.parse(fs.readFileSync(file(), "utf8")) as Partial<Store>;
    memory.login = parsed.login || {};
    memory.assist = parsed.assist || {};
  } catch {
    // A missing file means nobody has been limited yet.
  }
}

function save(): void {
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(memory));
  } catch {
    // The in-memory counters still apply for this process.
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
  const ip = (parts[parts.length - 1] || "local").slice(0, 64);
  return ip.replace(/[^a-zA-Z0-9:.\-]/g, "") || "local";
}

export function loginLocked(ip: string): boolean {
  load();
  const bucket = memory.login[ip];
  return Boolean(bucket && bucket.lockedUntil > Date.now());
}

export function noteLoginFailure(ip: string): void {
  load();
  const now = Date.now();
  const current = memory.login[ip];
  if (!current || now - current.start > LOGIN_WINDOW_MS) {
    memory.login[ip] = { failures: 1, start: now, lockedUntil: 0 };
  } else {
    current.failures += 1;
    if (current.failures >= LOGIN_MAX_FAILS) current.lockedUntil = now + LOGIN_LOCK_MS;
  }
  save();
}

export function noteLoginSuccess(ip: string): void {
  load();
  delete memory.login[ip];
  save();
}

export function assistAllowed(ip: string): boolean {
  load();
  const now = Date.now();
  const bucket = memory.assist[ip] || { stamps: [] };
  bucket.stamps = bucket.stamps.filter((stamp) => now - stamp < ASSIST_WINDOW_MS);
  if (bucket.stamps.length >= ASSIST_MAX) {
    memory.assist[ip] = bucket;
    save();
    return false;
  }
  bucket.stamps.push(now);
  memory.assist[ip] = bucket;
  save();
  return true;
}
