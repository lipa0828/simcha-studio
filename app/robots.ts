import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const secret = (process.env.ADMIN_PATH || "").trim().toLowerCase();
  const disallow = ["/admin", "/api/admin"];
  if (/^[a-z0-9-]{8,64}$/.test(secret)) disallow.push(`/${secret}`);
  return { rules: { userAgent: "*", allow: "/", disallow } };
}
