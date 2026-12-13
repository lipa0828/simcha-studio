import type { CardState, ResolvedBlock, Template } from "./types";

function fillLine(line: string, values: Record<string, string>): string {
  const keys = [...line.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
  if (keys.length && keys.some((key) => !String(values[key] || "").trim())) return "";
  return line.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] || "").trim());
}

export function resolveBlocks(template: Template, state: CardState): ResolvedBlock[] {
  const resolved: ResolvedBlock[] = [];
  for (const block of template.blocks) {
    const override = state.overrides[block.id] || {};
    const skip = new Set(override.skip || []);
    let text = override.text;
    if (text == null) {
      const raw = block.nusach[state.nusach] ?? block.nusach.chassidish ?? "";
      text = raw
        .split("\n")
        .map((line, index) => (skip.has(index) ? "" : fillLine(line, state.values)))
        .filter((line) => line.trim().length > 0)
        .join("\n");
    } else if (skip.size) {
      text = text
        .split("\n")
        .filter((_, index) => !skip.has(index))
        .join("\n");
    }
    if (!text.trim() || override.hidden) continue;
    resolved.push({
      id: block.id,
      label: block.label,
      text,
      x: block.x + (override.dx || 0),
      y: block.y + (override.dy || 0),
      width: block.width,
      font: override.font || state.font || block.font,
      size: (override.size || block.size) * (state.scale || 1),
      color: override.foil ? "#e7d3a1" : override.color || state.globalColor || block.color,
      weight: state.fontWeight || block.weight,
      tracking: block.tracking,
      lineHeight: block.lineHeight,
      dir: block.dir,
      rotate: override.rotate || 0,
      foil: Boolean(override.foil),
    });
  }
  for (const extra of state.extras || []) {
    if (!extra.text.trim()) continue;
    resolved.push({
      id: extra.id,
      label: "Added line",
      text: extra.text,
      x: 50,
      y: extra.y,
      width: 80,
      font: extra.font || "Frank Ruhl Libre",
      size: extra.size * (state.scale || 1),
      color: extra.color,
      weight: 500,
      tracking: "0",
      lineHeight: 1.25,
      dir: "rtl",
      rotate: extra.rotate || 0,
    });
  }
  return resolved;
}
