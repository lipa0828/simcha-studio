import fs from "fs";
import path from "path";
import { aiConfig, aiMockEnabled, imageBufferFromJson } from "./ai";

/** Repaint one catalog photograph. Returns null when this key cannot edit images. */
export async function editCardPhoto(src: string, instruction: string): Promise<Buffer | null> {
  const cfg = aiConfig();
  if (!cfg.apiKey || !cfg.imageModel || aiMockEnabled()) return null;
  if (!/^\/cards\/[a-z0-9-]+\.jpe?g$/.test(src)) return null;
  const root = path.resolve(process.cwd(), "public", "cards");
  const file = path.resolve(process.cwd(), "public", src.slice(1));
  if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file)) return null;
  const bytes = fs.readFileSync(file);
  const form = new FormData();
  form.set("model", cfg.imageModel);
  form.set(
    "prompt",
    [
      instruction.replace(/\s+/g, " ").slice(0, 400),
      "Keep the same still-life photograph, framing, and objects.",
      "Change only the color that was requested.",
      "No letters, no words, no logo, no watermark.",
    ].join(" "),
  );
  form.set("image", new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), "card.jpg");
  try {
    const response = await fetch(`${cfg.baseUrl}/images/edits`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}` },
      body: form,
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return null;
    return imageBufferFromJson(await response.json());
  } catch {
    return null;
  }
}
