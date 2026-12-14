
-- =========================================================
-- 009: place_order ensures that the total shown to the customer matches the calculated total.
-- p_expected_total is optional: if null, no check is performed (for compatibility with older versions).
-- =========================================================
drop function if exists public.place_order(jsonb, jsonb, uuid);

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

  -- If the same order was already submitted, return the same result (before checking the price).
  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
  end if;

  if coalesce(jsonb_typeof(p_items), '') <> 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > c_max_lines then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Prevent fake orders: maximum 3 orders per hour for the same phone number.
  if (
    select count(*) from public.orders
    where phone = v_phone and created_at > now() - interval '1 hour'
  ) >= 3 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;

  -- 1) Lock the packs, check stock, and calculate prices from the database.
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

  -- The total shown to the customer must match the newly calculated total.
  -- A difference of less than one cent is allowed for decimal rounding.
  if p_expected_total is not null
     and abs(p_expected_total - (v_subtotal + c_shipping_fee)) > 0.01 then
    raise exception 'PRICE_CHANGED' using errcode = 'P0001';
  end if;

  -- 2) Create the order.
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
      -- If two orders use the same key at the same time, the first one succeeds.
      select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
      if found then
        return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
      end if;
      raise;
  end;

  -- 3) Add order items (snapshot of the product name and price) and decrease stock.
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

-- Reapply permissions because the function was recreated with a new signature.
revoke all on function public.place_order(jsonb, jsonb, uuid, numeric) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, uuid, numeric) to anon, authenticated;

-- Reload the schema so the API recognizes the new function signature immediately.
notify pgrst, 'reload schema';

