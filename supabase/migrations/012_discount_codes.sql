-- =========================================================
-- 011: Step-based discount codes (shared by all customers, not tied to a specific person)
--   * Each code has N steps. Every order gets the first available step and its discount (percentage or fixed amount)
--   * Cancelling an order releases its step, so the next customer gets the first available step
--   * The discount applies to the products subtotal only (shipping stays fixed) and cannot exceed the products subtotal
--   * All calculations are handled on the server. The website only displays the result
-- =========================================================

-- 1) Codes and their steps: fully inaccessible to visitors (access is only through functions)
create table public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null check (code ~ '^[A-Z0-9_-]{3,30}$'),
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);
create unique index discount_codes_code_idx on public.discount_codes (code);

create trigger discount_codes_set_updated_at
  before update on public.discount_codes
  for each row execute function public.set_updated_at();

create table public.discount_code_steps (
  code_id uuid not null references public.discount_codes (id) on delete cascade,
  step int not null check (step between 1 and 50),
  kind text not null check (kind in ('percent', 'fixed')),
  value numeric(10, 2) not null check (value > 0),
  primary key (code_id, step),
  check (kind <> 'percent' or value <= 100)
);

alter table public.discount_codes enable row level security;
alter table public.discount_code_steps enable row level security;
revoke all on table public.discount_codes from public, anon, authenticated;
revoke all on table public.discount_code_steps from public, anon, authenticated;

-- 2) The order stores the code, step, and amount (as a fixed snapshot)
alter table public.orders
  add column discount_code_id uuid references public.discount_codes (id) on delete set null,
  add column discount_code text,
  add column discount_step int,
  add column discount_amount numeric(10, 2) not null default 0 check (discount_amount >= 0);

-- Replace the old total constraint (total = subtotal + shipping_fee) with one that includes the discount
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where contype = 'c'
      and conrelid = 'public.orders'::regclass
      and pg_get_constraintdef(oid) like '%subtotal%'
      and pg_get_constraintdef(oid) like '%shipping_fee%'
  loop
    execute format('alter table public.orders drop constraint %I', c.conname);
  end loop;
end
$$;

alter table public.orders
  add constraint orders_total_consistent check (total = subtotal - discount_amount + shipping_fee),
  add constraint orders_discount_within_subtotal check (discount_amount <= subtotal);

-- A code step cannot be held by two active orders at the same time (cancelled orders release it)
create unique index orders_discount_step_active_idx
  on public.orders (discount_code_id, discount_step)
  where discount_code_id is not null and status <> 'cancelled';

-- ---------------------------------------------------------
-- Calculate the discount. Must match the frontend calculation: percentage is rounded to two decimal places, and a fixed amount cannot exceed the products subtotal
-- ---------------------------------------------------------
create or replace function public.discount_amount(p_kind text, p_value numeric, p_subtotal numeric)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select least(
    p_subtotal,
    case when p_kind = 'percent' then round(p_subtotal * p_value / 100, 2) else p_value end
  )
$$;

-- ---------------------------------------------------------
-- For the website: return the code's steps (for the cart). Any invalid, inactive, or expired code returns invalid
-- ---------------------------------------------------------
create or replace function public.get_discount_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_code public.discount_codes;
  v_steps jsonb;
  v_current int;
begin
  select * into v_code from public.discount_codes where code = upper(btrim(coalesce(p_code, '')));

  if not found
     or not v_code.is_active
     or (v_code.starts_at is not null and v_code.starts_at > now())
     or (v_code.ends_at is not null and v_code.ends_at <= now()) then
    return jsonb_build_object('status', 'invalid');
  end if;

  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'step', s.step,
          'kind', s.kind,
          'value', s.value,
          'used', exists (
            select 1 from public.orders o
            where o.discount_code_id = v_code.id and o.discount_step = s.step and o.status <> 'cancelled'
          )
        )
        order by s.step
      ),
      '[]'::jsonb
    )
  into v_steps
  from public.discount_code_steps s
  where s.code_id = v_code.id;

  select min((e ->> 'step')::int)
  into v_current
  from jsonb_array_elements(v_steps) e
  where not (e ->> 'used')::boolean;

  return jsonb_build_object(
    'status', case when v_current is null then 'exhausted' else 'ok' end,
    'code', v_code.code,
    'currentStep', v_current,
    'steps', v_steps
  );
end;
$$;

-- ---------------------------------------------------------
-- Create the order (+ optional discount code). Inventory is tracked at the product level (010)
-- ---------------------------------------------------------
drop function if exists public.place_order(jsonb, jsonb, uuid, numeric);

