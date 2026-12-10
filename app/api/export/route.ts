import { NextResponse } from "next/server";
import { getBrowser, resetBrowser } from "@/lib/browser";
import { deleteJob, writeJob } from "@/lib/jobs";
import { getTemplate } from "@/lib/templates";
import type { CardState, Nusach, Overrides } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cleanValues(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object") return {};
  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9]{1,40}$/.test(key)) continue;
    if (typeof value !== "string") continue;
    values[key] = value.slice(0, 240);
  }
  return values;
}

function cleanOverrides(input: unknown): Overrides {
  if (!input || typeof input !== "object") return {};
  const overrides: Overrides = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9-]{1,40}$/.test(key) || !value || typeof value !== "object") continue;
    const source = value as Record<string, unknown>;
    const next: Overrides[string] = {};
    if (typeof source.text === "string") next.text = source.text.slice(0, 800);
    if (typeof source.font === "string") next.font = source.font.slice(0, 80);
    if (typeof source.color === "string" && /^#[0-9a-fA-F]{6}$/.test(source.color)) next.color = source.color;
    if (typeof source.size === "number" && source.size >= 1 && source.size <= 16) next.size = source.size;
    if (typeof source.dy === "number" && source.dy >= -40 && source.dy <= 40) next.dy = source.dy;
    if (Object.keys(next).length) overrides[key] = next;
  }
  return overrides;
}

export async function POST(request: Request) {
  let jobId = "";
  try {
    const body = (await request.json()) as {
      templateId?: string;
      format?: string;
      values?: unknown;
      nusach?: string;
      scale?: number;
      globalColor?: string | null;
      overrides?: unknown;
    };
    const template = getTemplate(String(body.templateId || ""));
    if (!template) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
    const format = body.format === "pdf" ? "pdf" : "png";
    const nusach: Nusach = body.nusach === "ashkenaz" || body.nusach === "short" ? body.nusach : "chassidish";
    const scale = Math.min(1.6, Math.max(0.7, Number(body.scale) || 1));
    const globalColor = typeof body.globalColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.globalColor) ? body.globalColor : null;
    const state: CardState = {
      values: cleanValues(body.values),
      nusach,
      scale,
      globalColor,
      overrides: cleanOverrides(body.overrides),
    };
    jobId = writeJob({ templateId: template.id, state });
    const port = process.env.PORT || "3000";
    const url = `http://127.0.0.1:${port}/render/${jobId}${format === "pdf" ? "?paper=letter" : ""}`;
    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      await page.setViewport(
        format === "png"
          ? { width: 1400, height: 1900, deviceScaleFactor: 2 }
          : { width: 900, height: 1200, deviceScaleFactor: 2 },
      );
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      await page.waitForSelector('[data-card][data-ready="true"]', { timeout: 30000 });
      if (format === "png") {
        const element = await page.$("[data-card]");
        if (!element) throw new Error("Card was not rendered.");
        const image = await element.screenshot({ type: "png" });
        return new NextResponse(Buffer.from(image), {
          headers: {
            "Content-Type": "image/png",
            "Content-Disposition": `attachment; filename="${template.id}.png"`,
            "Cache-Control": "no-store",
          },
        });
      }
      await page.emulateMediaType("print");
      const pdf = await page.pdf({
        width: "8.5in",
        height: "11in",
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
        pageRanges: "1",
      });
      return new NextResponse(Buffer.from(pdf), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${template.id}.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    } finally {
      await page.close().catch(() => undefined);
      if (jobId) deleteJob(jobId);
    }
  } catch (error) {
    console.error(error);
    resetBrowser();
    const message = error instanceof Error ? error.message : "Export failed.";
    return NextResponse.json({ error: `The print file could not be rendered. ${message}` }, { status: 500 });
  }
}
