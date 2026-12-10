import type { Metadata } from "next";
import { Gallery } from "@/components/Gallery";
import { getAllTemplates } from "@/lib/templates";

export const metadata: Metadata = { title: "Free Cards" };

export default function FreePage() {
  const templates = getAllTemplates().filter((template) => template.free !== false);
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Free Cards</p>
        <h1>Every design downloads free</h1>
        <p className="lede">
          No account and no watermark. Pick a card, fill in the simcha, and take the PNG and the PDF with you.
        </p>
      </div>
      <Gallery templates={templates} />
    </div>
  );
}
