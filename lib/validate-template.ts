import { leafCategories, occasionCategories } from "./categories";
import { PANEL_PRESETS } from "./design-build";
import { plainText } from "./plain-text";
import type { Template, TemplateBlock } from "./types";

const presets = new Set<string>(PANEL_PRESETS);

const categories = new Set([...leafCategories, ...occasionCategories].map((category) => category.slug));

export function validateTemplate(input: unknown): { ok: true; template: Template } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "JSON must be an object." };
  const value = input as Template;
  if (!/^[a-z0-9-]{3,64}$/.test(value.id || "")) {
    return { ok: false, error: "id must be 3–64 lowercase letters, numbers, or hyphens." };
  }
  if (!categories.has(value.category)) {
    return { ok: false, error: `category must be one of: ${[...categories].join(", ")}.` };
  }
  const name = plainText(value.name, 80);
  if (!name) return { ok: false, error: "name is required." };
  if (!value.art || (value.art.kind !== "photo" && value.art.kind !== "panel")) {
    return { ok: false, error: "art.kind must be photo or panel." };
  }
  if (value.art.kind === "photo" && !value.art.src && !value.art.bgImage) return { ok: false, error: "A photo design needs art.src, or upload an image with it." };
  if (value.art.kind === "photo" && value.art.bgImage && !/^\/cards\/[a-z0-9-]+\.jpg$/.test(value.art.bgImage)) {
    return { ok: false, error: "bgImage must be a /cards/*.jpg photograph." };
  }
  if (value.art.kind === "panel" && !presets.has(value.art.preset)) {
    return { ok: false, error: `art.preset must be one of: ${[...presets].join(", ")}.` };
  }
  if (!Array.isArray(value.fields) || value.fields.length === 0) return { ok: false, error: "fields must be a non-empty array." };
  if (!Array.isArray(value.blocks) || value.blocks.length === 0) return { ok: false, error: "blocks must be a non-empty array." };
  for (const block of value.blocks) {
    if (!block?.id || !block.nusach) return { ok: false, error: "Each block needs an id and a nusach object." };
  }
  const blocks: TemplateBlock[] = value.blocks.map((block) => ({
    ...block,
    nusach: {
      chassidish: plainText(block.nusach?.chassidish, 800),
      ashkenaz: plainText(block.nusach?.ashkenaz, 800),
      short: plainText(block.nusach?.short, 800),
      yi: plainText(block.nusach?.yi, 800),
    },
  }));
  return {
    ok: true,
    template: {
      ...value,
      name,
      blocks,
      free: value.free !== false,
      featured: Boolean(value.featured),
      style: value.style || (value.art.kind === "panel" ? "formal" : "moody"),
      aspect: value.aspect?.w && value.aspect?.h ? value.aspect : { w: 3, h: 4 },
    },
  };
}
