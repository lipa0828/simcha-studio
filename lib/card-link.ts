import { isPreset } from "./design-build";
import { HEBREW_FONTS } from "./fields";
import { isPlacedSrc } from "./placed-src";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "./video/catalog";
import type { CardImage, CardState, Nusach, Overrides, PhotoTint } from "./types";

export type CardLinkState = {
  values: Record<string, string>;
  nusach: Nusach;
  overrides?: Overrides;
  videoStyle?: VideoStyleId;
  music?: MusicChoice;
  conversationId?: string;
  scale?: number;
  globalColor?: string | null;
  preset?: string | null;
  accent?: string | null;
  tint?: string | null;
  photoTint?: PhotoTint | null;
  font?: string | null;
  fontWeight?: number | null;
  align?: CardState["align"];
  ornament?: CardState["ornament"];
  frame?: CardState["frame"];
  images?: CardImage[];
  background?: string | null;
};

export function cardLinkFromState(state: CardState, extra?: Pick<CardLinkState, "videoStyle" | "music" | "conversationId">): CardLinkState {
  return {
    values: state.values,
    nusach: state.nusach,
    overrides: state.overrides,
    scale: state.scale,
    globalColor: state.globalColor,
    preset: state.preset,
    accent: state.accent,
    tint: state.tint,
    photoTint: state.photoTint,
    font: state.font,
    fontWeight: state.fontWeight,
    align: state.align,
    ornament: state.ornament,
    frame: state.frame,
    images: state.images,
    background: state.background,
    ...extra,
  };
}

export function encodeCardLink(state: CardLinkState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function decodeCardLink(value: string | undefined, fields: string[]): CardLinkState | null {
  if (!value || value.length > 12000) return null;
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
    const nusach: Nusach = parsed.nusach === "ashkenaz" || parsed.nusach === "short" || parsed.nusach === "yi" ? parsed.nusach : "chassidish";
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
    const hex = (item: unknown) => (typeof item === "string" && /^#[0-9a-fA-F]{6}$/.test(item) ? item : undefined);
    const fonts = new Set<string>(HEBREW_FONTS);
    const images = Array.isArray(parsed.images)
      ? parsed.images.filter((item): item is CardImage => Boolean(item) && typeof item === "object" && isPlacedSrc(String((item as CardImage).src || ""))).slice(0, 4)
      : undefined;
    return {
      values,
      nusach,
      overrides,
      videoStyle: typeof parsed.videoStyle === "string" && isVideoStyle(parsed.videoStyle) ? parsed.videoStyle : undefined,
      music: typeof parsed.music === "string" && isMusicChoice(parsed.music) && parsed.music !== "upload" ? parsed.music : undefined,
      conversationId: typeof parsed.conversationId === "string" && /^[a-f0-9]{32}$/.test(parsed.conversationId) ? parsed.conversationId : undefined,
      scale: typeof parsed.scale === "number" ? parsed.scale : undefined,
      globalColor: parsed.globalColor === null ? null : hex(parsed.globalColor) || undefined,
      preset: parsed.preset === null ? null : typeof parsed.preset === "string" && isPreset(parsed.preset) ? parsed.preset : undefined,
      accent: parsed.accent === null ? null : hex(parsed.accent) || undefined,
      tint: parsed.tint === null ? null : hex(parsed.tint) || undefined,
      photoTint: parsed.photoTint && typeof parsed.photoTint === "object" && hex((parsed.photoTint as PhotoTint).color)
        ? { color: hex((parsed.photoTint as PhotoTint).color) as string, strength: typeof (parsed.photoTint as PhotoTint).strength === "number" ? (parsed.photoTint as PhotoTint).strength : 0.78 }
        : parsed.photoTint === null ? null : undefined,
      font: typeof parsed.font === "string" && fonts.has(parsed.font) ? parsed.font : undefined,
      align: parsed.align === "start" || parsed.align === "end" || parsed.align === "center" ? parsed.align : undefined,
      ornament: parsed.ornament === "none" || parsed.ornament === "rule" || parsed.ornament === "dots" || parsed.ornament === "leaves" ? parsed.ornament : undefined,
      frame: parsed.frame === "none" || parsed.frame === "gold" || parsed.frame === "double" ? parsed.frame : undefined,
      images,
      background: parsed.background === null ? null : typeof parsed.background === "string" && isPlacedSrc(parsed.background) ? parsed.background : undefined,
    };
  } catch {
    return null;
  }
}

export function cardLinkPreset(value: unknown): string | null {
  return typeof value === "string" && isPreset(value) ? value : null;
}
