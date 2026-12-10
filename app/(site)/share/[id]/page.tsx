import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readShare } from "@/lib/share-file";
import { ogImage, pageMetadata } from "@/lib/seo";
import { getTemplate } from "@/lib/templates";
import { siteConfig } from "@/site.config";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const share = readShare(id);
  if (!share) {
    return pageMetadata({ title: "Card", description: siteConfig.description, path: `/share/${id}`, image: "/og/default.jpg" });
  }
  const template = getTemplate(share.meta.templateId);
  const name = template?.name || "Simcha card";
  return pageMetadata({
    title: name,
    description: `A ${name} card from ${siteConfig.name}. The file is ready to download.`,
    path: `/share/${share.meta.id}`,
    image: ogImage("editor", share.meta.templateId),
    imageAlt: name,
  });
}

export default async function SharePage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const share = readShare(id);
  if (!share) notFound();
  const template = getTemplate(share.meta.templateId);
  return (
    <div className="wrap share-page">
      <p className="eyebrow">Ready to send</p>
      <h1>{template?.name || "Your card"}</h1>
      <p className="lede">This link lasts seven days. Download the file, or forward this page.</p>
      <a className="btn solid share-download" href={`/api/share/${share.meta.id}`}>
        Download {share.meta.filename}
      </a>
      <p className="crumb">
        <Link href={template ? `/editor/${template.id}` : "/"}>Make another card</Link>
      </p>
    </div>
  );
}
