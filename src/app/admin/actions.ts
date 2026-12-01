"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth";
import { CATALOG_TAG, CONTENT_TAG } from "@/lib/config";
import { STORAGE_BUCKET } from "@/lib/supabase/env";
import { createServerSupabase } from "@/lib/supabase/server";
import { MAX_MOVEMENT_QTY, MAX_NOTE_LENGTH, mergeMovementItems, movementErrorMessage } from "@/lib/stock-movements";
import {
  bannerInput,
  brandInput,
  bulkDiscountInput,
  categoryInput,
  collectionInput,
  colorInput,
  productInput,
  sizeInput,
} from "@/lib/validation/admin";

export type ActionResult = { ok: true; message: string; id?: string } | { ok: false; message: string; fieldErrors?: Record<string, string> };

/* eslint-disable @typescript-eslint/no-explicit-any */
function dbError(error: { code?: string; message: string; details?: string | null }): ActionResult {
  console.error("[admin]", error.code, error.message, error.details);
  if (error.code === "23505") {
    const what = /sku/i.test(error.message + (error.details ?? "")) ? "SKU" : /slug/i.test(error.message + (error.details ?? "")) ? "Slug-u" : "Vlera";
    return { ok: false, message: `${what} ekziston tashmë. Zgjidhni një vlerë unike.` };
  }
  if (error.code === "23503") return { ok: false, message: "Ky element përdoret diku tjetër dhe nuk mund të fshihet." };
  if (error.code === "42501") return { ok: false, message: "Nuk keni leje për këtë veprim (RLS)." };
  if (error.code === "23514") return { ok: false, message: "Vlerat nuk respektojnë rregullat e databazës (kontrolloni çmimet/slug-un)." };
  return { ok: false, message: "Ndodhi një gabim në databazë. Provoni përsëri." };
}

function invalid(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, message: error.issues[0]?.message ?? "Të dhëna të pavlefshme.", fieldErrors };
}

function done(message: string, tags: string[] = [CATALOG_TAG], id?: string): ActionResult {
  for (const t of tags) updateTag(t);
  refresh();
  return { ok: true, message, id };
}

const uuid = z.string().uuid();

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
const loginInput = z.object({
  email: z.string().trim().email("Email i pavlefshëm.").max(254),
  password: z.string().min(6, "Fjalëkalimi është shumë i shkurtër.").max(200),
});

export async function signIn(_prev: { error: string | null }, formData: FormData): Promise<{ error: string | null }> {
  const parsed = loginInput.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    console.warn("[admin login]", error?.code, error?.message);
    if (error?.code === "email_not_confirmed") {
      return { error: "Email-i nuk është konfirmuar. Në Supabase → Authentication → Users, konfirmoni përdoruesin (ose krijojeni me “Auto Confirm User”)." };
    }
    if (error?.status === 429) return { error: "Shumë tentativa. Prisni pak minuta dhe provoni përsëri." };
    return { error: "Email-i ose fjalëkalimi është i pasaktë." };
  }

  const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    console.warn("[admin login] no admin profile for", data.user.id, profileError?.message);
    await supabase.auth.signOut();
    return {
      error:
        "Fjalëkalimi është i saktë, por kjo llogari nuk është shënuar si administrator. Ekzekutoni në Supabase SQL Editor komandën “insert into public.profiles …” me këtë email (shih README, hapi 4).",
    };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export async function saveProduct(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const parsed = productInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const p = parsed.data;

  // One transactional RPC (see supabase/migrations/0002): product, images,
  // variants, inventory and collection links succeed or fail together.
  const payload = {
    id: p.id ?? null,
    name: p.name,
    slug: p.slug,
    sku: p.sku.toUpperCase(),
    brand_id: p.brandId,
    category_id: p.categoryId,
    gender: p.gender,
    description: p.description,
    name_en: p.nameEn,
    description_en: p.descriptionEn,
    preorder_note_en: p.isPreorder ? p.preorderNoteEn : null,
    price: p.price,
    sale_price: p.salePrice,
    status: p.status,
    is_featured: p.isFeatured,
    is_new_arrival: p.isNewArrival,
    is_best_seller: p.isBestSeller,
    is_preorder: p.isPreorder,
    preorder_note: p.isPreorder ? p.preorderNote : null,
    low_stock_threshold: p.lowStockThreshold,
    images: p.images.map((i) => ({ id: i.id ?? null, url: i.url, storage_path: i.storagePath ?? null, alt: i.alt, color: i.color })),
    variants: p.variants.map((v) => ({
      id: v.id ?? null,
      sku: v.sku.toUpperCase(),
      size: v.size,
      color: v.color,
      color_hex: v.colorHex,
      is_active: v.isActive,
      stock: v.stock,
    })),
    collection_ids: p.collectionIds,
  };

  const { data, error } = await supabase.rpc("admin_save_product", { payload });
  if (error) return dbError(error);
  const result = data as { id: string; removed_paths: string[] | null };
  const productId = result.id;
  if (result.removed_paths?.length) {
    const { error: rmError } = await supabase.storage.from(STORAGE_BUCKET).remove(result.removed_paths);
    if (rmError) console.error("[admin] storage cleanup failed:", rmError.message);
  }

  return done(p.id ? "Produkti u përditësua." : "Produkti u krijua.", [CATALOG_TAG], productId);
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const productId = uuid.parse(id);
  const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", productId);
  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) return dbError(error);
  const paths = (images ?? []).map((i) => i.storage_path).filter(Boolean) as string[];
  if (paths.length) await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  return done("Produkti u fshi.");
}

