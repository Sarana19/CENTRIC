-- 0) Safety: all packs must be multiples of 6 (stop before making any changes if not)
do $$
begin
  if exists (select 1 from public.product_packs where pieces % 6 <> 0) then
    raise exception 'فيه باقات عدد قطعها مش من مضاعفات 6. صلّحيها الأول: select * from public.product_packs where pieces %% 6 <> 0';
  end if;
end
$$;

-- 1) Product inventory. Convert existing data: sum of (pack stock × number of units per pack)
alter table public.products
  add column stock_units int not null default 0 check (stock_units >= 0);

update public.products p
set stock_units = coalesce((
  select sum(pp.stock * (pp.pieces / 6))
  from public.product_packs pp
  where pp.product_id = p.id
), 0);

-- 2) Order items: product + number of reserved units (so cancellation restores the correct stock)
alter table public.order_items
  add column product_id uuid references public.products (id) on delete set null,
  add column units_used int;

update public.order_items oi
set product_id = pp.product_id
from public.product_packs pp
where pp.id = oi.pack_id;

update public.order_items
set units_used = greatest(pieces / 6, 1) * quantity;

alter table public.order_items
  alter column units_used set not null,
  add constraint order_items_units_used_check check (units_used >= 1);

-- No maximum quantity of 10: available stock is the limit
alter table public.order_items drop constraint if exists order_items_quantity_check;
alter table public.order_items add constraint order_items_quantity_check check (quantity >= 1);

create index order_items_product_idx on public.order_items (product_id);

-- 3) Packs: no stock per pack; piece counts must be multiples of 6
alter table public.product_packs drop column stock;
alter table public.product_packs
  add constraint product_packs_pieces_multiple_of_6 check (pieces % 6 = 0);

