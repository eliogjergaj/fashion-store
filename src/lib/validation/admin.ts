import { z } from "zod";
import { SUPABASE_URL } from "../supabase/env";

const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const hexRe = /^#[0-9a-fA-F]{6}$/;

const supabaseHost = (() => {
  try {
    return SUPABASE_URL ? new URL(SUPABASE_URL).hostname : null;
  } catch {
    return null;
  }
})();

/** Only hosts configured in next.config images.remotePatterns are accepted. */
function isAllowedImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    return u.hostname === "images.unsplash.com" || (supabaseHost !== null && u.hostname === supabaseHost);
  } catch {
    return false;
  }
}

const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(isAllowedImageUrl, "Fotoja duhet të ngarkohet në Supabase Storage (ose të jetë nga images.unsplash.com).");

const optionalImageUrl = z.union([z.literal(""), imageUrl]).transform((v) => v || null);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

const money = z.coerce.number({ error: "Çmim i pavlefshëm." }).min(0, "Çmimi s'mund të jetë negativ.").max(1_000_000).multipleOf(0.01, "Maksimumi 2 shifra pas presjes.");

const slugSchema = z.string().trim().toLowerCase().min(1, "Slug-u është i detyrueshëm.").max(96).regex(slugRe, "Vetëm shkronja të vogla, numra dhe viza (p.sh. fustan-midi).");

const productImageInput = z.object({
  id: z.string().uuid().optional(),
  url: imageUrl,
  storagePath: z.string().max(300).nullable().optional(),
  alt: optionalText(200),
  color: optionalText(60),
});

const variantInput = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(1, "SKU e variantit mungon.").max(80),
  size: optionalText(40),
  color: optionalText(60),
  colorHex: z.union([z.literal(""), z.string().regex(hexRe, "Ngjyrë HEX e pavlefshme.")]).nullable().optional().transform((v) => v || null),
  isActive: z.boolean().default(true),
  stock: z.coerce.number().int("Stoku duhet të jetë numër i plotë.").min(0, "Stoku s'mund të jetë negativ.").max(100000),
});

export const productInput = z
  .object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2, "Emri është i detyrueshëm.").max(160),
    slug: slugSchema,
    sku: z.string().trim().min(2, "SKU është i detyrueshëm.").max(60).regex(/^[A-Za-z0-9._-]+$/, "SKU: vetëm shkronja, numra, pika, viza."),
    brandId: z.union([z.literal(""), z.string().uuid()]).transform((v) => v || null),
    categoryId: z.union([z.literal(""), z.string().uuid()]).transform((v) => v || null),
    gender: z.enum(["women", "men", "unisex"]),
    description: z.string().trim().max(5000).default(""),
    // Optional English versions (empty = the Albanian text is shown).
    nameEn: z
      .string()
      .trim()
      .max(160)
      .refine((v) => v === "" || v.length >= 2, "Emri në anglisht duhet të ketë të paktën 2 shkronja.")
      .optional()
      .default("")
      .transform((v) => v || null),
    descriptionEn: optionalText(5000).optional().default(null),
    preorderNoteEn: optionalText(160).optional().default(null),
    price: money,
    salePrice: z
      .union([z.literal(""), z.null(), money])
      .optional()
      .transform((v) => (v === "" || v == null ? null : v)),
    status: z.enum(["draft", "active", "archived"]),
    isFeatured: z.boolean(),
    isNewArrival: z.boolean(),
    isBestSeller: z.boolean(),
    isPreorder: z.boolean(),
    preorderNote: optionalText(160),
    lowStockThreshold: z.coerce.number().int().min(0).max(1000),
    images: z.array(productImageInput).max(20),
    variants: z.array(variantInput).min(1, "Shtoni të paktën një variant (madhësi/ngjyrë).").max(200),
    collectionIds: z.array(z.string().uuid()).max(50),
  })
  .superRefine((p, ctx) => {
    if (p.salePrice != null && p.salePrice >= p.price) {
      ctx.addIssue({ code: "custom", path: ["salePrice"], message: "Çmimi promocional duhet të jetë më i ulët se çmimi normal." });
    }
    const combos = new Set<string>();
    const skus = new Set<string>();
    p.variants.forEach((v, i) => {
      const key = `${v.size ?? ""}|${v.color ?? ""}`;
      if (combos.has(key)) ctx.addIssue({ code: "custom", path: ["variants", i, "size"], message: "Kombinim madhësi/ngjyrë i përsëritur." });
      combos.add(key);
      const sku = v.sku.toUpperCase();
      if (skus.has(sku)) ctx.addIssue({ code: "custom", path: ["variants", i, "sku"], message: "SKU e përsëritur." });
      skus.add(sku);
    });
  });

