import { HDate, Locale, Sedra } from "@hebcal/core";

const LETTERS = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש״ק"];

function stripNikud(value: string): string {
  return value.replace(/[\u0591-\u05C7]/g, "");
}

export type OccasionDate = {
  hebrewDate: string;
  parsha: string;
  whenLine: string;
  englishDate: string;
};

export function fromGregorian(iso: string, category = ""): OccasionDate | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split("-").map(Number);
  const civil = new Date(year, month - 1, day);
  const date = new HDate(civil);
  const hebrewDate = stripNikud(date.renderGematriya(true));
  const sedra = new Sedra(date.getFullYear(), false).lookup(date);
  const parsha = (sedra.parsha || []).map((name) => stripNikud(Locale.gettext(name, "he"))).filter(Boolean).join(" ");
  const letter = LETTERS[civil.getDay()] || "א׳";
  const shabbos = category === "kiddush" || category === "bavarfen" || category === "shabbos-schedule" || civil.getDay() === 6;
  let whenLine = parsha ? `ביום ${letter} פרשת ${parsha}` : `ביום ${letter}`;
  if (category === "shalom-zachor") whenLine = parsha ? `ליל ש״ק פרשת ${parsha}` : "ליל ש״ק";
  else if (shabbos) whenLine = parsha ? `שבת קודש פרשת ${parsha}` : "שבת קודש";
  const englishDate = civil.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return { hebrewDate, parsha, whenLine, englishDate };
}
