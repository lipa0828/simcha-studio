import type { CardImage } from "./types";

export type LookTheme = {
  id: string;
  text: string;
  accent: string;
  paper: string;
  frame: "none" | "gold" | "double";
};

export const LOOK_THEMES: LookTheme[] = [
  { id: "navy-gold", text: "#f7f1e4", accent: "#e0c48a", paper: "navy-gold", frame: "gold" },
  { id: "cream-gold", text: "#1d2430", accent: "#b08948", paper: "ivory-double", frame: "gold" },
  { id: "blue-silver", text: "#f4f7fb", accent: "#c5d0dc", paper: "midnight-ink", frame: "none" },
  { id: "burgundy-gold", text: "#f7f1e4", accent: "#e0b4c4", paper: "plum-gold", frame: "gold" },
  { id: "green-gold", text: "#f7f1e4", accent: "#d4b483", paper: "emerald-gold", frame: "gold" },
  { id: "black-white", text: "#161616", accent: "#161616", paper: "minimal", frame: "double" },
  { id: "pastel-blue", text: "#1c3a4a", accent: "#7aa0b0", paper: "soft-blue", frame: "none" },
  { id: "pink", text: "#6e2c3a", accent: "#c48890", paper: "blush-frame", frame: "none" },
];

export const LOOK_PAPERS = [
  { id: "ivory-double", swatch: "linear-gradient(180deg,#fbf7f1,#f1e6d4)" },
  { id: "parchment", swatch: "linear-gradient(180deg,#f6e6c8,#d4b488)" },
  { id: "linen", swatch: "repeating-linear-gradient(0deg,#f4ead8,#f4ead8 3px,#e7d7bc 4px)" },
  { id: "kraft", swatch: "linear-gradient(165deg,#d7b98a,#a67c4e)" },
  { id: "watercolor", swatch: "linear-gradient(135deg,#d7e7ea,#f7f3ea 55%,#e7d7c0)" },
  { id: "marble", swatch: "linear-gradient(115deg,#f7f5f2,#c5ced6 48%,#fbfaf8)" },
  { id: "foil-navy", swatch: "linear-gradient(160deg,#243044,#101622)" },
  { id: "soft-blue", swatch: "linear-gradient(180deg,#eef6f8,#d5e6ee)" },
  { id: "blush-frame", swatch: "linear-gradient(180deg,#fbf6f5,#f4e4e4)" },
  { id: "olive-cloth", swatch: "linear-gradient(180deg,#eef0e2,#d5d8c4)" },
  { id: "candle-glow", swatch: "radial-gradient(circle at 50% 20%,#f8e7c4,#e7c99a)" },
  { id: "classic-border", swatch: "linear-gradient(180deg,#fbf7ef,#f3ead8)" },
  { id: "minimal", swatch: "#f7f4ef" },
] as const;

export const LOOK_FONTS: { family: string; weight: number; label: string }[] = [
  { family: "Gveret Levin", weight: 400, label: "Gveret Levin" },
  { family: "Bellefair", weight: 400, label: "Bellefair" },
  { family: "Frank Ruhl Libre", weight: 300, label: "Frank Ruhl Light" },
  { family: "Frank Ruhl Libre", weight: 400, label: "Frank Ruhl" },
  { family: "Frank Ruhl Libre", weight: 700, label: "Frank Ruhl Bold" },
  { family: "Noto Rashi Hebrew", weight: 400, label: "Noto Rashi" },
  { family: "Noto Serif Hebrew", weight: 400, label: "Noto Serif" },
  { family: "David Libre", weight: 400, label: "David Libre" },
  { family: "Miriam Libre", weight: 400, label: "Miriam Libre" },
  { family: "Suez One", weight: 400, label: "Suez One" },
  { family: "Secular One", weight: 400, label: "Secular One" },
  { family: "Bona Nova", weight: 400, label: "Bona Nova" },
  { family: "Cardo", weight: 400, label: "Cardo" },
  { family: "Lunasima", weight: 400, label: "Lunasima" },
  { family: "Playpen Sans Hebrew", weight: 400, label: "Playpen Sans" },
  { family: "Karantina", weight: 400, label: "Karantina" },
  { family: "Alef", weight: 400, label: "Alef" },
  { family: "Solitreo", weight: 400, label: "Solitreo" },
  { family: "Amatic SC", weight: 400, label: "Amatic" },
];

const DARK_PAPERS = new Set(["navy-gold", "foil-navy", "midnight-ink", "plum-gold", "emerald-gold"]);

export function matchInk(preset: string | null | undefined, art?: { kind: string; src?: string; preset?: string }): string {
  if (art?.kind === "photo" && art.src?.includes("espresso")) return "#f7f1e4";
  const paper = preset || (art?.kind === "panel" ? art.preset : "");
  if (paper && DARK_PAPERS.has(paper)) return "#f7f1e4";
  if (paper === "blush-frame") return "#6e2c3a";
  if (paper === "soft-blue" || paper === "watercolor") return "#1c3a4a";
  if (paper === "olive-cloth") return "#243024";
  return "#3a2a1c";
}

