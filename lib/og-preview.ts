import fs from "fs";
import path from "path";
import { getBrowser } from "./browser";
import { writeJob, deleteJob } from "./jobs";
import { dataDir } from "./paths";
import { sampleState } from "./samples";
import type { Template } from "./types";

export function ogFilePath(id: string): string | null {
  if (!/^[a-z0-9-]{3,64}$/.test(id)) return null;
  const dir = path.resolve(dataDir(), "og");
  const file = path.resolve(dir, `${id}.jpg`);
  if (!file.startsWith(dir + path.sep)) return null;
  return file;
}

export function publishedOgExists(id: string): boolean {
  const file = ogFilePath(id);
  return Boolean(file && fs.existsSync(file));
}

/** Render a 1200×630 JPEG for WhatsApp. Failures must not block publishing. */
export async function writeOgPreview(template: Template): Promise<void> {
  const dest = ogFilePath(template.id);
  if (!dest) return;
  const jobId = writeJob({ templateId: template.id, state: sampleState(template) });
  try {
    const port = process.env.PORT || "3000";
    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
      await page.goto(`http://127.0.0.1:${port}/render/${jobId}?mode=og`, { waitUntil: "networkidle0", timeout: 60000 });
      await page.waitForSelector('[data-card][data-ready="true"]', { timeout: 30000 });
      const shot = await page.screenshot({ type: "jpeg", quality: 82, clip: { x: 0, y: 0, width: 1200, height: 630 } });
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, shot);
    } finally {
      await page.close().catch(() => undefined);
    }
  } catch (error) {
    console.error("Open Graph preview was not written", error);
  } finally {
    deleteJob(jobId);
  }
}