const flagInput = z.object({
  id: uuid,
  flag: z.enum(["is_featured", "is_new_arrival", "is_best_seller", "is_preorder"]),
  value: z.boolean(),
});

export async function setProductFlag(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const { id, flag, value } = flagInput.parse(input);
  const { error } = await supabase.from("products").update({ [flag]: value }).eq("id", id);
  if (error) return dbError(error);
  return done("U ruajt.");
}

export async function setProductStatus(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const { id, status } = z.object({ id: uuid, status: z.enum(["draft", "active", "archived"]) }).parse(input);
  const { error } = await supabase.from("products").update({ status }).eq("id", id);
  if (error) return dbError(error);
  return done("Statusi u ndryshua.");
}

export async function updateStock(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const rows = z
    .array(z.object({ variantId: uuid, quantity: z.coerce.number().int().min(0).max(100000) }))
    .min(1)
    .max(500)
    .parse(input);
  const { error } = await supabase.from("inventory").upsert(
    rows.map((r) => ({ variant_id: r.variantId, quantity: r.quantity })),
    { onConflict: "variant_id" },
  );
  if (error) return dbError(error);
  return done(rows.length === 1 ? "Stoku u përditësua." : `${rows.length} variante u përditësuan.`);
}

export async function updatePrice(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const parsed = z
    .object({
      id: uuid,
      price: z.coerce.number().min(0).max(1_000_000),
      salePrice: z.union([z.literal(""), z.null(), z.coerce.number().min(0)]).transform((v) => (v === "" || v === null ? null : v)),
    })
    .refine((v) => v.salePrice == null || v.salePrice < v.price, { message: "Çmimi promocional duhet të jetë më i ulët.", path: ["salePrice"] })
    .safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { id, price, salePrice } = parsed.data;
  const { error } = await supabase.from("products").update({ price, sale_price: salePrice }).eq("id", id);
  if (error) return dbError(error);
  return done("Çmimi u përditësua.");
}

export async function applyBulkDiscount(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const parsed = bulkDiscountInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  if (d.mode === "percent" && !d.percent) return { ok: false, message: "Shkruani përqindjen e uljes." };

  let q = supabase.from("products").select("id, price");
  if (d.scope === "selected") {
    if (!d.productIds.length) return { ok: false, message: "Zgjidhni të paktën një produkt." };
    q = q.in("id", d.productIds);
  } else if (d.scope === "category") {
    if (!d.categoryId) return { ok: false, message: "Zgjidhni kategorinë." };
    q = q.eq("category_id", d.categoryId);
  } else if (d.scope === "brand") {
    if (!d.brandId) return { ok: false, message: "Zgjidhni markën." };
    q = q.eq("brand_id", d.brandId);
  }
  const { data: products, error } = await q;
  if (error) return dbError(error);
  if (!products?.length) return { ok: false, message: "Asnjë produkt nuk përputhet." };

  for (const prod of products) {
    const price = Number(prod.price);
    const sale = d.mode === "clear" || price <= 0 ? null : Math.round(price * (1 - (d.percent as number) / 100) * 100) / 100;
    const { error: upErr } = await supabase.from("products").update({ sale_price: sale !== null && sale < price ? sale : null }).eq("id", prod.id);
    if (upErr) return dbError(upErr);
  }
  return done(d.mode === "clear" ? `Uljet u hoqën nga ${products.length} produkte.` : `Ulja ${d.percent}% u aplikua në ${products.length} produkte.`);
}

