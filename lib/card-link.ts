import { isPreset } from "./design-build";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "./video/catalog";
import type { Nusach, Overrides } from "./types";

export type CardLinkState = {
  values: Record<string, string>;
  nusach: Nusach;
  overrides?: Overrides;
  videoStyle?: VideoStyleId;
  music?: MusicChoice;
  conversationId?: string;
};

export function encodeCardLink(state: CardLinkState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeCardLink(value: string | undefined, fields: string[]): CardLinkState | null {
  if (!value || value.length > 4000) return null;
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<CardLinkState>;
    const allowed = new Set(fields);
    const values: Record<string, string> = {};
    if (parsed.values && typeof parsed.values === "object") {
      for (const [key, item] of Object.entries(parsed.values)) {
        if (allowed.has(key) && typeof item === "string") values[key] = item.slice(0, 240);
      }
    }
    const nusach: Nusach = parsed.nusach === "ashkenaz" || parsed.nusach === "short" ? parsed.nusach : "chassidish";
    const overrides: Overrides = {};
    if (parsed.overrides && typeof parsed.overrides === "object") {
      for (const [id, row] of Object.entries(parsed.overrides)) {
        if (!/^[a-z0-9-]{1,40}$/.test(id) || !row || typeof row !== "object") continue;
        const next: Overrides[string] = {};
        if (typeof row.text === "string") next.text = row.text.slice(0, 800);
        if (typeof row.font === "string") next.font = row.font.slice(0, 80);
        if (typeof row.color === "string" && /^#[0-9a-fA-F]{6}$/.test(row.color)) next.color = row.color;
        if (typeof row.size === "number") next.size = row.size;
        if (typeof row.dy === "number") next.dy = row.dy;
        if (Object.keys(next).length) overrides[id] = next;
      }
    }
    return {
      values,
      nusach,
      overrides,
      videoStyle: typeof parsed.videoStyle === "string" && isVideoStyle(parsed.videoStyle) ? parsed.videoStyle : undefined,
      music: typeof parsed.music === "string" && isMusicChoice(parsed.music) && parsed.music !== "upload" ? parsed.music : undefined,
      conversationId: typeof parsed.conversationId === "string" && /^[a-f0-9]{32}$/.test(parsed.conversationId) ? parsed.conversationId : undefined,
    };
  } catch {
    return null;
  }
}

export function cardLinkPreset(value: unknown): string | null {
  return typeof value === "string" && isPreset(value) ? value : null;
}
