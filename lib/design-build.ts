import { HEBREW_FONTS } from "./fields";
import { plainText } from "./plain-text";
import type { Nusach, Template, TemplateBlock } from "./types";

export const PANEL_PRESETS = [
  "ivory-double",
  "parchment",
  "torn-slate",
  "navy-gold",
  "blush-frame",
  "emerald-gold",
  "plum-gold",
  "linen",
  "kraft",
  "watercolor",
  "marble",
  "foil-navy",
  "deckle",
  "laid",
  "soft-blue",
  "classic-border",
  "minimal",
  "embossed",
  "midnight-ink",
  "olive-cloth",
  "candle-glow",
] as const;

const LIGHT_PRESETS = new Set<PanelPreset>([
  "ivory-double",
  "parchment",
  "blush-frame",
  "torn-slate",
  "linen",
  "kraft",
  "watercolor",
  "marble",
  "deckle",
  "laid",
  "soft-blue",
  "classic-border",
  "minimal",
  "embossed",
  "olive-cloth",
  "candle-glow",
]);

export function presetTone(preset: string): "light" | "dark" {
  return LIGHT_PRESETS.has(preset as PanelPreset) ? "light" : "dark";
}

export type PanelPreset = (typeof PANEL_PRESETS)[number];

const fonts = {
  frank: "Frank Ruhl Libre",
  suez: "Suez One",
  heebo: "Heebo",
  belle: "Bellefair",
  david: "David Libre",
  rashi: "Noto Rashi Hebrew",
};

type NusachText = Record<Nusach, string>;

function same(text: string): NusachText {
  return { chassidish: text, ashkenaz: text, short: text };
}
function n(chassidish: string, ashkenaz: string, short: string): NusachText {
  return { chassidish, ashkenaz, short };
}

const place = same("{place}\n{address}");
const free = same("{free1}");
const familyNames = n("משפחת {family}\n{father}\n{mother}", "משפחת {family}\n{father}\n{mother}", "משפחת {family}");
const couple = n("החתן {chosson}\nהכלה {kallah}\n{father}\n{mechutan}", "החתן {chosson}\nהכלה {kallah}", "{chosson}\n{kallah}");

