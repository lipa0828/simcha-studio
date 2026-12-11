import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

export type LibraryTrack = {
  id: string;
  title: string;
  tags: string[];
  enabled: boolean;
  kind: "builtin" | "upload";
  ext: "m4a" | "mp3" | "wav" | "aac" | "ogg";
};

type Index = { tracks: LibraryTrack[]; deleted: string[] };

const SEED: LibraryTrack = {
  id: "track-1",
  title: "Track 1",
  tags: ["simcha"],
  enabled: true,
  kind: "builtin",
  ext: "m4a",
};

const EXT = new Set(["m4a", "mp3", "wav", "aac", "ogg"]);

function indexPath(): string {
  return path.join(dataDir(), "studio", "music-library.json");
}

function uploadDir(): string {
  return path.join(dataDir(), "studio", "music");
}

function readIndex(): Index {
  const file = indexPath();
  let index: Index = { tracks: [], deleted: [] };
  if (fs.existsSync(file)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<Index>;
      index = {
        tracks: Array.isArray(parsed.tracks) ? parsed.tracks.filter(validTrack) : [],
        deleted: Array.isArray(parsed.deleted) ? parsed.deleted.filter((id) => typeof id === "string") : [],
      };
    } catch {
      index = { tracks: [], deleted: [] };
    }
  }
  if (!index.tracks.some((track) => track.id === SEED.id) && !index.deleted.includes(SEED.id)) {
    index.tracks.unshift(SEED);
    writeIndex(index);
  }
  return index;
}

function validTrack(value: unknown): value is LibraryTrack {
  if (!value || typeof value !== "object") return false;
  const row = value as LibraryTrack;
  return /^[a-z0-9-]{2,40}$/.test(row.id) && typeof row.title === "string" && EXT.has(row.ext) && (row.kind === "builtin" || row.kind === "upload");
}

function writeIndex(index: Index) {
  const file = indexPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(index, null, 2));
}

export function listTracks(enabledOnly = false): LibraryTrack[] {
  const tracks = readIndex().tracks;
  return enabledOnly ? tracks.filter((track) => track.enabled) : tracks;
}

export function trackFile(track: LibraryTrack): string | null {
  if (track.kind === "builtin") {
    const file = path.join(process.cwd(), "public", "audio", `${track.id}.${track.ext}`);
    return fs.existsSync(file) ? file : null;
  }
  const file = path.join(uploadDir(), `${track.id}.${track.ext}`);
  return fs.existsSync(file) ? file : null;
}

export function enabledTrackFile(id: string): { track: LibraryTrack; file: string } | null {
  const track = readIndex().tracks.find((item) => item.id === id && item.enabled);
  if (!track) return null;
  const file = trackFile(track);
  if (!file) return null;
  return { track, file };
}

export function publicTrack(track: LibraryTrack): { id: string; title: string; tags: string[] } {
  return { id: track.id, title: track.title, tags: track.tags };
}

export function updateTrack(id: string, patch: { title?: string; tags?: string[]; enabled?: boolean }): LibraryTrack | null {
  const index = readIndex();
  const track = index.tracks.find((item) => item.id === id);
  if (!track) return null;
  if (typeof patch.title === "string") track.title = patch.title.replace(/\s+/g, " ").trim().slice(0, 80) || track.title;
  if (Array.isArray(patch.tags)) track.tags = patch.tags.map((tag) => String(tag).trim().slice(0, 32)).filter(Boolean).slice(0, 8);
  if (typeof patch.enabled === "boolean") track.enabled = patch.enabled;
  writeIndex(index);
  return track;
}

export function deleteTrack(id: string): boolean {
  const index = readIndex();
  const track = index.tracks.find((item) => item.id === id);
  if (!track) return false;
  index.tracks = index.tracks.filter((item) => item.id !== id);
  index.deleted.push(id);
  if (track.kind === "upload") {
    const file = path.join(uploadDir(), `${track.id}.${track.ext}`);
    fs.rmSync(file, { force: true });
  }
  writeIndex(index);
  return true;
}

export function saveUpload(bytes: Buffer, ext: string, title: string, tags: string[]): LibraryTrack | null {
  const clean = ext.toLowerCase().replace(/^\./, "");
  if (!EXT.has(clean)) return null;
  const id = crypto.randomBytes(8).toString("hex");
  fs.mkdirSync(uploadDir(), { recursive: true });
  fs.writeFileSync(path.join(uploadDir(), `${id}.${clean}`), bytes);
  const track: LibraryTrack = {
    id,
    title: title.replace(/\s+/g, " ").trim().slice(0, 80) || "Untitled",
    tags: tags.map((tag) => tag.trim().slice(0, 32)).filter(Boolean).slice(0, 8),
    enabled: true,
    kind: "upload",
    ext: clean as LibraryTrack["ext"],
  };
  const index = readIndex();
  index.tracks.push(track);
  writeIndex(index);
  return track;
}

export function mimeFor(ext: string): string {
  if (ext === "mp3") return "audio/mpeg";
  if (ext === "wav") return "audio/wav";
  if (ext === "ogg") return "audio/ogg";
  if (ext === "aac") return "audio/aac";
  return "audio/mp4";
}
