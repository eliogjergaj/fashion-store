/**
 * Catalog scoping, search, filtering, faceting and sorting.
 * Pure functions (type-only imports) — unit tested in tests/catalog.test.ts.
 */
import type { Collection, Gender, Product } from "../types";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "best-sellers";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Të veçuara" },
  { value: "newest", label: "Më të rejat" },
  { value: "price-asc", label: "Çmimi: nga më i ulëti" },
  { value: "price-desc", label: "Çmimi: nga më i larti" },
  { value: "best-sellers", label: "Më të shiturat" },
];

export interface CatalogQuery {
  q: string;
  categories: string[];
  brands: string[];
  sizes: string[];
  colors: string[];
  genders: Gender[];
  availability: "" | "in-stock" | "preorder";
  minPrice: number | null;
  maxPrice: number | null;
  sale: boolean;
  sort: SortKey;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined>;

function list(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : value.split(",");
  return [...new Set(arr.map((v) => v.trim()).filter(Boolean))].slice(0, 30);
}

function num(value: string | string[] | undefined): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function parseCatalogQuery(params: RawParams): CatalogQuery {
  const sortRaw = (Array.isArray(params.sort) ? params.sort[0] : params.sort) as SortKey | undefined;
  const sort = SORT_OPTIONS.some((o) => o.value === sortRaw) ? (sortRaw as SortKey) : "featured";
  const availabilityRaw = Array.isArray(params.availability) ? params.availability[0] : params.availability;
  const pageRaw = num(params.page);
  const q = (Array.isArray(params.q) ? params.q[0] : params.q) ?? "";
  return {
    q: q.slice(0, 80),
    categories: list(params.category),
    brands: list(params.brand),
    sizes: list(params.size),
    colors: list(params.color),
    genders: list(params.gender).filter((g): g is Gender => g === "women" || g === "men" || g === "unisex"),
    availability: availabilityRaw === "in-stock" || availabilityRaw === "preorder" ? availabilityRaw : "",
    minPrice: num(params.min),
    maxPrice: num(params.max),
    sale: (Array.isArray(params.sale) ? params.sale[0] : params.sale) === "1",
    sort,
    page: pageRaw && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
  };
}

// ---------------------------------------------------------------------------

const price = (p: Product) =>
  p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
const onSale = (p: Product) => p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price;
const stock = (p: Product) =>
  p.variants.filter((v) => v.isActive).reduce((s, v) => s + Math.max(0, v.stock), 0);
const available = (p: Product) => p.isPreorder || stock(p) > 0;
const isNew = (p: Product) => p.isNewArrival;

export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ë/g, "e")
    .replace(/ç/g, "c")
    .toLowerCase()
    .trim();
}

function matchesGender(p: Product, gender: Gender) {
  return p.gender === gender || (gender !== "unisex" && p.gender === "unisex");
}

/** Reserved collection handles that map to rules instead of curated lists. */
export const SYSTEM_COLLECTIONS: Record<string, { title: string; description: string }> = {
  all: { title: "Të gjitha produktet", description: "I gjithë katalogu ynë në një vend." },
  "new-in": { title: "New In", description: "Artikujt më të rinj që sapo kanë mbërritur." },
  women: { title: "Women", description: "Veshje, këpucë dhe aksesorë për femra." },
  men: { title: "Men", description: "Veshje, këpucë dhe aksesorë për meshkuj." },
  clothing: { title: "Clothing", description: "Veshje për çdo stinë dhe rast." },
  shoes: { title: "Shoes", description: "Këpucë, atlete dhe çizme." },
  accessories: { title: "Accessories", description: "Çanta, ora, syze dhe më shumë." },
  preorder: { title: "Preorder", description: "Rezervoni artikujt përpara se të mbërrijnë." },
  sale: { title: "Sale", description: "Ulje të veçanta për një kohë të kufizuar." },
  "best-sellers": { title: "Best Sellers", description: "Artikujt më të kërkuar nga klientët tanë." },
  featured: { title: "Featured", description: "Përzgjedhja jonë e sezonit." },
};

