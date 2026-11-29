import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildFacets,
  filterProducts,
  paginate,
  parseCatalogQuery,
  scopeProducts,
  searchProducts,
  sortProducts,
} from "../src/lib/catalog/query.ts";
import type { Product } from "../src/lib/types.ts";

let n = 0;
function product(over: Partial<Product> & { stock?: number[]; sizes?: string[]; colors?: string[] }): Product {
  n++;
  const sizes = over.sizes ?? ["S", "M"];
  const colors = over.colors ?? ["E zezë"];
  const stock = over.stock ?? sizes.map(() => 5);
  return {
    id: `p${n}`,
    name: `Product ${n}`,
    slug: `product-${n}`,
    sku: `SKU-${n}`,
    brand: { id: "b1", name: "Vesta", slug: "vesta" },
    category: { id: "c1", name: "Dresses", slug: "dresses", department: "clothing" },
    gender: "women",
    description: "",
    price: 100,
    salePrice: null,
    status: "active",
    isFeatured: false,
    isNewArrival: false,
    isBestSeller: false,
    isPreorder: false,
    preorderNote: null,
    lowStockThreshold: 3,
    images: [],
    variants: colors.flatMap((color, ci) =>
      sizes.map((size, si) => ({ id: `v${n}-${ci}-${si}`, sku: `SKU-${n}-${si}`, size, color, colorHex: "#000000", stock: stock[si] ?? 0, isActive: true })),
    ),
    collectionSlugs: [],
    createdAt: new Date(Date.UTC(2026, 0, n)).toISOString(),
    ...over,
  } as Product;
}

const dress = product({ name: "Fustan Satin", price: 150, isFeatured: true });
const saleDress = product({ name: "Fustan Lule", price: 90, salePrice: 60, isBestSeller: true });
const menTee = product({ name: "T-Shirt Basic", gender: "men", price: 30, brand: { id: "b2", name: "Kalt Studio", slug: "kalt-studio" }, category: { id: "c2", name: "T-Shirts", slug: "t-shirts", department: "clothing" }, sizes: ["M", "L", "XL"], colors: ["E bardhë", "Blu"] });
const shoes = product({ name: "Çizme Lëkure", gender: "men", price: 160, category: { id: "c3", name: "Shoes", slug: "shoes", department: "shoes" }, sizes: ["42", "43"], stock: [0, 0] });
const unisexSun = product({ name: "Syze Dielli", gender: "unisex", price: 79, category: { id: "c4", name: "Accessories", slug: "accessories", department: "accessories" }, sizes: ["One Size"], isNewArrival: true });
const pre = product({ name: "Xhaketë Preorder", gender: "men", isPreorder: true, stock: [0, 0], collectionSlugs: ["winter-edit"] });
const all = [dress, saleDress, menTee, shoes, unisexSun, pre];

test("parses and sanitizes search params", () => {
  const q = parseCatalogQuery({ category: "dresses,shoes", sort: "price-asc", min: "20", max: "abc", page: "-3", gender: "women,alien", availability: "in-stock" });
  assert.deepEqual(q.categories, ["dresses", "shoes"]);
  assert.equal(q.sort, "price-asc");
  assert.equal(q.minPrice, 20);
  assert.equal(q.maxPrice, null);
  assert.equal(q.page, 1);
  assert.deepEqual(q.genders, ["women"]);
  assert.equal(parseCatalogQuery({ sort: "<script>" }).sort, "featured");
});

test("scopes system collections", () => {
  assert.equal(scopeProducts("women", all, [])!.length, 3, "women + unisex");
  assert.equal(scopeProducts("men", all, [])!.length, 4, "men + unisex");
  assert.deepEqual(scopeProducts("sale", all, [])!.map((p) => p.id), [saleDress.id]);
  assert.deepEqual(scopeProducts("shoes", all, [])!.map((p) => p.id), [shoes.id]);
  assert.deepEqual(scopeProducts("preorder", all, [])!.map((p) => p.id), [pre.id]);
  assert.deepEqual(scopeProducts("new-in", all, [])!.map((p) => p.id), [unisexSun.id]);
  assert.equal(scopeProducts("unknown", all, []), null);
  const cols = [{ id: "x", title: "Winter", slug: "winter-edit", description: null, imageUrl: null, isFeatured: true, sortOrder: 0 }];
  assert.deepEqual(scopeProducts("winter-edit", all, cols)!.map((p) => p.id), [pre.id]);
});

