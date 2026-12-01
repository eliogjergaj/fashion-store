/**
 * Database security & logic tests against real Postgres (PGlite / WASM).
 * Applies supabase/migrations/* and seed.sql on top of minimal Supabase stubs
 * (auth.users, auth.uid(), storage schema, anon/authenticated roles), then
 * verifies Row Level Security and the admin_save_product RPC.
 *
 * Run: npm run test:db
 */
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";

const root = fileURLToPath(new URL("..", import.meta.url));
const db = new PGlite();

const ADMIN = "00000000-0000-4000-8000-000000000001";
const USER = "00000000-0000-4000-8000-000000000002";

const STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to anon, authenticated;
  grant usage on schema public to anon, authenticated;
`;

async function as(role: "anon" | "authenticated", uid: string | null, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; set request.jwt.claim.sub = '${uid ?? ""}'; set role ${role};`);
  try {
    return await db.query<Record<string, unknown>>(sql, params);
  } finally {
    await db.exec("reset role;");
  }
}

before(async () => {
  await db.exec(STUBS);
  const migrations = readdirSync(`${root}/supabase/migrations`).filter((f) => f.endsWith(".sql")).sort();
  for (const m of migrations) await db.exec(readFileSync(`${root}/supabase/migrations/${m}`, "utf8"));
  await db.exec(readFileSync(`${root}/supabase/seed.sql`, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${ADMIN}', 'admin@example.com'), ('${USER}', 'user@example.com');
    insert into public.profiles (id, email, role) values ('${ADMIN}', 'admin@example.com', 'admin');
  `);
});

test("seed loaded", async () => {
  const r = await db.query<{ n: number }>("select count(*)::int as n from public.products");
  assert.ok(r.rows[0].n > 30);
});

test("anon can read active products only", async () => {
  await db.exec("update public.products set status = 'draft' where slug = 'fustan-midi-me-lule'");
  const r = await as("anon", null, "select slug from public.products");
  assert.ok(r.rows.length > 30);
  assert.ok(!r.rows.some((x) => x.slug === "fustan-midi-me-lule"), "draft hidden");
  const imgs = await as("anon", null, "select i.id from public.product_images i join public.products p on p.id = i.product_id where p.slug = 'fustan-midi-me-lule'");
  assert.equal(imgs.rows.length, 0, "draft images hidden");
  await db.exec("update public.products set status = 'active' where slug = 'fustan-midi-me-lule'");
});

/** Passes if the statement is refused outright or silently affects zero rows (RLS). */
async function cannotWrite(role: "anon" | "authenticated", uid: string | null, sql: string) {
  try {
    const r = await as(role, uid, sql);
    assert.equal(r.rows.length, 0, `${role}: "${sql}" should affect no rows`);
  } catch (e) {
    assert.match(String(e), /permission denied|row-level security/);
  }
}

test("anon and non-admin users cannot write the catalog", async () => {
  for (const [role, uid] of [["anon", null], ["authenticated", USER]] as const) {
    await assert.rejects(as(role, uid, "insert into public.brands (name, slug) values ('X', 'x')"), /row-level security|permission denied/);
    await cannotWrite(role, uid, "update public.products set price = 1 returning id");
    await cannotWrite(role, uid, "delete from public.products returning id");
    await cannotWrite(role, uid, "update public.inventory set quantity = 999 returning variant_id");
    await cannotWrite(role, uid, "update public.banners set title = 'hacked' returning id");
    await cannotWrite(role, uid, "delete from public.categories returning id");
  }
  const price = await db.query<{ n: number }>("select count(*)::int as n from public.products where price = 1");
  assert.equal(price.rows[0].n, 0);
});

test("users cannot promote themselves to admin", async () => {
  await assert.rejects(as("authenticated", USER, `insert into public.profiles (id, role) values ('${USER}', 'admin')`), /permission denied|row-level/);
  const isAdmin = await as("authenticated", USER, "select public.is_admin() as a");
  assert.equal(isAdmin.rows[0].a, false);
});

test("newsletter: anyone can subscribe, nobody but admins can read", async () => {
  await as("anon", null, "insert into public.newsletter_subscribers (email) values ('reader@example.com')");
  await assert.rejects(as("anon", null, "insert into public.newsletter_subscribers (email) values ('not-an-email')"), /check constraint/);
  await assert.rejects(as("anon", null, "insert into public.newsletter_subscribers (email) values ('READER@example.com')"), /duplicate key/);
  await assert.rejects(as("anon", null, "select * from public.newsletter_subscribers"), /permission denied/);
  const user = await as("authenticated", USER, "select * from public.newsletter_subscribers");
  assert.equal(user.rows.length, 0);
  const admin = await as("authenticated", ADMIN, "select email from public.newsletter_subscribers");
  assert.equal(admin.rows.length, 1);
});

test("admin can manage the catalog", async () => {
  const r = await as("authenticated", ADMIN, "insert into public.brands (name, slug) values ('Test Brand', 'test-brand') returning id");
  assert.equal(r.rows.length, 1);
  const drafts = await as("authenticated", ADMIN, "select count(*)::int as n from public.products where status <> 'active'");
  assert.ok(Number(drafts.rows[0].n) >= 0);
});

test("constraints: sale price must be below price, slugs must be valid", async () => {
  await assert.rejects(as("authenticated", ADMIN, "update public.products set sale_price = price + 1 where slug = 'fustan-midi-me-lule'"), /check constraint/);
  await assert.rejects(as("authenticated", ADMIN, "insert into public.brands (name, slug) values ('Bad', 'Bad Slug')"), /check constraint/);
  const d = await db.query<{ discount_percent: number }>("select discount_percent from public.products where slug = 'fustan-midi-me-lule'");
  assert.equal(d.rows[0].discount_percent, 28); // 89 → 64
});

test("admin_save_product creates and updates atomically", async () => {
  const payload = {
    name: "Test Product",
    slug: "test-product",
    sku: "TP-1",
    brand_id: null,
    category_id: null,
    gender: "women",
    description: "desc",
    price: 100,
    sale_price: 80,
    status: "active",
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: false,
    is_preorder: false,
    preorder_note: null,
    low_stock_threshold: 3,
    images: [{ url: "https://images.unsplash.com/photo-1", storage_path: "products/a.jpg", alt: "a", color: null }],
    variants: [
      { sku: "TP-1-S", size: "S", color: "Black", color_hex: "#000000", is_active: true, stock: 4 },
      { sku: "TP-1-M", size: "M", color: "Black", color_hex: "#000000", is_active: true, stock: 2 },
    ],
    collection_ids: [],
  };
  const created = await as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb) as r", [JSON.stringify(payload)]);
  const { id } = created.rows[0].r as { id: string };
  const vars = await db.query<{ id: string; size: string; quantity: number }>(
    "select v.id, v.size, i.quantity from public.product_variants v join public.inventory i on i.variant_id = v.id where v.product_id = $1 order by v.sort_order",
    [id],
  );
  assert.deepEqual(vars.rows.map((v) => [v.size, v.quantity]), [["S", 4], ["M", 2]]);
  const img = await db.query<{ id: string }>("select id from public.product_images where product_id = $1", [id]);

  // Swap sizes between the two existing variants (needs deferred unique constraints),
  // drop the image and change stock — all in one call.
  const [s, m] = vars.rows;
  const update = {
    ...payload,
    id,
    images: [],
    variants: [
      { id: s.id, sku: "TP-1-M", size: "M", color: "Black", color_hex: "#000000", is_active: true, stock: 7 },
      { id: m.id, sku: "TP-1-S", size: "S", color: "Black", color_hex: "#000000", is_active: true, stock: 0 },
    ],
  };
  const updated = await as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb) as r", [JSON.stringify(update)]);
  assert.deepEqual((updated.rows[0].r as { removed_paths: string[] }).removed_paths, ["products/a.jpg"]);
  const after = await db.query<{ id: string; size: string; quantity: number }>(
    "select v.id, v.size, i.quantity from public.product_variants v join public.inventory i on i.variant_id = v.id where v.product_id = $1 order by v.sort_order",
    [id],
  );
  assert.deepEqual(after.rows.map((v) => [v.id, v.size, v.quantity]), [[s.id, "M", 7], [m.id, "S", 0]]);
  const imgsAfter = await db.query("select id from public.product_images where id = $1", [img.rows[0].id]);
  assert.equal(imgsAfter.rows.length, 0);

  // A failing save (duplicate variant SKU from another product) rolls everything back.
  const bad = { ...update, name: "Renamed", variants: [{ sku: "TP-1-M", size: "L", color: null, color_hex: null, is_active: true, stock: 1 }, { sku: "TP-1-M", size: "XL", color: null, color_hex: null, is_active: true, stock: 1 }] };
  await assert.rejects(as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb) as r", [JSON.stringify(bad)]), /duplicate key/);
  const name = await db.query<{ name: string }>("select name from public.products where id = $1", [id]);
  assert.equal(name.rows[0].name, "Test Product", "rolled back");
});

test("admin_save_product is denied for non-admins", async () => {
  await assert.rejects(
    as("authenticated", USER, "select public.admin_save_product($1::jsonb)", [JSON.stringify({ name: "x", slug: "x", sku: "x", gender: "women", price: 1, status: "active", images: [], variants: [] })]),
    /not authorized|permission denied/,
  );
  await assert.rejects(as("anon", null, "select public.admin_save_product('{}'::jsonb)"), /permission denied/);
});

test("storage: only admins may upload product images", async () => {
  await assert.rejects(as("anon", null, "insert into storage.objects (bucket_id, name) values ('product-images', 'x.jpg')"), /permission denied|row-level/);
});

// ---------------------------------------------------------------------------
// Stock movements (0003)
// ---------------------------------------------------------------------------
async function twoVariants() {
  const r = await db.query<{ id: string; sku: string; quantity: number }>(
    "select v.id, v.sku, i.quantity from public.product_variants v join public.inventory i on i.variant_id = v.id order by v.sku limit 2",
  );
  await db.exec(`update public.inventory set quantity = 5 where variant_id in ('${r.rows[0].id}', '${r.rows[1].id}')`);
  return r.rows.map((v) => v.id) as [string, string];
}
const stockOf = async (id: string) =>
  (await db.query<{ q: number }>("select quantity as q from public.inventory where variant_id = $1", [id])).rows[0].q;
const record = (uid: string, type: string, items: unknown, note: string | null = null) =>
  as("authenticated", uid, "select public.admin_record_stock_movements($1, $2::jsonb, $3) as r", [type, JSON.stringify(items), note]);

test("stock movements: sale lowers and receipt raises stock, with history", async () => {
  const [a, b] = await twoVariants();
  const before = (await db.query<{ n: number }>("select count(*)::int as n from public.stock_movements where movement_type <> 'adjustment'")).rows[0].n;

  const sale = await record(ADMIN, "out", [{ variant_id: a, quantity: 2 }, { variant_id: b, quantity: 5 }], "  Porosi WhatsApp  ");
  assert.deepEqual((sale.rows[0].r as { stock_before: number; stock_after: number }[]).map((x) => [x.stock_before, x.stock_after]), [[5, 3], [5, 0]]);
  assert.equal(await stockOf(a), 3);
  assert.equal(await stockOf(b), 0);

  await record(ADMIN, "in", [{ variant_id: b, quantity: 10 }]);
  assert.equal(await stockOf(b), 10);

  const rows = await as("authenticated", ADMIN,
    "select movement_type, delta, stock_before, stock_after, note, created_by, created_by_email, product_name, sku from public.stock_movements where movement_type <> 'adjustment' order by seq");
  assert.equal(rows.rows.length, before + 3);
  const mine = rows.rows.slice(-3);
  assert.deepEqual(mine.map((m) => [m.movement_type, m.delta, m.stock_before, m.stock_after]), [["out", -2, 5, 3], ["out", -5, 5, 0], ["in", 10, 0, 10]]);
  assert.equal(mine[0].note, "Porosi WhatsApp", "note trimmed");
  assert.equal(mine[2].note, null);
  assert.equal(mine[0].created_by, ADMIN);
  assert.equal(mine[0].created_by_email, "admin@example.com");
  assert.ok(mine[0].product_name && mine[0].sku, "snapshot stored");
});

test("stock movements: the same variant twice in one batch is applied in order", async () => {
  const [a] = await twoVariants();
  await record(ADMIN, "out", [{ variant_id: a, quantity: 2 }, { variant_id: a, quantity: 3 }]);
  assert.equal(await stockOf(a), 0);
  await assert.rejects(record(ADMIN, "out", [{ variant_id: a, quantity: 1 }]), /insufficient_stock/);
});

test("stock movements: overselling is refused and nothing in the batch is saved", async () => {
  const [a, b] = await twoVariants();
  const count = async () => (await db.query<{ n: number }>("select count(*)::int as n from public.stock_movements")).rows[0].n;
  const n = await count();
  await assert.rejects(record(ADMIN, "out", [{ variant_id: a, quantity: 1 }, { variant_id: b, quantity: 6 }]), /insufficient_stock:[^:]+:5:6/);
  assert.equal(await stockOf(a), 5, "first line rolled back");
  assert.equal(await stockOf(b), 5);
  assert.equal(await count(), n, "no history rows written");
});

test("stock movements: invalid input is rejected", async () => {
  const [a] = await twoVariants();
  await assert.rejects(record(ADMIN, "out", []), /no_items/);
  await assert.rejects(record(ADMIN, "sell", [{ variant_id: a, quantity: 1 }]), /invalid_type/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: a, quantity: 0 }]), /invalid_item/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: a, quantity: -3 }]), /invalid_item/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: a, quantity: 1.5 }]), /invalid_item/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: "not-a-uuid", quantity: 1 }]), /invalid_item/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: "00000000-0000-4000-8000-0000000000ff", quantity: 1 }]), /variant_not_found/);
  await assert.rejects(record(ADMIN, "in", [{ variant_id: a, quantity: 1 }], "x".repeat(301)), /note_too_long/);
  assert.equal(await stockOf(a), 5);
});

test("stock movements: only admins can record or read, nobody can forge or edit history", async () => {
  const [a] = await twoVariants();
  await assert.rejects(record(USER, "in", [{ variant_id: a, quantity: 1 }]), /not authorized/);
  await assert.rejects(as("anon", null, "select public.admin_record_stock_movements('in', '[]'::jsonb, null)"), /permission denied/);
  assert.equal(await stockOf(a), 5);

  await assert.rejects(as("anon", null, "select * from public.stock_movements"), /permission denied/);
  assert.equal((await as("authenticated", USER, "select * from public.stock_movements")).rows.length, 0);

  const forge = `insert into public.stock_movements (product_name, sku, movement_type, delta, stock_before, stock_after) values ('x', 'x', 'in', 1, 0, 1)`;
  await assert.rejects(as("authenticated", ADMIN, forge), /permission denied/);
  await assert.rejects(as("authenticated", ADMIN, "update public.stock_movements set delta = 99"), /permission denied/);
  await assert.rejects(as("authenticated", ADMIN, "delete from public.stock_movements"), /permission denied/);
  await assert.rejects(as("authenticated", ADMIN, "select public.log_inventory_adjustment()"), /permission denied|trigger/);
});

test("stock movements: direct stock edits are logged as adjustments", async () => {
  const [a] = await twoVariants();
  const adjustments = async () =>
    (await db.query<{ n: number }>(
      "select count(*)::int as n from public.stock_movements where variant_id = $1 and movement_type = 'adjustment'", [a],
    )).rows[0].n;
  const setTo12 = `update public.inventory set quantity = 12 where variant_id = '${a}'`;
  const n = await adjustments();
  await as("authenticated", ADMIN, setTo12);
  assert.equal(await adjustments(), n + 1);
  const r = await as("authenticated", ADMIN,
    `select delta, stock_before, stock_after, created_by, note from public.stock_movements where variant_id = '${a}' order by seq desc limit 1`);
  assert.deepEqual([r.rows[0].delta, r.rows[0].stock_before, r.rows[0].stock_after, r.rows[0].created_by], [7, 5, 12, ADMIN]);
  assert.equal(r.rows[0].note, "Ndryshim direkt i stokut");
  await as("authenticated", ADMIN, setTo12);
  assert.equal(await adjustments(), n + 1, "unchanged quantity is not logged");
  // Movements recorded through the function are not double-logged as adjustments.
  await record(ADMIN, "out", [{ variant_id: a, quantity: 2 }]);
  assert.equal(await adjustments(), n + 1);
  assert.equal(await stockOf(a), 10);
});

test("stock movements: history survives deleting the product", async () => {
  const p = await db.query<{ id: string; vid: string; name: string }>(
    "select p.id, v.id as vid, p.name from public.products p join public.product_variants v on v.product_id = p.id order by p.slug desc limit 1",
  );
  const { id, vid, name } = p.rows[0];
  await db.exec(`update public.inventory set quantity = 0 where variant_id = '${vid}'`);
  await record(ADMIN, "in", [{ variant_id: vid, quantity: 4 }]);
  await as("authenticated", ADMIN, `delete from public.products where id = '${id}'`);
  const r = await db.query<{ variant_id: string | null; product_id: string | null; product_name: string }>(
    "select variant_id, product_id, product_name from public.stock_movements where product_name = $1 and movement_type = 'in' and delta = 4", [name],
  );
  assert.ok(r.rows.length >= 1);
  assert.equal(r.rows.at(-1)!.variant_id, null);
  assert.equal(r.rows.at(-1)!.product_id, null);
});

// ---------------------------------------------------------------------------
// English translations (0004 + demo-content-en.sql)
// ---------------------------------------------------------------------------
test("translations: admin_save_product stores English fields (empty → null)", async () => {
  const base = {
    name: "Fustan Provë", slug: "fustan-prove-en", sku: "FP-EN-1", brand_id: null, category_id: null, gender: "women",
    description: "Shqip", price: 50, sale_price: null, status: "active", is_featured: false, is_new_arrival: false,
    is_best_seller: false, is_preorder: true, preorder_note: "Së shpejti", low_stock_threshold: 3,
    images: [], variants: [{ sku: "FP-EN-1-S", size: "S", color: null, color_hex: null, is_active: true, stock: 1 }], collection_ids: [],
  };
  const created = await as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb) as r", [
    JSON.stringify({ ...base, name_en: "  Test Dress  ", description_en: "English text", preorder_note_en: "Soon" }),
  ]);
  const { id } = created.rows[0].r as { id: string };
  const row = async () => (await db.query<{ name_en: string | null; description_en: string | null; preorder_note_en: string | null }>(
    "select name_en, description_en, preorder_note_en from public.products where id = $1", [id])).rows[0];
  assert.deepEqual(await row(), { name_en: "Test Dress", description_en: "English text", preorder_note_en: "Soon" });

  await as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb)", [JSON.stringify({ ...base, id, name_en: "", description_en: "   " })]);
  assert.deepEqual(await row(), { name_en: null, description_en: null, preorder_note_en: null }, "cleared English falls back to Albanian");

  // Old payloads without English keys keep working.
  await as("authenticated", ADMIN, "select public.admin_save_product($1::jsonb)", [JSON.stringify({ ...base, id, name: "Fustan Provë 2" })]);
  assert.equal((await db.query<{ name: string }>("select name from public.products where id = $1", [id])).rows[0].name, "Fustan Provë 2");
});

test("translations: the public can read English columns, only admins can write them", async () => {
  const r = await as("anon", null, "select name_en from public.products where status = 'active' limit 1");
  assert.equal(r.rows.length, 1);
  await as("anon", null, "select name_en from public.colors limit 1");
  await cannotWrite("anon", null, "update public.colors set name_en = 'x' returning id");
  await cannotWrite("authenticated", USER, "update public.banners set title_en = 'hacked' returning id");
});

test("translations: demo-content-en.sql fills empty fields only and can run twice", async () => {
  await db.exec("update public.products set name_en = 'Mine' where slug = 'xhakete-bomber'");
  const sql = readFileSync(`${root}/supabase/demo-content-en.sql`, "utf8");
  await db.exec(sql);
  await db.exec(sql); // idempotent
  const p = await db.query<{ slug: string; name_en: string | null; description_en: string | null }>(
    "select slug, name_en, description_en from public.products where slug in ('fustan-mbremjeje-satin', 'xhakete-bomber') order by slug");
  assert.equal(p.rows[0].name_en, "Satin Evening Dress");
  assert.ok(p.rows[0].description_en);
  assert.equal(p.rows[1].name_en, "Mine", "admin-written English is never overwritten");
  const missing = await db.query<{ n: number }>("select count(*)::int as n from public.products where name_en is null and slug not like 'fustan-prove%' and slug <> 'test-product'");
  assert.equal(missing.rows[0].n, 0, "every demo product has an English name");
  const banners = await db.query<{ n: number }>("select count(*)::int as n from public.banners where title_en is null");
  assert.equal(banners.rows[0].n, 0, "every demo banner has an English title");
  const colors = await db.query<{ name: string; name_en: string | null }>("select name, name_en from public.colors where name in ('E zezë', 'E kuqe')");
  assert.deepEqual(Object.fromEntries(colors.rows.map((x) => [x.name, x.name_en])), { "E zezë": "Black", "E kuqe": "Red" });
  const untranslated = await db.query<{ n: number }>("select count(*)::int as n from public.colors where name_en is null");
  assert.equal(untranslated.rows[0].n, 0, "every seeded colour has an English name");
});
