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
    let text = override.text;
    if (text == null) {
      const raw = block.nusach[state.nusach] ?? block.nusach.chassidish ?? "";
      text = raw
        .split("\n")
        .map((line) => fillLine(line, state.values))
        .filter((line) => line.trim().length > 0)
        .join("\n");
    }
    if (!text.trim()) continue;
    resolved.push({
      id: block.id,
      label: block.label,
      text,
      x: block.x,
      y: block.y + (override.dy || 0),
      width: block.width,
      font: override.font || block.font,
      size: (override.size || block.size) * (state.scale || 1),
      color: override.color || state.globalColor || block.color,
      weight: block.weight,
      tracking: block.tracking,
      lineHeight: block.lineHeight,
      dir: block.dir,
    });
  }
  return resolved;
}
