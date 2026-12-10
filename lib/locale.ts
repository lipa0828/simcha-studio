import { cookies, headers } from "next/headers";
import type { Locale } from "./i18n";

export async function getLocale(): Promise<Locale> {
  const jar = await cookies();
  const chosen = jar.get("simcha_lang")?.value;
  if (chosen === "yi" || chosen === "en") return chosen;
  const accept = (await headers()).get("accept-language") || "";
  if (/\byi\b/i.test(accept)) return "yi";
  return "en";
}
