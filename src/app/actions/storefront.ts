"use server";

import { z } from "zod";
import { getCatalogFor } from "@/lib/data/catalog";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";
import { dictionaryFor } from "@/lib/i18n/dictionaries";
import { searchProducts } from "@/lib/catalog/query";
import { effectivePrice, isOnSale } from "@/lib/format";
import { createPublicSupabase } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Product } from "@/lib/types";

const refreshInput = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      variantId: z.string().min(1).max(64),
    }),
  )
  .max(50);

export interface FreshLine {
  variantId: string;
  found: boolean;
  available: boolean;
  stock: number;
  isPreorder: boolean;
  unitPrice: number;
  compareAtPrice: number | null;
  slug: string;
  name: string;
  brand: string | null;
  sku: string;
  size: string | null;
  color: string | null;
  image: string | null;
}

/**
 * Re-reads current price and stock for cart lines so the cart (and the
 * WhatsApp message) always reflects the catalog, not stale browser data.
 */
/** Server Actions can't read the route's language, so the client passes it (validated). */
const toLocale = (value: unknown): Locale => (isLocale(value) ? value : DEFAULT_LOCALE);

export async function refreshCart(input: unknown, lang?: unknown): Promise<FreshLine[]> {
  const lines = refreshInput.parse(input);
  const { products } = await getCatalogFor(toLocale(lang));
  const byId = new Map(products.map((p) => [p.id, p]));

  return lines.map(({ productId, variantId }) => {
    const product = byId.get(productId);
    const variant = product?.variants.find((v) => v.id === variantId && v.isActive);
    if (!product || !variant) {
      return {
        variantId,
        found: false,
        available: false,
        stock: 0,
        isPreorder: false,
        unitPrice: 0,
        compareAtPrice: null,
        slug: "",
        name: "",
        brand: null,
        sku: "",
        size: null,
        color: null,
        image: null,
      };
    }
    const colorImage = product.images.find((i) => i.color && i.color === variant.color);
    return {
      variantId,
      found: true,
      available: product.isPreorder || variant.stock > 0,
      stock: variant.stock,
      isPreorder: product.isPreorder,
      unitPrice: effectivePrice(product),
      compareAtPrice: isOnSale(product) ? product.price : null,
      slug: product.slug,
      name: product.name,
      brand: product.brand?.name ?? null,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      image: (colorImage ?? product.images[0])?.url ?? null,
    };
  });
}

const idsInput = z.array(z.string().min(1).max(64)).max(200);

export async function getProductsByIds(input: unknown, lang?: unknown): Promise<Product[]> {
  const ids = idsInput.parse(input);
  const { products } = await getCatalogFor(toLocale(lang));
  const byId = new Map(products.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
}

export interface Suggestion {
  slug: string;
  name: string;
  brand: string | null;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
}

export async function searchSuggestions(q: unknown, lang?: unknown): Promise<Suggestion[]> {
  const query = z.string().max(80).catch("").parse(q).trim();
  if (query.length < 2) return [];
  const { products } = await getCatalogFor(toLocale(lang));
  return searchProducts(products, query)
    .slice(0, 6)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: p.brand?.name ?? null,
      price: effectivePrice(p),
      compareAtPrice: isOnSale(p) ? p.price : null,
      image: p.images[0]?.url ?? null,
    }));
}

const newsletterInput = (t: ReturnType<typeof dictionaryFor>["newsletter"]) =>
  z.object({
    email: z.string().trim().toLowerCase().email(t.emailInvalid).max(254),
    consent: z.literal(true, { error: t.consentRequired }),
    // Honeypot — real users never fill it.
    company: z.string().max(0).optional().or(z.literal("")),
  });

export type NewsletterResult = { ok: true; message: string } | { ok: false; message: string };

export async function subscribeNewsletter(input: unknown): Promise<NewsletterResult> {
  const lang = toLocale((input as { lang?: unknown } | null)?.lang);
  const t = dictionaryFor(lang).newsletter;
  const parsed = newsletterInput(t).safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? t.invalid };
  }
  if (!isSupabaseConfigured) {
    return { ok: true, message: t.demoSuccess };
  }
  const { error } = await createPublicSupabase()
    .from("newsletter_subscribers")
    .insert({ email: parsed.data.email, consent: true });

  // 23505 = unique violation → already subscribed; treat as success without revealing it.
  if (error && error.code !== "23505") {
    console.error("[newsletter]", error.message);
    return { ok: false, message: t.error };
  }
  return { ok: true, message: t.success };
}
