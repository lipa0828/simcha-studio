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
const GLOBAL_LOGIN_MAX = 40;
const GLOBAL_KEY = "*";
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

function sanitizeIp(value: string): string {
  return value.trim().slice(0, 64).replace(/[^a-zA-Z0-9:.\-]/g, "");
}

/**
 * Railway's edge sets X-Real-IP to the client it accepted.
 * X-Forwarded-For is a list the caller can prepend, so it is only a fallback:
 * the right-most entry is the one a trusted proxy appended.
 */
export function clientIp(request: Request): string {
  const real = sanitizeIp(request.headers.get("x-real-ip") || "");
  if (real) return real;
  const forwarded = request.headers.get("x-forwarded-for") || "";
  const parts = forwarded.split(",").map(sanitizeIp).filter(Boolean);
  return parts[parts.length - 1] || "local";
}

export function loginLocked(ip: string): boolean {
  load();
  const now = Date.now();
  const globalBucket = memory.login[GLOBAL_KEY];
  if (globalBucket && globalBucket.lockedUntil > now) return true;
  const bucket = memory.login[ip];
  return Boolean(bucket && bucket.lockedUntil > now);
}

function bump(key: string, limit: number, now: number): void {
  const current = memory.login[key];
  if (!current || now - current.start > LOGIN_WINDOW_MS) {
    memory.login[key] = { failures: 1, start: now, lockedUntil: 0 };
    return;
  }
  current.failures += 1;
  if (current.failures >= limit) current.lockedUntil = now + LOGIN_LOCK_MS;
}

export function noteLoginFailure(ip: string): void {
  load();
  const now = Date.now();
  bump(ip, LOGIN_MAX_FAILS, now);
  bump(GLOBAL_KEY, GLOBAL_LOGIN_MAX, now);
  save();
}

export function noteLoginSuccess(ip: string): void {
  load();
  delete memory.login[ip];
  delete memory.login[GLOBAL_KEY];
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
