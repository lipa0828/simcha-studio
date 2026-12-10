import type { Metadata } from "next";
import { ogImage, pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/site.config";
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
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Contact Us</p>
        <h1>Write to {siteConfig.name}</h1>
        <p className="lede">A question about a card, a video invitation, or a design you want added. The note is saved on the server.</p>
      </div>
      <div className="contact-layout">
        <div>
          <p>Include the simcha and the date if you have them. There is no account to make a card — the form is only for a conversation.</p>
        </div>
        <ContactForm topic={topic} />
      </div>
    </div>
  );
}
