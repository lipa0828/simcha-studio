import type { CardState, Template } from "./types";

export const SAMPLES: Record<string, string> = {
  family: "הורוביץ",
  father: "חיים יעקב",
  mother: "פייגא מלכה",
  mechutan: "יוסף דוד",
  mechutenes: "רחל לאה",
  child: "מנחם מענדל",
  chosson: "יעקב יוסף",
  kallah: "שרה מלכה",
  sandak: "הרב אברהם כהן",
  mohel: "ר׳ שמעון מילער",
  kohen: "ר׳ חיים כהן",
  parsha: "מקץ",
  hebrewDate: "יום ראשון, ג׳ כסלו",
  time: "חצי שעה אחר מעריב",
  place: "בית מדרש אהל יעקב",
  address: "48 Humboldt Street, Brooklyn, NY",
  shul: "בית המדרש הגדול",
  free1: "",
  free2: "",
};

export function sampleValues(template: Template): Record<string, string> {
  const values: Record<string, string> = {};
  for (const key of template.fields) {
    if (key === "child" && template.category === "kiddush") values[key] = "חנה רבקה";
    else values[key] = SAMPLES[key] || "";
  }
  return values;
}

export function sampleState(template: Template): CardState {
  return {
    values: sampleValues(template),
    nusach: "chassidish",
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
