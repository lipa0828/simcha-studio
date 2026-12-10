import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";

export type VideoJob = {
  id: string;
  status: "queued" | "rendering" | "done" | "error";
  progress: number;
  phase: string;
  error?: string;
  file?: string;
  filename: string;
  created: number;
};

type Store = { jobs: Map<string, VideoJob>; active: number };

const globalStore = globalThis as typeof globalThis & { __simchaVideo?: Store };
if (!globalStore.__simchaVideo) globalStore.__simchaVideo = { jobs: new Map(), active: 0 };
const store = globalStore.__simchaVideo;

export function videosRoot(): string {
  const dir = path.join(os.tmpdir(), "simcha-studio-videos");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function jobDir(id: string): string {
  return path.join(videosRoot(), id);
}

export function sweepVideos(): void {
  const root = videosRoot();
  const now = Date.now();
  for (const name of fs.readdirSync(root)) {
    if (!/^[a-f0-9]{24}$/.test(name)) continue;
    const dir = path.join(root, name);
    try {
      const stat = fs.statSync(dir);
      if (now - stat.mtimeMs > 20 * 60 * 1000) {
        fs.rmSync(dir, { recursive: true, force: true });
        store.jobs.delete(name);
      }
    } catch {
      // A race with another request is fine.
    }
  }
}

export function tryAcquire(): boolean {
  if (store.active >= 1) return false;
  store.active += 1;
  return true;
}

export function release(): void {
  store.active = Math.max(0, store.active - 1);
}

export function createVideoJob(filename: string): VideoJob {
  const id = crypto.randomBytes(12).toString("hex");
  const job: VideoJob = {
    id,
    status: "queued",
    progress: 0.02,
    phase: "Opening the card…",
    filename,
    created: Date.now(),
  };
  store.jobs.set(id, job);
  fs.mkdirSync(jobDir(id), { recursive: true });
  return job;
}

export function getVideoJob(id: string): VideoJob | null {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  return store.jobs.get(id) || null;
}

export function updateVideoJob(id: string, patch: Partial<VideoJob>): void {
  const job = store.jobs.get(id);
  if (!job) return;
  Object.assign(job, patch);
}
