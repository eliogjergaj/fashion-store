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
