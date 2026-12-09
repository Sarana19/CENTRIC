-- DEV ONLY: Sample Data
do $$
declare
  v_id uuid;
begin
  insert into public.products (name_en, name_ar, description_en, description_ar, category, images)
  values (
    'Loafer Ribbed Ankle', 'لوفر ريب أنكل',
    'A soft everyday ankle sock. Colors in each pack of 6: 3 black, 3 white.',
    'جورب أنكل يومي ناعم. الألوان في باقة الـ 6: 3 أسود و3 أبيض.',
    'ankle', array['/images/products/p1.jpg', '/images/products/p1-2.jpg', '/images/products/p1-3.jpg']
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, stock)
  values (v_id, 6, 190, 20), (v_id, 12, 350, 20), (v_id, 18, 500, 20);

  -- Discounted packs
  insert into public.products (name_en, name_ar, description_en, description_ar, category, images)
  values (
    'Foundation Monochrome', 'فاونديشن مونوكروم',
    'A soft, structured everyday sock with a clean, minimal look.',
    'جورب يومي ناعم بخطوط نظيفة وشكل بسيط.',
    'classic', array['/images/products/p2.jpg', '/images/products/p2-2.jpg']
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, old_price, stock)
  values (v_id, 6, 210, 250, 20), (v_id, 12, 380, 450, 20), (v_id, 24, 700, 880, 20);

  insert into public.products (name_en, name_ar, description_en, description_ar, category, images)
  values (
    'Architectural Spine Crew', 'أركيتكتشرال سباين كرو',
    'A soft, structured everyday sock with a clean, minimal look.',
    'جورب يومي ناعم بخطوط نظيفة وشكل بسيط.',
    'classic', array['/images/products/p3.jpg']
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, stock)
  values (v_id, 6, 160, 20), (v_id, 12, 300, 20);

  -- Low stock in the 6-piece pack
  insert into public.products (name_en, name_ar, description_en, description_ar, category, images)
  values (
    'Mid-Quarter Structural Rib', 'ميد كوارتر ستركتشرال ريب',
    'A soft, structured everyday sock with a clean, minimal look.',
    'جورب يومي ناعم بخطوط نظيفة وشكل بسيط.',
    'half', array['/images/products/p6.jpg']
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, stock)
  values (v_id, 6, 170, 2), (v_id, 12, 320, 20);

  -- Completely out of stock
  insert into public.products (name_en, name_ar, description_en, description_ar, category, images)
  values (
    'Zero-Show Ergonomic Ankle', 'زيرو شو إرجونوميك',
    'A soft, structured everyday sock with a clean, minimal look.',
    'جورب يومي ناعم بخطوط نظيفة وشكل بسيط.',
    'secret', array['/images/products/p5.jpg']
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, stock)
  values (v_id, 6, 150, 0), (v_id, 12, 280, 0);

  -- Draft product (hidden from visitors)
  insert into public.products (name_en, name_ar, description_en, description_ar, category, images, is_active)
  values (
    'Merino Heavyweight Boot Sock', 'ميرينو هيفي ويت بوت',
    'A soft, structured everyday sock with a clean, minimal look.',
    'جورب يومي ناعم بخطوط نظيفة وشكل بسيط.',
    'half', array['/images/products/p9.jpg'], false
  ) returning id into v_id;
  insert into public.product_packs (product_id, pieces, price, stock)
  values (v_id, 6, 220, 0), (v_id, 12, 410, 0);
end $$;

insert into public.announcements (text_en, text_ar)
values ('Winter offer: up to 20% off selected packs', 'عرض الشتاء: خصم حتى 20% على باقات مختارة');

-- Expired announcement (should not be visible to visitors)
insert into public.announcements (text_en, text_ar, ends_at)
values ('Expired offer', 'عرض منتهي', '2026-01-01');