/** Returns the product set for a collection handle, or null if the handle is unknown. */
export function scopeProducts(
  handle: string,
  products: Product[],
  collections: Collection[],
): Product[] | null {
  switch (handle) {
    case "all":
      return products;
    case "new-in":
      return products.filter(isNew);
    case "women":
    case "men":
      return products.filter((p) => matchesGender(p, handle));
    case "clothing":
    case "shoes":
    case "accessories":
      return products.filter((p) => p.category?.department === handle);
    case "preorder":
      return products.filter((p) => p.isPreorder);
    case "sale":
      return products.filter(onSale);
    case "best-sellers":
      return products.filter((p) => p.isBestSeller);
    case "featured":
      return products.filter((p) => p.isFeatured);
    default:
      if (!collections.some((c) => c.slug === handle)) return null;
      return products.filter((p) => p.collectionSlugs.includes(handle));
  }
}

/**
 * Light Albanian-friendly stemming: "xhaketa" / "xhaketë" / "xhaketat" and
 * "fustani" / "fustane" all match the same products.
 */
function stem(token: string): string {
  if (token.length < 5) return token;
  return token.replace(/(at|et|it)$/, "").replace(/[aeiouy]+$/, "") || token;
}

export function searchProducts(products: Product[], q: string): Product[] {
  const tokens = normalizeText(q).split(/\s+/).filter(Boolean).map(stem);
  if (tokens.length === 0) return products;
  const scored: { p: Product; score: number }[] = [];
  for (const p of products) {
    const name = normalizeText(p.name);
    const brand = normalizeText(p.brand?.name ?? "");
    const category = normalizeText(`${p.category?.name ?? ""} ${p.category?.slug ?? ""}`);
    const sku = normalizeText(p.sku);
    let score = 0;
    let all = true;
    for (const t of tokens) {
      let s = 0;
      if (name.startsWith(t)) s = 6;
      else if (name.includes(t)) s = 4;
      if (brand.includes(t)) s = Math.max(s, 5);
      if (category.includes(t)) s = Math.max(s, 3);
      if (sku.includes(t)) s = Math.max(s, 2);
      if (s === 0) {
        all = false;
        break;
      }
      score += s;
    }
    if (all) scored.push({ p, score });
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.p);
}

type FacetKey = "categories" | "brands" | "sizes" | "colors" | "genders";

function passes(p: Product, q: CatalogQuery, skip?: FacetKey): boolean {
  if (skip !== "categories" && q.categories.length && !q.categories.includes(p.category?.slug ?? "")) return false;
  if (skip !== "brands" && q.brands.length && !q.brands.includes(p.brand?.slug ?? "")) return false;
  if (skip !== "genders" && q.genders.length && !q.genders.some((g) => matchesGender(p, g))) return false;
  const variants = p.variants.filter((v) => v.isActive);
  if (skip !== "sizes" && q.sizes.length && !variants.some((v) => v.size && q.sizes.includes(v.size))) return false;
  if (skip !== "colors" && q.colors.length && !variants.some((v) => v.color && q.colors.includes(v.color))) return false;
  if (q.availability === "in-stock" && stock(p) <= 0) return false;
  if (q.availability === "preorder" && !p.isPreorder) return false;
  if (q.sale && !onSale(p)) return false;
  const pr = price(p);
  if (q.minPrice != null && pr < q.minPrice) return false;
  if (q.maxPrice != null && pr > q.maxPrice) return false;
  return true;
}

export function filterProducts(products: Product[], q: CatalogQuery): Product[] {
  return products.filter((p) => passes(p, q));
}