create or replace function public.place_order(
  p_customer jsonb,
  p_items jsonb,
  p_idempotency_key uuid,
  p_expected_total numeric default null,
  p_code text default null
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
  v_code public.discount_codes;
  v_step_no int;
  v_step_kind text;
  v_step_value numeric;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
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

  -- Each item must contain packId (UUID) and quantity (positive integer). No maximum quantity; available stock is the limit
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

  -- 3) Inventory: the total required units across all packs of a product must not exceed its available stock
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

  -- 4) Discount code: lock the code row (after products, keeping the same lock order everywhere) and reserve the first available step
  if p_code is not null and btrim(p_code) <> '' then
    select * into v_code
    from public.discount_codes
    where code = upper(btrim(p_code))
    for update;

    if not found
       or not v_code.is_active
       or (v_code.starts_at is not null and v_code.starts_at > now())
       or (v_code.ends_at is not null and v_code.ends_at <= now()) then
      raise exception 'INVALID_CODE' using errcode = 'P0001';
    end if;

    select s.step, s.kind, s.value
    into v_step_no, v_step_kind, v_step_value
    from public.discount_code_steps s
    where s.code_id = v_code.id
      and not exists (
        select 1 from public.orders o
        where o.discount_code_id = v_code.id and o.discount_step = s.step and o.status <> 'cancelled'
      )
    order by s.step
    limit 1;

    if not found then
      raise exception 'CODE_EXHAUSTED' using errcode = 'P0001';
    end if;

    v_discount := public.discount_amount(v_step_kind, v_step_value, v_subtotal);
  end if;

  -- The total shown to the customer must match the amount calculated now (including the discount)
  -- (A difference of less than one cent is decimal rounding, not a price change)
  if p_expected_total is not null
     and abs(p_expected_total - (v_subtotal - v_discount + c_shipping_fee)) > 0.01 then
    raise exception 'PRICE_CHANGED' using errcode = 'P0001';
  end if;

  -- 5) Insert the order
  begin
    insert into public.orders (
      idempotency_key, customer_name, phone, governorate, city, address, notes,
      subtotal, discount_code_id, discount_code, discount_step, discount_amount,
      shipping_fee, total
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
      v_code.id,
      v_code.code,
      v_step_no,
      v_discount,
      c_shipping_fee,
      v_subtotal - v_discount + c_shipping_fee
    )
    returning * into v_order;
  exception
    when unique_violation then
      -- Two requests with the same key arrived at the same time: the first one wins
      select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
      if found then
        return jsonb_build_object('order_number', v_existing.order_number, 'total', v_existing.total);
      end if;
      raise;
  end;

  -- 6) Order items (snapshot of name, price, and unit count); decrease product inventory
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
-- Update order status: cancellation releases the code step, and reversing cancellation requires reserving the step again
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
    -- The discount code step is released automatically: all checks ignore cancelled orders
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

    -- And the code step: if someone else took it after cancellation, the order cannot be restored
    if v_order.discount_code_id is not null then
      perform 1 from public.discount_codes c where c.id = v_order.discount_code_id for update;
      if exists (
        select 1 from public.orders o
        where o.discount_code_id = v_order.discount_code_id
          and o.discount_step = v_order.discount_step
          and o.status <> 'cancelled'
          and o.id <> v_order.id
      ) then
        raise exception 'CODE_STEP_TAKEN' using errcode = 'P0001';
      end if;
    end if;
  end if;

  update public.orders set status = p_status where id = v_order.id;
end;
$$;

-- ---------------------------------------------------------
-- Admin: list codes, their steps, each step's status, and usage statistics
-- ---------------------------------------------------------
create or replace function public.admin_list_discount_codes()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', c.id,
        'code', c.code,
        'isActive', c.is_active,
        'startsAt', c.starts_at,
        'endsAt', c.ends_at,
        'createdAt', c.created_at,
        'uses', (
          select count(*) from public.orders o
          where o.discount_code_id = c.id and o.status <> 'cancelled'
        ),
        'discountTotal', (
          select coalesce(sum(o.discount_amount), 0) from public.orders o
          where o.discount_code_id = c.id and o.status <> 'cancelled'
        ),
        'steps', (
          select coalesce(
            jsonb_agg(
              jsonb_build_object(
                'step', s.step,
                'kind', s.kind,
                'value', s.value,
                'orderNumber', (
                  select o.order_number from public.orders o
                  where o.discount_code_id = c.id and o.discount_step = s.step and o.status <> 'cancelled'
                )
              )
              order by s.step
            ),
            '[]'::jsonb
          )
          from public.discount_code_steps s
          where s.code_id = c.id
        )
      )
      order by c.created_at desc
    )
    from public.discount_codes c
  ), '[]'::jsonb);
end;
$$;

