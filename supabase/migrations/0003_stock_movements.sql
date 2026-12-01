-- =============================================================================
-- Stock movements ("Lëvizjet e stokut")
-- The admin records how many units were sold (out) or received (in); the
-- database applies the change to public.inventory and writes an immutable
-- history row in the same transaction. Direct edits of inventory elsewhere
-- (Stoku page, product form) are logged automatically as 'adjustment'.
--
-- Run this once in Supabase → SQL Editor (after 0001 and 0002).
-- =============================================================================

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  -- Strictly increasing: orders rows saved in the same transaction (same created_at).
  seq bigint generated always as identity,
  -- Live links (nulled if the product/variant is deleted) …
  variant_id uuid references public.product_variants (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  -- … plus a snapshot, so the history stays readable forever.
  product_name text not null,
  sku text not null,
  size text,
  color text,
  movement_type text not null check (movement_type in ('in', 'out', 'adjustment')),
  -- Signed change: positive = stock added, negative = stock removed.
  delta int not null check (delta <> 0 and delta between -100000 and 100000),
  stock_before int not null check (stock_before >= 0),
  stock_after int not null check (stock_after >= 0),
  note text check (note is null or char_length(note) <= 300),
  created_by uuid references auth.users (id) on delete set null,
  created_by_email text,
  created_at timestamptz not null default now(),
  constraint stock_movements_math check (stock_after = stock_before + delta),
  constraint stock_movements_direction check (
    (movement_type = 'in' and delta > 0) or
    (movement_type = 'out' and delta < 0) or
    movement_type = 'adjustment'
  )
);
create index stock_movements_created_idx on public.stock_movements (created_at desc, seq desc);
create index stock_movements_variant_idx on public.stock_movements (variant_id, created_at desc);
create index stock_movements_product_idx on public.stock_movements (product_id);

-- History is read-only for admins. Rows are written only by the functions
-- below (SECURITY DEFINER), never directly through the API.
alter table public.stock_movements enable row level security;
create policy "stock_movements: admin read" on public.stock_movements
  for select to authenticated using (public.is_admin());
revoke all on public.stock_movements from anon, authenticated;
grant select on public.stock_movements to authenticated;

-- ---------------------------------------------------------------------------
-- Record sales / receipts atomically.
--   p_type  : 'in' (hyrje në dyqan) or 'out' (shitje)
--   p_items : [{ "variant_id": uuid, "quantity": int > 0 }, …]
--   p_note  : optional free text (e.g. "Porosi WhatsApp — Ana")
-- All lines succeed or none do. Selling more than is in stock is refused.
-- Returns [{ variant_id, sku, stock_before, stock_after }, …].
-- ---------------------------------------------------------------------------
create or replace function public.admin_record_stock_movements(p_type text, p_items jsonb, p_note text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  v_variant uuid;
  v_qty int;
  v_before int;
  v_after int;
  v_row record;
  v_email text;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_result jsonb := '[]'::jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_type is null or p_type not in ('in', 'out') then
    raise exception 'invalid_type' using errcode = '22023';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'no_items' using errcode = '22023';
  end if;
  if jsonb_array_length(p_items) > 500 then
    raise exception 'too_many_items' using errcode = '22023';
  end if;
  if v_note is not null and char_length(v_note) > 300 then
    raise exception 'note_too_long' using errcode = '22023';
  end if;

  select email into v_email from public.profiles where id = auth.uid();

  -- Tell the inventory trigger that this change is already being logged.
  perform set_config('app.stock_movement_rpc', 'on', true);

  for item in select value from jsonb_array_elements(p_items) loop
    begin
      v_variant := (item->>'variant_id')::uuid;
      v_qty := (item->>'quantity')::int;
    exception when others then
      raise exception 'invalid_item' using errcode = '22023';
    end;
    if v_variant is null or v_qty is null or v_qty < 1 or v_qty > 100000 then
      raise exception 'invalid_item' using errcode = '22023';
    end if;

    select v.id, v.sku, v.size, v.color, p.id as product_id, p.name as product_name
      into v_row
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = v_variant;
    if not found then
      raise exception 'variant_not_found:%', v_variant using errcode = 'P0002';
    end if;

    -- Make sure the inventory row exists, then lock it against concurrent edits.
    insert into public.inventory (variant_id, quantity) values (v_variant, 0)
      on conflict (variant_id) do nothing;
    select quantity into v_before from public.inventory where variant_id = v_variant for update;

    v_after := case when p_type = 'in' then v_before + v_qty else v_before - v_qty end;
    if v_after < 0 then
      raise exception 'insufficient_stock:%:%:%', v_row.sku, v_before, v_qty using errcode = 'P0001';
    end if;
    if v_after > 1000000 then
      raise exception 'stock_too_large:%', v_row.sku using errcode = '22023';
    end if;

    update public.inventory set quantity = v_after where variant_id = v_variant;

    insert into public.stock_movements (
      variant_id, product_id, product_name, sku, size, color, movement_type,
      delta, stock_before, stock_after, note, created_by, created_by_email
    ) values (
      v_variant, v_row.product_id, v_row.product_name, v_row.sku, v_row.size, v_row.color, p_type,
      v_after - v_before, v_before, v_after, v_note, auth.uid(), v_email
    );

    v_result := v_result || jsonb_build_object(
      'variant_id', v_variant, 'sku', v_row.sku, 'stock_before', v_before, 'stock_after', v_after
    );
  end loop;

  perform set_config('app.stock_movement_rpc', 'off', true);
  return v_result;
end;
$$;

revoke all on function public.admin_record_stock_movements(text, jsonb, text) from public, anon;
grant execute on function public.admin_record_stock_movements(text, jsonb, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Log every other change of inventory.quantity (Stoku page, product form,
-- SQL editor) as an 'adjustment', so the history is always complete.
-- ---------------------------------------------------------------------------
create or replace function public.log_inventory_adjustment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row record;
begin
  if new.quantity is not distinct from old.quantity then
    return new;
  end if;
  if coalesce(current_setting('app.stock_movement_rpc', true), 'off') = 'on' then
    return new; -- already recorded by admin_record_stock_movements
  end if;

  select v.sku, v.size, v.color, p.id as product_id, p.name as product_name
    into v_row
    from public.product_variants v
    join public.products p on p.id = v.product_id
   where v.id = new.variant_id;
  if not found then
    return new;
  end if;

  insert into public.stock_movements (
    variant_id, product_id, product_name, sku, size, color, movement_type,
    delta, stock_before, stock_after, note, created_by, created_by_email
  ) values (
    new.variant_id, v_row.product_id, v_row.product_name, v_row.sku, v_row.size, v_row.color, 'adjustment',
    new.quantity - old.quantity, old.quantity, new.quantity, 'Ndryshim direkt i stokut',
    auth.uid(), (select email from public.profiles where id = auth.uid())
  );
  return new;
end;
$$;

revoke all on function public.log_inventory_adjustment() from public, anon, authenticated;

create trigger inventory_log_adjustment
  after update of quantity on public.inventory
  for each row execute function public.log_inventory_adjustment();
