import type { Metadata } from "next";
import Link from "next/link";
import { navCategories } from "@/lib/categories";
import { ogImage, pageMetadata } from "@/lib/seo";
import { getAllTemplates } from "@/lib/templates";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Simchas",
    description: "From a Friday-night shalom zachor to the last sheva brachos. Pick the celebration and open a card.",
    path: "/simchas",
    image: ogImage("page", "simchas"),
    imageAlt: "Simcha Studio shelves for every celebration",
  });
}

export default function SimchasPage() {
  const templates = getAllTemplates();
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Simchas</p>
        <h1>Choose the celebration</h1>
        <p className="lede">From a Friday-night shalom zachor to the last sheva brachos.</p>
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
                <strong>{category.label}</strong>
              </span>
              <em>{count} designs</em>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