// ---------------------------------------------------------------------------
// Generic taxonomy helpers
// ---------------------------------------------------------------------------
async function upsertRow(table: string, id: string | undefined, row: Record<string, any>) {
  const { supabase } = await assertAdmin();
  if (id) return supabase.from(table).update(row).eq("id", id).select("id").single();
  return supabase.from(table).insert(row).select("id").single();
}

async function deleteRow(table: string, id: string, tags: string[], message: string): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from(table).delete().eq("id", uuid.parse(id));
  if (error) return dbError(error);
  return done(message, tags);
}

export async function saveCategory(input: unknown): Promise<ActionResult> {
  const parsed = categoryInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;
  const { data, error } = await upsertRow("categories", c.id, {
    name: c.name,
    name_en: c.nameEn,
    slug: c.slug,
    department: c.department,
    genders: c.genders,
    image_url: c.imageUrl,
    sort_order: c.sortOrder,
    is_active: c.isActive,
  });
  if (error) return dbError(error);
  return done(c.id ? "Kategoria u përditësua." : "Kategoria u krijua.", [CATALOG_TAG], data?.id);
}
export async function deleteCategory(id: string) {
  return deleteRow("categories", id, [CATALOG_TAG], "Kategoria u fshi. Produktet e saj mbetën pa kategori.");
}

export async function saveBrand(input: unknown): Promise<ActionResult> {
  const parsed = brandInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const b = parsed.data;
  const { data, error } = await upsertRow("brands", b.id, {
    name: b.name,
    slug: b.slug,
    description: b.description,
    description_en: b.descriptionEn,
    logo_url: b.logoUrl,
    is_featured: b.isFeatured,
    sort_order: b.sortOrder,
  });
  if (error) return dbError(error);
  return done(b.id ? "Marka u përditësua." : "Marka u krijua.", [CATALOG_TAG], data?.id);
}
export async function deleteBrand(id: string) {
  return deleteRow("brands", id, [CATALOG_TAG], "Marka u fshi.");
}

export async function saveSize(input: unknown): Promise<ActionResult> {
  const parsed = sizeInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const s = parsed.data;
  const { error } = await upsertRow("sizes", s.id, { label: s.label, size_group: s.sizeGroup, sort_order: s.sortOrder });
  if (error) return dbError(error);
  return done("Madhësia u ruajt.", []);
}
export async function deleteSize(id: string) {
  return deleteRow("sizes", id, [], "Madhësia u fshi.");
}

export async function saveColor(input: unknown): Promise<ActionResult> {
  const parsed = colorInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;
  const { error } = await upsertRow("colors", c.id, { name: c.name, name_en: c.nameEn, hex: c.hex, sort_order: c.sortOrder });
  if (error) return dbError(error);
  // Colour names are shown (translated) in the store, so refresh the catalog.
  return done("Ngjyra u ruajt.", [CATALOG_TAG]);
}
export async function deleteColor(id: string) {
  return deleteRow("colors", id, [CATALOG_TAG], "Ngjyra u fshi.");
}

