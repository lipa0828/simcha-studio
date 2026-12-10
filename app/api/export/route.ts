import { NextResponse } from "next/server";
import { getBrowser, resetBrowser } from "@/lib/browser";
import { cleanCardState } from "@/lib/card-request";
import { deleteJob, writeJob } from "@/lib/jobs";
import { isPreset } from "@/lib/design-build";
import { getTemplate } from "@/lib/templates";
import type { CardState } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
      preset?: string;
      size?: string;
    };
    const template = getTemplate(String(body.templateId || ""));
    if (!template) return NextResponse.json({ error: "Unknown design." }, { status: 404 });
    const format = body.format === "pdf" ? "pdf" : "png";
    const size = ["square", "story", "a5", "letter", "poster"].includes(String(body.size || "")) ? String(body.size) : format === "pdf" ? "letter" : "story";
    const state: CardState = cleanCardState(body);
    const preset = template.art.kind === "panel" && isPreset(String(body.preset || "")) ? body.preset : undefined;
    jobId = writeJob({ templateId: template.id, state, preset });
    const port = process.env.PORT || "3000";
    const url = `http://127.0.0.1:${port}/render/${jobId}?size=${size}`;
    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      const pixels = size === "square" ? { width: 1080, height: 1080 } : size === "poster" ? { width: 1200, height: 1600 } : size === "a5" ? { width: 874, height: 1240 } : { width: 1080, height: 1920 };
      await page.setViewport({ ...pixels, deviceScaleFactor: format === "png" ? 2 : 1 });
      await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      await page.waitForSelector('[data-card][data-ready="true"]', { timeout: 30000 });
      if (format === "png") {
        const element = await page.$("[data-export], [data-card]");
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
      const paper = size === "a5" ? { width: "148mm", height: "210mm" } : size === "poster" ? { width: "18in", height: "24in" } : { width: "8.5in", height: "11in" };
      const pdf = await page.pdf({
        ...paper,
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
