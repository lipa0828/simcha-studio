import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { enabledTrackFile } from "@/lib/music-library";
import { MUSIC_TRACKS, type MusicTrackId } from "./catalog";

export function ffmpegBin(): string {
  const fromEnv = process.env.FFMPEG_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  return "ffmpeg";
}

export function ffprobeBin(): string {
  const fromEnv = process.env.FFPROBE_PATH;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  const ffmpeg = ffmpegBin();
  if (ffmpeg.endsWith("ffmpeg")) return `${ffmpeg.slice(0, -"ffmpeg".length)}ffprobe`;
  return "ffprobe";
}

export function bundledMusicPath(id: MusicTrackId): string | null {
  const track = MUSIC_TRACKS.find((item) => item.id === id);
  if (!track?.src) return null;
  return path.join(process.cwd(), "public", track.src);
}

export function resolveMusicPath(id: string): string | null {
  if (id.startsWith("studio:")) return enabledTrackFile(id.slice("studio:".length))?.file || null;
  if (id === "none" || id === "upload") return null;
  return bundledMusicPath(id as MusicTrackId);
}

export function inspectAudio(file: string): Promise<{ duration: number }> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffprobeBin(), ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file]);
    let out = "";
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("Could not read that audio file."));
    }, 10000);
    proc.stdout.on("data", (chunk: Buffer) => {
      out += chunk.toString();
    });
    proc.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error("Could not read that audio file."));
        return;
      }
      try {
        const parsed = JSON.parse(out) as { streams?: { codec_type?: string }[]; format?: { duration?: string } };
        if (!parsed.streams?.some((stream) => stream.codec_type === "audio")) {
          reject(new Error("That file has no audio."));
          return;
        }
        const duration = Number(parsed.format?.duration || 0);
        if (!Number.isFinite(duration) || duration < 0.4) {
          reject(new Error("That audio is too short."));
          return;
        }
        if (duration > 180) {
          reject(new Error("Please use an audio file under 3 minutes."));
          return;
        }
        resolve({ duration });
      } catch {
        reject(new Error("Could not read that audio file."));
      }
    });
  });
}
