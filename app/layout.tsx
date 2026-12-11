import type { Metadata } from "next";
import { connection } from "next/server";
import { LocaleProvider } from "@/components/LocaleProvider";
import { getLocale } from "@/lib/locale";
import "@fontsource/alef/hebrew-400.css";
import "@fontsource/amatic-sc/hebrew-400.css";
import "@fontsource/bellefair/400.css";
import "@fontsource/bona-nova/hebrew-400.css";
import "@fontsource/cardo/hebrew-400.css";
import "@fontsource/gveret-levin/hebrew-400.css";
import "@fontsource/karantina/hebrew-400.css";
import "@fontsource/lunasima/hebrew-400.css";
import "@fontsource/miriam-libre/hebrew-400.css";
import "@fontsource/playpen-sans-hebrew/hebrew-400.css";
import "@fontsource/secular-one/hebrew-400.css";
import "@fontsource/solitreo/hebrew-400.css";
import "@fontsource/frank-ruhl-libre/hebrew-300.css";
import "@fontsource/frank-ruhl-libre/hebrew-700.css";
import "@fontsource/david-libre/400.css";
import "@fontsource/david-libre/700.css";
import "@fontsource/frank-ruhl-libre/400.css";
import "@fontsource/frank-ruhl-libre/700.css";
import "@fontsource/fraunces/500.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/heebo/400.css";
import "@fontsource/heebo/700.css";
import "@fontsource/noto-rashi-hebrew/400.css";
import "@fontsource/noto-serif-hebrew/400.css";
import "@fontsource/noto-serif-hebrew/700.css";
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/suez-one/400.css";
import { pageMetadata } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";
import { siteConfig } from "@/site.config";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  // Read SITE_URL on the request so Railway can set the origin at runtime.
  await connection();
  const social = pageMetadata({
    title: siteConfig.name,
    description: siteConfig.description,
    path: "/",
    image: "/og/default.jpg",
    imageAlt: `${siteConfig.name} — print-ready Hebrew cards for every simcha`,
    absoluteTitle: true,
  });
  return {
    ...social,
    metadataBase: new URL(getSiteUrl()),
    applicationName: siteConfig.name,
    title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale === "yi" ? "yi" : "en"} dir={locale === "yi" ? "rtl" : "ltr"} data-locale={locale}>
      <body>
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
