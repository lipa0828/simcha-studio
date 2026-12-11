import type { Metadata } from "next";
import Link from "next/link";
import { navCategories } from "@/lib/categories";
import { ogImage, pageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { getAllTemplates, shelfTemplates } from "@/lib/templates";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Simchas",
    description: "From a Friday-night shalom zachor to the last sheva brachos. Pick the celebration and open a card.",
    path: "/simchas",
    image: ogImage("page", "simchas"),
    imageAlt: "Simcha Studio shelves for every celebration",
  });
}

export default async function SimchasPage() {
  const locale = await getLocale();
  const templates = shelfTemplates(getAllTemplates());
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">{t(locale, "simchas")}</p>
        <h1>{t(locale, "simchasTitle")}</h1>
        <p className="lede">{t(locale, "simchasLede")}</p>
      </div>
      <div className="shelf">
        {navCategories.map((category) => {
          const count = category.children
            ? templates.filter((template) => category.children?.includes(template.category)).length
            : templates.filter((template) => template.category === category.slug).length;
          return (
            <Link key={category.slug} href={`/c/${category.slug}`}>
              <span>
                <small>{category.hebrew}</small>
                <strong>{locale === "yi" ? category.labelYi : category.label}</strong>
              </span>
              <em>{count} {t(locale, "designsCount")}</em>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
