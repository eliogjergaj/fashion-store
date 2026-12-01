import type { Banner, Brand, Category, Collection, ColorOption, Product } from "../types";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

// `*` (not a column list) so optional columns such as name_en are picked up
// when present and never break the query on databases that don't have them yet.
export const PRODUCT_SELECT = `
  *,
  brand:brands ( id, name, slug ),
  category:categories ( id, name, slug, department ),
  images:product_images ( id, url, alt, color, sort_order ),
  variants:product_variants ( id, sku, size, color, color_hex, is_active, sort_order, inventory ( quantity ) ),
  collection_products ( collection:collections ( slug ) )
`;

const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));

export function mapProduct(r: Row): Product {
  const brand = one(r.brand);
  const category = one(r.category);
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    sku: r.sku,
    brand: brand ? { id: brand.id, name: brand.name, slug: brand.slug } : null,
    category: category
      ? { id: category.id, name: category.name, slug: category.slug, department: category.department }
      : null,
    gender: r.gender,
    description: r.description ?? "",
    nameEn: r.name_en ?? null,
    descriptionEn: r.description_en ?? null,
    preorderNoteEn: r.preorder_note_en ?? null,
    price: Number(r.price),
    salePrice: r.sale_price == null ? null : Number(r.sale_price),
    status: r.status,
    isFeatured: !!r.is_featured,
    isNewArrival: !!r.is_new_arrival,
    isBestSeller: !!r.is_best_seller,
    isPreorder: !!r.is_preorder,
    preorderNote: r.preorder_note ?? null,
    lowStockThreshold: r.low_stock_threshold ?? 3,
    images: ((r.images ?? []) as Row[])
      .map((i) => ({ id: i.id, url: i.url, alt: i.alt ?? null, color: i.color ?? null, sortOrder: i.sort_order ?? 0 }))
      .sort((a, b) => a.sortOrder - b.sortOrder),
    variants: ((r.variants ?? []) as Row[])
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((v) => ({
        id: v.id,
        sku: v.sku,
        size: v.size ?? null,
        color: v.color ?? null,
        colorHex: v.color_hex ?? null,
        isActive: v.is_active !== false,
        stock: Number(one(v.inventory)?.quantity ?? 0),
      })),
    collectionSlugs: ((r.collection_products ?? []) as Row[])
      .map((cp) => one(cp.collection)?.slug)
      .filter(Boolean),
    createdAt: r.created_at,
  };
}

export function mapBrand(r: Row): Brand {
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    logoUrl: r.logo_url ?? null,
    description: r.description ?? null,
    descriptionEn: r.description_en ?? null,
    isFeatured: !!r.is_featured,
    sortOrder: r.sort_order ?? 0,
  };
}

export function mapCategory(r: Row): Category {
  return {
    id: r.id,
    name: r.name,
    nameEn: r.name_en ?? null,
    slug: r.slug,
    department: r.department,
    genders: r.genders ?? [],
    imageUrl: r.image_url ?? null,
    sortOrder: r.sort_order ?? 0,
    isActive: r.is_active !== false,
  };
}

export function mapCollection(r: Row): Collection {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description ?? null,
    titleEn: r.title_en ?? null,
    descriptionEn: r.description_en ?? null,
    imageUrl: r.image_url ?? null,
    isFeatured: !!r.is_featured,
    sortOrder: r.sort_order ?? 0,
  };
}

export function mapBanner(r: Row): Banner {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle ?? null,
    eyebrow: r.eyebrow ?? null,
    titleEn: r.title_en ?? null,
    subtitleEn: r.subtitle_en ?? null,
    eyebrowEn: r.eyebrow_en ?? null,
    ctaLabelEn: r.cta_label_en ?? null,
    imageUrl: r.image_url ?? null,
    mobileImageUrl: r.mobile_image_url ?? null,
    ctaLabel: r.cta_label ?? null,
    ctaHref: r.cta_href ?? null,
    placement: r.placement,
    theme: r.theme === "light" ? "light" : "dark",
    sortOrder: r.sort_order ?? 0,
  };
}

export function mapColor(r: Row): ColorOption {
  return { name: r.name, nameEn: r.name_en ?? null, hex: r.hex ?? null };
}
