import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrowseBoard } from "@/components/BrowseBoard";
import { categoryBlurb, categoryLabel, getCategory, leafCategories, navCategories, occasionCategories } from "@/lib/categories";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { ogImage, pageMetadata } from "@/lib/seo";
import { templatesForSlug } from "@/lib/templates";
import { siteConfig } from "@/site.config";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) {
    return pageMetadata({
      title: "Designs",
      description: siteConfig.description,
      path: `/c/${encodeURIComponent(slug)}`,
      image: "/og/default.jpg",
      imageAlt: `${siteConfig.name} card designs`,
    });
  }
  const count = templatesForSlug(slug).length;
  const description = `${category.hebrew}. ${category.blurb} ${count} original designs. Type the names in Hebrew and download a print-ready PNG and PDF.`;
  return pageMetadata({
    title: category.label,
    description,
    path: `/c/${category.slug}`,
    image: ogImage("c", category.slug),
    imageAlt: `${category.label} (${category.hebrew}) card designs from ${siteConfig.name}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const category = getCategory(slug);
  if (!category) notFound();
  const templates = templatesForSlug(slug);
  const label = categoryLabel(slug, locale);
  const blurb = categoryBlurb(slug, locale);

  return (
    <div className="wrap">
      <div className="page-title">
        <p className="crumb">
          <Link href="/simchas">{t(locale, "simchas")}</Link>
          {category.children ? null : <> · {categoryLabel(parentOf(slug), locale)}</>}
        </p>
        <p className="eyebrow">{category.hebrew}</p>
        <h1>{label}</h1>
        <p className="lede">{blurb} {templates.length} {t(locale, "designsCount")}. {t(locale, "openDesign")}</p>
      </div>
      {category.children ? (
        <div className="filter-row">
          {category.children.map((child) => (
            <Link key={child} className="chip" href={`/c/${child}`}>{categoryLabel(child, locale)}</Link>
          ))}
        </div>
      ) : null}
      <BrowseBoard
        templates={templates}
        active={slug}
        categories={[...leafCategories, ...occasionCategories, ...navCategories.filter((item) => item.slug === "shabbos-schedule")].filter((item, index, list) => list.findIndex((other) => other.slug === item.slug) === index)}
      />
    </div>
  );
}

function parentOf(slug: string): string {
  if (["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"].includes(slug)) return "its-a-boy";
  if (["tenoyim", "vort", "lchaim"].includes(slug)) return "tenoyim-vort";
  if (["chanukah", "purim", "yom-tov"].includes(slug)) return "occasions";
  return slug;
}
