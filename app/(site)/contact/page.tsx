import type { Metadata } from "next";
import { ContactForm } from "./contact-form";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = { title: "Contact Us" };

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
