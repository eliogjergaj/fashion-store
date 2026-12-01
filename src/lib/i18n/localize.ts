/**
 * Turns catalog data into the requested language. Every English field is
 * optional: when it is empty the Albanian value is used, so nothing ever shows
 * up blank. Pure (type-only imports) — unit tested in tests/i18n.test.ts.
 */
import type { Banner, Catalog, Category, Collection, ColorOption, Product } from "../types";
import { DEFAULT_LOCALE, localePath, type Locale } from "./config";

const pick = (en: string | null | undefined, sq: string): string => (en && en.trim() ? en : sq);
const pickOrNull = (en: string | null | undefined, sq: string | null): string | null => (en && en.trim() ? en : sq);

/** Albanian colour name → English, from the colours list. */
function colorMap(colors: ColorOption[] | undefined): Map<string, string> {
  const map = new Map<string, string>();
  for (const c of colors ?? []) if (c.nameEn && c.nameEn.trim()) map.set(c.name, c.nameEn);
  return map;
}

export function localizeCategory(c: Category, lang: Locale): Category {
  if (lang === DEFAULT_LOCALE) return c;
  return { ...c, name: pick(c.nameEn, c.name) };
}

export function localizeCollection(c: Collection, lang: Locale): Collection {
  if (lang === DEFAULT_LOCALE) return c;
  return { ...c, title: pick(c.titleEn, c.title), description: pickOrNull(c.descriptionEn, c.description) };
}

export function localizeProduct(p: Product, lang: Locale, categories: Map<string, Category>, colors: Map<string, string>): Product {
  if (lang === DEFAULT_LOCALE) return p;
  const color = (name: string | null) => (name ? (colors.get(name) ?? name) : name);
  const category = p.category ? categories.get(p.category.id) : null;
  return {
    ...p,
    name: pick(p.nameEn, p.name),
    description: pick(p.descriptionEn, p.description),
    preorderNote: pickOrNull(p.preorderNoteEn, p.preorderNote),
    category: p.category ? { ...p.category, name: category ? category.name : p.category.name } : null,
    images: p.images.map((i) => ({ ...i, color: color(i.color) })),
    variants: p.variants.map((v) => ({ ...v, color: color(v.color) })),
  };
}

export function localizeCatalog(catalog: Catalog, lang: Locale): Catalog {
  if (lang === DEFAULT_LOCALE) return catalog;
  const categories = catalog.categories.map((c) => localizeCategory(c, lang));
  const byId = new Map(categories.map((c) => [c.id, c]));
  const colors = colorMap(catalog.colors);
  return {
    ...catalog,
    categories,
    collections: catalog.collections.map((c) => localizeCollection(c, lang)),
    brands: catalog.brands.map((b) => ({ ...b, description: pickOrNull(b.descriptionEn, b.description) })),
    products: catalog.products.map((p) => localizeProduct(p, lang, byId, colors)),
  };
}

/** Banner text in the requested language; internal links keep the language. */
export function localizeBanner(b: Banner, lang: Locale): Banner {
  const ctaHref = b.ctaHref ? localePath(lang, b.ctaHref) : b.ctaHref;
  if (lang === DEFAULT_LOCALE) return { ...b, ctaHref };
  return {
    ...b,
    title: pick(b.titleEn, b.title),
    subtitle: pickOrNull(b.subtitleEn, b.subtitle),
    eyebrow: pickOrNull(b.eyebrowEn, b.eyebrow),
    ctaLabel: pickOrNull(b.ctaLabelEn, b.ctaLabel),
    ctaHref,
  };
}
