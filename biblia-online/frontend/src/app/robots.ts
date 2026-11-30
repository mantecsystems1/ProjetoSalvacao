import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl().replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/conta", "/perfil", "/favoritos", "/login"] }],
    host: base,
    sitemap: `${base}/sitemap.xml`,
  };
}