export const categoryInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Emri mungon.").max(80),
  nameEn: optionalText(80).optional(),
  slug: slugSchema,
  department: z.enum(["clothing", "shoes", "accessories"]),
  genders: z.array(z.enum(["women", "men", "unisex"])).min(1, "Zgjidhni të paktën një gjini."),
  imageUrl: optionalImageUrl,
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.boolean(),
});

export const brandInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Emri mungon.").max(80),
  slug: slugSchema,
  description: optionalText(500),
  descriptionEn: optionalText(500).optional(),
  logoUrl: optionalImageUrl,
  isFeatured: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

export const sizeInput = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(1, "Etiketa mungon.").max(40),
  sizeGroup: z.enum(["clothing", "waist", "shoes", "tailoring", "one-size"]),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

export const colorInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Emri mungon.").max(60),
  nameEn: optionalText(60).optional(),
  hex: z.union([z.literal(""), z.string().regex(hexRe, "Format #RRGGBB.")]).transform((v) => v || null),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

const href = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || v.startsWith("https://"), "Linku duhet të fillojë me / ose https://")
  .transform((v) => v || null);

export const bannerInput = z
  .object({
    id: z.string().uuid().optional(),
    placement: z.enum(["hero", "promo", "campaign", "announcement", "menu_women", "menu_men"]),
    eyebrow: optionalText(60),
    title: z.string().trim().min(1, "Titulli mungon.").max(160),
    subtitle: optionalText(300),
    eyebrowEn: optionalText(60).optional(),
    titleEn: optionalText(160).optional(),
    subtitleEn: optionalText(300).optional(),
    ctaLabelEn: optionalText(40).optional(),
    imageUrl: optionalImageUrl,
    mobileImageUrl: optionalImageUrl,
    ctaLabel: optionalText(40),
    ctaHref: href,
    theme: z.enum(["dark", "light"]),
    isActive: z.boolean(),
    startsAt: z.string().trim().max(40).transform((v) => (v ? new Date(v).toISOString() : null)),
    endsAt: z.string().trim().max(40).transform((v) => (v ? new Date(v).toISOString() : null)),
    sortOrder: z.coerce.number().int().min(0).max(10000),
  })
  .superRefine((b, ctx) => {
    if (b.placement !== "announcement" && !b.imageUrl) ctx.addIssue({ code: "custom", path: ["imageUrl"], message: "Ky lloj banneri kërkon foto." });
    if (b.startsAt && b.endsAt && b.endsAt < b.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Data e mbarimit duhet të jetë pas fillimit." });
  });

export const collectionInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Titulli mungon.").max(120),
  slug: slugSchema.refine(
    (s) => !["all", "new-in", "women", "men", "clothing", "shoes", "accessories", "preorder", "sale", "best-sellers", "featured"].includes(s),
    "Ky slug është i rezervuar nga sistemi.",
  ),
  description: optionalText(500),
  titleEn: optionalText(120).optional(),
  descriptionEn: optionalText(500).optional(),
  imageUrl: optionalImageUrl,
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});

export const bulkDiscountInput = z.object({
  scope: z.enum(["selected", "category", "brand", "all"]),
  productIds: z.array(z.string().uuid()).max(5000).default([]),
  categoryId: z.string().uuid().optional(),
  brandId: z.string().uuid().optional(),
  mode: z.enum(["percent", "clear"]),
  percent: z.coerce.number().min(1).max(90).optional(),
});
