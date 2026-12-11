import { spawn, type ChildProcess } from "child_process";
import fs from "fs";
import path from "path";
import type { Page } from "puppeteer-core";
import { getBrowser, resetBrowser } from "@/lib/browser";
import { deleteJob, writeJob } from "@/lib/jobs";
import type { CardState } from "@/lib/types";
import { ffmpegBin } from "./audio";
import { jobDir } from "./jobs";
import { planTimeline, VIDEO_FPS, VIDEO_H, VIDEO_W, type Timeline } from "./motion";
import { sparkleFrames } from "./sparkle";
import type { VideoStyleId } from "./catalog";

type CaptureMode = "plate" | "base" | "line";

async function setCapture(page: Page, mode: CaptureMode, lineId?: string): Promise<void> {
  await page.evaluate(
    ({ mode, lineId }) => {
      const stage = document.querySelector(".video-stage") as HTMLElement | null;
      const plate = document.querySelector("[data-plate]") as HTMLElement | null;
      const card = document.querySelector("[data-card]") as HTMLElement | null;
      const showPlate = mode === "plate";
      if (stage) stage.style.background = showPlate ? "#120f0c" : "transparent";
      document.body.style.background = showPlate ? "#120f0c" : "transparent";
      document.documentElement.style.background = showPlate ? "#120f0c" : "transparent";
      if (plate) plate.style.visibility = showPlate ? "visible" : "hidden";
      if (card) {
        card.style.visibility = showPlate ? "hidden" : "visible";
        card.style.background = mode === "line" ? "transparent" : "";
        card.style.boxShadow = mode === "line" ? "none" : "";
        card.querySelectorAll(".card-bleed, .card-photo, .card-scrim, .card-frame, .card-photo-tint, .card-tint, .torn-sheet, .paper-grain").forEach((node) => {
          (node as HTMLElement).style.visibility = mode === "line" ? "hidden" : "";
        });
      }
      document.querySelectorAll(".card-line").forEach((node) => {
        const line = node as HTMLElement;
        const show = mode === "line" && line.dataset.lineId === lineId;
        line.style.visibility = show ? "visible" : "hidden";
      });
    },
    { mode, lineId },
  );
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

async function shoot(page: Page, file: string, transparent: boolean): Promise<void> {
  const stage = await page.$(".video-stage");
  if (!stage) throw new Error("The video stage did not render.");
  await stage.screenshot({ path: file, type: "png", omitBackground: transparent });
}

function num(value: number): string {
  return value.toFixed(3);
}

function buildFilter(timeline: Timeline, lineCount: number, audioIndex: number, hasMusic: boolean): string {
  const fit = `scale=${VIDEO_W}:${VIDEO_H}:flags=lanczos,setsar=1`;
  const parts: string[] = [];
  if (timeline.halo) {
    parts.push(`[1:v]${fit},format=rgba,split[cardA][cardB]`);
    parts.push(`[cardB]gblur=sigma=16,colorchannelmixer=rr=1.25:gg=1.02:bb=0.62:aa=0.72,fade=t=in:st=${num(timeline.cardStart)}:d=${num(timeline.cardDur + 0.2)}:alpha=1[halo]`);
    parts.push(`[0:v]${fit},format=rgba,fade=t=in:st=0:d=0.6[plate]`);
    parts.push(`[plate][halo]overlay=0:0:format=auto[bg]`);
    parts.push(`[cardA]fade=t=in:st=${num(timeline.cardStart + 0.15)}:d=${num(timeline.cardDur)}:alpha=1[card]`);
    parts.push(`[bg][card]overlay=0:0:format=auto[v0]`);
  } else {
    parts.push(`[0:v]${fit},format=rgba,fade=t=in:st=0:d=0.55[plate]`);
    parts.push(`[1:v]${fit},format=rgba,fade=t=in:st=${num(timeline.cardStart)}:d=${num(timeline.cardDur)}:alpha=1[card]`);
    parts.push(`[plate][card]overlay=0:0:format=auto[v0]`);
  }

  let last = "v0";
  for (let i = 0; i < lineCount; i += 1) {
    const start = timeline.starts[i] ?? timeline.cardStart + timeline.cardDur;
    const end = start + timeline.lineFade;
    const input = i + 2;
    parts.push(`[${input}:v]${fit},format=rgba,fade=t=in:st=${num(start)}:d=${num(timeline.lineFade)}:alpha=1[ln${i}]`);
    const y = `'if(lt(t,${num(start)}),${timeline.lineRise},if(lt(t,${num(end)}),${timeline.lineRise}*(1-(t-${num(start)})/${num(timeline.lineFade)}),0))'`;
    parts.push(`[${last}][ln${i}]overlay=0:y=${y}:format=auto[v${i + 1}]`);
    last = `v${i + 1}`;
  }

  if (timeline.sparkle) {
    const s0 = 2 + lineCount;
    const s1 = s0 + 1;
    const outStart = Math.max(1, timeline.duration - 3.3);
    parts.push(`[${s0}:v]${fit},format=rgba,fade=t=in:st=0.9:d=0.6:alpha=1,fade=t=out:st=${num(outStart)}:d=0.8:alpha=1[sp0]`);
    parts.push(`[${last}][sp0]overlay=x='16*sin(t*0.85)':y='10*sin(t*0.55)':format=auto[spv0]`);
    parts.push(`[${s1}:v]${fit},format=rgba,fade=t=in:st=1.2:d=0.7:alpha=1,fade=t=out:st=${num(outStart + 0.15)}:d=0.8:alpha=1[sp1]`);
    parts.push(`[spv0][sp1]overlay=x='-14*sin(t*0.7)':y='12*sin(t*0.48+1.2)':format=auto[spv1]`);
    last = "spv1";
  }

  const frames = Math.max(1, Math.round(timeline.duration * VIDEO_FPS));
  if (timeline.zoom > 0.001) {
    parts.push(`[${last}]fps=${VIDEO_FPS},zoompan=z='1+(${timeline.zoom.toFixed(4)}*on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${VIDEO_W}x${VIDEO_H}:fps=${VIDEO_FPS}[zoomed]`);
    last = "zoomed";
  }
  parts.push(`[${last}]fps=${VIDEO_FPS},format=yuv420p,setsar=1[vout]`);

  const fadeOut = Math.max(0.2, timeline.duration - 1.25);
  if (hasMusic) {
    parts.push(`[${audioIndex}:a]aformat=sample_fmts=fltp:channel_layouts=stereo:sample_rates=44100,atrim=0:${num(timeline.duration)},apad=whole_dur=${num(timeline.duration)},afade=t=in:st=0:d=0.35,afade=t=out:st=${num(fadeOut)}:d=1.15,alimiter=limit=0.95,asetpts=PTS-STARTPTS[aout]`);
  } else {
    parts.push(`[${audioIndex}:a]atrim=0:${num(timeline.duration)},asetpts=PTS-STARTPTS[aout]`);
  }
  return parts.join(";");
}

function runFfmpeg(args: string[], duration: number, onRatio: (ratio: number) => void, getProc: (proc: ChildProcess) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegBin(), args, { stdio: ["ignore", "pipe", "pipe"] });
    getProc(proc);
    let err = "";
    proc.stdout.on("data", (chunk: Buffer) => {
      const match = chunk.toString().match(/out_time_ms=(\d+)/);
      if (!match) return;
      const raw = Number(match[1]);
      const seconds = raw > 100000 ? raw / 1e6 : raw / 1000;
      onRatio(Math.max(0, Math.min(1, seconds / duration)));
    });
    proc.stderr.on("data", (chunk: Buffer) => {
      err += chunk.toString();
      if (err.length > 24000) err = err.slice(-16000);
    });
    proc.on("error", (error) => {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        reject(new Error("ffmpeg is not installed on the server."));
        return;
      }
      reject(error);
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else {
        const tail = err.split("\n").map((line) => line.trim()).filter(Boolean).slice(-8).join(" ");
        reject(new Error(tail || `ffmpeg exited with code ${code}.`));
      }
    });
  });
}

