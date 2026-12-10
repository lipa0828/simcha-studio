import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import type { CardState } from "./types";

export type ExportJob = {
  templateId: string;
  state: CardState;
  preset?: string;
};

function jobsDir(): string {
  const dir = path.join(os.tmpdir(), "simcha-studio-jobs");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function writeJob(job: ExportJob): string {
  const id = crypto.randomBytes(12).toString("hex");
  fs.writeFileSync(path.join(jobsDir(), `${id}.json`), JSON.stringify(job));
  return id;
}

export function readJob(id: string): ExportJob | null {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const file = path.join(jobsDir(), `${id}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as ExportJob;
  } catch {
    return null;
  }
}

export function deleteJob(id: string) {
  if (!/^[a-f0-9]{24}$/.test(id)) return;
  fs.rmSync(path.join(jobsDir(), `${id}.json`), { force: true });
}
