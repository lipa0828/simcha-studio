import { isCardMediaSrc } from "./card-media";
import { isPlacedSrc } from "./placed-src";
import { isPreset } from "./design-build";
import { HEBREW_FONTS } from "./fields";
import type { CardExtra, CardImage, CardState, Nusach, Overrides, PhotoTint } from "./types";

function cleanPhotoTint(input: unknown): PhotoTint | null | undefined {
  if (input === null) return null;
  if (!input || typeof input !== "object") return undefined;
  const row = input as { color?: unknown; strength?: unknown };
  if (typeof row.color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(row.color)) return undefined;
  const strength = typeof row.strength === "number" && Number.isFinite(row.strength) ? Math.min(0.92, Math.max(0.4, row.strength)) : 0.78;
  return { color: row.color, strength };
}

export function cleanValues(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object") return {};
  const values: Record<string, string> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!/^[a-zA-Z0-9]{1,40}$/.test(key)) continue;
    if (typeof value !== "string") continue;
    values[key] = value.slice(0, 240);
  }
  return values;
}

export function cleanOverrides(input: unknown): Overrides {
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
    if (typeof source.dx === "number" && source.dx >= -40 && source.dx <= 40) next.dx = source.dx;
    if (typeof source.rotate === "number" && source.rotate >= -180 && source.rotate <= 180) next.rotate = source.rotate;
    if (source.foil === true) next.foil = true;
    if (source.hidden === true) next.hidden = true;
    if (Array.isArray(source.skip)) {
      const skip = source.skip.filter((item) => typeof item === "number" && item >= 0 && item < 24).slice(0, 24);
      if (skip.length) next.skip = skip;
    }
    if (Object.keys(next).length) overrides[key] = next;
  }
  return overrides;
}

export function cleanCardState(input: {
  values?: unknown;
  nusach?: unknown;
  scale?: unknown;
  globalColor?: unknown;
  overrides?: unknown;
  extras?: unknown;
  images?: unknown;
  frame?: unknown;
  background?: unknown;
  preset?: unknown;
  accent?: unknown;
  tint?: unknown;
  photoTint?: unknown;
  font?: unknown;
  fontWeight?: unknown;
  align?: unknown;
  ornament?: unknown;
}): CardState {
  const nusach: Nusach = input.nusach === "ashkenaz" || input.nusach === "short" || input.nusach === "yi" ? input.nusach : "chassidish";
  const scale = Math.min(1.6, Math.max(0.7, Number(input.scale) || 1));
  const globalColor = typeof input.globalColor === "string" && /^#[0-9a-fA-F]{6}$/.test(input.globalColor) ? input.globalColor : null;
  const extras = Array.isArray(input.extras)
    ? input.extras.filter((item): item is CardExtra => Boolean(item) && typeof item === "object" && typeof (item as CardExtra).text === "string").slice(0, 8)
    : undefined;
  const images = Array.isArray(input.images)
    ? input.images.filter((item): item is CardImage => Boolean(item) && typeof item === "object" && isPlacedSrc(String((item as CardImage).src || ""))).slice(0, 4)
    : undefined;
  const frame = input.frame === "gold" || input.frame === "double" || input.frame === "none" ? input.frame : undefined;
  const background = input.background === null ? null : typeof input.background === "string" && isCardMediaSrc(input.background) ? input.background : undefined;
  const hex = (value: unknown) => (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : null);
  const fonts = new Set<string>(HEBREW_FONTS);
  return {
    values: cleanValues(input.values),
    nusach,
    scale,
    globalColor,
    overrides: cleanOverrides(input.overrides),
    extras,
    images,
    frame,
    background,
    preset: input.preset === null ? null : typeof input.preset === "string" && isPreset(input.preset) ? input.preset : undefined,
    accent: input.accent === null ? null : hex(input.accent),
    tint: input.tint === null ? null : hex(input.tint),
    photoTint: cleanPhotoTint(input.photoTint),
    font: input.font === null ? null : typeof input.font === "string" && fonts.has(input.font) ? input.font : undefined,
    fontWeight: input.fontWeight === 300 || input.fontWeight === 400 || input.fontWeight === 700 ? input.fontWeight : undefined,
    align: input.align === "start" || input.align === "end" || input.align === "center" ? input.align : undefined,
    ornament: input.ornament === "none" || input.ornament === "rule" || input.ornament === "dots" || input.ornament === "leaves" ? input.ornament : undefined,
  };
}
