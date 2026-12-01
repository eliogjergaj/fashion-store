import { test } from "node:test";
import assert from "node:assert/strict";
import { alternatesFor, fmt, localePath, plural, stripLocale } from "../src/lib/i18n/config.ts";
import { sq } from "../src/lib/i18n/dictionaries/sq.ts";
import { en } from "../src/lib/i18n/dictionaries/en.ts";
import { localizeBanner, localizeCatalog } from "../src/lib/i18n/localize.ts";
import { socialUrl } from "../src/lib/social.ts";
import { buildOrderMessage, createWhatsAppOrder } from "../src/lib/whatsapp.ts";
import type { Banner, Catalog, Product } from "../src/lib/types.ts";

// --- Routing helpers ---------------------------------------------------------

test("localePath: Albanian keeps the original URLs, English gets /en", () => {
  assert.equal(localePath("sq", "/products/x"), "/products/x");
  assert.equal(localePath("en", "/products/x"), "/en/products/x");
  assert.equal(localePath("en", "/"), "/en");
  assert.equal(localePath("en", "/?q=1"), "/en?q=1");
  assert.equal(localePath("en", "/collections/women?category=dresses"), "/en/collections/women?category=dresses");
  assert.equal(localePath("en", "/en/cart"), "/en/cart", "idempotent");
  assert.equal(localePath("sq", "/en/cart"), "/cart", "switching back strips the prefix");
  assert.equal(localePath("en", "https://wa.me/1"), "https://wa.me/1", "external links untouched");
  assert.equal(localePath("en", "//evil.com/x"), "//evil.com/x");
  assert.equal(localePath("en", "#top"), "#top");
});

test("stripLocale understands visible and internal paths", () => {
  assert.deepEqual(stripLocale("/en"), { lang: "en", path: "/" });
  assert.deepEqual(stripLocale("/en/products/x"), { lang: "en", path: "/products/x" });
  assert.deepEqual(stripLocale("/sq/products/x"), { lang: "sq", path: "/products/x" });
  assert.deepEqual(stripLocale("/products/x"), { lang: "sq", path: "/products/x" });
  assert.deepEqual(stripLocale("/english-dress"), { lang: "sq", path: "/english-dress" }, "a slug starting with 'en' is not a locale");
});

test("alternatesFor gives canonical + hreflang for both languages", () => {
  assert.deepEqual(alternatesFor("en", "/brands"), {
    canonical: "/en/brands",
    languages: { sq: "/brands", en: "/en/brands", "x-default": "/brands" },
  });
});

test("fmt and plural fill placeholders", () => {
  assert.equal(fmt("Bag ({n})", { n: 3 }), "Bag (3)");
  assert.equal(fmt("{a} {missing}", { a: "x" }), "x {missing}");
  assert.equal(plural(1, "{n} item", "{n} items"), "1 item");
  assert.equal(plural(4, "{n} item", "{n} items"), "4 items");
});

// --- Dictionaries ------------------------------------------------------------

function shape(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  return [path];
}
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("English dictionary has exactly the same keys as Albanian (incl. list lengths)", () => {
  assert.deepEqual(shape(en).sort(), shape(sq).sort());
});

test("no translation is empty and placeholders match in both languages", () => {
  const enMap = new Map(strings(en));
  for (const [key, value] of strings(sq)) {
    const other = enMap.get(key);
    assert.ok(value.trim(), `sq ${key} is empty`);
    assert.ok(other && other.trim(), `en ${key} is empty`);
    assert.deepEqual(placeholders(other!), placeholders(value), `placeholders differ at ${key}`);
  }
});

test("English dictionary contains no Albanian-only letters", () => {
  for (const [key, value] of strings(en)) assert.doesNotMatch(value, /[ëËçÇ]/, `en ${key}: "${value}"`);
});

// --- Catalog localization ----------------------------------------------------

const product = (over: Partial<Product> = {}): Product => ({
  id: "p1",
  name: "Fustan Mbrëmjeje",
  slug: "fustan",
  sku: "F-1",
  brand: { id: "b1", name: "Vesta", slug: "vesta" },
  category: { id: "c1", name: "Fustane", slug: "dresses", department: "clothing" },
  gender: "women",
  description: "Përshkrim shqip",
  nameEn: "Evening Dress",
  descriptionEn: "",
  preorderNote: "Mbërrin së shpejti",
  preorderNoteEn: null,
  price: 100,
  salePrice: null,
  status: "active",
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
  isPreorder: false,
  lowStockThreshold: 3,
  images: [{ id: "i1", url: "https://x/1.jpg", alt: null, color: "E kuqe", sortOrder: 0 }],
  variants: [
    { id: "v1", sku: "F-1-S", size: "S", color: "E kuqe", colorHex: "#f00", stock: 2, isActive: true },
    { id: "v2", sku: "F-1-M", size: "M", color: "Turkeze", colorHex: null, stock: 1, isActive: true },
  ],
  collectionSlugs: [],
  createdAt: "2026-01-01T00:00:00Z",
  ...over,
});