export async function renderStatusVideo(options: {
  jobId: string;
  templateId: string;
  state: CardState;
  style: VideoStyleId;
  audioPath: string | null;
  onProgress: (progress: number, phase: string) => void;
}): Promise<string> {
  const { jobId, templateId, state, style, audioPath, onProgress } = options;
  const dir = jobDir(jobId);
  let page: Page | null = null;
  let exportJobId = "";
  let captureOpen = true;
  const run: { cancelled: boolean; proc: ChildProcess | null } = { cancelled: false, proc: null };
  const timer = setTimeout(() => {
    run.cancelled = true;
    void page?.close().catch(() => undefined);
    run.proc?.kill("SIGKILL");
  }, 120_000);
  const check = () => {
    if (run.cancelled) throw new Error("The video took too long and was stopped.");
  };

  try {
    onProgress(0.05, "Opening the card…");
    exportJobId = writeJob({ templateId, state, preset: state.preset || undefined });
    const browser = await getBrowser();
    page = await browser.newPage();
    await page.setViewport({ width: VIDEO_W, height: VIDEO_H, deviceScaleFactor: 1 });
    const port = process.env.PORT || "3000";
    const url = `http://127.0.0.1:${port}/render/${exportJobId}?mode=video`;
    await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
    await page.waitForSelector('[data-card][data-ready="true"]', { timeout: 30000 });
    await page.waitForSelector(".video-stage", { timeout: 5000 });
    check();

    const lineIds = await page.$$eval(".card-line", (nodes) =>
      nodes.map((node) => (node as HTMLElement).dataset.lineId || "").filter((id) => id.length > 0),
    );
    const timeline = planTimeline(style, lineIds.length);
    onProgress(0.12, "Filming the card…");

    const plate = path.join(dir, "plate.png");
    const base = path.join(dir, "base.png");
    await setCapture(page, "plate");
    await shoot(page, plate, false);
    check();
    await setCapture(page, "base");
    await shoot(page, base, true);

    const lineFiles: string[] = [];
    for (let i = 0; i < lineIds.length; i += 1) {
      check();
      const file = path.join(dir, `line-${i}.png`);
      await setCapture(page, "line", lineIds[i]);
      await shoot(page, file, true);
      lineFiles.push(file);
      onProgress(0.12 + 0.46 * ((i + 1) / lineIds.length), "Filming the card…");
    }
    if (lineIds.length === 0) onProgress(0.55, "Filming the card…");

    await page.close().catch(() => undefined);
    page = null;
    captureOpen = false;
    if (exportJobId) deleteJob(exportJobId);
    exportJobId = "";
    check();

    const sparkles = timeline.sparkle ? sparkleFrames() : [];
    const inputs: string[][] = [];
    const still = (file: string) => {
      inputs.push(["-loop", "1", "-framerate", String(VIDEO_FPS), "-t", num(timeline.duration), "-i", file]);
    };
    still(plate);
    still(base);
    for (const file of lineFiles) still(file);
    for (const file of sparkles) still(file);
    const audioIndex = inputs.length;
    if (audioPath) inputs.push(["-t", num(timeline.duration), "-i", audioPath]);
    else inputs.push(["-f", "lavfi", "-t", num(timeline.duration), "-i", "anullsrc=channel_layout=stereo:sample_rate=44100"]);

    const out = path.join(dir, "out.mp4");
    const args = [
      "-y",
      "-hide_banner",
      ...inputs.flat(),
      "-filter_complex",
      buildFilter(timeline, lineFiles.length, audioIndex, Boolean(audioPath)),
      "-map",
      "[vout]",
      "-map",
      "[aout]",
      "-c:v",
      "libx264",
      "-profile:v",
      "high",
      "-level:v",
      "4.0",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      "22",
      "-maxrate",
      "3500k",
      "-bufsize",
      "7000k",
      "-r",
      String(VIDEO_FPS),
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-movflags",
      "+faststart",
      "-t",
      num(timeline.duration),
      "-threads",
      "2",
      "-progress",
      "pipe:1",
      "-nostats",
      out,
    ];

    onProgress(0.62, "Composing the video…");
    await runFfmpeg(args, timeline.duration, (ratio) => {
      onProgress(0.62 + 0.36 * ratio, "Composing the video…");
    }, (proc) => {
      run.proc = proc;
    });
    check();

    for (const file of [plate, base, ...lineFiles]) fs.rmSync(file, { force: true });
    if (!fs.existsSync(out) || fs.statSync(out).size < 1000) throw new Error("The video file was empty.");
    onProgress(1, "Ready");
    return out;
  } catch (error) {
    if (captureOpen) resetBrowser();
    throw error;
  } finally {
    clearTimeout(timer);
    if (run.cancelled) {
      try {
        run.proc?.kill("SIGKILL");
      } catch {
        // The encoder may already have exited.
      }
    }
    await page?.close().catch(() => undefined);
    if (exportJobId) deleteJob(exportJobId);
  }
}
