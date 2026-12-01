import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data/catalog";
import { SYSTEM_COLLECTIONS } from "@/lib/catalog/query";
import { INFO_SLUGS } from "@/lib/info-pages";
import { siteConfig } from "@/lib/config";
import { LOCALES, localePath } from "@/lib/i18n/config";

type Entry = MetadataRoute.Sitemap[number];

/** Every page in every language, each linked to its translations (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, brands, collections } = await getCatalog();
  const abs = (path: string) => `${siteConfig.url}${path}`;
  const both = (path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] =>
    LOCALES.map((lang) => ({
      url: abs(localePath(lang, path)),
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, abs(localePath(l, path))])) },
      ...extra,
    }));

  return [
    ...both("/", { changeFrequency: "daily", priority: 1 }),
    ...SYSTEM_COLLECTIONS.flatMap((h) => both(`/collections/${h}`, { changeFrequency: "daily", priority: 0.8 })),
    ...collections.flatMap((c) => both(`/collections/${c.slug}`, { changeFrequency: "weekly", priority: 0.7 })),
    ...both("/brands", { changeFrequency: "weekly", priority: 0.6 }),
    ...brands.flatMap((b) => both(`/brands/${b.slug}`, { changeFrequency: "weekly", priority: 0.6 })),
    ...products.flatMap((p) => both(`/products/${p.slug}`, { changeFrequency: "weekly", priority: 0.9, images: p.images.slice(0, 3).map((i) => i.url) })),
    ...INFO_SLUGS.flatMap((s) => both(`/info/${s}`, { changeFrequency: "monthly", priority: 0.3 })),
  ];
}
