export type SeasonId = "chanukah";

type HebrewDay = { day: number; month: string };

/** Hebrew civil date from the runtime calendar. Month names vary: Tevet, Teves, Tebet. */
export function hebrewDayMonth(date = new Date()): HebrewDay | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-hebrew", { month: "long", day: "numeric" }).formatToParts(date);
    const day = Number(parts.find((part) => part.type === "day")?.value);
    const month = (parts.find((part) => part.type === "month")?.value || "").toLowerCase();
    if (!Number.isFinite(day) || day < 1 || !month) return null;
    return { day, month };
  } catch {
    return null;
  }
}

function isMonth(month: string, names: string[]): boolean {
  return names.some((name) => month === name || month.startsWith(name));
}

/**
 * Seasonal header windows. Chanukah shows from 15 Kislev through 4 Teves, then disappears.
 * Purim, Pesach, and Sukkos can use the same shape later.
 */
export function activeSeason(date = new Date()): SeasonId | null {
  const hebrew = hebrewDayMonth(date);
  if (!hebrew) return null;
  const kislev = isMonth(hebrew.month, ["kislev"]);
  const tevet = isMonth(hebrew.month, ["tevet", "teves", "tebet"]);
  if ((kislev && hebrew.day >= 15) || (tevet && hebrew.day <= 4)) return "chanukah";
  return null;
}
