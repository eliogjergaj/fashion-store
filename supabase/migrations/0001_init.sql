-- =============================================================================
-- Fashion store — initial schema
-- Public catalog is readable by anyone; only admins (profiles.role = 'admin')
-- can write. No customer accounts, addresses, payments or orders by design:
-- orders are placed and confirmed manually over WhatsApp.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- profiles — administrators only (one row per admin auth user)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER so RLS policies can call it without recursion.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Taxonomy
-- ---------------------------------------------------------------------------
create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  logo_url text,
  description text,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  department text not null check (department in ('clothing', 'shoes', 'accessories')),
  genders text[] not null default '{women,men}',
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_genders_chk check (genders <@ array['women', 'men', 'unisex'])
);

-- Size & colour option lists used by the admin variant editor.
create table public.sizes (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,
  size_group text not null default 'clothing' check (size_group in ('clothing', 'waist', 'shoes', 'tailoring', 'one-size')),
  sort_order int not null default 0
);

create table public.colors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  hex text check (hex ~ '^#[0-9a-fA-F]{6}$'),
  sort_order int not null default 0
);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku text not null unique,
  brand_id uuid references public.brands (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  gender text not null default 'unisex' check (gender in ('women', 'men', 'unisex')),
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  sale_price numeric(10, 2) check (sale_price is null or (sale_price >= 0 and sale_price < price)),
  discount_percent int generated always as (
    case when sale_price is not null and price > 0 and sale_price < price
      then round((1 - sale_price / price) * 100)::int else 0 end
  ) stored,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_preorder boolean not null default false,
  preorder_note text,
  low_stock_threshold int not null default 3 check (low_stock_threshold >= 0),
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_status_idx on public.products (status);
create index products_category_idx on public.products (category_id);
create index products_brand_idx on public.products (brand_id);
create index products_flags_idx on public.products (is_featured, is_new_arrival, is_best_seller);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  storage_path text,
  alt text,
  color text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null,
  size text,
  color text,
  color_hex text check (color_hex is null or color_hex ~ '^#[0-9a-fA-F]{6}$'),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  -- Deferred so a single save can swap sizes/SKUs between variants.
  constraint product_variants_sku_key unique (sku) deferrable initially deferred,
  constraint product_variants_combo_key unique (product_id, size, color) deferrable initially deferred
);
create index product_variants_product_idx on public.product_variants (product_id);

-- Stock per variant. Never decremented automatically by the storefront:
-- the admin adjusts it after confirming an order on WhatsApp.
create table public.inventory (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  quantity int not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Merchandising
-- ---------------------------------------------------------------------------
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collection_products (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, product_id)
);
create index collection_products_product_idx on public.collection_products (product_id);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  placement text not null check (placement in ('hero', 'promo', 'campaign', 'announcement', 'menu_women', 'menu_men')),
  eyebrow text,
  title text not null,
  subtitle text,
  image_url text,
  mobile_image_url text,
  cta_label text,
  cta_href text check (cta_href is null or cta_href ~ '^(/|https://)'),
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Optional marketing list — completely separate from ordering.
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  consent boolean not null default true check (consent),
  created_at timestamptz not null default now()
);
create unique index newsletter_subscribers_email_idx on public.newsletter_subscribers (lower(email));

-- updated_at triggers
create trigger brands_updated before update on public.brands for each row execute function public.set_updated_at();
create trigger categories_updated before update on public.categories for each row execute function public.set_updated_at();
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();
create trigger inventory_updated before update on public.inventory for each row execute function public.set_updated_at();
create trigger collections_updated before update on public.collections for each row execute function public.set_updated_at();
create trigger banners_updated before update on public.banners for each row execute function public.set_updated_at();

-- Every new variant gets an inventory row.
create or replace function public.create_inventory_row()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.inventory (variant_id, quantity) values (new.id, 0)
  on conflict (variant_id) do nothing;
  return new;
end $$;
create trigger product_variants_inventory after insert on public.product_variants
  for each row execute function public.create_inventory_row();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.sizes enable row level security;
alter table public.colors enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory enable row level security;
alter table public.collections enable row level security;
alter table public.collection_products enable row level security;
alter table public.banners enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- profiles: an admin can read their own row; nobody can self-promote via the API.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());

-- Public read policies -------------------------------------------------------
create policy "brands: public read" on public.brands for select using (true);
create policy "categories: public read" on public.categories for select using (is_active or public.is_admin());
create policy "sizes: public read" on public.sizes for select using (true);
create policy "colors: public read" on public.colors for select using (true);
create policy "collections: public read" on public.collections for select using (is_active or public.is_admin());
create policy "banners: public read" on public.banners for select using (
  (is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
  or public.is_admin()
);

create policy "products: public read active" on public.products
  for select using (status = 'active' or public.is_admin());

create policy "product_images: public read" on public.product_images for select using (
  public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
create policy "product_variants: public read" on public.product_variants for select using (
  public.is_admin() or exists (select 1 from public.products p where p.id = product_id and p.status = 'active')
);
create policy "inventory: public read" on public.inventory for select using (
  public.is_admin() or exists (
    select 1 from public.product_variants v join public.products p on p.id = v.product_id
    where v.id = variant_id and p.status = 'active'
  )
);
create policy "collection_products: public read" on public.collection_products for select using (true);

-- Admin write policies -------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'brands', 'categories', 'sizes', 'colors', 'products', 'product_images',
    'product_variants', 'inventory', 'collections', 'collection_products', 'banners'
  ] loop
    execute format('create policy "%1$s: admin insert" on public.%1$I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "%1$s: admin update" on public.%1$I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "%1$s: admin delete" on public.%1$I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Newsletter: anyone may subscribe (insert only); only admins can read/delete.
create policy "newsletter: public subscribe" on public.newsletter_subscribers
  for insert to anon, authenticated with check (consent);
create policy "newsletter: admin read" on public.newsletter_subscribers
  for select to authenticated using (public.is_admin());
create policy "newsletter: admin delete" on public.newsletter_subscribers
  for delete to authenticated using (public.is_admin());

-- Table privileges (RLS still applies on top of these).
grant select on public.brands, public.categories, public.sizes, public.colors, public.products,
  public.product_images, public.product_variants, public.inventory, public.collections,
  public.collection_products, public.banners to anon, authenticated;
grant insert, update, delete on public.brands, public.categories, public.sizes, public.colors,
  public.products, public.product_images, public.product_variants, public.inventory,
  public.collections, public.collection_products, public.banners to authenticated;
grant select on public.profiles to authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
revoke insert, update, delete on public.profiles from anon, authenticated;

-- =============================================================================
-- Storage: public product image bucket, admin-only writes
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 8388608,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "product-images: public read" on storage.objects
  for select using (bucket_id = 'product-images');
create policy "product-images: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'product-images' and public.is_admin());
create policy "product-images: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
