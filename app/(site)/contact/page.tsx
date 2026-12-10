import type { Metadata } from "next";
import { ogImage, pageMetadata } from "@/lib/seo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { ContactForm } from "./contact-form";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Contact Us",
    description: "A question about a card, a video invitation, or a design you want added. Write to Simcha Studio.",
    path: "/contact",
    image: ogImage("page", "contact"),
    imageAlt: "Write to Simcha Studio",
  });
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const locale = await getLocale();
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">{t(locale, "contact")}</p>
        <h1>{t(locale, "contactTitle")}</h1>
        <p className="lede">{t(locale, "contactLede")}</p>
      </div>
      <div className="contact-layout">
        <div>
          <p>{t(locale, "contactAside")}</p>
        </div>
        <ContactForm topic={topic} />
      </div>
    </div>
  );
}
