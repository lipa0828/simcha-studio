import { PANEL_PRESETS, isPreset, type PanelPreset } from "./design-build";
import { HEBREW_FONTS } from "./fields";
import { plainText } from "./plain-text";
import type { Nusach, Template } from "./types";

export type CardPatch = {
  values?: Record<string, string>;
  nusach?: Nusach;
  scale?: number;
  globalColor?: string | null;
  overrides?: Record<string, { text?: string; font?: string; size?: number; color?: string; dy?: number }>;
  preset?: PanelPreset;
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
  if (source.nusach === "chassidish" || source.nusach === "ashkenaz" || source.nusach === "short") patch.nusach = source.nusach;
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
      if (Object.keys(next).length) overrides[id] = next;
    }
    if (Object.keys(overrides).length) patch.overrides = overrides;
  }
  if (template.art.kind === "panel" && typeof source.preset === "string" && isPreset(source.preset)) patch.preset = source.preset;
  return patch;
}

export function patchIsEmpty(patch: CardPatch): boolean {
  return !patch.values && !patch.nusach && patch.scale == null && patch.globalColor === undefined && !patch.overrides && !patch.preset;
}
