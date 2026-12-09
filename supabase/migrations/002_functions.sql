-- =========================================================
-- CENTRIC: Functions
-- =========================================================
-- Checks whether the current user is an admin (the role is stored in app_metadata, which users cannot modify).
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin'
$$;

-- ---------------------------------------------------------
-- Number of products in each category (for the shop category pills).
-- RLS hides draft products from visitors.
-- ---------------------------------------------------------
create or replace function public.product_category_counts()
returns table (category text, total bigint)
language sql
stable
set search_path = ''
as $$
  select p.category, count(*) from public.products p group by p.category
$$;

-- ---------------------------------------------------------
-- Shop page: fetch products with their packs and the total count in one request.
-- Price sorting uses the default pack price (the smallest available pack), matching the frontend.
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
      order by (pp.stock > 0) desc, pp.pieces asc
      limit 1
    ) dp on true
    where (p_category is null or p.category = p_category)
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
-- Places an order (customer). All operations are handled in a single transaction.
-- p_customer: { fullName, phone, governorate, city, address, notes }
-- p_items:    [{ packId, quantity }]
-- ---------------------------------------------------------
create or replace function public.place_order(
  p_customer jsonb,
  p_items jsonb,
  p_idempotency_key uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_shipping_fee constant numeric := 30; -- Must match SHIPPING_FEE in the frontend.
  c_max_lines constant int := 20;
  c_max_qty constant int := 10;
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

  -- If the same request was already submitted, return the existing result without creating a duplicate order.
  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
  end if;

  if coalesce(jsonb_typeof(p_items), '') <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > c_max_lines then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Prevent fake orders: limit each phone number to 3 orders per hour.
  if (
    select count(*) from public.orders
    where phone = v_phone and created_at > now() - interval '1 hour'
  ) >= 3 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  -- 1) Lock the packs, verify stock availability, and calculate prices using database values.
  for v_line in
    select
      (item ->> 'packId')::uuid as pack_id,
      coalesce(sum((item ->> 'quantity')::int), 0) as qty
    from jsonb_array_elements(p_items) as item
    group by 1
    order by 1
  loop
    if v_line.qty < 1 or v_line.qty > c_max_qty then
      raise exception 'INVALID_REQUEST' using errcode = 'P0001';
    end if;

    select pp.id, pp.stock, pp.price
    into v_pack
    from public.product_packs pp
    join public.products p on p.id = pp.product_id
    where pp.id = v_line.pack_id and p.is_active
    for update of pp;

    if not found or v_pack.stock < v_line.qty then
      raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + v_pack.price * v_line.qty;
  end loop;

  -- 2) Create the order itself.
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
      -- If two requests use the same key simultaneously, the first one succeeds.
      select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
      if found then
        return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
      end if;
      raise;
  end;

  -- 3) Insert order items (snapshots of product names and prices) and decrease stock.
  for v_line in
    select
      (item ->> 'packId')::uuid as pack_id,
      sum((item ->> 'quantity')::int) as qty
    from jsonb_array_elements(p_items) as item
    group by 1
    order by 1
  loop
    select pp.id, pp.pieces, pp.price, p.name_en, p.name_ar
    into v_pack
    from public.product_packs pp
    join public.products p on p.id = pp.product_id
    where pp.id = v_line.pack_id;

    insert into public.order_items (
      order_id, pack_id, product_name_en, product_name_ar, pieces, unit_price, quantity
    )
    values (
      v_order.id, v_pack.id, v_pack.name_en, v_pack.name_ar, v_pack.pieces, v_pack.price, v_line.qty
    );

    update public.product_packs set stock = stock - v_line.qty where id = v_pack.id;
  end loop;

  return jsonb_build_object('order_number', v_order.order_number, 'total', v_order.total);
end;
$$;