const wording: Record<string, Record<string, NusachText>> = {
  "shalom-zachor": {
    kicker: n("בעזרת השם יתברך", "בשמחה גדולה", ""),
    title: same("שלום זכר"),
    body: n("הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלהשתתף עמנו בשמחת\nהולדת בננו למזל טוב", "אנו שמחים להזמין אתכם\nלשמחת הולדת הבן", "לכבוד הולדת בננו"),
    detail: n("בליל שבת קודש\nפרשת {parsha}\nאי״ה {time}", "שבת קודש\nפרשת {parsha}\nבשעה {time}", "פרשת {parsha}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "vach-nacht": {
    kicker: n("ליל השימורים", "ערב הברית", ""),
    title: same("וואך נאכט"),
    body: n("מזמינים אנו את אוהבינו\nלהשתתף עמנו\nבוואך נאכט\nובקריאת שמע אצל התינוק", "נשמח לראותכם\nבוואך נאכט\nובקריאת שמע", "וואך נאכט\nוקריאת שמע"),
    detail: n("{hebrewDate}\nבשעה {time}\nסנדק: {sandak}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  bris: {
    kicker: n("בעזרת השם יתברך", "ברוב שמחה", ""),
    title: same("ברית מילה"),
    body: n("נזכה להכניס את בננו\nבבריתו של אברהם אבינו\nבשמחה וברוב עם", "אנו מזמינים אתכם\nלברית המילה של בננו", "ברית המילה של בננו"),
    detail: n("{hebrewDate}\nבשעה {time}\nסנדק: {sandak}\nמוהל: {mohel}", "{hebrewDate}\nבשעה {time}\nסנדק: {sandak}", "{hebrewDate}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "pidyon-haben": {
    kicker: n("בעזרת השם יתברך", "מצוה של הבן הבכור", ""),
    title: same("פדיון הבן"),
    body: n("נזכה לפדות את בננו הבכור\nולהודות על חסדו", "אנו מזמינים אתכם\nלפדיון הבן של בננו", "פדיון הבכור"),
    detail: n("{child}\n{hebrewDate}\nבשעה {time}\nכהן: {kohen}", "{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{hebrewDate}"),
    place,
    names: familyNames,
    free,
  },
  kiddush: {
    kicker: n("קידוש", "בשמחה", ""),
    title: same("שמחת הבת"),
    body: n("הננו שמחים להזמינכם\nלקידוש לכבוד הולדת בתנו\nלמזל טוב", "אנו מזמינים אתכם לקידוש\nלכבוד הולדת בתנו", "קידוש לכבוד בתנו"),
    detail: n("שבת קודש\nפרשת {parsha}\n{time}", "פרשת {parsha}\nבשעה {time}", "פרשת {parsha}\n{time}"),
    place,
    names: n("משפחת {family}\n{father}\n{mother}\n{child}", "משפחת {family}\n{father}\n{mother}", "משפחת {family}"),
    free,
  },
  upsherin: {
    kicker: n("לרגל יום הולדת שלוש", "בלי עין הרע", ""),
    title: same("אפשערן"),
    body: n("הננו מזמינים אתכם\nלשמחת האפשערן של בננו\nשיגדל לתורה ולמצוות", "נשמח לראותכם\nבשמחת התספורת הראשונה", "אפשערן לבננו"),
    detail: n("{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "bar-mitzvah": {
    kicker: n("בעזרת השם יתברך", "בשמחה רבה", ""),
    title: same("בר מצוה"),
    body: n("הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלשמחת בר המצוה של בננו", "אנו שמחים להזמין אתכם\nלבר המצוה של בננו", "בר המצוה של בננו"),
    detail: n("{child}\nשבת קודש\nפרשת {parsha}\n{hebrewDate}\nהנחת תפילין {time}", "{child}\nפרשת {parsha}\n{hebrewDate}\nבשעה {time}", "{child}\nפרשת {parsha}\n{time}"),
    place: n("{shul}\n{place}\n{address}", "{shul}\n{place}\n{address}", "{shul}\n{address}"),
    names: familyNames,
    free,
  },
  tenoyim: {
    kicker: n("בסימן טוב", "בשמחה", ""),
    title: same("תנאים"),
    body: n("בשורה טובה ומבורכת\nהננו מזמינים לחתימת התנאים\nולשמחת האירוסין", "אנו שמחים להזמינכם\nלחתימת התנאים", "חתימת תנאים"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  vort: {
    kicker: n("בעזרת השם יתברך", "בשמחה", ""),
    title: same("ווארט"),
    body: n("הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלסעודת הווארט", "אנו מזמינים אתכם\nלסעודת הווארט", "סעודת ווארט"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  lchaim: {
    kicker: n("מזל טוב", "בשמחה", ""),
    title: same("לחיים"),
    body: n("נשמח לראותכם\nבשמחת לחיים\nלרגל אירוסי ילדינו", "הצטרפו אלינו ללחיים\nלכבוד האירוסין", "לחיים לכבוד האירוסין"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  bavarfen: {
    kicker: n("באווארפן", "שבת שלפני החתונה", ""),
    title: same("אויפרוף"),
    body: n("מזמינים אנו לעליה לתורה\nשל החתן\nבשבת קודש שלפני החתונה", "אנו מזמינים אתכם\nלעליית החתן לתורה", "עליית החתן לתורה"),
    detail: n("החתן {chosson}\nהכלה {kallah}\nפרשת {parsha}\n{time}", "החתן {chosson}\nפרשת {parsha}\nבשעה {time}", "{chosson}\nפרשת {parsha}"),
    place: n("{shul}\n{address}", "{shul}\n{address}", "{address}"),
    names: n("{father}\n{mechutan}\nמשפחת {family}", "משפחת {family}", "משפחת {family}"),
    free,
  },
  wedding: {
    kicker: n("בעזרת השם יתברך", "בשמחה גדולה", ""),
    title: same("חתונה"),
    body: n("ההורים שמחים להזמין אתכם\nלחופת ילדיהם\nולסעודת הנישואין", "ההורים מזמינים אתכם\nלשמחת נישואי ילדיהם", "לחופה ולסעודה"),
    detail: n("החתן {chosson}\nהכלה {kallah}\n{hebrewDate}\nבשעה {time}", "החתן {chosson}\nהכלה {kallah}\n{hebrewDate}\nבשעה {time}", "{chosson}\n{kallah}\n{hebrewDate}"),
    place,
    names: n("{father}\n{mother}\n{mechutan}\n{mechutenes}", "{father}\n{mother}", "משפחת {family}"),
    free,
  },
  "sheva-brachos": {
    kicker: n("מזל טוב", "בשמחה", ""),
    title: same("שבע ברכות"),
    body: n("הננו מזמינים אתכם\nלסעודת שבע ברכות\nלכבוד החתן והכלה", "הצטרפו אלינו\nלסעודת שבע ברכות", "סעודת שבע ברכות"),
    detail: n("{chosson}\n{kallah}\n{hebrewDate}\n{time}", "{chosson}\n{kallah}\n{hebrewDate}", "{chosson}\n{kallah}"),
    place,
    names: n("המארחים\nמשפחת {family}", "משפחת {family}", "משפחת {family}"),
    free,
  },
  chanukah: {
    kicker: n("שמונה ימי אורה", "חג אורים", ""),
    title: same("חנוכה"),
    body: n("נשמח להדליק נרות עמכם\nולשבת יחד\nבערב חנוכה", "הצטרפו אלינו\nלהדלקת נרות ולשמחת החג", "הדלקת נרות"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
  purim: {
    kicker: n("שמחה ומשתה", "חג פורים", ""),
    title: same("פורים"),
    body: n("בואו לשמוח עמנו\nבסעודת פורים\nובמשלוח מנות", "נשמח לארח אתכם\nבסעודת פורים", "סעודת פורים"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
  "shabbos-schedule": {
    kicker: n("שבת שלום", "לוח השבת", ""),
    title: same("לוח שבת"),
    body: n("הדלקת נרות\nמנחה\nמעריב\nשחרית\nקידוש", "הדלקת נרות\nמנחה וקבלת שבת\nשחרית", "הדלקת נרות\nשחרית"),
    detail: n("פרשת {parsha}\n{hebrewDate}\nהדלקה {time}", "פרשת {parsha}\nהדלקה {time}", "{parsha}\n{time}"),
    place: n("{shul}\n{place}\n{address}", "{shul}\n{address}", "{address}"),
    names: same("{free1}"),
    free,
  },
  "yom-tov": {
    kicker: n("מועדים לשמחה", "חג שמח", ""),
    title: same("יום טוב"),
    body: n("נשמח לארח אתכם\nבסעודת יום טוב\nבתוך המשפחה", "הצטרפו אלינו\nלסעודת החג", "סעודת יום טוב"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
};

export const CATEGORY_FIELDS: Record<string, string[]> = {
  "shalom-zachor": ["family", "father", "mother", "parsha", "time", "place", "address", "free1"],
  "vach-nacht": ["family", "father", "mother", "hebrewDate", "time", "place", "address", "sandak", "free1"],
  bris: ["family", "father", "mother", "hebrewDate", "time", "place", "address", "sandak", "mohel", "free1"],
  "pidyon-haben": ["family", "father", "mother", "child", "hebrewDate", "time", "place", "address", "kohen", "free1"],
  kiddush: ["family", "father", "mother", "child", "parsha", "time", "place", "address", "free1"],
  upsherin: ["family", "father", "mother", "child", "hebrewDate", "time", "place", "address", "free1"],
  "bar-mitzvah": ["family", "father", "mother", "child", "parsha", "hebrewDate", "time", "shul", "place", "address", "free1"],
  tenoyim: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  vort: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  lchaim: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  bavarfen: ["family", "father", "mechutan", "chosson", "kallah", "parsha", "time", "shul", "address", "free1"],
  wedding: ["family", "father", "mother", "mechutan", "mechutenes", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  "sheva-brachos": ["family", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  chanukah: ["family", "hebrewDate", "time", "place", "address", "free1"],
  purim: ["family", "hebrewDate", "time", "place", "address", "free1"],
  "yom-tov": ["family", "hebrewDate", "time", "place", "address", "free1"],
  "shabbos-schedule": ["shul", "parsha", "hebrewDate", "time", "place", "address", "free1"],
};

const labels: Record<string, string> = {
  kicker: "Opening",
  title: "Title",
  body: "Invitation",
  detail: "Date and time",
  place: "Place and address",
  names: "Names",
  free: "Free line",
};

const order = ["kicker", "title", "body", "detail", "place", "names", "free"];

export type WordingPatch = Partial<Record<string, string | Partial<NusachText>>>;

export type DesignSpec = {
  category: string;
  name: string;
  preset?: string;
  font?: string;
  color?: string;
  wording?: WordingPatch;
  photoSrc?: string;
};

export function withPaper<T extends { art: { kind: string } }>(template: T, preset: string | null | undefined): T {
  if (!preset || !isPreset(preset)) return template;
  return { ...template, art: { kind: "panel", preset, overlay: "none" } };
}

export function isPreset(value: string): value is PanelPreset {
  return (PANEL_PRESETS as readonly string[]).includes(value);
}

export function normalizePreset(value: string | undefined, fallback: PanelPreset = "navy-gold"): PanelPreset {
  const raw = String(value || "").toLowerCase().trim();
  if (isPreset(raw)) return raw;
  if (/linen|weave/.test(raw)) return "linen";
  if (/kraft/.test(raw)) return "kraft";
  if (/water|wash/.test(raw)) return "watercolor";
  if (/marble/.test(raw)) return "marble";
  if (/foil/.test(raw)) return "foil-navy";
  if (/deckle/.test(raw)) return "deckle";
  if (/laid/.test(raw)) return "laid";
  if (/baby|soft-blue|soft blue/.test(raw)) return "soft-blue";
  if (/classic|border/.test(raw)) return "classic-border";
  if (/minimal/.test(raw)) return "minimal";
  if (/emboss/.test(raw)) return "embossed";
  if (/midnight-ink|ink/.test(raw)) return "midnight-ink";
  if (/olive/.test(raw)) return "olive-cloth";
  if (/candle|glow/.test(raw)) return "candle-glow";
  if (/plum|purple/.test(raw)) return "plum-gold";
  if (/emerald|green/.test(raw)) return "emerald-gold";
  if (/blush|pink|rose/.test(raw)) return "blush-frame";
  if (/ivory|cream|white/.test(raw)) return "ivory-double";
  if (/parchment|paper|tan/.test(raw)) return "parchment";
  if (/torn|slate/.test(raw)) return "torn-slate";
  if (/gold|navy|black/.test(raw)) return "navy-gold";
  return fallback;
}

function palette(preset: PanelPreset): { ink: boolean; title: string; body: string; muted: string; fontTitle: string } {
  if (preset === "blush-frame") {
    return { ink: true, title: "#6e2c3a", body: "#3f2a33", muted: "#8d5a66", fontTitle: fonts.belle };
  }
  if (preset === "ivory-double" || preset === "minimal" || preset === "marble") {
    return { ink: true, title: "#1d2430", body: "#243044", muted: "#5c6b7a", fontTitle: fonts.frank };
  }
  if (preset === "soft-blue") {
    return { ink: true, title: "#1c3a4a", body: "#244454", muted: "#4d6d7c", fontTitle: fonts.frank };
  }
  if (preset === "candle-glow") {
    return { ink: true, title: "#4a2c12", body: "#3f3226", muted: "#8a5a2a", fontTitle: fonts.david };
  }
  if (LIGHT_PRESETS.has(preset)) {
    const torn = preset === "torn-slate";
    return {
      ink: true,
      title: torn ? "#3a2a1c" : "#3a2a1c",
      body: "#3f3226",
      muted: "#7a5a32",
      fontTitle: fonts.david,
    };
  }
  return { ink: false, title: "#f7f1e4", body: "#f6f1e6", muted: "#e7d3a1", fontTitle: preset === "emerald-gold" || preset === "plum-gold" ? fonts.belle : fonts.suez };
}

function applyWording(base: NusachText, patch: string | Partial<NusachText> | undefined): NusachText {
  if (!patch) return base;
  if (typeof patch === "string") {
    const text = plainText(patch, 800);
    return { chassidish: text, ashkenaz: text, short: text };
  }
  return {
    chassidish: typeof patch.chassidish === "string" ? plainText(patch.chassidish, 800) : base.chassidish,
    ashkenaz: typeof patch.ashkenaz === "string" ? plainText(patch.ashkenaz, 800) : base.ashkenaz,
    short: typeof patch.short === "string" ? plainText(patch.short, 800) : base.short,
  };
}

export function knownFont(value: string | undefined): string | null {
  if (!value) return null;
  const found = HEBREW_FONTS.find((font) => font.toLowerCase() === value.trim().toLowerCase());
  return found || null;
}

export function buildTemplate(spec: DesignSpec, id: string): Template | null {
  const words = wording[spec.category];
  const fields = CATEGORY_FIELDS[spec.category];
  if (!words || !fields) return null;
  const preset = normalizePreset(spec.preset);
  const look = palette(preset);
  const titleFont = knownFont(spec.font) || look.fontTitle;
  const titleColor = /^#[0-9a-fA-F]{6}$/.test(spec.color || "") ? spec.color! : look.title;
  const positions: Record<string, number> =
    preset === "torn-slate"
      ? { kicker: 23, title: 32, body: 45, detail: 57, place: 68, names: 79, free: 88 }
      : { kicker: 13, title: 22, body: 38, detail: 54, place: 66, names: 78, free: 89 };
  const blocks: TemplateBlock[] = [];
  for (const blockId of order) {
    const base = words[blockId];
    if (!base) continue;
    const text = applyWording(base, spec.wording?.[blockId]);
    if (![text.chassidish, text.ashkenaz, text.short].some((line) => line.trim())) continue;
    const isTitle = blockId === "title";
    blocks.push({
      id: blockId,
      label: labels[blockId],
      x: 50,
      y: positions[blockId],
      width: isTitle ? 86 : 78,
      align: "center",
      dir: "rtl",
      font: isTitle ? titleFont : blockId === "place" || blockId === "kicker" ? fonts.heebo : fonts.frank,
      size: isTitle ? (preset === "torn-slate" ? 7.2 : 8.2) : blockId === "body" ? 3 : blockId === "names" ? 3 : 2.6,
      color: isTitle ? titleColor : blockId === "body" || blockId === "detail" || blockId === "names" ? look.body : look.muted,
      weight: 400,
      tracking: blockId === "kicker" ? "0.12em" : "0",
      lineHeight: isTitle ? 1.08 : 1.38,
      nusach: text,
    });
  }
  const photo = spec.photoSrc
    ? { kind: "photo" as const, src: spec.photoSrc, overlay: "top-dark" }
    : { kind: "panel" as const, preset, overlay: "none" as const };
  return {
    id,
    category: spec.category,
    name: plainText(spec.name, 80) || "New card",
    style: photo.kind === "photo" ? "moody" : preset === "parchment" ? "parchment" : preset === "torn-slate" ? "torn" : "formal",
    featured: false,
    free: true,
    aspect: { w: 3, h: 4 },
    art: photo,
    fields,
    blocks,
  };
}

export function slugId(category: string, name: string, taken: Set<string>): string {
  const ascii = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28);
  const stem = `ai-${category}-${ascii || "card"}`.slice(0, 58);
  let id = stem;
  let n = 2;
  while (taken.has(id) || id.length < 3) {
    id = `${stem}-${n}`.slice(0, 64);
    n += 1;
  }
  return id;
}
