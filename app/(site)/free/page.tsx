import type { Metadata } from "next";
import { Gallery } from "@/components/Gallery";
import { ogImage, pageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getAllTemplates, shelfTemplates } from "@/lib/templates";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Free Cards",
    description: "No account and no watermark. Pick a simcha card, fill in the names, and download the PNG and the PDF.",
    path: "/free",
    image: ogImage("page", "free"),
    imageAlt: "Free simcha card designs from Simcha Studio",
  });
}

export default async function FreePage() {
  const locale = await getLocale();
  const templates = shelfTemplates(getAllTemplates().filter((template) => template.free !== false));
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">{t(locale, "free")}</p>
        <h1>{t(locale, "freeTitle")}</h1>
        <p className="lede">{t(locale, "freeLede")}</p>
      </div>
      <Gallery templates={templates} />
    </div>
  );
}