-- ---------------------------------------------------------
-- Update an order's status (admin only).
-- Cancelling restores stock, while reversing a cancellation reserves the stock again.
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
    -- Restore stock.
    update public.product_packs pp
    set stock = pp.stock + oi.quantity
    from public.order_items oi
    where oi.order_id = v_order.id and oi.pack_id = pp.id;
  elsif v_order.status = 'cancelled' then
    -- Reverse the cancellation: reserve stock again (reject the operation if stock is insufficient).
    for v_item in
      select oi.pack_id, oi.quantity
      from public.order_items oi
      where oi.order_id = v_order.id and oi.pack_id is not null
      order by oi.pack_id
    loop
      select stock into v_stock from public.product_packs where id = v_item.pack_id for update;
      if not found or v_stock < v_item.quantity then
        raise exception 'OUT_OF_STOCK' using errcode = 'P0001';
      end if;
      update public.product_packs set stock = stock - v_item.quantity where id = v_item.pack_id;
    end loop;
  end if;

  update public.orders set status = p_status where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------
-- Number of orders in each status (for dashboard tabs).
-- RLS ensures that only admins can view orders.
-- ---------------------------------------------------------
create or replace function public.admin_order_status_counts()
returns table (status text, total bigint)
language sql
stable
set search_path = ''
as $$
  select o.status, count(*) from public.orders o group by o.status
$$;

-- ---------------------------------------------------------
-- Fetch dashboard statistics in a single request.
-- Revenue includes delivered orders only.
-- The low-stock threshold (3) must match LOW_STOCK_THRESHOLD in the frontend.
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
        and exists (select 1 from public.product_packs pp where pp.product_id = p.id and pp.stock > 0)
    ),
    'lowStockProducts', (
      select count(*) from public.products p
      where p.is_active
        and exists (select 1 from public.product_packs pp where pp.product_id = p.id and pp.stock between 1 and 3)
    )
  )
$$;

-- ---------------------------------------------------------
-- Save a product and all its packs in one operation (create or update).
-- Admin only.
-- p_product: { id?, nameEn, nameAr, descriptionEn, descriptionAr, category,
--              images: [paths], isActive, packs: [{ id?, pieces, price, oldPrice?, stock }] }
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
      name_en, name_ar, description_en, description_ar, category, images, is_active
    )
    values (
      btrim(p_product ->> 'nameEn'),
      btrim(p_product ->> 'nameAr'),
      coalesce(btrim(p_product ->> 'descriptionEn'), ''),
      coalesce(btrim(p_product ->> 'descriptionAr'), ''),
      p_product ->> 'category',
      v_images,
      coalesce((p_product ->> 'isActive')::boolean, true)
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
        is_active = coalesce((p_product ->> 'isActive')::boolean, true)
    where id = v_id;

    if not found then
      raise exception 'NOT_FOUND' using errcode = 'P0002';
    end if;
  end if;

  -- Packs: update existing ones and insert new ones.
  for v_pack in select * from jsonb_array_elements(p_product -> 'packs') loop
    v_pack_id := nullif(v_pack ->> 'id', '')::uuid;

    if v_pack_id is not null
       and exists (select 1 from public.product_packs where id = v_pack_id and product_id = v_id) then
      update public.product_packs
      set pieces = (v_pack ->> 'pieces')::int,
          price = (v_pack ->> 'price')::numeric,
          old_price = nullif(v_pack ->> 'oldPrice', '')::numeric,
          stock = (v_pack ->> 'stock')::int
      where id = v_pack_id;
    else
      insert into public.product_packs (product_id, pieces, price, old_price, stock)
      values (
        v_id,
        (v_pack ->> 'pieces')::int,
        (v_pack ->> 'price')::numeric,
        nullif(v_pack ->> 'oldPrice', '')::numeric,
        (v_pack ->> 'stock')::int
      )
      returning id into v_pack_id;
    end if;

    v_keep := v_keep || v_pack_id;
  end loop;

  -- Delete the packs removed by the admin.
  delete from public.product_packs where product_id = v_id and id <> all (v_keep);

  return v_id;
end;
$$;