import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/site.config";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Page not found",
    description: "That page is not on the shelf. Browse simcha card designs at Simcha Studio.",
    path: "/",
    image: "/og/default.jpg",
    imageAlt: `${siteConfig.name} — print-ready Hebrew cards for every simcha`,
  });
}

export default function NotFound() {
  return (
    <div className="wrap">
      <h1>That page is not on the shelf.</h1>
      <p><Link href="/">Back to the studio</Link></p>
    </div>
  );
}