export function sortProducts(products: Product[], sort: SortKey, keepOrder = false): Product[] {
  const arr = [...products];
  const newest = (a: Product, b: Product) => b.createdAt.localeCompare(a.createdAt);
  switch (sort) {
    case "newest":
      return arr.sort(newest);
    case "price-asc":
      return arr.sort((a, b) => price(a) - price(b) || newest(a, b));
    case "price-desc":
      return arr.sort((a, b) => price(b) - price(a) || newest(a, b));
    case "best-sellers":
      return arr.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || Number(b.isFeatured) - Number(a.isFeatured) || newest(a, b));
    case "featured":
    default:
      if (keepOrder) return arr; // search relevance order
      return arr.sort(
        (a, b) =>
          Number(available(b)) - Number(available(a)) ||
          Number(b.isFeatured) - Number(a.isFeatured) ||
          newest(a, b),
      );
  }
}

export interface FacetOption {
  value: string;
  label: string;
  count: number;
  hex?: string | null;
}

export interface Facets {
  categories: FacetOption[];
  brands: FacetOption[];
  sizes: FacetOption[];
  colors: FacetOption[];
  genders: FacetOption[];
  priceRange: { min: number; max: number };
}

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "One Size"];
function sizeRank(size: string): number {
  const i = SIZE_ORDER.indexOf(size);
  if (i >= 0) return i;
  const n = parseFloat(size);
  return Number.isFinite(n) ? 100 + n : 1000;
}

/**
 * Facet counts follow the usual e-commerce convention: each facet is counted
 * against the products matching all *other* active filters.
 */
export function buildFacets(scoped: Product[], q: CatalogQuery): Facets {
  const count = <K extends FacetKey>(key: K, extract: (p: Product) => { value: string; label: string; hex?: string | null }[]) => {
    const map = new Map<string, FacetOption>();
    for (const p of scoped) {
      if (!passes(p, q, key)) continue;
      const seen = new Set<string>();
      for (const opt of extract(p)) {
        if (seen.has(opt.value)) continue;
        seen.add(opt.value);
        const cur = map.get(opt.value);
        if (cur) cur.count++;
        else map.set(opt.value, { ...opt, count: 1 });
      }
    }
    // Keep selected values visible even if they have zero results now.
    const selected = q[key] as string[];
    for (const v of selected) if (!map.has(v)) map.set(v, { value: v, label: v, count: 0 });
    return [...map.values()];
  };

  const prices = scoped.map(price);
  return {
    categories: count("categories", (p) => (p.category ? [{ value: p.category.slug, label: p.category.name }] : [])).sort((a, b) => a.label.localeCompare(b.label)),
    brands: count("brands", (p) => (p.brand ? [{ value: p.brand.slug, label: p.brand.name }] : [])).sort((a, b) => a.label.localeCompare(b.label)),
    sizes: count("sizes", (p) => p.variants.filter((v) => v.isActive && v.size).map((v) => ({ value: v.size!, label: v.size! }))).sort((a, b) => sizeRank(a.value) - sizeRank(b.value)),
    colors: count("colors", (p) => p.variants.filter((v) => v.isActive && v.color).map((v) => ({ value: v.color!, label: v.color!, hex: v.colorHex }))).sort((a, b) => a.label.localeCompare(b.label)),
    genders: count("genders", (p) => [{ value: p.gender, label: p.gender }]),
    priceRange: {
      min: prices.length ? Math.floor(Math.min(...prices)) : 0,
      max: prices.length ? Math.ceil(Math.max(...prices)) : 0,
    },
  };
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    items: items.slice((current - 1) * pageSize, current * pageSize),
    page: current,
    totalPages,
    total: items.length,
  };
}

export function countActiveFilters(q: CatalogQuery): number {
  return (
    q.categories.length +
    q.brands.length +
    q.sizes.length +
    q.colors.length +
    q.genders.length +
    (q.availability ? 1 : 0) +
    (q.sale ? 1 : 0) +
    (q.minPrice != null || q.maxPrice != null ? 1 : 0)
  );
}
