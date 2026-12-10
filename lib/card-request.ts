import type { CardState, Nusach, Overrides } from "./types";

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
}): CardState {
  const nusach: Nusach = input.nusach === "ashkenaz" || input.nusach === "short" ? input.nusach : "chassidish";
  const scale = Math.min(1.6, Math.max(0.7, Number(input.scale) || 1));
  const globalColor = typeof input.globalColor === "string" && /^#[0-9a-fA-F]{6}$/.test(input.globalColor) ? input.globalColor : null;
  return {
    values: cleanValues(input.values),
    nusach,
    scale,
    globalColor,
    overrides: cleanOverrides(input.overrides),
  };
}
