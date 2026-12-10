import type { Metadata } from "next";
import { GuideFlow } from "@/components/GuideFlow";
import { leafCategories, occasionCategories } from "@/lib/categories";
import { getLocale } from "@/lib/locale";
import { pageMetadata } from "@/lib/seo";
import { getAllTemplates } from "@/lib/templates";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Make my card",
    description: "Answer a few questions and get a finished simcha card, PNG, PDF, and status video.",
    path: "/start",
    image: "/og/default.jpg",
  });
}

export default async function StartPage({ searchParams }: { searchParams: Promise<{ design?: string }> }) {
  const { design } = await searchParams;
  const locale = await getLocale();
  const templates = getAllTemplates();
  const designs = templates.map((template) => ({
    id: template.id,
    name: template.name,
    category: template.category,
    style: template.style,
    art: template.art.kind,
  }));
  const choices = [...leafCategories, ...occasionCategories].map((category) => ({
    slug: category.slug,
    label: locale === "yi" ? category.labelYi : category.label,
    hebrew: category.hebrew,
  }));
  return (
    <div className="wrap">
      <GuideFlow designs={designs} choices={choices} templates={templates} initialDesign={design} />
    </div>
  );
}
