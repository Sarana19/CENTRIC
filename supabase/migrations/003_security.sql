-- CENTRIC: Security (RLS + Permissions)
alter table public.products enable row level security;
alter table public.product_packs enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.announcements enable row level security;

-- ---------- Products: Visitors can only view active products, while admins can view and modify all products ----------
create policy "products: read active" on public.products
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "products: admin write" on public.products
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------- Product packs: Visible only when the associated product is visible (RLS is also applied to products inside the condition) ----------
create policy "packs: read when product visible" on public.product_packs
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "packs: admin write" on public.product_packs
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------- Orders: Admins can only read orders. All write operations are handled through database functions ----------
create policy "orders: admin read" on public.orders
  for select to authenticated
  using ((select public.is_admin()));

create policy "order items: admin read" on public.order_items
  for select to authenticated
  using ((select public.is_admin()));

-- ---------- Announcements: Visitors can only view active announcements, while admins can view and modify all announcements ----------
create policy "announcements: read active" on public.announcements
  for select to anon, authenticated
  using (
    ((starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
    or (select public.is_admin())
  );

create policy "announcements: admin write" on public.announcements
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- GRANTS (Explicit permissions are required: new tables are not automatically accessible through the API)
grant usage on schema public to anon, authenticated;

grant select on public.products, public.product_packs, public.announcements to anon, authenticated;
grant insert, update, delete on public.products, public.product_packs, public.announcements to authenticated;
grant select on public.orders, public.order_items to authenticated;

-- Function permissions: Revoke access from everyone and grant it only to the roles that need it
revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated; -- الـ policies بتندهها

revoke all on function public.product_category_counts() from public, anon, authenticated;
grant execute on function public.product_category_counts() to anon, authenticated;

revoke all on function public.shop_products(text, text, text, int, int) from public, anon, authenticated;
grant execute on function public.shop_products(text, text, text, int, int) to anon, authenticated;

revoke all on function public.place_order(jsonb, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, uuid) to anon, authenticated;

revoke all on function public.update_order_status(text, text) from public, anon, authenticated;
grant execute on function public.update_order_status(text, text) to authenticated;

revoke all on function public.admin_order_status_counts() from public, anon, authenticated;
grant execute on function public.admin_order_status_counts() to authenticated;

revoke all on function public.admin_dashboard_stats() from public, anon, authenticated;
grant execute on function public.admin_dashboard_stats() to authenticated;

revoke all on function public.admin_save_product(jsonb) from public, anon, authenticated;
grant execute on function public.admin_save_product(jsonb) to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;