export async function saveBanner(input: unknown): Promise<ActionResult> {
  const parsed = bannerInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const b = parsed.data;
  const { data, error } = await upsertRow("banners", b.id, {
    placement: b.placement,
    eyebrow: b.eyebrow,
    title: b.title,
    subtitle: b.subtitle,
    eyebrow_en: b.eyebrowEn,
    title_en: b.titleEn,
    subtitle_en: b.subtitleEn,
    cta_label_en: b.ctaLabelEn,
    image_url: b.imageUrl,
    mobile_image_url: b.mobileImageUrl,
    cta_label: b.ctaLabel,
    cta_href: b.ctaHref,
    theme: b.theme,
    is_active: b.isActive,
    starts_at: b.startsAt,
    ends_at: b.endsAt,
    sort_order: b.sortOrder,
  });
  if (error) return dbError(error);
  return done(b.id ? "Banneri u përditësua." : "Banneri u krijua.", [CONTENT_TAG], data?.id);
}
export async function deleteBanner(id: string) {
  return deleteRow("banners", id, [CONTENT_TAG], "Banneri u fshi.");
}

export async function saveCollection(input: unknown): Promise<ActionResult> {
  const parsed = collectionInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const c = parsed.data;
  const { data, error } = await upsertRow("collections", c.id, {
    title: c.title,
    title_en: c.titleEn,
    slug: c.slug,
    description: c.description,
    description_en: c.descriptionEn,
    image_url: c.imageUrl,
    is_featured: c.isFeatured,
    is_active: c.isActive,
    sort_order: c.sortOrder,
  });
  if (error) return dbError(error);
  return done(c.id ? "Koleksioni u përditësua." : "Koleksioni u krijua.", [CATALOG_TAG], data?.id);
}
export async function deleteCollection(id: string) {
  return deleteRow("collections", id, [CATALOG_TAG], "Koleksioni u fshi.");
}

export async function setCollectionProducts(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const { collectionId, productIds } = z.object({ collectionId: uuid, productIds: z.array(uuid).max(2000) }).parse(input);
  const { error } = await supabase.from("collection_products").delete().eq("collection_id", collectionId);
  if (error) return dbError(error);
  if (productIds.length) {
    const { error: insErr } = await supabase
      .from("collection_products")
      .insert(productIds.map((product_id, i) => ({ collection_id: collectionId, product_id, sort_order: i })));
    if (insErr) return dbError(insErr);
  }
  return done("Produktet e koleksionit u ruajtën.");
}

export async function deleteSubscriber(id: string) {
  return deleteRow("newsletter_subscribers", id, [], "Abonenti u fshi.");
}

// ---------------------------------------------------------------------------
// Stock movements ("Lëvizjet e stokut")
// ---------------------------------------------------------------------------
const stockMovementInput = z.object({
  type: z.enum(["in", "out"], { message: "Zgjidhni llojin e lëvizjes." }),
  note: z.string().trim().max(MAX_NOTE_LENGTH, `Shënimi duhet të ketë maksimumi ${MAX_NOTE_LENGTH} karaktere.`).optional().default(""),
  items: z
    .array(
      z.object({
        variantId: uuid,
        quantity: z.coerce
          .number({ message: "Sasia duhet të jetë numër." })
          .int("Sasia duhet të jetë numër i plotë.")
          .min(1, "Sasia duhet të jetë të paktën 1.")
          .max(MAX_MOVEMENT_QTY, "Sasia është shumë e madhe."),
      }),
    )
    .min(1, "Shënoni sasinë për të paktën një variant.")
    .max(500, "Shumë rreshta njëherësh (maksimumi 500)."),
});

/**
 * Records units sold (out) or received (in). The database function applies all
 * lines atomically, refuses overselling and writes the history.
 */
export async function recordStockMovements(input: unknown): Promise<ActionResult> {
  const { supabase } = await assertAdmin();
  const parsed = stockMovementInput.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { type, note } = parsed.data;
  const items = mergeMovementItems(parsed.data.items);
  if (items.some((i) => i.quantity > MAX_MOVEMENT_QTY)) return { ok: false, message: "Sasia është shumë e madhe." };

  const { data, error } = await supabase.rpc("admin_record_stock_movements", {
    p_type: type,
    p_items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
    p_note: note || null,
  });
  if (error) {
    console.error("[stock movements]", error.code, error.message);
    return { ok: false, message: movementErrorMessage(error) };
  }

  const lines = Array.isArray(data) ? data.length : items.length;
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const what = type === "out" ? "u shitën" : "hynë në dyqan";
  return done(`U regjistrua: ${units} copë ${what} (${lines} ${lines === 1 ? "variant" : "variante"}). Stoku u përditësua.`);
}
