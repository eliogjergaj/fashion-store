import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { LOCALES, localePath } from "@/lib/i18n/config";

const PRIVATE = ["/cart", "/wishlist", "/search"];

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/admin", "/api", ...LOCALES.flatMap((l) => PRIVATE.map((p) => localePath(l, p)))];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: [...new Set(disallow)] }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
