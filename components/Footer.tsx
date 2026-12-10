import Link from "next/link";
import { copyrightYear, rightsLine } from "@/lib/copyright";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { siteConfig } from "@/site.config";

export async function Footer() {
  const locale = await getLocale();
  const reserved = rightsLine(locale);
  return (
    <footer className="site-footer">
      <div>
        <strong>{siteConfig.name}</strong>
        <p>{t(locale, "tagline")}</p>
      </div>
      <nav>
        <Link href="/simchas">{t(locale, "simchas")}</Link>
        <Link href="/occasions">{t(locale, "occasions")}</Link>
        <Link href="/free">{t(locale, "free")}</Link>
        <Link href="/contact">{t(locale, "contact")}</Link>
        {process.env.ADMIN_PATH ? null : <Link href="/admin">{t(locale, "admin")}</Link>}
      </nav>
      <p className="footer-note">{t(locale, "rightsNote")}</p>
      <p className="footer-copy">© {copyrightYear()} {siteConfig.name} · {reserved}</p>
    </footer>
  );
}
