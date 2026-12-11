import { assistantReady, completeChat } from "./ai";
import type { CardPatch } from "./card-patch";
import { plainText } from "./plain-text";
import { isMusicChoice, isVideoStyle, type MusicChoice, type VideoStyleId } from "./video/catalog";
import { matchSoundtrack } from "./video/match";

export type GuideLanguage = "hebrew" | "yiddish" | "english";
export type GuideStyle = "chassidish" | "modern";
export type GuideDensity = "pictures" | "wording";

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
  density?: GuideDensity;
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
  { slug: "shabbos-schedule", words: ["shabbos schedule", "schedule", "לוח שבת", "זמנים"] },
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
  const street = text.match(/\d{1,6}\s+[A-Za-z0-9.'’-]+(?:\s+[A-Za-z0-9.'’-]+){0,8}(?:,\s*[A-Za-z][A-Za-z.'’-]*){0,3}/);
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

export async function extractGuideAnswers(text: string, current: GuideAnswers = {}, notes = ""): Promise<{ answers: GuideAnswers; reask: boolean }> {
  const fallback = readGuideAnswers(text, current);
  if (!assistantReady()) return { answers: fallback, reask: false };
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
          "names is the family name only. father and mother are separate. place is a hall or home. address is the full street including the city. Leave unknown fields empty.",
          "Copy names, parsha, time, and place verbatim in the script the customer used. Never transliterate Hebrew or Yiddish into English.",
          "Do not write Horowitz, Parshat, Maariv, or 'half an hour' if they wrote those words in Hebrew letters.",
          "If the card language is Hebrew or Yiddish, names, father, mother, when, and time must be Hebrew letters. A street they typed in English may stay in English.",
          notes,
        ].filter(Boolean).join("\n"),
      },
      { role: "user", content: text.slice(0, 400) },
    ]);
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) return { answers: fallback, reask: false };
    const extracted = validateGuideExtraction(JSON.parse(raw.slice(start, end + 1)));
    return preferCustomerScript(text, extracted, fallback);
  } catch {
    return { answers: fallback, reask: false };
  }
}

function latinWords(value: string): string[] {
  return value.match(/[A-Za-z][A-Za-z'’-]+/g) || [];
}

function inventedLatin(value: string, source: string): boolean {
  if (!/[A-Za-z]/.test(value)) return false;
  const known = new Set(latinWords(source).map((word) => word.toLowerCase()));
  return latinWords(value).some((word) => !known.has(word.toLowerCase()));
}

/** Hebrew and Yiddish cards keep the customer's letters. Invented English is dropped and asked again. */
export function preferCustomerScript(source: string, extracted: GuideAnswers, fallback: GuideAnswers): { answers: GuideAnswers; reask: boolean } {
  const hebrewSource = (source.match(/[\u0590-\u05FF]/g) || []).length >= 4;
  let language = extracted.language || fallback.language;
  if (hebrewSource && language !== "yiddish") language = fallback.language === "yiddish" ? "yiddish" : "hebrew";
  if (!hebrewSource && (language === "hebrew" || language === "yiddish")) language = fallback.language;
  if (language !== "hebrew" && language !== "yiddish") {
    return { answers: { ...fallback, ...extracted, language }, reask: false };
  }
  const answers: GuideAnswers = { ...fallback, language };
  let reask = false;
  const scriptKeys = ["names", "father", "mother", "parents", "when", "time"] as const;
  for (const key of [...scriptKeys, "place", "address"] as const) {
    const value = extracted[key];
    if (!value) continue;
    if (inventedLatin(value, source)) {
      if (!answers[key]) reask = true;
      continue;
    }
    answers[key] = value;
  }
  for (const key of scriptKeys) {
    if (answers[key] && /[A-Za-z]/.test(answers[key])) {
      delete answers[key];
      reask = true;
    }
  }
  return { answers, reask };
}

export function rankDesigns(designs: GuideDesign[], answers: GuideAnswers): GuideDesign[] {
  const pool = designs.filter((design) => !answers.category || design.category === answers.category);
  return (pool.length ? pool : designs).slice().sort((a, b) => score(b, answers) - score(a, answers) || a.id.localeCompare(b.id));
}

export function pickDesign(designs: GuideDesign[], answers: GuideAnswers, lockedId?: string): GuideDesign | null {
  if (lockedId) return designs.find((design) => design.id === lockedId) || null;
  return rankDesigns(designs, answers)[0] || null;
}

export function pickDesigns(designs: GuideDesign[], answers: GuideAnswers, count = 4): GuideDesign[] {
  const ranked = rankDesigns(designs, answers);
  const picked: GuideDesign[] = [];
  const seen = new Set<string>();
  for (const design of ranked) {
    const key = `${design.art}-${design.style}`;
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(design);
    if (picked.length >= count) return picked;
  }
  for (const design of ranked) {
    if (picked.length >= count) break;
    if (!picked.some((item) => item.id === design.id)) picked.push(design);
  }
  return picked;
}

function score(design: GuideDesign, answers: GuideAnswers): number {
  let value = 0;
  if (answers.category && design.category === answers.category) value += 10;
  if (answers.style === "modern") value += design.art === "photo" || design.style === "moody" || design.style === "floral" ? 4 : 0;
  if (answers.style === "chassidish") value += design.art === "panel" || design.style === "formal" || design.style === "parchment" ? 4 : 0;
  if (answers.density === "pictures") value += design.art === "photo" ? 8 : -1;
  if (answers.density === "wording") value += design.art === "panel" || design.style === "formal" || design.style === "parchment" ? 8 : 0;
  return value;
}

export function splitParents(text: string): { father?: string; mother?: string } {
  const parts = text
    .split(/\s*(?:,|&|\/)\s*|\s+(?:and|און|אנד)\s+|\s+ו(?=\S)/i)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) return { father: parts[0].slice(0, 80), mother: parts[1].slice(0, 80) };
  if (parts[0]) return { father: parts[0].slice(0, 80) };
  return {};
}

export function splitPlace(text: string): { place?: string; address?: string } {
  const bits = text
    .split(/[,|\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
  const looksStreet = (value: string) => /\d/.test(value) || /\b(?:street|st|ave|avenue|road|rd|blvd|drive|lane)\b/i.test(value);
  if (!bits.length) return {};
  const streetAt = bits.findIndex(looksStreet);
  if (streetAt === -1) {
    if (looksStreet(text)) return { address: text.trim().slice(0, 160) };
    return { place: text.trim().slice(0, 80) };
  }
  const place = bits.slice(0, streetAt).join(", ").slice(0, 80);
  const address = bits.slice(streetAt).join(", ").slice(0, 160);
  return { place: place || undefined, address };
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
  "vach-nacht": "מיר בעטן אייך צו קומען\nצום וואך נאכט\nאון צו קריאת שמע\nביים תינוק",
  "shabbos-schedule": "שבת שלום\nהדלקת נרות\nמנחה מעריב און שחרית",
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

export function guideNusach(language: GuideLanguage | undefined, density?: GuideDensity): "chassidish" | "ashkenaz" | "short" {
  if (density === "pictures") return "short";
  if (density === "wording") return "chassidish";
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
  patch.nusach = guideNusach(answers.language, answers.density);
  if (answers.language === "yiddish" && answers.density !== "pictures") {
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
