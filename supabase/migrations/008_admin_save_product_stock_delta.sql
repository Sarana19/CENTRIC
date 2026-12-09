-- Save a product and its packs.
-- Update existing stock by the difference to avoid overwriting new orders.
-- New packs use the full stock value.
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
  -- Check admin access.
  if not (select public.is_admin()) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  -- Validate packs.
  if coalesce(jsonb_typeof(p_product -> 'packs'), '') <> 'array'
     or jsonb_array_length(p_product -> 'packs') = 0 then
    raise exception 'INVALID_REQUEST' using errcode = 'P0001';
  end if;

  -- Get product images in order.
  select coalesce(array_agg(t.v order by t.ord), '{}')
  into v_images
  from jsonb_array_elements_text(coalesce(p_product -> 'images', '[]'::jsonb)) with ordinality as t(v, ord);

  -- Create a new product.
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
    -- Update an existing product.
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

  -- Save product packs.
  for v_pack in select * from jsonb_array_elements(p_product -> 'packs') loop
    v_pack_id := nullif(v_pack ->> 'id', '')::uuid;

    if v_pack_id is not null
       and exists (select 1 from public.product_packs where id = v_pack_id and product_id = v_id) then
      -- Update an existing pack.
      update public.product_packs
      set pieces = (v_pack ->> 'pieces')::int,
          price = (v_pack ->> 'price')::numeric,
          old_price = nullif(v_pack ->> 'oldPrice', '')::numeric,
          stock = stock + coalesce((v_pack ->> 'stockDelta')::int, 0)
      where id = v_pack_id;
    else
      -- Add a new pack.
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

  -- Delete removed packs.
  delete from public.product_packs where product_id = v_id and id <> all (v_keep);

  return v_id;
end;
$$;

