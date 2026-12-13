import { fieldMeta } from "./fields";
import { sampleValues } from "./samples";
import type { Nusach, Overrides, Template } from "./types";

export type DetailLine = {
  id: string;
  blockId: string;
  index: number;
  text: string;
  edited: boolean;
  hidden: boolean;
  essential: boolean;
};

function fill(line: string, values: Record<string, string>, samples: Record<string, string>): string {
  return line.replace(/\{(\w+)\}/g, (_, key: string) => {
    const own = String(values[key] || "").trim();
    if (own) return own;
    return String(samples[key] || fieldMeta(key).placeholder || "").trim();
  });
}

function rawLines(template: Template, blockId: string, nusach: Nusach): string[] {
  const block = template.blocks.find((item) => item.id === blockId);
  if (!block) return [];
  const raw = block.nusach[nusach] ?? block.nusach.chassidish ?? "";
  return raw.split("\n");
}

export function isEssentialLine(category: string, blockId: string, raw: string): boolean {
  if (category === "shabbos-schedule" && (blockId === "body" || blockId === "detail" || blockId === "place")) return true;
  if (blockId === "detail" || blockId === "place") return true;
  if (blockId === "names" && !raw.includes("המצפ")) return true;
  if (blockId === "body" && /\{(child|chosson|kallah)\}/.test(raw)) {
    return ["upsherin", "bar-mitzvah", "kiddush", "pidyon-haben", "lchaim"].includes(category);
  }
  return false;
}

export function detailLines(template: Template, values: Record<string, string>, nusach: Nusach, overrides: Overrides): DetailLine[] {
  const samples = sampleValues(template);
  const rows: DetailLine[] = [];
  for (const block of template.blocks) {
    const source = rawLines(template, block.id, nusach);
    const stored = overrides[block.id]?.text != null ? overrides[block.id].text!.split("\n") : null;
    const skip = new Set(overrides[block.id]?.skip || []);
    source.forEach((templateLine, index) => {
      if (!templateLine.trim()) return;
      const automatic = fill(templateLine, values, samples);
      const text = stored && stored[index] != null ? stored[index] : automatic;
      rows.push({
        id: `${block.id}:${index}`,
        blockId: block.id,
        index,
        text,
        edited: Boolean(stored && stored[index] != null && stored[index] !== automatic),
        hidden: skip.has(index) || Boolean(overrides[block.id]?.hidden),
        essential: isEssentialLine(template.category, block.id, templateLine),
      });
    });
  }
  return rows;
}

export function draftBlock(template: Template, values: Record<string, string>, nusach: Nusach, overrides: Overrides, blockId: string): string[] {
  const samples = sampleValues(template);
  const source = rawLines(template, blockId, nusach);
  const stored = overrides[blockId]?.text != null ? overrides[blockId].text!.split("\n") : null;
  return source.map((line, index) => (stored && stored[index] != null ? stored[index] : fill(line, values, samples)));
}

export function parshaLineIndex(template: Template, nusach: Nusach): number {
  const source = rawLines(template, "detail", nusach);
  const index = source.findIndex((line) => line.includes("{parsha}"));
  return index >= 0 ? index : 0;
}
