-- =============================================================================
-- Atomic product save used by the admin panel.
-- SECURITY INVOKER: runs with the caller's permissions, so RLS still applies.
-- The payload is validated with Zod in the Server Action before it gets here.
-- Returns { id, removed_paths } so the server can delete orphaned storage files.
-- =============================================================================
create or replace function public.admin_save_product(payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  pid uuid := nullif(payload->>'id', '')::uuid;
  rec record;
  vid uuid;
  keep_img uuid[];
  keep_var uuid[];
  removed_paths text[];
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if pid is null then
    insert into public.products (
      name, slug, sku, brand_id, category_id, gender, description, price, sale_price, status,
      is_featured, is_new_arrival, is_best_seller, is_preorder, preorder_note, low_stock_threshold
    ) values (
      payload->>'name', payload->>'slug', payload->>'sku',
      nullif(payload->>'brand_id', '')::uuid, nullif(payload->>'category_id', '')::uuid,
      payload->>'gender', coalesce(payload->>'description', ''),
      (payload->>'price')::numeric, nullif(payload->>'sale_price', '')::numeric, payload->>'status',
      coalesce((payload->>'is_featured')::boolean, false), coalesce((payload->>'is_new_arrival')::boolean, false),
      coalesce((payload->>'is_best_seller')::boolean, false), coalesce((payload->>'is_preorder')::boolean, false),
      payload->>'preorder_note', coalesce((payload->>'low_stock_threshold')::int, 3)
    )
    returning id into pid;
  else
    update public.products set
      name = payload->>'name',
      slug = payload->>'slug',
      sku = payload->>'sku',
      brand_id = nullif(payload->>'brand_id', '')::uuid,
      category_id = nullif(payload->>'category_id', '')::uuid,
      gender = payload->>'gender',
      description = coalesce(payload->>'description', ''),
      price = (payload->>'price')::numeric,
      sale_price = nullif(payload->>'sale_price', '')::numeric,
      status = payload->>'status',
      is_featured = coalesce((payload->>'is_featured')::boolean, false),
      is_new_arrival = coalesce((payload->>'is_new_arrival')::boolean, false),
      is_best_seller = coalesce((payload->>'is_best_seller')::boolean, false),
      is_preorder = coalesce((payload->>'is_preorder')::boolean, false),
      preorder_note = payload->>'preorder_note',
      low_stock_threshold = coalesce((payload->>'low_stock_threshold')::int, 3)
    where id = pid;
    if not found then
      raise exception 'product not found' using errcode = 'P0002';
    end if;
  end if;

  -- Images ------------------------------------------------------------------
  select coalesce(array_agg((e->>'id')::uuid) filter (where coalesce(e->>'id', '') <> ''), '{}')
    into keep_img
    from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb)) e;

  with del as (
    delete from public.product_images
     where product_id = pid and not (id = any (keep_img))
     returning storage_path
  )
  select coalesce(array_agg(storage_path) filter (where storage_path is not null), '{}')
    into removed_paths from del;

  for rec in
    select e.value as v, e.ordinality::int - 1 as idx
      from jsonb_array_elements(coalesce(payload->'images', '[]'::jsonb)) with ordinality as e(value, ordinality)
  loop
    if coalesce(rec.v->>'id', '') = '' then
      insert into public.product_images (product_id, url, storage_path, alt, color, sort_order)
      values (pid, rec.v->>'url', rec.v->>'storage_path', rec.v->>'alt', rec.v->>'color', rec.idx);
    else
      update public.product_images
         set url = rec.v->>'url', storage_path = rec.v->>'storage_path', alt = rec.v->>'alt',
             color = rec.v->>'color', sort_order = rec.idx
       where id = (rec.v->>'id')::uuid and product_id = pid;
    end if;
  end loop;

  -- Variants + inventory ----------------------------------------------------
  select coalesce(array_agg((e->>'id')::uuid) filter (where coalesce(e->>'id', '') <> ''), '{}')
    into keep_var
    from jsonb_array_elements(coalesce(payload->'variants', '[]'::jsonb)) e;

  delete from public.product_variants where product_id = pid and not (id = any (keep_var));

  for rec in
    select e.value as v, e.ordinality::int - 1 as idx
      from jsonb_array_elements(coalesce(payload->'variants', '[]'::jsonb)) with ordinality as e(value, ordinality)
  loop
    vid := nullif(rec.v->>'id', '')::uuid;
    if vid is null then
      insert into public.product_variants (product_id, sku, size, color, color_hex, is_active, sort_order)
      values (pid, rec.v->>'sku', rec.v->>'size', rec.v->>'color', rec.v->>'color_hex',
              coalesce((rec.v->>'is_active')::boolean, true), rec.idx)
      returning id into vid;
    else
      update public.product_variants
         set sku = rec.v->>'sku', size = rec.v->>'size', color = rec.v->>'color',
             color_hex = rec.v->>'color_hex', is_active = coalesce((rec.v->>'is_active')::boolean, true),
             sort_order = rec.idx
       where id = vid and product_id = pid;
      if not found then
        raise exception 'variant % does not belong to product', vid using errcode = 'P0002';
      end if;
    end if;

    insert into public.inventory (variant_id, quantity)
    values (vid, greatest(0, coalesce((rec.v->>'stock')::int, 0)))
    on conflict (variant_id) do update set quantity = excluded.quantity;
  end loop;

  -- Collections -------------------------------------------------------------
  delete from public.collection_products where product_id = pid;
  insert into public.collection_products (collection_id, product_id)
  select distinct (c #>> '{}')::uuid, pid
    from jsonb_array_elements(coalesce(payload->'collection_ids', '[]'::jsonb)) c;

  return jsonb_build_object('id', pid, 'removed_paths', to_jsonb(removed_paths));
end;
$$;

revoke all on function public.admin_save_product(jsonb) from public, anon;
grant execute on function public.admin_save_product(jsonb) to authenticated;
