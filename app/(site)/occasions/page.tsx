import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { occasionCategories } from "@/lib/categories";
import { getAllTemplates } from "@/lib/templates";

export const metadata: Metadata = { title: "Occasions" };

export default function OccasionsPage() {
  const templates = getAllTemplates();
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Occasions</p>
        <h1>Cards for the calendar</h1>
        <p className="lede">Chanukah with a real chanukiah — eight branches and a shamash — plus Purim and yom tov.</p>
      </div>
      {occasionCategories.map((category) => (
        <section key={category.slug} className="group">
          <div className="section-head">
            <div>
              <h2>{category.label}</h2>
              <p>{category.hebrew} · {category.blurb}</p>
            </div>
            <Link href={`/c/${category.slug}`}>Open shelf</Link>
          </div>
          <Gallery templates={templates.filter((template) => template.category === category.slug)} />
        </section>
      ))}
    </div>
  );
}
