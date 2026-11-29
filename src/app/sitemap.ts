import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data/catalog";
import { SYSTEM_COLLECTIONS } from "@/lib/catalog/query";
import { infoPages } from "@/lib/info-pages";
import { siteConfig } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, brands, collections } = await getCatalog();
  const base = siteConfig.url;
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    ...Object.keys(SYSTEM_COLLECTIONS).map((h) => ({ url: `${base}/collections/${h}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...collections.map((c) => ({ url: `${base}/collections/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${base}/brands`, changeFrequency: "weekly", priority: 0.6 },
    ...brands.map((b) => ({ url: `${base}/brands/${b.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      images: p.images.slice(0, 3).map((i) => i.url),
    })),
    ...Object.keys(infoPages).map((s) => ({ url: `${base}/info/${s}`, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
}
