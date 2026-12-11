import { HDate, Locale, Sedra } from "@hebcal/core";

function plain(value: string): string {
  return value.replace(/[\u0591-\u05C7]/g, "").replace(/״/g, '"').replace(/׳/g, "'");
}

export function fromGregorian(iso: string): { hebrewDate: string; parsha: string } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new HDate(new Date(year, month - 1, day));
  const hebrewDate = plain(date.renderGematriya(true));
  const sedra = new Sedra(date.getFullYear(), false).lookup(date);
  const parsha = (sedra.parsha || []).map((name) => plain(Locale.gettext(name, "he"))).join(" ");
  return { hebrewDate, parsha };
}
