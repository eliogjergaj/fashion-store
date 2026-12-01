import "server-only";
import type { AdminSession } from "../auth";
import { mapBanner, mapBrand, mapCategory, mapCollection, mapProduct, PRODUCT_SELECT } from "./mappers";
import { isMissingMigration, type MovementType, type StockMovement } from "../stock-movements";

/* eslint-disable @typescript-eslint/no-explicit-any */
type DB = AdminSession["supabase"];

/** All products (any status) for the admin panel. Uncached, RLS-protected. */
export async function adminListProducts(db: DB) {
  const { data, error } = await db.from("products").select(PRODUCT_SELECT).order("created_at", { ascending: false }).limit(5000);
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProduct);
}

export async function adminGetProduct(db: DB, id: string) {
  const { data, error } = await db
    .from("products")
    .select(`${PRODUCT_SELECT}, image_rows:product_images ( id, url, storage_path, alt, color, sort_order ), col_rows:collection_products ( collection_id )`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as any;
  return {
    product: mapProduct(row),
    brandId: row.brand?.id ?? row.brand?.[0]?.id ?? "",
    categoryId: row.category?.id ?? row.category?.[0]?.id ?? "",
    images: ((row.image_rows ?? []) as any[])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((i) => ({ id: i.id as string, url: i.url as string, storagePath: (i.storage_path as string) ?? null, alt: (i.alt as string) ?? "", color: (i.color as string) ?? "" })),
    collectionIds: ((row.col_rows ?? []) as any[]).map((c) => c.collection_id as string),
  };
}

export async function adminTaxonomy(db: DB) {
  const [brands, categories, collections, sizes, colors] = await Promise.all([
    db.from("brands").select("*").order("sort_order").order("name"),
    db.from("categories").select("*").order("sort_order").order("name"),
    db.from("collections").select("*, collection_products(count)").order("sort_order"),
    db.from("sizes").select("*").order("size_group").order("sort_order"),
    db.from("colors").select("*").order("sort_order").order("name"),
  ]);
  return {
    brands: (brands.data ?? []).map(mapBrand),
    categories: (categories.data ?? []).map(mapCategory),
    collections: (collections.data ?? []).map((r: any) => ({
      ...mapCollection(r),
      isActive: r.is_active !== false,
      productCount: r.collection_products?.[0]?.count ?? 0,
    })),
    sizes: (sizes.data ?? []).map((r: any) => ({ id: r.id as string, label: r.label as string, sizeGroup: r.size_group as string, sortOrder: r.sort_order as number })),
    colors: (colors.data ?? []).map((r: any) => ({ id: r.id as string, name: r.name as string, nameEn: (r.name_en as string) ?? "", hex: (r.hex as string) ?? "", sortOrder: r.sort_order as number })),
  };
}

export async function adminBanners(db: DB) {
  const { data, error } = await db.from("banners").select("*").order("placement").order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: any) => ({
    ...mapBanner(r),
    isActive: r.is_active !== false,
    startsAt: (r.starts_at as string) ?? null,
    endsAt: (r.ends_at as string) ?? null,
  }));
}

export async function adminSubscribers(db: DB) {
  const { data, error } = await db.from("newsletter_subscribers").select("id, email, created_at").order("created_at", { ascending: false }).limit(10000);
  if (error) throw new Error(error.message);
  return (data ?? []) as { id: string; email: string; created_at: string }[];
}

export const STOCK_MOVEMENTS_LIMIT = 2000;

/**
 * Stock movements in [from, to), newest first. `missing` is true when the 0003
 * migration has not been run yet, so the page can explain what to do.
 */
export async function adminStockMovements(
  db: DB,
  { from, to, type }: { from: string; to: string; type?: MovementType | "" },
): Promise<{ rows: StockMovement[]; missing: boolean; truncated: boolean }> {
  let query = db
    .from("stock_movements")
    .select("id, seq, variant_id, product_id, product_name, sku, size, color, movement_type, delta, stock_before, stock_after, note, created_by_email, created_at")
    .gte("created_at", from)
    .lt("created_at", to)
    .order("created_at", { ascending: false })
    .order("seq", { ascending: false })
    .limit(STOCK_MOVEMENTS_LIMIT);
  if (type) query = query.eq("movement_type", type);
  const { data, error } = await query;
  if (error) {
    if (isMissingMigration(error)) return { rows: [], missing: true, truncated: false };
    throw new Error(error.message);
  }
  const rows = (data ?? []) as StockMovement[];
  return { rows, missing: false, truncated: rows.length >= STOCK_MOVEMENTS_LIMIT };
}
