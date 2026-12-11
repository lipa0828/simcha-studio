import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory, styleLabels } from "@/lib/categories";
import { decodeCardLink } from "@/lib/card-link";
import { ogImage, pageMetadata } from "@/lib/seo";
import { getTemplate } from "@/lib/templates";
import { siteConfig } from "@/site.config";
import { EditorClient } from "./editor-client";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) {
    return pageMetadata({
      title: "Editor",
      description: siteConfig.description,
      path: `/editor/${encodeURIComponent(id)}`,
      image: "/og/default.jpg",
      imageAlt: siteConfig.name,
    });
  }
  const category = getCategory(template.category);
  const style = styleLabels[template.style] || template.style;
  const occasion = category?.label || "simcha";
  const description = `${template.name} is a ${style.toLowerCase()} ${occasion} card${category ? ` (${category.hebrew})` : ""}. Type the names in Hebrew and download a print-ready PNG and PDF.`;
  return pageMetadata({
    title: template.name,
    description,
    path: `/editor/${template.id}`,
    image: ogImage("editor", template.id),
    imageAlt: `${template.name}, a ${style.toLowerCase()} ${occasion} card`,
  });
}

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<{ d?: string; lang?: string }>;
}) {
  const { id } = await params;
  const { d, lang } = await searchParams;
  const template = getTemplate(id);
  if (!template) notFound();
  const opening = lang === "yi" ? "yi" : lang === "en" ? "chassidish" : "chassidish";
  return (
    <div className="wrap">
      <EditorClient template={template} initial={decodeCardLink(d, template.fields)} startNusach={opening} />
    </div>
  );
}
