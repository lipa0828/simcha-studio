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

export function templatesForSlug(slug: string): Template[] {
  const category = getCategory(slug);
  const all = getAllTemplates();
  if (category?.children?.length) {
    const children = new Set(category.children);
    return all.filter((template) => children.has(template.category));
  }
  return all.filter((template) => template.category === slug);
}
