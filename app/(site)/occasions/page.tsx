import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { occasionCategories } from "@/lib/categories";
import { ogImage, pageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getAllTemplates, shelfTemplates } from "@/lib/templates";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Occasions",
    description: "Chanukah, Purim, and yom tov cards. A real chanukiah — eight branches and a shamash — plus seudah designs.",
    path: "/occasions",
    image: ogImage("page", "occasions"),
    imageAlt: "Chanukah, Purim, and yom tov cards from Simcha Studio",
  });
}

export default async function OccasionsPage() {
  const locale = await getLocale();
  const templates = shelfTemplates(getAllTemplates());
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">{t(locale, "occasions")}</p>
        <h1>{t(locale, "occasionsTitle")}</h1>
        <p className="lede">{t(locale, "occasionsLede")}</p>
      </div>
      {occasionCategories.map((category) => (
        <section key={category.slug} className="group">
          <div className="section-head">
            <div>
              <h2>{locale === "yi" ? category.labelYi : category.label}</h2>
              <p>{category.hebrew} · {locale === "yi" ? category.blurbYi : category.blurb}</p>
            </div>
            <Link href={`/c/${category.slug}`}>{t(locale, "openShelf")}</Link>
          </div>
          <Gallery templates={templates.filter((template) => template.category === category.slug)} />
        </section>
      ))}
    </div>
  );
}
