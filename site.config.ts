import { getSiteUrl } from "@/lib/site-url";

/**
 * Rename the product here. The header, footer, page titles, and downloads
 * all read this file. The public origin (canonical and link-preview URLs)
 * comes from SITE_URL or NEXT_PUBLIC_SITE_URL.
 */
export const siteConfig = {
  name: "Simcha Studio",
  nameHebrew: "סטודיו שמחה",
  tagline: "Print-ready cards for every simcha.",
  description:
    "Pick an original simcha card, type the names in Hebrew, and download a print-ready PNG and a letter-size PDF.",
  url: getSiteUrl(),
};
