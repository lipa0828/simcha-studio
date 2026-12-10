import { assistantReady, aiMockEnabled, completeChat } from "./ai";
import type { CardPatch } from "./card-patch";
import { plainText } from "./plain-text";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "./video/catalog";
import { matchSoundtrack } from "./video/match";

export type GuideLanguage = "hebrew" | "yiddish" | "english";
export type GuideStyle = "chassidish" | "modern";

export type GuideAnswers = {
  category?: string;
  names?: string;
  parents?: string;
  father?: string;
  mother?: string;
  when?: string;
  place?: string;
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

const LABELS = ["משפחת", "משפחה", "די משפחה", "האבא", "הבעל", "האמא", "האשה", "דער טאטע", "דער פאטער", "די מאמע", "די מוטער", "father", "mother"];

function afterLabel(text: string, labels: string[]): string | undefined {
  for (const label of labels) {
    const match = text.match(new RegExp(`(?:^|[\\s,;])${label}\\s+([^\\s,.;]+(?:\\s+[^\\s,.;]+)?)`, "i"));
    if (!match?.[1]) continue;
    const bits = match[1].trim().split(/\s+/);
    if (bits[1] && LABELS.some((item) => item.toLowerCase() === bits[1].toLowerCase())) return bits[0];
    return match[1].trim();
  }
  return undefined;
}

export function readGuideAnswers(text: string, current: GuideAnswers = {}): GuideAnswers {
  const hay = text.toLowerCase();
  const next: GuideAnswers = { ...current };
  for (const category of CATEGORY_WORDS) {
    if (category.words.some((word) => hay.includes(word.toLowerCase()) || text.includes(word))) next.category = category.slug;
  }
  if (/yiddish|אידיש|יידיש|אידישע/.test(text)) next.language = "yiddish";
  else if (/english/i.test(text)) next.language = "english";
  else if (/hebrew|עברית/.test(text)) next.language = "hebrew";
  if (/modern/i.test(text)) next.style = "modern";
  else if (/chassidish|chasidish|חסידיש/.test(text)) next.style = "chassidish";

  const familyAfter = text.match(/משפחת\s+(\S+)/) || text.match(/די משפחה\s+(\S+)/);
  const familyBefore = text.match(/(\S+)\s+family/i);
  if (familyAfter?.[1]) next.names = familyAfter[1].trim();
  else if (familyBefore?.[1]) next.names = familyBefore[1].trim();

  const father = afterLabel(text, ["האבא", "הבעל", "דער טאטע", "דער פאטער", "father"]);
  const mother = afterLabel(text, ["האמא", "האשה", "די מאמע", "די מוטער", "mother"]);
  if (father) next.father = father;
  if (mother) next.mother = mother;
  const street = text.match(/\d{1,6}\s+[A-Za-z0-9.'\- ]{2,80}/);
  if (street && !next.address) next.address = street[0].trim();
  return next;
}

const CATEGORY_SLUGS = new Set(CATEGORY_WORDS.map((category) => category.slug));

export function validateGuideExtraction(input: unknown): GuideAnswers {
  if (!input || typeof input !== "object") return {};
  const source = input as Record<string, unknown>;
  const out: GuideAnswers = {};
  if (typeof source.category === "string" && CATEGORY_SLUGS.has(source.category)) out.category = source.category;
  for (const key of ["names", "father", "mother", "parents", "when", "place", "address", "time"] as const) {
    if (typeof source[key] === "string" && source[key].trim()) out[key] = plainText(source[key], key === "address" ? 120 : 80);
  }
  if (source.language === "hebrew" || source.language === "yiddish" || source.language === "english") out.language = source.language;
  if (source.style === "chassidish" || source.style === "modern") out.style = source.style;
  return out;
}

export async function extractGuideAnswers(text: string, current: GuideAnswers = {}): Promise<GuideAnswers> {
  const fallback = readGuideAnswers(text, current);
  if (!assistantReady() || aiMockEnabled()) return fallback;
  try {
    const raw = await completeChat([
      {
        role: "system",
        content: [
          "Extract simcha-card details from the user's sentence. The sentence may be English, Hebrew, or Yiddish.",
          "Return one JSON object and nothing else, with only these keys:",
          '{"category":"","names":"","father":"","mother":"","when":"","place":"","address":"","time":"","language":"","style":""}',
          `category must be one of: ${[...CATEGORY_SLUGS].join(", ")} or empty.`,
          "language must be hebrew, yiddish, english, or empty. style must be chassidish, modern, or empty.",
          "names is the family name only. father and mother are separate. place is a hall or home. address is a street. Leave unknown fields empty.",
        ].join("\n"),
      },
      { role: "user", content: text.slice(0, 400) },
    ]);
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) return fallback;
    const extracted = validateGuideExtraction(JSON.parse(raw.slice(start, end + 1)));
    return { ...fallback, ...extracted };
  } catch {
    return fallback;
  }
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

export function splitParents(text: string): { father?: string; mother?: string } {
  const parts = text
    .split(/\s+(?:and|&)\s+|[,/]|\s+ו\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) return { father: parts[0].slice(0, 80), mother: parts[1].slice(0, 80) };
  if (parts[0]) return { father: parts[0].slice(0, 80) };
  return {};
}

export function splitPlace(text: string): { place?: string; address?: string } {
  const parts = text
    .split(/[,|\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const looksStreet = (value: string) => /\d/.test(value) || /\b(?:street|st|ave|avenue|road|rd|blvd|drive|lane)\b/i.test(value);
  if (parts.length >= 2) {
    const address = parts.find(looksStreet);
    const place = parts.find((part) => part !== address);
    return { place: place?.slice(0, 80), address: address?.slice(0, 120) };
  }
  if (!text.trim()) return {};
  if (looksStreet(text)) return { address: text.trim().slice(0, 120) };
  return { place: text.trim().slice(0, 80) };
}

export function guideValues(fields: string[], answers: GuideAnswers): Record<string, string> {
  const values: Record<string, string> = {};
  const names = (answers.names || "").slice(0, 80);
  const parents = splitParents(answers.parents || "");
  const father = (answers.father || parents.father || "").slice(0, 80);
  const mother = (answers.mother || parents.mother || "").slice(0, 80);
  const when = (answers.when || "").slice(0, 80);
  const located = splitPlace([answers.place, answers.address].filter(Boolean).join(", "));
  const time = (answers.time || "").slice(0, 80);
  if (fields.includes("family") && names) values.family = names;
  if (fields.includes("father") && father) values.father = father;
  if (fields.includes("mother") && mother) values.mother = mother;
  if (fields.includes("child") && names && !["wedding", "sheva-brachos", "tenoyim", "vort", "lchaim"].includes(answers.category || "")) values.child = names;
  if (fields.includes("chosson") && names) values.chosson = names;
  if (fields.includes("parsha") && when) values.parsha = when;
  if (fields.includes("hebrewDate") && when) values.hebrewDate = when;
  if (fields.includes("address") && located.address) values.address = located.address;
  if (fields.includes("place") && located.place) values.place = located.place;
  if (!located.place && !fields.includes("address") && fields.includes("place") && located.address) values.place = located.address;
  if (!located.address && !fields.includes("place") && fields.includes("address") && located.place) values.address = located.place;
  if (fields.includes("time") && time) values.time = time;
  return values;
}

const YIDDISH_BODY: Record<string, string> = {
  "shalom-zachor": "מיר לאדן אייך אריין\nצום שלום זכר\nפון אונזער זון למזל טוב",
  "vach-nacht": "מיר בעטן אייך צו קומען\nצום וואך נאכט\nפון אונזער זון",
  bris: "מיר לאדן אייך אריין\nצום ברית פון אונזער זון\nשיכנס לבריתו של אברהם אבינו",
  "pidyon-haben": "מיר לאדן אייך אריין\nצום פדיון הבן\nפון אונזער בכור",
  kiddush: "מיר לאדן אייך אריין\nצום קידוש\nלכבוד אונזער טאכטער",
  upsherin: "מיר לאדן אייך אריין\nצום אפשערן פון אונזער זון\nשיגדל לתורה ולמצוות",
  "bar-mitzvah": "מיר לאדן אייך אריין\nצום בר מצוה פון אונזער זון",
  tenoyim: "מיר לאדן אייך אריין\nצום תנאים\nלמזל טוב",
  vort: "מיר לאדן אייך אריין\nצום ווארט",
  lchaim: "מיר לאדן אייך אריין\nצום לחיים\nלכבוד דער שידוך",
  bavarfen: "מיר לאדן אייך אריין\nצום אויפרוף פון חתן",
  wedding: "מיר לאדן אייך אריין\nצו דער חתונה\nפון אונזערע קינדער",
  "sheva-brachos": "מיר לאדן אייך אריין\nצום שבע ברכות",
  chanukah: "מיר לאדן אייך אריין\nצום חנוכה ליכט",
  purim: "מיר לאדן אייך אריין\nצום פורים סעודה",
  "yom-tov": "מיר לאדן אייך אריין\nצום יום טוב סעודה",
};

export function guideNusach(language: GuideLanguage | undefined): "chassidish" | "ashkenaz" | "short" {
  if (language === "english") return "short";
  return "chassidish";
}

export function guideMedia(category: string | undefined, style: GuideStyle | undefined): { videoStyle: VideoStyleId; music: MusicChoice } {
  const match = matchSoundtrack({ category, style, mood: style === "modern" ? "festive" : style === "chassidish" ? "calm" : "" });
  return { videoStyle: match.videoStyle, music: match.music };
}

export function guidePatch(fields: string[], answers: GuideAnswers): CardPatch {
  const values = guideValues(fields, answers);
  const patch: CardPatch = {};
  if (Object.keys(values).length) patch.values = values;
  patch.nusach = guideNusach(answers.language);
  if (answers.language === "yiddish") {
    const body = YIDDISH_BODY[answers.category || ""] || "מיר לאדן אייך אריין צו דער שמחה";
    patch.overrides = { body: { text: body } };
  }
  return patch;
}

export function safeMedia(style: unknown, music: unknown): { videoStyle: VideoStyleId; music: MusicChoice } {
  return {
    videoStyle: typeof style === "string" && isVideoStyle(style) ? style : "reveal",
    music: typeof music === "string" && isMusicChoice(music) && music !== "upload" ? music : "niggun",
  };
}
