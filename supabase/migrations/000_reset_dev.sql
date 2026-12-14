-- DEV ONLY:reset the dev database to a clean state
drop function if exists public.place_order(jsonb, jsonb, uuid);
drop function if exists public.place_order(jsonb, jsonb, uuid, numeric);
drop function if exists public.update_order_status(text, text);
drop function if exists public.admin_dashboard_stats();
drop function if exists public.admin_order_status_counts();
drop function if exists public.admin_save_product(jsonb);
drop function if exists public.shop_products(text, text, text, int, int);
drop function if exists public.product_category_counts();
drop function if exists public.is_admin();

drop table if exists public.order_items, public.orders, public.product_packs, public.products, public.announcements,public.hero_slides cascade;
drop sequence if exists public.order_number_seq;
drop function if exists public.set_updated_at();