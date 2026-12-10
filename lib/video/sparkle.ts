import fs from "fs";
import os from "os";
import path from "path";
import { VIDEO_H, VIDEO_W } from "./motion";
import { writeRgbaPng } from "./png";

function paintSparkle(rgba: Buffer, width: number, cx: number, cy: number, radius: number, alpha: number): void {
  const r = Math.ceil(radius);
  for (let y = -r; y <= r; y += 1) {
    const py = cy + y;
    if (py < 0 || py >= VIDEO_H) continue;
    for (let x = -r; x <= r; x += 1) {
      const px = cx + x;
      if (px < 0 || px >= width) continue;
      const dist = Math.sqrt(x * x + y * y);
      const axis = Math.min(Math.abs(x), Math.abs(y));
      const glow = Math.exp(-(dist * dist) / (2 * radius * radius * 0.35));
      const star = axis <= 0.6 ? Math.exp(-Math.abs(x + y) / (radius * 0.55)) * 0.85 : 0;
      const a = Math.round(Math.min(1, glow + star) * alpha);
      if (a <= 2) continue;
      const i = (py * width + px) * 4;
      const next = Math.min(255, rgba[i + 3] + a);
      rgba[i] = 236;
      rgba[i + 1] = 204;
      rgba[i + 2] = 132;
      rgba[i + 3] = next;
    }
  }
}

function buildSparkle(seed: number): Buffer {
  const rgba = Buffer.alloc(VIDEO_W * VIDEO_H * 4);
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const cardLeft = 70;
  const cardRight = VIDEO_W - 70;
  const cardTop = 280;
  const cardBottom = 1620;
  let placed = 0;
  let tries = 0;
  while (placed < 42 && tries < 600) {
    tries += 1;
    const x = Math.floor(rand() * VIDEO_W);
    const y = Math.floor(rand() * VIDEO_H);
    const inside = x > cardLeft && x < cardRight && y > cardTop && y < cardBottom;
    if (inside && rand() > 0.12) continue;
    const radius = 3 + rand() * 11;
    const alpha = 90 + rand() * 120;
    paintSparkle(rgba, VIDEO_W, x, y, radius, alpha);
    placed += 1;
  }
  return rgba;
}

export function sparkleFrames(): [string, string] {
  const dir = path.join(os.tmpdir(), "simcha-studio-sparkles");
  fs.mkdirSync(dir, { recursive: true });
  const files: [string, string] = [path.join(dir, "sparkle-a.png"), path.join(dir, "sparkle-b.png")];
  const seeds = [0x51a7c0, 0x9e33b1];
  files.forEach((file, index) => {
    if (fs.existsSync(file) && fs.statSync(file).size > 500) return;
    writeRgbaPng(file, VIDEO_W, VIDEO_H, buildSparkle(seeds[index]));
  });
  return files;
}
