import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { cleanCardState } from "@/lib/card-request";
import { getTemplate } from "@/lib/templates";
import { inspectAudio, resolveMusicPath } from "@/lib/video/audio";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "@/lib/video/catalog";
import { createVideoJob, jobDir, release, sweepVideos, tryAcquire, updateVideoJob } from "@/lib/video/jobs";
import { renderStatusVideo } from "@/lib/video/render";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const AUDIO_EXT = new Set([".mp3", ".m4a", ".mp4", ".aac", ".wav", ".ogg", ".oga", ".webm", ".flac"]);
const MAX_AUDIO = 8 * 1024 * 1024;

class VideoRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function publicMessage(error: unknown): string {
  if (error instanceof VideoRequestError) return error.message;
  if (error instanceof Error && error.message && process.env.NODE_ENV !== "production") return error.message.slice(0, 500);
  return "The video could not be rendered.";
}

export async function POST(request: Request) {
  sweepVideos();
  if (!tryAcquire()) {
    return NextResponse.json({ error: "A video is already rendering. Try again in a moment." }, { status: 429 });
  }

  let jobId = "";
  let started = false;
  try {
    const form = await request.formData();
    const template = getTemplate(String(form.get("templateId") || ""));
    if (!template) throw new VideoRequestError(404, "Unknown design.");
    const styleRaw = String(form.get("style") || "reveal");
    const musicRaw = String(form.get("music") || "simcha");
    if (!isVideoStyle(styleRaw)) throw new VideoRequestError(400, "Choose an animation.");
    if (!isMusicChoice(musicRaw)) throw new VideoRequestError(400, "Choose a music option.");
    const style: VideoStyleId = styleRaw;
    const music: MusicChoice = musicRaw;

    let parsed: unknown;
    try {
      parsed = JSON.parse(String(form.get("state") || "{}"));
    } catch {
      throw new VideoRequestError(400, "The card could not be read.");
    }
    if (!parsed || typeof parsed !== "object") throw new VideoRequestError(400, "The card could not be read.");
    const source = parsed as Record<string, unknown>;
    const state = cleanCardState({
      values: source.values,
      nusach: source.nusach,
      scale: source.scale,
      globalColor: source.globalColor,
      overrides: source.overrides,
      extras: source.extras,
      images: source.images,
      frame: source.frame,
      background: source.background,
      preset: source.preset,
      accent: source.accent,
      tint: source.tint,
      photoTint: source.photoTint,
      font: source.font,
      fontWeight: source.fontWeight,
      align: source.align,
      ornament: source.ornament,
    });

    const safeId = template.id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || "card";
    const job = createVideoJob(`${safeId}-status.mp4`);
    jobId = job.id;

    let audioPath: string | null = null;
    if (music === "upload") {
      const audio = form.get("audio");
      if (!(audio instanceof File) || audio.size <= 0) throw new VideoRequestError(400, "Choose an audio file.");
      if (audio.size > MAX_AUDIO) throw new VideoRequestError(400, "Audio files need to be under 8 MB.");
      const ext = path.extname(audio.name || "").toLowerCase();
      if (!AUDIO_EXT.has(ext)) throw new VideoRequestError(400, "Use an mp3, m4a, wav, or ogg file.");
      audioPath = path.join(jobDir(job.id), `upload${ext}`);
      fs.writeFileSync(audioPath, Buffer.from(await audio.arrayBuffer()));
      await inspectAudio(audioPath);
    } else if (music !== "none") {
      audioPath = resolveMusicPath(music);
      if (!audioPath || !fs.existsSync(audioPath)) throw new VideoRequestError(500, "That music track is missing on the server.");
    }

    started = true;
    void renderStatusVideo({
      jobId: job.id,
      templateId: template.id,
      state,
      style,
      audioPath,
      onProgress: (progress, phase) => updateVideoJob(job.id, { status: "rendering", progress, phase }),
    })
      .then((file) => {
        updateVideoJob(job.id, { status: "done", progress: 1, phase: "Ready", file });
      })
      .catch((error: unknown) => {
        console.error(error);
        updateVideoJob(job.id, { status: "error", phase: "Could not make the video", error: publicMessage(error) });
        fs.rmSync(jobDir(job.id), { recursive: true, force: true });
      })
      .finally(release);

    return NextResponse.json({ id: job.id });
  } catch (error) {
    if (!started) release();
    if (jobId) {
      updateVideoJob(jobId, { status: "error", error: publicMessage(error) });
      fs.rmSync(jobDir(jobId), { recursive: true, force: true });
    }
    const status = error instanceof VideoRequestError ? error.status : 400;
    return NextResponse.json({ error: publicMessage(error) }, { status });
  }
}