const catalog = (): Catalog => ({
  products: [product()],
  brands: [{ id: "b1", name: "Vesta", slug: "vesta", logoUrl: null, description: "Shqip", descriptionEn: "English", isFeatured: false, sortOrder: 0 }],
  categories: [{ id: "c1", name: "Fustane", nameEn: "Dresses", slug: "dresses", department: "clothing", genders: ["women"], imageUrl: null, sortOrder: 0, isActive: true }],
  collections: [{ id: "k1", title: "Mbrëmje", titleEn: null, slug: "evening", description: "Shqip", descriptionEn: "For evenings", imageUrl: null, isFeatured: true, sortOrder: 0 }],
  colors: [
    { name: "E kuqe", nameEn: "Red", hex: "#f00" },
    { name: "Turkeze", nameEn: "", hex: null },
  ],
});

test("Albanian catalog is returned unchanged", () => {
  const c = catalog();
  assert.equal(localizeCatalog(c, "sq"), c);
});

test("English catalog uses English fields and falls back to Albanian when empty", () => {
  const c = localizeCatalog(catalog(), "en");
  const p = c.products[0];
  assert.equal(p.name, "Evening Dress");
  assert.equal(p.description, "Përshkrim shqip", "empty English description falls back");
  assert.equal(p.preorderNote, "Mbërrin së shpejti", "null English note falls back");
  assert.equal(p.category?.name, "Dresses", "embedded category name translated");
  assert.equal(c.categories[0].name, "Dresses");
  assert.equal(c.collections[0].title, "Mbrëmje", "missing title falls back");
  assert.equal(c.collections[0].description, "For evenings");
  assert.equal(c.brands[0].description, "English");
});

test("English catalog translates colour names consistently on variants and images", () => {
  const p = localizeCatalog(catalog(), "en").products[0];
  assert.deepEqual(p.variants.map((v) => v.color), ["Red", "Turkeze"], "untranslated colour keeps its name");
  assert.equal(p.images[0].color, "Red", "image colour matches its variant");
  assert.equal(catalog().products[0].variants[0].color, "E kuqe", "source data not mutated");
});

test("banners: English text with fallback, internal links keep the language", () => {
  const b: Banner = {
    id: "1", title: "Ulje", subtitle: "Shqip", eyebrow: null, titleEn: "Sale", subtitleEn: "", eyebrowEn: null, ctaLabelEn: "Shop now",
    imageUrl: null, mobileImageUrl: null, ctaLabel: "Bli tani", ctaHref: "/collections/sale", placement: "hero", theme: "dark", sortOrder: 0,
  };
  const e = localizeBanner(b, "en");
  assert.deepEqual([e.title, e.subtitle, e.ctaLabel, e.ctaHref], ["Sale", "Shqip", "Shop now", "/en/collections/sale"]);
  assert.equal(localizeBanner({ ...b, ctaHref: "https://instagram.com/x" }, "en").ctaHref, "https://instagram.com/x");
  const s = localizeBanner(b, "sq");
  assert.deepEqual([s.title, s.ctaLabel, s.ctaHref], ["Ulje", "Bli tani", "/collections/sale"]);
});

// --- Social links --------------------------------------------------------------

test("socialUrl accepts real profile links and rejects anything else", () => {
  assert.equal(socialUrl("instagram", "https://instagram.com/novara.al"), "https://www.instagram.com/novara.al");
  assert.equal(socialUrl("instagram", "www.instagram.com/novara.al/"), "https://www.instagram.com/novara.al/");
  assert.equal(socialUrl("instagram", "http://m.instagram.com/novara"), "https://www.instagram.com/novara");
  assert.equal(socialUrl("tiktok", "https://www.tiktok.com/@novara"), "https://www.tiktok.com/@novara");
  for (const bad of ["", "   ", "novara", "https://instagram.com.evil.com/x", "https://evil.com/instagram.com", "javascript:alert(1)", "https://user:pw@instagram.com/x", "ftp://instagram.com/x"]) {
    assert.equal(socialUrl("instagram", bad), null, bad);
  }
  assert.equal(socialUrl("tiktok", "https://instagram.com/x"), null, "wrong network");
});

// --- WhatsApp message in English -------------------------------------------------

test("English WhatsApp order message", () => {
  const msg = buildOrderMessage(
    [{ name: "Satin Evening Dress", brand: "Vesta", sku: "VE-1-XS", size: "XS", color: "Red", quantity: 2, unitPrice: 149, url: "https://shop/en/products/x", isPreorder: true }],
    { number: "355600000000", storeName: "NOVARA", currency: "EUR", locale: "en", lang: "en" },
  );
  assert.match(msg, /^Hello NOVARA!\nI would like to order the following product:/);
  for (const line of ["Brand: Vesta", "Size: XS", "Colour: Red", "Quantity: 2", "Price: 149,00 € × 2 = 298,00 €", "Status: Preorder", "Link: https://shop/en/products/x", "Total items: 2", "*Products total: 298,00 €*"]) {
    assert.ok(msg.includes(line), line);
  }
  assert.doesNotMatch(msg, /[ëç]/);
  const empty = createWhatsAppOrder([], "355600000000", { storeName: "N", currency: "EUR", locale: "en", lang: "en" });
  assert.equal(empty.ok ? "" : empty.message, "Your bag is empty.");
});
