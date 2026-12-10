import type { CardPatch } from "./card-patch";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "./video/catalog";

export type GuideLanguage = "hebrew" | "yiddish" | "english";
export type GuideStyle = "chassidish" | "modern";

export type GuideAnswers = {
  category?: string;
  names?: string;
  parents?: string;
  when?: string;
  address?: string;
  time?: string;
  language?: GuideLanguage;
  style?: GuideStyle;
};

export type GuideDesign = {
  id: string;
  name: string;
  category: string;
  style: string;
  art: "photo" | "panel";
};

const CATEGORY_WORDS: { slug: string; words: string[] }[] = [
  { slug: "shalom-zachor", words: ["shalom zachor", "שלום זכר"] },
  { slug: "vach-nacht", words: ["vach", "וואך"] },
  { slug: "bris", words: ["bris", "ברית"] },
  { slug: "pidyon-haben", words: ["pidyon", "פדיון"] },
  { slug: "kiddush", words: ["kiddush", "girl", "קידוש", "בת"] },
  { slug: "upsherin", words: ["upsherin", "אפשערן"] },
  { slug: "bar-mitzvah", words: ["bar mitzvah", "בר מצוה"] },
  { slug: "tenoyim", words: ["tenoyim", "תנאים"] },
  { slug: "vort", words: ["vort", "ווארט"] },
  { slug: "lchaim", words: ["l'chaim", "lchaim", "לחיים"] },
  { slug: "bavarfen", words: ["aufruf", "bavarfen", "אויפרוף"] },
  { slug: "wedding", words: ["wedding", "חתונה"] },
  { slug: "sheva-brachos", words: ["sheva", "שבע ברכות"] },
  { slug: "chanukah", words: ["chanukah", "hanukkah", "חנוכה"] },
  { slug: "purim", words: ["purim", "פורים"] },
  { slug: "yom-tov", words: ["yom tov", "יום טוב"] },
];

export function readGuideAnswers(text: string, current: GuideAnswers = {}): GuideAnswers {
  const hay = text.toLowerCase();
  const next: GuideAnswers = { ...current };
  for (const category of CATEGORY_WORDS) {
    if (category.words.some((word) => hay.includes(word))) next.category = category.slug;
  }
  if (/yiddish|אידיש|יידיש/.test(hay)) next.language = "yiddish";
  else if (/english/.test(hay)) next.language = "english";
  else if (/hebrew|עברית/.test(hay)) next.language = "hebrew";
  if (/modern/.test(hay)) next.style = "modern";
  else if (/chassidish|chasidish|חסידיש/.test(hay)) next.style = "chassidish";
  const family = text.match(/\b(?:family|משפחת)\s+([^\n,.]{2,40})/i);
  if (family) next.names = family[1].trim();
  if (/cohen|כהן/.test(hay) && !next.names) next.names = "כהן";
  return next;
}

export function pickDesign(designs: GuideDesign[], answers: GuideAnswers, lockedId?: string): GuideDesign | null {
  if (lockedId) return designs.find((design) => design.id === lockedId) || null;
  const pool = designs.filter((design) => !answers.category || design.category === answers.category);
  const ranked = (pool.length ? pool : designs).slice().sort((a, b) => score(b, answers) - score(a, answers));
  return ranked[0] || null;
}

function score(design: GuideDesign, answers: GuideAnswers): number {
  let value = 0;
  if (answers.category && design.category === answers.category) value += 10;
  if (answers.style === "modern") value += design.art === "photo" || design.style === "moody" || design.style === "floral" ? 4 : 0;
  if (answers.style === "chassidish") value += design.art === "panel" || design.style === "formal" || design.style === "parchment" ? 4 : 0;
  return value;
}

export function guideValues(fields: string[], answers: GuideAnswers): Record<string, string> {
  const values: Record<string, string> = {};
  const names = (answers.names || "").slice(0, 80);
  const parents = (answers.parents || "").slice(0, 80);
  const when = (answers.when || "").slice(0, 80);
  const address = (answers.address || "").slice(0, 120);
  const time = (answers.time || "").slice(0, 80);
  if (fields.includes("family") && names) values.family = names;
  if (fields.includes("father") && parents) values.father = parents;
  if (fields.includes("mother") && parents && parents !== names) values.mother = "";
  if (fields.includes("child") && names && !["wedding", "sheva-brachos", "tenoyim", "vort", "lchaim"].includes(answers.category || "")) values.child = names;
  if (fields.includes("chosson") && names) values.chosson = names;
  if (fields.includes("parsha") && when) values.parsha = when;
  if (fields.includes("hebrewDate") && when) values.hebrewDate = when;
  if (fields.includes("address") && address) values.address = address;
  if (fields.includes("place") && address) values.place = address;
  if (fields.includes("time") && time) values.time = time;
  if (fields.includes("shul") && address) values.shul = address;
  return values;
}

export function guideNusach(language: GuideLanguage | undefined): "chassidish" | "ashkenaz" | "short" {
  if (language === "english") return "short";
  return "chassidish";
}

export function guideMedia(category: string | undefined, style: GuideStyle | undefined): { videoStyle: VideoStyleId; music: MusicChoice } {
  if (category === "bar-mitzvah" || category === "upsherin") return { videoStyle: "reveal", music: "hora" };
  if (category === "wedding" || category === "sheva-brachos") return { videoStyle: "glow", music: "simcha" };
  if (style === "modern") return { videoStyle: "sparkle", music: "simcha" };
  return { videoStyle: "reveal", music: "niggun" };
}

export function guidePatch(fields: string[], answers: GuideAnswers): CardPatch {
  const values = guideValues(fields, answers);
  const patch: CardPatch = {};
  if (Object.keys(values).length) patch.values = values;
  patch.nusach = guideNusach(answers.language);
  if (answers.language === "yiddish") patch.overrides = { title: { text: answers.names ? `${answers.names}` : "א אידישע שמחה" } };
  return patch;
}

export function safeMedia(style: unknown, music: unknown): { videoStyle: VideoStyleId; music: MusicChoice } {
  return {
    videoStyle: typeof style === "string" && isVideoStyle(style) ? style : "reveal",
    music: typeof music === "string" && isMusicChoice(music) && music !== "upload" ? music : "niggun",
  };
}
