
-- =========================================================
-- SHOP: Display active products only, even when the current user is an admin.
-- =========================================================

-- Returns the number of active products in each category.
-- Used to display product counts in the shop category filters.
create or replace function public.product_category_counts()
returns table (category text, total bigint)
language sql
stable
set search_path = ''
as $$
  select p.category, count(*)
  from public.products p
  where p.is_active
  group by p.category
$$;

-- =========================================================
-- Fetch shop products with filtering, searching, sorting, and pagination.
-- Only active products are included in the shop results.
-- =========================================================
create or replace function public.shop_products(
  p_category text default null,  -- Optional category filter.
  p_search text default '',      -- Search term for English or Arabic product names.
  p_sort text default 'newest',  -- Sorting option: newest, priceAsc, or priceDesc.
  p_page int default 1,          -- Current page number.
  p_page_size int default 12     -- Number of products per page (maximum: 24).
)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  -- Limit the page size to a minimum of 1 and a maximum of 24 products.
  v_size int := least(greatest(coalesce(p_page_size, 12), 1), 24);

  -- Calculate the number of products to skip based on the current page.
  v_offset int := (greatest(coalesce(p_page, 1), 1) - 1) * v_size;

  -- Trim the search term and escape special characters used in ILIKE patterns.
  v_term text := replace(replace(replace(btrim(coalesce(p_search, '')), '\', '\\'), '%', '\%'), '_', '\_');

  -- Stores the total number of products matching the filters.
  v_total bigint;

  -- Stores the products returned for the current page as a JSON array.
  v_items jsonb;
begin
  -- Build the filtered product list and determine the default pack price.
  with listing as (
    select p.*, dp.price as default_price
    from public.products p

    -- Select one default pack for each product.
    -- Prefer in-stock packs, then choose the pack with the fewest pieces.
    left join lateral (
      select pp.price
      from public.product_packs pp
      where pp.product_id = p.id
      order by (pp.stock > 0) desc, pp.pieces asc
      limit 1
    ) dp on true

    -- Apply the active product, category, and search filters.
    where p.is_active
      and (p_category is null or p.category = p_category)
      and (
        v_term = ''
        or p.name_en ilike '%' || v_term || '%'
        or p.name_ar ilike '%' || v_term || '%'
      )
  ),

  -- Assign a row number to each product according to the selected sorting option.
  ranked as (
    select
      l.*,
      row_number() over (
        order by
          -- Sort by price in ascending order when requested.
          case when p_sort = 'priceAsc' then l.default_price end asc nulls last,

          -- Sort by price in descending order when requested.
          case when p_sort = 'priceDesc' then l.default_price end desc nulls last,

          -- Use the creation date as the default sorting order (newest first).
          -- Product ID provides a consistent order when creation dates are equal.
          l.created_at desc,
          l.id
      ) as rn
    from listing l
  )

  -- Retrieve the total matching product count and the products for the current page.
  select
    (select count(*) from listing),

    -- Convert each product into JSON and attach its available packs.
    coalesce(
      jsonb_agg(
        (to_jsonb(r) - 'default_price' - 'rn')
        || jsonb_build_object(
          'product_packs',
          (
            -- Fetch all packs belonging to the current product, ordered by piece count.
            -- Return an empty JSON array if the product has no packs.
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

  -- Apply pagination using the calculated offset and page size.
  where r.rn > v_offset and r.rn <= v_offset + v_size;

  -- Return the products and total count in a single JSON response.
  return jsonb_build_object(
    'items', v_items,
    'total', v_total
  );
end;
$$;