export function fontByWords(message: string): { family: string; weight: number } | null {
  const folded = message.toLowerCase();
  if (/gveret|גוורת/.test(folded)) return { family: "Gveret Levin", weight: 400 };
  if (/bellefair/.test(folded)) return { family: "Bellefair", weight: 400 };
  if (/playpen/.test(folded)) return { family: "Playpen Sans Hebrew", weight: 400 };
  if (/rashi|רשי/.test(folded)) return { family: "Noto Rashi Hebrew", weight: 400 };
  if (/solitreo/.test(folded)) return { family: "Solitreo", weight: 400 };
  if (/karantina/.test(folded)) return { family: "Karantina", weight: 400 };
  if (/amatic/.test(folded)) return { family: "Amatic SC", weight: 400 };
  if (/secular/.test(folded)) return { family: "Secular One", weight: 400 };
  if (/miriam|מרים/.test(folded)) return { family: "Miriam Libre", weight: 400 };
  if (/david/.test(folded)) return { family: "David Libre", weight: 400 };
  if (/suez/.test(folded)) return { family: "Suez One", weight: 400 };
  if (/lunasima/.test(folded)) return { family: "Lunasima", weight: 400 };
  if (/cardo/.test(folded)) return { family: "Cardo", weight: 400 };
  if (/bona/.test(folded)) return { family: "Bona Nova", weight: 400 };
  if (/\balef\b|אלף/.test(folded)) return { family: "Alef", weight: 400 };
  if (/frank|פרנק/.test(folded)) {
    if (/bold|בולד/.test(folded)) return { family: "Frank Ruhl Libre", weight: 700 };
    if (/light|לייט/.test(folded)) return { family: "Frank Ruhl Libre", weight: 300 };
    return { family: "Frank Ruhl Libre", weight: 400 };
  }
  return null;
}

export const LOOK_STICKERS = [
  { id: "kiddush-cup", src: "/stickers/kiddush-cup.svg" },
  { id: "candles", src: "/stickers/candles.svg" },
  { id: "flowers", src: "/stickers/flowers.svg" },
  { id: "sefer", src: "/stickers/sefer.svg" },
  { id: "bottles", src: "/stickers/bottles.svg" },
  { id: "rattle", src: "/stickers/rattle.svg" },
  { id: "crown", src: "/stickers/crown.svg" },
] as const;

export function stickerImage(id: string): CardImage | null {
  const sticker = LOOK_STICKERS.find((item) => item.id === id);
  if (!sticker) return null;
  return { id: sticker.id, src: sticker.src, x: 78, y: 18, w: 18, h: 18, rotate: 0 };
}

export function themeByWords(message: string): LookTheme | null {
  const folded = message.toLowerCase();
  if (/burgundy|בורגונדי|וויין/.test(folded)) return LOOK_THEMES.find((item) => item.id === "burgundy-gold") || null;
  if (/pastel|תכלת|בלאס בלוי/.test(folded)) return LOOK_THEMES.find((item) => item.id === "pastel-blue") || null;
  if (/pink|ראזע|ורוד/.test(folded)) return LOOK_THEMES.find((item) => item.id === "pink") || null;
  if (/black and white|black-and-white|שווארץ/.test(folded)) return LOOK_THEMES.find((item) => item.id === "black-white") || null;
  if (/green|גרין|ירוק/.test(folded) && /gold|גאלד|זהב/.test(folded)) return LOOK_THEMES.find((item) => item.id === "green-gold") || null;
  if (/silver|זילבער|כסף/.test(folded)) return LOOK_THEMES.find((item) => item.id === "blue-silver") || null;
  if (/cream|קרעם/.test(folded)) return LOOK_THEMES.find((item) => item.id === "cream-gold") || null;
  if (/navy|נייבי|כחול/.test(folded)) return LOOK_THEMES.find((item) => item.id === "navy-gold") || null;
  return null;
}

export function stickerByWords(message: string): string | null {
  const folded = message.toLowerCase();
  if (/candle|נרות|ליכט|נר /.test(folded)) return "candles";
  if (/flower|בלומען|פרח/.test(folded)) return "flowers";
  if (/kiddush cup|בעכער|כוס/.test(folded)) return "kiddush-cup";
  if (/crown|קרוין|כתר/.test(folded)) return "crown";
  if (/sefer|ספר|סדור|סידור/.test(folded)) return "sefer";
  if (/bottle|פלאש|בקבוק/.test(folded)) return "bottles";
  if (/rattle|וויגעלע|תינוק/.test(folded)) return "rattle";
  return null;
}
