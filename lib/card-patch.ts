import { isCardMediaSrc } from "./card-media";
import { isPlacedSrc } from "./placed-src";
import { PANEL_PRESETS, isPreset, type PanelPreset } from "./design-build";
import { HEBREW_FONTS } from "./fields";
import { plainText } from "./plain-text";
import type { CardExtra, CardImage, Nusach, PhotoTint, Template } from "./types";

export type CardPatch = {
  values?: Record<string, string>;
  nusach?: Nusach;
  scale?: number;
  globalColor?: string | null;
  overrides?: Record<string, { text?: string; font?: string; size?: number; color?: string; dy?: number; dx?: number; rotate?: number; foil?: boolean; hidden?: boolean; skip?: number[] }>;
  preset?: PanelPreset;
  extras?: CardExtra[];
  images?: CardImage[];
  frame?: "none" | "gold" | "double";
  background?: string | null;
  accent?: string | null;
  tint?: string | null;
  photoTint?: PhotoTint | null;
  font?: string | null;
  fontWeight?: number | null;
  align?: "center" | "start" | "end";
  ornament?: "none" | "rule" | "dots" | "leaves";
  removeLines?: string[];
};

const fonts = new Set<string>(HEBREW_FONTS);

export function backgroundOptions(template: Template): PanelPreset[] {
  if (template.art.kind !== "panel") return [];
  return [...PANEL_PRESETS];
}

