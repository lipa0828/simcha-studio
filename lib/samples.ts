import type { CardState, Template } from "./types";

export const SAMPLES: Record<string, string> = {
  family: "שטערן",
  father: "חיים צבי",
  av: "משה חיים",
  mother: "פייגא מלכה",
  mechutan: "יעקב יוסף",
  mechutenes: "רחל לאה",
  child: "שלמה דוד",
  chosson: "שלמה דוד",
  kallah: "מרים אסתר",
  sandak: "ר׳ אברהם הכהן",
  mohel: "ר׳ שמעון מילער",
  kohen: "ר׳ חיים כהן",
  parsha: "ביום א׳ פרשת ויגש",
  hebrewDate: "יום א׳",
  time: "לאחר מעריב",
  place: "אולם אשת חיל",
  address: "184 Ross Street, Brooklyn, NY",
  shul: "אהל יעקב",
  free1: "",
  free2: "",
};

const BY_CATEGORY: Record<string, Partial<Record<string, string>>> = {
  "shalom-zachor": { place: "משפחת שטערן", address: "184 Ross Street, Brooklyn, NY", time: "לאחר מעריב", parsha: "ליל ש״ק פרשת ויגש" },
  "vach-nacht": { place: "באולם אשת חיל", address: "184 Ross Street, Brooklyn, NY" },
  bris: { place: "בבית אבי מורי", time: "שחרית 7:00  ברית 8:30", address: "7 Kahan Drive, Monroe, NY" },
  kiddush: { child: "מרים אסתר", shul: "אהל יעקב", address: "4810 16th Avenue, Brooklyn, NY", parsha: "שבת קודש פרשת ויגש" },
  upsherin: { place: "אשת חיל", address: "184 Ross Street, Brooklyn, NY" },
  "bar-mitzvah": { place: "אשת חיל", time: "5:00  סעודה 6:30", address: "4810 16th Avenue, Brooklyn, NY" },
  tenoyim: { place: "אשת חיל", address: "12 Lee Avenue, Brooklyn, NY" },
  vort: { place: "אשת חיל", address: "12 Lee Avenue, Brooklyn, NY" },
  lchaim: { place: "בית משפחת שטערן", address: "184 Ross Street, Brooklyn, NY" },
  bavarfen: { shul: "אהל יעקב", address: "4810 16th Avenue, Brooklyn, NY", parsha: "שבת קודש פרשת ויגש" },
  wedding: { place: "אשת חיל", time: "5:00  חופה 6:00", address: "7 Kahan Drive, Monroe, NY" },
  "sheva-brachos": { place: "אשת חיל", address: "184 Ross Street, Brooklyn, NY" },
  "shabbos-schedule": { time: "4:12", shul: "בית המדרש אהל יעקב", address: "4810 16th Avenue, Brooklyn, NY", parsha: "שבת קודש פרשת ויגש" },
};

export function openingValues(template: Template, incoming?: Record<string, string> | null): Record<string, string> {
  const values = sampleValues(template);
  if (!incoming) return values;
  for (const [key, value] of Object.entries(incoming)) {
    if (typeof value === "string") values[key] = value;
  }
  return values;
}

export function sampleValues(template: Template): Record<string, string> {
  const special = BY_CATEGORY[template.category] || {};
  const values: Record<string, string> = {};
  for (const key of template.fields) {
    values[key] = special[key] ?? SAMPLES[key] ?? "";
  }
  return values;
}

export function sampleState(template: Template, nusach: CardState["nusach"] = "chassidish"): CardState {
  return {
    values: sampleValues(template),
    nusach,
    scale: 1,
    globalColor: null,
    overrides: {},
  };
}

export function emptyState(): CardState {
  return {
    values: {},
    nusach: "chassidish",
    scale: 1,
    globalColor: null,
    overrides: {},
  };
}
