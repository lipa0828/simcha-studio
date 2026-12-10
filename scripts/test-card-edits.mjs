import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "simcha-img-"));
process.env.AI_IMAGE_DAILY_LIMIT = "2";

const { imagePromptAllowed, imageGenerationAllowed, saveCardMedia, isCardMediaSrc } = await import("../lib/card-media.ts");
const { validateCardPatch } = await import("../lib/card-patch.ts");
const { getTemplate } = await import("../lib/templates.ts");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(imagePromptAllowed("gold flowers and a bottle of wine"), "a still life is allowed");
assert(!imagePromptAllowed("a portrait of a woman"), "faces and people are refused");
assert(!imagePromptAllowed("face"), "a one-word face prompt is refused");

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const saved = saveCardMedia(png);
assert(saved && isCardMediaSrc(saved.src), "a real PNG is stored under an unguessable id");
assert(saveCardMedia(Buffer.from("not-an-image")) == null, "a text file is not stored as a picture");

const first = imageGenerationAllowed("203.0.113.10");
const second = imageGenerationAllowed("203.0.113.10");
const third = imageGenerationAllowed("198.51.100.10");
assert(first.ok && second.ok && !third.ok, "the daily cap stops the next picture");

const template = getTemplate("sz-ivory");
assert(template, "sz-ivory exists");
const evil = validateCardPatch(template, { images: [{ src: "/api/media/../../etc/passwd", x: 10, y: 10, w: 10, h: 10 }], background: "https://evil.example/a.jpg" });
assert(!evil.images && evil.background === undefined, "outside pictures are dropped");
const placed = validateCardPatch(template, { images: [{ src: saved.src, x: 40, y: 80, w: 20, h: 16 }], frame: "gold", extras: [{ text: "הסבא", y: 70, size: 2.4 }] });
assert(placed.images?.[0].src === saved.src && placed.frame === "gold" && placed.extras?.[0].text === "הסבא", "a customer picture, frame, and line stay on this card");

console.log("card edit checks passed");
