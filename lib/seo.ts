import fs from "fs";
import path from "path";
import type { Metadata } from "next";
import { publishedOgExists } from "@/lib/og-preview";
import { getSiteUrl } from "@/lib/site-url";
import { siteConfig } from "@/site.config";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const OG_TYPE = "image/jpeg";

function absolute(publicPath: string): string {
  return new URL(publicPath, getSiteUrl()).href;
}

/** Use a shipped JPEG if it exists, otherwise the branded default. Never a 404 image URL. */
export function existingOg(publicPath: string): string {
  const rel = publicPath.replace(/^\//, "");
  if (!/^[a-z0-9/_-]+\.jpg$/i.test(rel) || rel.includes("..")) return "/og/default.jpg";
  const file = path.join(process.cwd(), "public", rel);
  return fs.existsSync(file) ? `/${rel}` : "/og/default.jpg";
}

export function ogImage(kind: "c" | "editor" | "page", id: string): string {
  if (!/^[a-z0-9-]+$/i.test(id)) return "/og/default.jpg";
  if (kind === "editor" && publishedOgExists(id)) return `/api/og/${id}`;
  return existingOg(`/og/${kind}/${id}.jpg`);
}

type SocialInput = {
  /** Document title. The root template appends the site name unless absoluteTitle is set. */
  title: string;
  description: string;
  /** Path beginning with /, or a full URL. */
  path: string;
  /** Public path such as /og/default.jpg. */
  image?: string;
  imageAlt?: string;
  absoluteTitle?: boolean;
};

/**
 * Open Graph + Twitter card metadata.
 * Image URLs are absolute https (or the configured origin) so WhatsApp can fetch them
 * without resolving a relative path, and there is exactly one image.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = "/og/default.jpg",
  imageAlt,
  absoluteTitle = false,
}: SocialInput): Metadata {
  const socialTitle = absoluteTitle || title === siteConfig.name ? title : `${title} · ${siteConfig.name}`;
  const canonical = new URL(path, getSiteUrl()).href;
  const imageUrl = absolute(image);
  const alt = imageAlt || socialTitle;
  const img = {
    url: imageUrl,
    secureUrl: imageUrl,
    width: OG_WIDTH,
    height: OG_HEIGHT,
    type: OG_TYPE,
    alt,
  };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: { absolute: socialTitle },
      description,
      url: canonical,
      siteName: siteConfig.name,
      locale: "en_US",
      alternateLocale: ["he_IL"],
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      title: { absolute: socialTitle },
      description,
      images: [img],
    },
  };
}
