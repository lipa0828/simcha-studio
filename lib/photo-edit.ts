import fs from "fs";
import path from "path";
import { aiConfig, aiMockEnabled, imageBufferFromJson } from "./ai";
import { readCardMedia } from "./card-media";

const EDIT_PROMPT =
  "Edit this overhead flat-lay invitation background photo: USER. Keep the exact same overhead flat-lay layout and keep the blank center invitation card completely blank, clean, crisp, and free of any text, letters, or watermarks. Change ONLY what the user requested.";

/** Repaint the clean background photograph. Returns null when this key cannot edit images. */
export async function editCardPhoto(src: string, instruction: string): Promise<Buffer | null> {
  const cfg = aiConfig();
  if (!cfg.apiKey || !cfg.imageModel || aiMockEnabled()) return null;
  const photo = loadPhoto(src);
  if (!photo) {
    console.error(`[photo-edit] no clean background for ${src}`);
    return null;
  }
  const prompt = EDIT_PROMPT.replace("USER", instruction.replace(/\s+/g, " ").slice(0, 400));
  const dataUrl = `data:${photo.mime};base64,${photo.bytes.toString("base64")}`;
  const kind = providerKind(cfg.baseUrl, cfg.imageModel);
  if (kind === "openai") {
    return (await postMultipart(cfg, photo, prompt)) || (await postJsonEdit(cfg, dataUrl, prompt)) || (await postChatImage(cfg, dataUrl, prompt));
  }
  const edited = await postJsonEdit(cfg, dataUrl, prompt);
  if (edited) return edited;
  if (kind === "xai") return null;
  return (await postMultipart(cfg, photo, prompt)) || (await postChatImage(cfg, dataUrl, prompt));
}

function providerKind(baseUrl: string, model: string): "xai" | "openai" | "other" {
  let host = baseUrl.toLowerCase();
  try {
    host = new URL(baseUrl).host.toLowerCase();
  } catch {
    host = baseUrl.toLowerCase();
  }
  if (host === "x.ai" || host.endsWith(".x.ai") || model.startsWith("grok-")) return "xai";
  if (host.includes("openai.com") || model.startsWith("gpt-image") || model.startsWith("dall-e")) return "openai";
  return "other";
}

function loadPhoto(src: string): { bytes: Buffer; mime: string; name: string } | null {
  if (/^\/cards\/[a-z0-9-]+\.jpe?g$/.test(src)) {
    const root = path.resolve(process.cwd(), "public", "cards");
    const file = path.resolve(process.cwd(), "public", src.slice(1));
    if (!file.startsWith(`${root}${path.sep}`) || !fs.existsSync(file)) return null;
    return { bytes: fs.readFileSync(file), mime: "image/jpeg", name: path.basename(file) };
  }
  if (!/^\/api\/card-media\/[a-f0-9]{32}\.(png|jpe?g|webp)$/.test(src)) return null;
  const media = readCardMedia(src.slice("/api/card-media/".length));
  if (!media) return null;
  const ext = media.type === "image/png" ? "png" : media.type === "image/webp" ? "webp" : "jpg";
  return { bytes: media.bytes, mime: media.type, name: `card.${ext}` };
}

async function postJsonEdit(cfg: ReturnType<typeof aiConfig>, dataUrl: string, prompt: string): Promise<Buffer | null> {
  const url = `${cfg.baseUrl}/images/edits`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: cfg.imageModel,
        prompt,
        image: { type: "image_url", url: dataUrl },
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!response.ok) {
      await logFailure("json /images/edits", cfg.imageModel, response);
      return null;
    }
    const bytes = await imageBufferFromJson(await response.json());
    if (!bytes) console.error(`[photo-edit] json /images/edits model=${cfg.imageModel} returned no image`);
    return bytes;
  } catch (error) {
    console.error(`[photo-edit] json /images/edits model=${cfg.imageModel} ${errorName(error)}`);
    return null;
  }
}

async function postMultipart(cfg: ReturnType<typeof aiConfig>, photo: { bytes: Buffer; mime: string; name: string }, prompt: string): Promise<Buffer | null> {
  const url = `${cfg.baseUrl}/images/edits`;
  const form = new FormData();
  form.set("model", cfg.imageModel);
  form.set("prompt", prompt);
  form.set("image", new Blob([new Uint8Array(photo.bytes)], { type: photo.mime }), photo.name);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}` },
      body: form,
      signal: AbortSignal.timeout(50000),
    });
    if (!response.ok) {
      await logFailure("multipart /images/edits", cfg.imageModel, response);
      return null;
    }
    const bytes = await imageBufferFromJson(await response.json());
    if (!bytes) console.error(`[photo-edit] multipart /images/edits model=${cfg.imageModel} returned no image`);
    return bytes;
  } catch (error) {
    console.error(`[photo-edit] multipart /images/edits model=${cfg.imageModel} ${errorName(error)}`);
    return null;
  }
}

async function postChatImage(cfg: ReturnType<typeof aiConfig>, dataUrl: string, prompt: string): Promise<Buffer | null> {
  const url = `${cfg.baseUrl}/chat/completions`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: cfg.imageModel,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: `${prompt} Reply with the edited image only.` },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(50000),
    });
    if (!response.ok) {
      await logFailure("chat image", cfg.imageModel, response);
      return null;
    }
    const bytes = await imageBufferFromJson(await response.json());
    if (!bytes) console.error(`[photo-edit] chat image model=${cfg.imageModel} returned no image`);
    return bytes;
  } catch (error) {
    console.error(`[photo-edit] chat image model=${cfg.imageModel} ${errorName(error)}`);
    return null;
  }
}

async function logFailure(label: string, model: string, response: Response): Promise<void> {
  const raw = await response.text().catch(() => "");
  const detail = raw.replace(/sk-[A-Za-z0-9_-]+/g, "[key]").replace(/[A-Za-z0-9+/]{80,}/g, "[data]").replace(/\s+/g, " ").slice(0, 360);
  console.error(`[photo-edit] ${label} model=${model} status=${response.status} ${detail}`);
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "error";
}
