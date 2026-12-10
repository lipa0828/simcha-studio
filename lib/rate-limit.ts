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
const GLOBAL_LOGIN_MAX = 20;
const GLOBAL_DELAY_AFTER = 5;
const GLOBAL_KEY = "*";
const ASSIST_WINDOW_MS = 10 * 60 * 1000;
const ASSIST_MAX = Number(process.env.ASSIST_MAX || 12) || 12;

/**
 * Cloudflare's published proxy ranges (cloudflare.com/ips, checked 2026-12-10).
 * 104.28.0.0/15 was removed from this list in 2021 and is not trusted.
 */
const CLOUDFLARE_V4 = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
];

const CLOUDFLARE_V6 = [
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
];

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

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const n = Number(part);
    if (n > 255) return null;
    value = (value << 8) + n;
  }
  return value >>> 0;
}

function ipv4InCidr(ip: string, cidr: string): boolean {
  const [range, bitsRaw] = cidr.split("/");
  const bits = Number(bitsRaw);
  const a = ipv4ToInt(ip);
  const b = ipv4ToInt(range);
  if (a == null || b == null || !Number.isInteger(bits) || bits < 0 || bits > 32) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (a & mask) === (b & mask);
}

function ipv6Bytes(ip: string): Uint8Array | null {
  const lower = ip.toLowerCase();
  if (!/^[0-9a-f:]+$/.test(lower)) return null;
  const halves = lower.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (halves.length === 1 && left.length !== 8) return null;
  const missing = 8 - left.length - right.length;
  if (halves.length === 2 && missing < 0) return null;
  const groups = halves.length === 2 ? [...left, ...Array(missing).fill("0"), ...right] : left;
  if (groups.length !== 8) return null;
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 8; i += 1) {
    if (!/^[0-9a-f]{1,4}$/.test(groups[i])) return null;
    const n = parseInt(groups[i], 16);
    bytes[i * 2] = n >> 8;
    bytes[i * 2 + 1] = n & 0xff;
  }
  return bytes;
}

function ipv6InCidr(ip: string, cidr: string): boolean {
  const [range, bitsRaw] = cidr.split("/");
  const bits = Number(bitsRaw);
  const a = ipv6Bytes(ip);
  const b = ipv6Bytes(range);
  if (!a || !b || !Number.isInteger(bits) || bits < 0 || bits > 128) return false;
  let left = bits;
  for (let i = 0; i < 16 && left > 0; i += 1) {
    const take = Math.min(8, left);
    const mask = take === 8 ? 0xff : (0xff << (8 - take)) & 0xff;
    if ((a[i] & mask) !== (b[i] & mask)) return false;
    left -= take;
  }
  return true;
}

export function isCloudflarePeer(ip: string): boolean {
  if (ip.includes(":")) return CLOUDFLARE_V6.some((cidr) => ipv6InCidr(ip, cidr));
  return CLOUDFLARE_V4.some((cidr) => ipv4InCidr(ip, cidr));
}

function validIp(ip: string): boolean {
  return ipv4ToInt(ip) != null || ipv6Bytes(ip) != null;
}

/**
 * Railway sets X-Real-IP to the TCP peer. When that peer is a published
 * Cloudflare address, CF-Connecting-IP is the visitor. A client who is not
 * coming from Cloudflare cannot supply that header and have it trusted.
 */
export function clientIp(request: Request): string {
  const real = sanitizeIp(request.headers.get("x-real-ip") || "");
  const connecting = sanitizeIp(request.headers.get("cf-connecting-ip") || "");
  if (real && connecting && validIp(connecting) && isCloudflarePeer(real)) return connecting;
  if (real && validIp(real)) return real;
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

function fresh(bucket: LoginBucket | undefined, now: number): LoginBucket {
  if (!bucket || now - bucket.start > LOGIN_WINDOW_MS) return { failures: 0, start: now, lockedUntil: 0 };
  return bucket;
}

/** Growing pause after 5 failures in 15 minutes, shared by every address. */
export function loginDelayMs(): number {
  load();
  const now = Date.now();
  const bucket = fresh(memory.login[GLOBAL_KEY], now);
  if (bucket.failures < GLOBAL_DELAY_AFTER) return 0;
  return Math.min(2000, 250 * 2 ** (bucket.failures - GLOBAL_DELAY_AFTER));
}

function bump(key: string, limit: number, now: number): void {
  const current = fresh(memory.login[key], now);
  current.failures += 1;
  if (current.failures >= limit) current.lockedUntil = now + LOGIN_LOCK_MS;
  memory.login[key] = current;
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
