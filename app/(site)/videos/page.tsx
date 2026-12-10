import type { Metadata } from "next";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { ogImage, pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Videos",
    description: "Open a design and download a vertical WhatsApp status video of that card, with a reveal, glow, or sparkle and an original track.",
    path: "/videos",
    image: ogImage("page", "videos"),
    imageAlt: "A WhatsApp status video of a Simcha Studio card",
  });
}

const clips = [
  { src: "/art/sz-beer.jpg", label: "Shalom zachor, slow", yi: "שלום זכר, פאמעלאך" },
  { src: "/art/wedding-chuppah.jpg", label: "Chuppah at dusk", yi: "א חופה ביי פארנאכט" },
  { src: "/art/chanukah-menorah.jpg", label: "Nine flames", yi: "ניין פלאמען" },
];

export default async function VideosPage() {
  const locale = await getLocale();
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">{t(locale, "videos")}</p>
        <h1>{t(locale, "videosTitle")}</h1>
      </div>
      <div className="video-grid">
        <div className="motion-stack" style={{ display: "grid", gap: 12 }}>
          {clips.map((clip) => (
            <div key={clip.src} className="motion-card">
              <img src={clip.src} alt="" />
              <span>{locale === "yi" ? clip.yi : clip.label}</span>
            </div>
          ))}
        </div>
        <div className="video-copy">
          <h2>{t(locale, "videosH2")}</h2>
          <p>{t(locale, "videosBody")}</p>
          <p>
            <Link className="btn solid" href="/editor/sz-midnight">{t(locale, "videosCta")}</Link>
          </p>
          <p>
            <Link href="/contact?topic=video">{t(locale, "videosNote")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
