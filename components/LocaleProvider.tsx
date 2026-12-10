"use client";

import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { t, type CopyKey, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<{ locale: Locale; setLocale: (locale: Locale) => void; text: (key: CopyKey) => string }>({
  locale: "en",
  setLocale: () => undefined,
  text: (key) => t("en", key),
});

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const router = useRouter();
  function setLocale(next: Locale) {
    document.cookie = `simcha_lang=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    document.documentElement.lang = next === "yi" ? "yi" : "en";
    document.documentElement.dir = next === "yi" ? "rtl" : "ltr";
    document.documentElement.dataset.locale = next;
    router.refresh();
  }
  return <LocaleContext.Provider value={{ locale, setLocale, text: (key) => t(locale, key) }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
