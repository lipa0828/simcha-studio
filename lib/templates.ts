import fs from "fs";
import path from "path";
import builtin from "@/content/templates.json";
import { getCategory } from "./categories";
import { dataDir } from "./paths";
import { hiddenIds } from "./studio-store";
import type { Template } from "./types";

function readCustom(): Template[] {
  const customDir = path.join(dataDir(), "custom");
  if (!fs.existsSync(customDir)) return [];
  const templates: Template[] = [];
  for (const file of fs.readdirSync(customDir)) {
    if (!file.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(customDir, file), "utf8")) as Template | Template[];
      const list = Array.isArray(parsed) ? parsed : [parsed];
      for (const template of list) {
        if (template && typeof template.id === "string") templates.push(template);
      }
    } catch {
      // A broken upload should not take the gallery down.
    }
  }
  return templates;
}

export function loadTemplates(): Template[] {
  const map = new Map<string, Template>();
  for (const template of builtin as Template[]) map.set(template.id, template);
  for (const template of readCustom()) map.set(template.id, template);
  return [...map.values()];
}

export function getAllTemplates(): Template[] {
  const hidden = hiddenIds();
  return loadTemplates().filter((template) => !hidden.has(template.id));
}

export function getTemplate(id: string): Template | undefined {
  return getAllTemplates().find((template) => template.id === id);
}

const PLAIN_PRESETS = new Set([
  "ivory-double",
  "parchment",
  "linen",
  "laid",
  "classic-border",
  "minimal",
  "soft-blue",
  "kraft",
  "watercolor",
  "embossed",
  "candle-glow",
  "deckle",
]);

export function isPlainPanel(template: Template): boolean {
  return template.art.kind === "panel" && PLAIN_PRESETS.has(template.art.preset);
}

/** Browse shelves keep photographs and richer papers. Plain solid panels stay editable by link. */
export function shelfTemplates(list: Template[]): Template[] {
  const visual = list.filter((template) => !isPlainPanel(template));
  return visual.length ? visual : list;
}

export function templatesForSlug(slug: string): Template[] {
  const category = getCategory(slug);
  const all = getAllTemplates();
  const matched = category?.children?.length
    ? all.filter((template) => new Set(category.children).has(template.category))
    : all.filter((template) => template.category === slug);
  return shelfTemplates(matched);
}
