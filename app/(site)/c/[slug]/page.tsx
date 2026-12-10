import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { categoryLabel, getCategory } from "@/lib/categories";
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
  const category = getCategory(slug);
  if (!category) notFound();
  const templates = templatesForSlug(slug);

  return (
    <div className="wrap">
      <div className="page-title">
        <p className="crumb">
          <Link href="/simchas">Simchas</Link>
          {category.children ? null : <> · {categoryLabel(parentOf(slug))}</>}
        </p>
        <p className="eyebrow">{category.hebrew}</p>
        <h1>{category.label}</h1>
        <p className="lede">{category.blurb} {templates.length} designs. Click one to type your own wording.</p>
      </div>
      {category.children ? (
        <div className="filter-row">
          {category.children.map((child) => (
            <Link key={child} className="chip" href={`/c/${child}`}>{categoryLabel(child)}</Link>
          ))}
        </div>
      ) : null}
      <Gallery templates={templates} />
    </div>
  );
}

function parentOf(slug: string): string {
  if (["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"].includes(slug)) return "its-a-boy";
  if (["tenoyim", "vort", "lchaim"].includes(slug)) return "tenoyim-vort";
  if (["chanukah", "purim", "yom-tov"].includes(slug)) return "occasions";
  return slug;
}