export function validateCardPatch(template: Template, input: unknown): CardPatch {
  if (!input || typeof input !== "object") return {};
  const source = input as Record<string, unknown>;
  const patch: CardPatch = {};
  const fieldSet = new Set(template.fields);
  if (source.values && typeof source.values === "object") {
    const values: Record<string, string> = {};
    for (const [key, value] of Object.entries(source.values as Record<string, unknown>)) {
      if (!fieldSet.has(key)) continue;
      values[key] = plainText(value, 240);
    }
    if (Object.keys(values).length) patch.values = values;
  }
  if (source.nusach === "chassidish" || source.nusach === "ashkenaz" || source.nusach === "short" || source.nusach === "yi") patch.nusach = source.nusach;
  if (typeof source.scale === "number" && Number.isFinite(source.scale)) {
    patch.scale = Math.min(1.45, Math.max(0.75, source.scale));
  }
  if (source.globalColor === null) patch.globalColor = null;
  if (typeof source.globalColor === "string" && /^#[0-9a-fA-F]{6}$/.test(source.globalColor)) patch.globalColor = source.globalColor;
  if (source.overrides && typeof source.overrides === "object") {
    const allowed = new Set(template.blocks.map((block) => block.id));
    const overrides: NonNullable<CardPatch["overrides"]> = {};
    for (const [id, value] of Object.entries(source.overrides as Record<string, unknown>)) {
      if (!allowed.has(id) || !value || typeof value !== "object") continue;
      const row = value as Record<string, unknown>;
      const next: NonNullable<CardPatch["overrides"]>[string] = {};
      if (typeof row.text === "string") next.text = plainText(row.text, 800);
      if (typeof row.font === "string" && fonts.has(row.font)) next.font = row.font;
      if (typeof row.color === "string" && /^#[0-9a-fA-F]{6}$/.test(row.color)) next.color = row.color;
      if (typeof row.size === "number" && row.size >= 1.6 && row.size <= 12) next.size = row.size;
      if (typeof row.dy === "number" && row.dy >= -24 && row.dy <= 24) next.dy = row.dy;
      if (typeof row.dx === "number" && row.dx >= -40 && row.dx <= 40) next.dx = row.dx;
      if (typeof row.rotate === "number" && row.rotate >= -180 && row.rotate <= 180) next.rotate = row.rotate;
      if (row.foil === true) next.foil = true;
      if (row.hidden === true) next.hidden = true;
      if (Array.isArray(row.skip)) {
        const skip = row.skip.filter((item) => typeof item === "number" && item >= 0 && item < 24).slice(0, 24);
        if (skip.length) next.skip = skip;
      }
      if (Object.keys(next).length) overrides[id] = next;
    }
    if (Object.keys(overrides).length) patch.overrides = overrides;
  }
  if (typeof source.preset === "string" && isPreset(source.preset)) patch.preset = source.preset;
  if (Array.isArray(source.extras)) {
    const extras: CardExtra[] = [];
    for (const item of source.extras.slice(0, 8)) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const text = plainText(row.text, 240);
      if (!text) continue;
      extras.push({
        id: /^[a-z0-9-]{2,24}$/.test(String(row.id || "")) ? String(row.id) : `x${extras.length + 1}`,
        text,
        y: clamp(row.y, 8, 92, 70),
        size: clamp(row.size, 1.6, 8, 3),
        color: typeof row.color === "string" && /^#[0-9a-fA-F]{6}$/.test(row.color) ? row.color : "#1c1a17",
        font: typeof row.font === "string" && fonts.has(row.font) ? row.font : undefined,
        rotate: clamp(row.rotate, -30, 30, 0),
      });
    }
    if (extras.length) patch.extras = extras;
  }
  if (Array.isArray(source.images)) {
    const images: CardImage[] = [];
    for (const item of source.images.slice(0, 4)) {
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      if (typeof row.src !== "string" || !isPlacedSrc(row.src)) continue;
      images.push({
        id: /^[a-z0-9-]{2,32}$/.test(String(row.id || "")) ? String(row.id) : `pic${images.length + 1}`,
        src: row.src,
        x: clamp(row.x, 5, 95, 50),
        y: clamp(row.y, 5, 95, 80),
        w: clamp(row.w, 8, 70, 28),
        h: clamp(row.h, 8, 70, 22),
        rotate: clamp(row.rotate, -45, 45, 0),
      });
    }
    if (images.length) patch.images = images;
  }
  if (source.frame === "none" || source.frame === "gold" || source.frame === "double") patch.frame = source.frame;
  if (source.background === null) patch.background = null;
  if (typeof source.background === "string" && isCardMediaSrc(source.background)) patch.background = source.background;
  if (source.accent === null) patch.accent = null;
  if (typeof source.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(source.accent)) patch.accent = source.accent;
  if (source.tint === null) patch.tint = null;
  if (typeof source.tint === "string" && /^#[0-9a-fA-F]{6}$/.test(source.tint)) patch.tint = source.tint;
  if (source.photoTint === null) patch.photoTint = null;
  if (source.photoTint && typeof source.photoTint === "object") {
    const row = source.photoTint as { color?: unknown; strength?: unknown };
    if (typeof row.color === "string" && /^#[0-9a-fA-F]{6}$/.test(row.color)) {
      const strength = typeof row.strength === "number" && Number.isFinite(row.strength) ? Math.min(0.92, Math.max(0.4, row.strength)) : 0.78;
      patch.photoTint = { color: row.color, strength };
    }
  }
  if (source.font === null) patch.font = null;
  if (typeof source.font === "string" && fonts.has(source.font)) patch.font = source.font;
  if (source.fontWeight === 300 || source.fontWeight === 400 || source.fontWeight === 700) patch.fontWeight = source.fontWeight;
  if (source.align === "center" || source.align === "start" || source.align === "end") patch.align = source.align;
  if (source.ornament === "none" || source.ornament === "rule" || source.ornament === "dots" || source.ornament === "leaves") patch.ornament = source.ornament;
  if (Array.isArray(source.removeLines)) {
    const allowed = new Set(template.blocks.map((block) => block.id));
    const removeLines = source.removeLines.filter((id): id is string => typeof id === "string" && allowed.has(id)).slice(0, 8);
    if (removeLines.length) patch.removeLines = removeLines;
  }
  return patch;
}

function clamp(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function patchIsEmpty(patch: CardPatch): boolean {
  return !patch.values && !patch.nusach && patch.scale == null && patch.globalColor === undefined && !patch.overrides && !patch.preset && !patch.extras && !patch.images && !patch.frame && patch.background === undefined && !patch.removeLines && patch.photoTint === undefined && patch.accent === undefined && patch.tint === undefined;
}
