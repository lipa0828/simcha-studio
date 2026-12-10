import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

const DAY = 24 * 60 * 60 * 1000;
export const SHARE_TTL_MS = 7 * DAY;
const MAX_BYTES = 20_000_000;

const TYPES: Record<string, string> = {
  "image/png": ".png",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
};

export type ShareMeta = {
  id: string;
  filename: string;
  mime: keyof typeof TYPES;
  templateId: string;
  created: number;
};

function root(): string {
  return path.resolve(dataDir(), "shares");
}

function safeId(id: string): boolean {
  return /^[a-f0-9]{32}$/.test(id);
}

export function sharePaths(id: string): { meta: string; file: string } | null {
  if (!safeId(id)) return null;
  const dir = root();
  const meta = path.resolve(dir, `${id}.json`);
  const file = path.resolve(dir, `${id}.bin`);
  if (!meta.startsWith(dir + path.sep) || !file.startsWith(dir + path.sep)) return null;
  return { meta, file };
}

export function sweepShares(): void {
  const dir = root();
  if (!fs.existsSync(dir)) return;
  const now = Date.now();
  for (const name of fs.readdirSync(dir)) {
    if (!/^[a-f0-9]{32}\.(json|bin)$/.test(name)) continue;
    const file = path.join(dir, name);
    try {
      if (now - fs.statSync(file).mtimeMs > SHARE_TTL_MS) fs.rmSync(file, { force: true });
    } catch {
      // Another request may have removed it.
    }
  }
}

export function readShare(id: string): { meta: ShareMeta; file: string } | null {
  const paths = sharePaths(id);
  if (!paths || !fs.existsSync(paths.meta) || !fs.existsSync(paths.file)) return null;
  try {
    const meta = JSON.parse(fs.readFileSync(paths.meta, "utf8")) as ShareMeta;
    if (!TYPES[meta.mime]) return null;
    if (Date.now() - meta.created > SHARE_TTL_MS) {
      fs.rmSync(paths.meta, { force: true });
      fs.rmSync(paths.file, { force: true });
      return null;
    }
    return { meta, file: paths.file };
  } catch {
    return null;
  }
}

export async function saveShare(file: File, templateId: string): Promise<ShareMeta | null> {
  if (!TYPES[file.type] || file.size < 32 || file.size > MAX_BYTES) return null;
  if (!/^[a-z0-9-]{3,64}$/.test(templateId)) return null;
  sweepShares();
  const id = crypto.randomBytes(16).toString("hex");
  const paths = sharePaths(id);
  if (!paths) return null;
  fs.mkdirSync(root(), { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length > MAX_BYTES) return null;
  const filename = file.name.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 80) || `card${TYPES[file.type]}`;
  const meta: ShareMeta = { id, filename, mime: file.type as ShareMeta["mime"], templateId, created: Date.now() };
  fs.writeFileSync(paths.file, bytes);
  fs.writeFileSync(paths.meta, JSON.stringify(meta));
  return meta;
}