-- ---------------------------------------------------------
-- Admin: save a code and its steps. The order of steps in the array determines their numbers (1..N)
-- p_code: { id?, code, isActive, startsAt?, endsAt?, steps: [{ kind: 'percent'|'fixed', value }] }
-- ---------------------------------------------------------
create or replace function public.admin_save_discount_code(p_code jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := nullif(p_code ->> 'id', '')::uuid;
  v_text text := upper(btrim(coalesce(p_code ->> 'code', '')));
  v_steps jsonb := p_code -> 'steps';
  v_count int;
  v_max_used int;
  v_i int;
  v_step jsonb;
begin
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if v_text !~ '^[A-Z0-9_-]{3,30}$'
     or coalesce(jsonb_typeof(v_steps), '') <> 'array'
     or jsonb_array_length(v_steps) not between 1 and 50 then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  v_count := jsonb_array_length(v_steps);

  for v_i in 0 .. v_count - 1 loop
    v_step := v_steps -> v_i;
    if coalesce(v_step ->> 'kind', '') not in ('percent', 'fixed')
       or coalesce(v_step ->> 'value', '') !~ '^[0-9]+(\.[0-9]{1,2})?$'
       or (v_step ->> 'value')::numeric <= 0
       or (v_step ->> 'kind' = 'percent' and (v_step ->> 'value')::numeric > 100) then
      raise exception 'INVALID_REQUEST' using errcode = 'P0001';
    end if;
  end loop;

  if v_id is null then
    insert into public.discount_codes (code, is_active, starts_at, ends_at)
    values (
      v_text,
      coalesce((p_code ->> 'isActive')::boolean, true),
      nullif(p_code ->> 'startsAt', '')::timestamptz,
      nullif(p_code ->> 'endsAt', '')::timestamptz
    )
    returning id into v_id;
  else
    -- Lock the code (as in place_order) before calculating the highest used step
    perform 1 from public.discount_codes c where c.id = v_id for update;
    if not found then
      raise exception 'NOT_FOUND' using errcode = 'P0002';
    end if;

    select coalesce(max(o.discount_step), 0) into v_max_used
    from public.orders o
    where o.discount_code_id = v_id and o.status <> 'cancelled';

    if v_count < v_max_used then
      raise exception 'CODE_STEPS_IN_USE' using errcode = 'P0001';
    end if;

    update public.discount_codes
    set code = v_text,
        is_active = coalesce((p_code ->> 'isActive')::boolean, true),
        starts_at = nullif(p_code ->> 'startsAt', '')::timestamptz,
        ends_at = nullif(p_code ->> 'endsAt', '')::timestamptz
    where id = v_id;
  end if;

  delete from public.discount_code_steps where code_id = v_id and step > v_count;

  for v_i in 1 .. v_count loop
    insert into public.discount_code_steps (code_id, step, kind, value)
    values (
      v_id,
      v_i,
      v_steps -> (v_i - 1) ->> 'kind',
      (v_steps -> (v_i - 1) ->> 'value')::numeric
    )
    on conflict (code_id, step) do update
      set kind = excluded.kind, value = excluded.value;
  end loop;

  return v_id;
end;
$$;

-- ---------------------------------------------------------
-- Admin: delete a code. Rejected if it has any orders (including cancelled ones); deactivate it instead
-- ---------------------------------------------------------
create or replace function public.admin_delete_discount_code(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  perform 1 from public.discount_codes c where c.id = p_id for update;
  if not found then
    raise exception 'NOT_FOUND' using errcode = 'P0002';
  end if;

  if exists (select 1 from public.orders o where o.discount_code_id = p_id) then
    raise exception 'CODE_HAS_ORDERS' using errcode = 'P0001';
  end if;

  delete from public.discount_codes where id = p_id;
end;
$$;

-- ---------------------------------------------------------
-- Permissions (same pattern as the previous files)
-- ---------------------------------------------------------
revoke all on function public.discount_amount(text, numeric, numeric) from public, anon, authenticated;

revoke all on function public.get_discount_code(text) from public, anon, authenticated;
grant execute on function public.get_discount_code(text) to anon, authenticated;

revoke all on function public.place_order(jsonb, jsonb, uuid, numeric, text) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, uuid, numeric, text) to anon, authenticated;

revoke all on function public.admin_list_discount_codes() from public, anon, authenticated;
grant execute on function public.admin_list_discount_codes() to authenticated;

revoke all on function public.admin_save_discount_code(jsonb) from public, anon, authenticated;
grant execute on function public.admin_save_discount_code(jsonb) to authenticated;

revoke all on function public.admin_delete_discount_code(uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_discount_code(uuid) to authenticated;

notify pgrst, 'reload schema';