test("filters by category, brand, size, colour, price, availability and sale", () => {
  const f = (params: Record<string, string>) => filterProducts(all, parseCatalogQuery(params)).map((p) => p.id);
  assert.deepEqual(f({ category: "t-shirts" }), [menTee.id]);
  assert.deepEqual(f({ brand: "kalt-studio" }), [menTee.id]);
  assert.deepEqual(f({ size: "XL" }), [menTee.id]);
  assert.deepEqual(f({ color: "Blu" }), [menTee.id]);
  assert.deepEqual(f({ min: "100", max: "155" }), [dress.id, pre.id]);
  assert.deepEqual(f({ max: "60" }), [saleDress.id, menTee.id], "uses the sale price");
  assert.ok(!f({ availability: "in-stock" }).includes(shoes.id));
  assert.ok(!f({ availability: "in-stock" }).includes(pre.id));
  assert.deepEqual(f({ availability: "preorder" }), [pre.id]);
  assert.deepEqual(f({ sale: "1" }), [saleDress.id]);
  assert.deepEqual(f({ gender: "women" }).sort(), [dress.id, saleDress.id, unisexSun.id].sort());
});

test("sorts by price, newest, best sellers and featured (in-stock first)", () => {
  const ids = (s: Parameters<typeof sortProducts>[1]) => sortProducts(all, s).map((p) => p.id);
  assert.equal(ids("price-asc")[0], menTee.id);
  assert.equal(ids("price-desc")[0], shoes.id);
  assert.equal(ids("newest")[0], pre.id);
  assert.equal(ids("best-sellers")[0], saleDress.id);
  assert.equal(ids("featured")[0], dress.id);
  assert.equal(ids("featured").at(-1), shoes.id, "sold out goes last");
});

test("search matches name, brand and category without diacritics", () => {
  assert.deepEqual(searchProducts(all, "cizme").map((p) => p.id), [shoes.id]);
  assert.deepEqual(searchProducts(all, "kalt").map((p) => p.id), [menTee.id]);
  assert.ok(searchProducts(all, "dresses").some((p) => p.id === dress.id));
  assert.deepEqual(searchProducts(all, "fustan satin").map((p) => p.id), [dress.id]);
  assert.equal(searchProducts(all, "zzzz").length, 0);
});

test("facets count against other active filters", () => {
  const facets = buildFacets(all, parseCatalogQuery({ category: "t-shirts" }));
  const categories = Object.fromEntries(facets.categories.map((c) => [c.value, c.count]));
  assert.equal(categories["dresses"], 3, "category facet ignores its own selection (2 dresses + preorder jacket fixture)");
  const sizes = facets.sizes.map((s) => s.value);
  assert.deepEqual(sizes, ["M", "L", "XL"], "size facet respects the category filter, in size order");
  assert.equal(facets.priceRange.min, 30);
});

test("paginates safely", () => {
  const list = Array.from({ length: 50 }, (_, i) => i);
  assert.deepEqual(paginate(list, 2, 24).items[0], 24);
  assert.equal(paginate(list, 99, 24).page, 3);
  assert.equal(paginate([], 1, 24).totalPages, 1);
});

test("search tolerates Albanian definite/indefinite endings", () => {
  const jacket = product({ name: "Xhaketë Lëkure" });
  const list = [jacket, dress];
  for (const q of ["xhaketa", "xhaketë", "xhakete", "Xhaketat", "lekure"]) {
    assert.deepEqual(searchProducts(list, q).map((p) => p.id), [jacket.id], q);
  }
  assert.deepEqual(searchProducts([dress], "fustani").map((p) => p.id), [dress.id]);
});