-- ---------------------------------------------------------
-- Shop: default price = the smallest pack that the available stock can cover
-- ---------------------------------------------------------
create or replace function public.shop_products(
  p_category text default null,
  p_search text default '',
  p_sort text default 'newest',
  p_page int default 1,
  p_page_size int default 12
)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  c_base_pieces constant int := 6; -- Must match BASE_PACK_PIECES in the frontend
  v_size int := least(greatest(coalesce(p_page_size, 12), 1), 24);
  v_offset int := (greatest(coalesce(p_page, 1), 1) - 1) * v_size;
  v_term text := replace(replace(replace(btrim(coalesce(p_search, '')), '\', '\\'), '%', '\%'), '_', '\_');
  v_total bigint;
  v_items jsonb;
begin
  with listing as (
    select p.*, dp.price as default_price
    from public.products p
    left join lateral (
      select pp.price
      from public.product_packs pp
      where pp.product_id = p.id
      order by (pp.pieces / c_base_pieces <= p.stock_units) desc, pp.pieces asc
      limit 1
    ) dp on true
    where p.is_active
      and (p_category is null or p.category = p_category)
      and (
        v_term = ''
        or p.name_en ilike '%' || v_term || '%'
        or p.name_ar ilike '%' || v_term || '%'
      )
  ),
  ranked as (
    select
      l.*,
      row_number() over (
        order by
          case when p_sort = 'priceAsc' then l.default_price end asc nulls last,
          case when p_sort = 'priceDesc' then l.default_price end desc nulls last,
          l.created_at desc,
          l.id
      ) as rn
    from listing l
  )
  select
    (select count(*) from listing),
    coalesce(
      jsonb_agg(
        (to_jsonb(r) - 'default_price' - 'rn')
        || jsonb_build_object(
          'product_packs',
          (
            select coalesce(jsonb_agg(to_jsonb(pp) order by pp.pieces), '[]'::jsonb)
            from public.product_packs pp
            where pp.product_id = r.id
          )
        )
        order by r.rn
      ),
      '[]'::jsonb
    )
  into v_total, v_items
  from ranked r
  where r.rn > v_offset and r.rn <= v_offset + v_size;

  return jsonb_build_object('items', v_items, 'total', v_total);
end;
$$;

-- ---------------------------------------------------------
-- Dashboard: 6 = BASE_PACK_PIECES, and 3 = LOW_STOCK_THRESHOLD in the frontend
-- ---------------------------------------------------------
create or replace function public.admin_dashboard_stats()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'totalOrders', (select count(*) from public.orders),
    'pendingOrders', (select count(*) from public.orders where status = 'pending'),
    'revenue', (select coalesce(sum(total), 0) from public.orders where status = 'delivered'),
    'activeProducts', (select count(*) from public.products where is_active),
    'productsInStock', (
      select count(*) from public.products p
      where p.is_active
        and exists (
          select 1 from public.product_packs pp
          where pp.product_id = p.id and pp.pieces / 6 <= p.stock_units
        )
    ),
    'lowStockProducts', (
      select count(*) from public.products p
      where p.is_active and p.stock_units between 1 and 3
    )
  )
$$;

-- ---------------------------------------------------------
-- Create order: inventory is tracked at the product level (in units)
-- ---------------------------------------------------------
create or replace function public.place_order(
  p_customer jsonb,
  p_items jsonb,
  p_idempotency_key uuid,
  p_expected_total numeric default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_shipping_fee constant numeric := 30; -- Must match SHIPPING_FEE in the frontend
  c_max_lines constant int := 20;
  c_base_pieces constant int := 6; -- Must match BASE_PACK_PIECES in the frontend
  v_existing public.orders;
  v_order public.orders;
  v_phone text := btrim(coalesce(p_customer ->> 'phone', ''));
  v_line record;
  v_pack record;
  v_subtotal numeric := 0;
begin
  if p_idempotency_key is null then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Same request was already submitted: return the same result (before any price check)
  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
  end if;

  if coalesce(jsonb_typeof(p_items), '') <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > c_max_lines then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Each item must have packId (UUID) and quantity (positive integer). No maximum quantity; stock is the limit
  if exists (
    select 1
    from jsonb_array_elements(p_items) as item
    where jsonb_typeof(item) <> 'object'
       or coalesce(item ->> 'packId', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or coalesce(item ->> 'quantity', '') !~ '^[1-9][0-9]{0,5}$'
  ) then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Prevent fake orders: maximum of 3 orders per hour for the same phone number
  if (
    select count(*) from public.orders
    where phone = v_phone and created_at > now() - interval '1 hour'
  ) >= 3 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  -- 1) Lock product rows in a fixed order (to avoid deadlocks) before reading any price or stock
  for v_line in
    select distinct pp.product_id
    from jsonb_array_elements(p_items) as item
    join public.product_packs pp on pp.id = (item ->> 'packId')::uuid
    order by pp.product_id
  loop
    perform 1 from public.products p where p.id = v_line.product_id for update;
  end loop;

  -- 2) Each pack must exist and its product must be active; calculate the price from the database
  for v_line in
    select
      (item ->> 'packId')::uuid as pack_id,
      sum((item ->> 'quantity')::int) as qty
    from jsonb_array_elements(p_items) as item
    group by 1
    order by 1
  loop
    select pp.price
    into v_pack
    from public.product_packs pp
    join public.products p on p.id = pp.product_id
    where pp.id = v_line.pack_id and p.is_active;

    if not found then
      raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + v_pack.price * v_line.qty;
  end loop;

  -- 3) Inventory: the total required units across all product packs must not exceed available stock
  if exists (
    select 1
    from (
      select pp.product_id, sum(l.qty * (pp.pieces / c_base_pieces)) as need
      from (
        select
          (item ->> 'packId')::uuid as pack_id,
          sum((item ->> 'quantity')::int) as qty
        from jsonb_array_elements(p_items) as item
        group by 1
      ) l
      join public.product_packs pp on pp.id = l.pack_id
      group by pp.product_id
    ) n
    join public.products p on p.id = n.product_id
    where p.stock_units < n.need
  ) then
    raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
  end if;

  -- The total shown to the customer must match the amount calculated now
  -- (A difference of less than one cent is decimal rounding, not a price change)
  if p_expected_total is not null
     and abs(p_expected_total - (v_subtotal + c_shipping_fee)) > 0.01 then
    raise exception 'PRICE_CHANGED' using errcode = 'P0001';
  end if;

  -- 4) Insert the order
  begin
    insert into public.orders (
      idempotency_key, customer_name, phone, governorate, city, address, notes,
      subtotal, shipping_fee, total
    )
    values (
      p_idempotency_key,
      btrim(p_customer ->> 'fullName'),
      v_phone,
      p_customer ->> 'governorate',
      btrim(p_customer ->> 'city'),
      btrim(p_customer ->> 'address'),
      nullif(btrim(coalesce(p_customer ->> 'notes', '')), ''),
      v_subtotal,
      c_shipping_fee,
      v_subtotal + c_shipping_fee
    )
    returning * into v_order;
  exception
    when unique_violation then
      -- Two requests with the same key arrived simultaneously: the first one wins
      select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
      if found then
        return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
      end if;
      raise;
  end;

  -- 5) Order items (snapshot of name, price, and unit count); decrease product inventory
  for v_line in
    select
      (item ->> 'packId')::uuid as pack_id,
      sum((item ->> 'quantity')::int) as qty
    from jsonb_array_elements(p_items) as item
    group by 1
    order by 1
  loop
    select pp.id, pp.product_id, pp.pieces, pp.price, p.name_en, p.name_ar
    into v_pack
    from public.product_packs pp
    join public.products p on p.id = pp.product_id
    where pp.id = v_line.pack_id;

    insert into public.order_items (
      order_id, pack_id, product_id, product_name_en, product_name_ar,
      pieces, unit_price, quantity, units_used
    )
    values (
      v_order.id, v_pack.id, v_pack.product_id, v_pack.name_en, v_pack.name_ar,
      v_pack.pieces, v_pack.price, v_line.qty, v_line.qty * (v_pack.pieces / c_base_pieces)
    );

    update public.products
    set stock_units = stock_units - (v_line.qty * (v_pack.pieces / c_base_pieces))
    where id = v_pack.product_id;
  end loop;

  return jsonb_build_object('order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

-- ---------------------------------------------------------
-- Update order status: cancellation restores units, and reversing cancellation reserves them again
-- ---------------------------------------------------------
create or replace function public.update_order_status(p_order_number text, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_item record;
  v_stock int;
begin
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if p_status not in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled') then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  select * into v_order from public.orders where order_number = p_order_number for update;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_order.status = p_status then
    return;
  end if;

  if p_status = 'cancelled' then
    -- Restore units for each product that still exists (using the same lock order as place_order)
    for v_item in
      select oi.product_id, sum(oi.units_used) as units
      from public.order_items oi
      where oi.order_id = v_order.id and oi.product_id is not null
      group by oi.product_id
      order by oi.product_id
    loop
      update public.products
      set stock_units = stock_units + v_item.units
      where id = v_item.product_id;
    end loop;
  elsif v_order.status = 'cancelled' then
    -- Reverse cancellation: reserve the units again (reject if stock is insufficient)
    for v_item in
      select oi.product_id, sum(oi.units_used) as units
      from public.order_items oi
      where oi.order_id = v_order.id and oi.product_id is not null
      group by oi.product_id
      order by oi.product_id
    loop
      select p.stock_units into v_stock from public.products p where p.id = v_item.product_id for update;
      if not found or v_stock < v_item.units then
        raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
      end if;
      update public.products
      set stock_units = stock_units - v_item.units
      where id = v_item.product_id;
    end loop;
  end if;

  update public.orders set status = p_status where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------
-- Save a product + its packs. Inventory is tracked at the product level:
--   New product: stock (the full amount). Existing product: stockDelta (the difference), so orders placed during editing are not lost
-- p_product: { id?, nameEn, nameAr, descriptionEn, descriptionAr, category, images, isActive,
--              stock?, stockDelta?, packs: [{ id?, pieces, price, oldPrice? }] }
-- ---------------------------------------------------------
create or replace function public.admin_save_product(p_product jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid := nullif(p_product ->> 'id', '')::uuid;
  v_images text[];
  v_pack jsonb;
  v_pack_id uuid;
  v_keep uuid[] := '{}';
begin
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if coalesce(jsonb_typeof(p_product -> 'packs'), '') <> 'array'
     or jsonb_array_length(p_product -> 'packs') = 0 then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  select coalesce(array_agg(t.v order by t.ord), '{}')
  into v_images
  from jsonb_array_elements_text(coalesce(p_product -> 'images', '[]'::jsonb)) with ordinality as t(v, ord);

  if v_id is null then
    insert into public.products (
      name_en, name_ar, description_en, description_ar, category, images, is_active, stock_units
    )
    values (
      btrim(p_product ->> 'nameEn'),
      btrim(p_product ->> 'nameAr'),
      coalesce(btrim(p_product ->> 'descriptionEn'), ''),
      coalesce(btrim(p_product ->> 'descriptionAr'), ''),
      p_product ->> 'category',
      v_images,
      coalesce((p_product ->> 'isActive')::boolean, true),
      coalesce((p_product ->> 'stock')::int, 0)
    )
    returning id into v_id;
  else
    update public.products
    set name_en = btrim(p_product ->> 'nameEn'),
        name_ar = btrim(p_product ->> 'nameAr'),
        description_en = coalesce(btrim(p_product ->> 'descriptionEn'), ''),
        description_ar = coalesce(btrim(p_product ->> 'descriptionAr'), ''),
        category = p_product ->> 'category',
        images = v_images,
        is_active = coalesce((p_product ->> 'isActive')::boolean, true),
        stock_units = stock_units + coalesce((p_product ->> 'stockDelta')::int, 0)
    where id = v_id;

    if not found then
      raise exception 'NOT_FOUND' using errcode = 'P0002';
    end if;
  end if;

  for v_pack in select * from jsonb_array_elements(p_product -> 'packs') loop
    v_pack_id := nullif(v_pack ->> 'id', '')::uuid;

    if v_pack_id is not null
       and exists (select 1 from public.product_packs where id = v_pack_id and product_id = v_id) then
      update public.product_packs
      set pieces = (v_pack ->> 'pieces')::int,
          price = (v_pack ->> 'price')::numeric,
          old_price = nullif(v_pack ->> 'oldPrice', '')::numeric
      where id = v_pack_id;
    else
      insert into public.product_packs (product_id, pieces, price, old_price)
      values (
        v_id,
        (v_pack ->> 'pieces')::int,
        (v_pack ->> 'price')::numeric,
        nullif(v_pack ->> 'oldPrice', '')::numeric
      )
      returning id into v_pack_id;
    end if;

    v_keep := v_keep || v_pack_id;
  end loop;

  delete from public.product_packs where product_id = v_id and id <> all (v_keep);

  return v_id;
end;
$$;

-- So the API can see the updated schema immediately
notify pgrst, 'reload schema';
