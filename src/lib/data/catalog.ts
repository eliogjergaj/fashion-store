import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG_TAG, CONTENT_TAG } from "../config";
import { demoBanners, demoCatalog } from "../demo/data";
import { localizeBanner, localizeCatalog } from "../i18n/localize";
import type { Locale } from "../i18n/config";
import { createPublicSupabase } from "../supabase/public";
import { isSupabaseConfigured } from "../supabase/env";
import type { Banner, BannerPlacement, Catalog, Product } from "../types";
import { mapBanner, mapBrand, mapCategory, mapCollection, mapColor, mapProduct, PRODUCT_SELECT } from "./mappers";

export const usingDemoData = !isSupabaseConfigured;

/**
 * The whole public catalog (active products + taxonomy) in both languages,
 * cached and tagged. Admin mutations call updateTag(CATALOG_TAG) so changes
 * appear immediately; direct database edits appear within about a minute.
 * For a boutique-sized catalog (hundreds to a few thousand products) in-memory
 * filtering of a cached snapshot is faster and simpler than per-request SQL.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  // Admin edits refresh instantly via updateTag(CATALOG_TAG). The short lifetime
  // also picks up changes made directly in Supabase (SQL editor, imports) within ~1 min.
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured) return demoCatalog;

  const db = createPublicSupabase();
  const [products, brands, categories, collections, colors] = await Promise.all([
    db.from("products").select(PRODUCT_SELECT).eq("status", "active").order("created_at", { ascending: false }).limit(5000),
    db.from("brands").select("*").order("sort_order").order("name"),
    db.from("categories").select("*").eq("is_active", true).order("sort_order").order("name"),
    db.from("collections").select("*").eq("is_active", true).order("sort_order"),
    db.from("colors").select("*").order("sort_order"),
  ]);

  for (const res of [products, brands, categories, collections, colors]) {
    if (res.error) console.error("[catalog] Supabase error:", res.error.message);
  }

  return {
    products: (products.data ?? []).map(mapProduct),
    brands: (brands.data ?? []).map(mapBrand),
    categories: (categories.data ?? []).map(mapCategory),
    collections: (collections.data ?? []).map(mapCollection),
    colors: (colors.data ?? []).map(mapColor),
  };
}

/** The catalog translated into `lang` (cached separately per language). */
export async function getCatalogFor(lang: Locale): Promise<Catalog> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  return localizeCatalog(await getCatalog(), lang);
}

export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CONTENT_TAG);

  if (!isSupabaseConfigured) return demoBanners;

  const now = new Date().toISOString();
  const { data, error } = await createPublicSupabase()
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gte.${now}`)
    .order("sort_order");
  if (error) console.error("[banners] Supabase error:", error.message);
  return (data ?? []).map(mapBanner);
}

/** Banners translated into `lang`, with internal links kept in that language. */
export async function getBannersFor(lang: Locale, placement?: BannerPlacement): Promise<Banner[]> {
  const all = (await getBanners()).map((b) => localizeBanner(b, lang));
  return placement ? all.filter((b) => b.placement === placement) : all;
}

export async function getProductBySlug(lang: Locale, slug: string): Promise<Product | null> {
  const { products } = await getCatalogFor(lang);
  return products.find((p) => p.slug === slug) ?? null;
}

export function relatedProducts(product: Product, products: Product[], limit = 8): Product[] {
  const score = (p: Product) =>
    (p.category?.id === product.category?.id ? 3 : 0) +
    (p.brand?.id === product.brand?.id ? 1 : 0) +
    (p.gender === product.gender ? 2 : p.gender === "unisex" ? 1 : 0);
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => ({ p, s: score(p) }))
    .filter((x) => x.s >= 3)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.p);
}
