-- CENTRIC: Database Tables
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- Products (Each product belongs to one of the 4 fixed categories)
-- images: Storage paths, with the first image used as the main image
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name_en text not null check (char_length(btrim(name_en)) between 2 and 120),
  name_ar text not null check (char_length(btrim(name_ar)) between 2 and 120),
  description_en text not null default '' check (char_length(description_en) <= 500),
  description_ar text not null default '' check (char_length(description_ar) <= 500),
  category text not null check (category in ('classic', 'half', 'ankle', 'secret')),
  images text[] not null check (cardinality(images) between 1 and 4),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category);
create index products_created_idx on public.products (created_at desc);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

--Products (Each product belongs to one of the 4 fixed categories)
-- images: Storage paths, with the first image used as the main image

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name_en text not null check (char_length(btrim(name_en)) between 2 and 120),
  name_ar text not null check (char_length(btrim(name_ar)) between 2 and 120),
  description_en text not null default '' check (char_length(description_en) <= 500),
  description_ar text not null default '' check (char_length(description_ar) <= 500),
  category text not null check (category in ('classic', 'half', 'ankle', 'secret')),
  images text[] not null check (cardinality(images) between 1 and 4),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category);
create index products_created_idx on public.products (created_at desc);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Product Packs: Each pack has its own price and stock
-- stock = Number of available packscreate table public.product_packs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  pieces int not null check (pieces >= 1),
  price numeric(10, 2) not null check (price > 0),
  old_price numeric(10, 2) check (old_price is null or old_price > price),
  stock int not null default 0 check (stock >= 0),
  -- deferred: عشان لو الأدمن بدّل عدد القطع بين باقتين في نفس الحفظ
  constraint product_packs_unique_pieces unique (product_id, pieces) deferrable initially deferred
);

create index product_packs_product_idx on public.product_packs (product_id);


-- Orders
create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('CTR-' || nextval('public.order_number_seq')),
  idempotency_key uuid not null unique,
  customer_name text not null check (char_length(btrim(customer_name)) between 3 and 100),
  phone text not null check (phone ~ '^\+201[0125][0-9]{8}$'),
  governorate text not null check (governorate in ('cairo', 'giza')),
  city text not null check (char_length(btrim(city)) between 2 and 100),
  address text not null check (char_length(btrim(address)) between 8 and 300),
  notes text check (notes is null or char_length(notes) <= 300),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null default 'cod' check (payment_method = 'cod'),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  shipping_fee numeric(10, 2) not null check (shipping_fee >= 0),
  total numeric(10, 2) not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total = subtotal + shipping_fee)
);

create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
create index orders_phone_idx on public.orders (phone);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Snapshot of product name and price at the time of purchase.
-- pack_id becomes null if the related pack is deleted.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  pack_id uuid references public.product_packs (id) on delete set null,
  product_name_en text not null,
  product_name_ar text not null,
  pieces int not null check (pieces >= 1),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity int not null check (quantity between 1 and 10)
);

create index order_items_order_idx on public.order_items (order_id);

-- Announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  text_en text not null check (char_length(btrim(text_en)) between 1 and 160),
  text_ar text not null check (char_length(btrim(text_ar)) between 1 and 160),
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);